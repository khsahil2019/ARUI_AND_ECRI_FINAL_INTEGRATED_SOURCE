import { describe, before, after, it } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import app from '../server.js';
import { migrate } from '../db/migrate.js';
import { query, pool } from '../db/index.js';
import { getJwtSecret } from '../middleware/auth.js';
import {
  computeProfileCompleteness,
  validateProfileField,
  validateProfileStep,
} from '../../../university-insights-main/src/lib/arii-profile.js';

let server: http.Server;
let baseUrl = '';
const createdInstIds: string[] = [];
const createdUserEmails: string[] = [];

async function reqJson(path: string, method = 'GET', token?: string, body?: unknown) {
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers: {
      'content-type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}`, 'x-engine': 'arii' } : {}),
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
  const json: any = await res.json().catch(() => ({}));
  return { status: res.status, body: json };
}

describe('ARII Institutional Profile Wizard & 25-Field Persistence', () => {
  let instId = '';
  let asmId = '';
  let token = '';

  before(async () => {
    await migrate();
    const mvRes = await query(
      `SELECT id FROM methodology_versions WHERE product_code = 'arui' AND is_active = true LIMIT 1`
    );
    assert.ok(mvRes.rows.length > 0, 'Active ARUI methodology version required');
    const verId = mvRes.rows[0].id;

    const suffix = `${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
    const iRes = await query(
      `INSERT INTO institutions (name, slug, country, state, district)
       VALUES ($1, $2, 'India', 'Delhi', 'New Delhi') RETURNING id`,
      [`ProfileWizard University ${suffix}`, `pw-univ-${suffix}`]
    );
    instId = iRes.rows[0].id;
    createdInstIds.push(instId);

    const email = `pw.admin.${suffix}@pw.edu`;
    createdUserEmails.push(email);
    const hash = await bcrypt.hash('ProfileTest#2026!', 6);
    const uRes = await query(
      `INSERT INTO users (institution_id, email, password_hash, name, role)
       VALUES ($1, $2, $3, 'Profile Wizard Admin', 'INSTITUTION_ADMIN') RETURNING id`,
      [instId, email, hash]
    );

    await query(
      `INSERT INTO engine_entitlements (institution_id, product_code, status, cycle, activated_at)
       VALUES ($1, 'arui', 'ACTIVE', '2026-2027', NOW())`,
      [instId]
    );

    const aRes = await query(
      `INSERT INTO assessments (product_code, institution_id, methodology_version_id, title, status, stage)
       VALUES ('arui', $1, $2, 'ARII Profile Wizard Test', 'DRAFT', 'profile') RETURNING id`,
      [instId, verId]
    );
    asmId = aRes.rows[0].id;

    token = jwt.sign(
      {
        id: uRes.rows[0].id,
        email,
        name: 'Profile Wizard Admin',
        role: 'INSTITUTION_ADMIN',
        institutionId: instId,
        assessmentId: asmId,
        engine: 'arii',
        productCode: 'arii',
      },
      getJwtSecret(),
      { expiresIn: '1h' }
    );

    await new Promise<void>((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const addr = server.address() as any;
        baseUrl = `http://127.0.0.1:${addr.port}`;
        resolve();
      });
    });
  });

  after(async () => {
    if (createdUserEmails.length > 0) {
      await query(`DELETE FROM users WHERE LOWER(email) = ANY($1::text[])`, [
        createdUserEmails.map((e) => e.toLowerCase()),
      ]).catch(() => {});
    }
    if (createdInstIds.length > 0) {
      await query(`DELETE FROM institutions WHERE id = ANY($1::uuid[])`, [createdInstIds]).catch(() => {});
    }
    if (server) {
      await new Promise<void>((resolve) => server.close(() => resolve()));
    }
    await pool.end();
  });

  it('1. Exposes all 25 IP01-IP25 fields including dropdown, dependent State->District, and number fields', async () => {
    const formRes = await reqJson('/api/v1/methodology/profile-form');
    assert.equal(formRes.status, 200);
    const steps = formRes.body.steps;
    assert.equal(steps.length, 4);

    const allFields = steps.flatMap((s: any) => s.fields);
    assert.equal(allFields.length, 25, 'Form must define all 25 fields (IP01-IP25)');
    for (let i = 1; i <= 25; i++) {
      const code = `IP${String(i).padStart(2, '0')}`;
      assert.ok(allFields.some((f: any) => f.id === code), `Missing field ${code}`);
    }

    const ip04 = allFields.find((f: any) => f.id === 'IP04');
    const ip05 = allFields.find((f: any) => f.id === 'IP05');
    assert.equal(ip04.type, 'dropdown');
    assert.ok(ip04.options.length >= 16);
    assert.equal(ip05.type, 'dropdown');
    assert.equal(ip05.dependsOn, 'IP04');

    for (const numCode of ['IP07', 'IP08', 'IP09', 'IP10', 'IP11', 'IP12', 'IP13']) {
      const f = allFields.find((x: any) => x.id === numCode);
      assert.equal(f.type, 'number', `${numCode} must be number type`);
    }

    // Load districts dynamically per state
    const kaDist = await reqJson('/api/v1/methodology/reference/states/Karnataka/districts');
    assert.equal(kaDist.status, 200);
    assert.ok(kaDist.body.districts.includes('Bengaluru Urban'));

    const mhDist = await reqJson('/api/v1/methodology/reference/states/Maharashtra/districts');
    assert.equal(mhDist.status, 200);
    assert.ok(mhDist.body.districts.includes('Pune'));
    assert.ok(!mhDist.body.districts.includes('Bengaluru Urban'));
  });

  it('2. Frontend & backend validation rejects invalid numbers, missing required fields, and invalid state/district combinations', async () => {
    const formRes = await reqJson('/api/v1/methodology/profile-form');
    const steps = formRes.body.steps;
    const allFields = steps.flatMap((s: any) => s.fields);
    const mhDistrictOpts = ['Mumbai', 'Pune', 'Nagpur'].map((d) => ({ value: d, label: d }));

    const ip05Field = allFields.find((f: any) => f.id === 'IP05');
    const ip07Field = allFields.find((f: any) => f.id === 'IP07');
    const ip08Field = allFields.find((f: any) => f.id === 'IP08');

    // Dependent district validation before state selection
    assert.ok(validateProfileField(ip05Field, null, {}, mhDistrictOpts));
    assert.ok(validateProfileField(ip05Field, 'Bengaluru Urban', { IP04: 'Maharashtra' }, mhDistrictOpts));
    assert.equal(validateProfileField(ip05Field, 'Pune', { IP04: 'Maharashtra' }, mhDistrictOpts), null);

    // Numeric bounds validation
    assert.ok(validateProfileField(ip07Field, 999, {}, []));
    assert.ok(validateProfileField(ip07Field, 2099, {}, []));
    assert.equal(validateProfileField(ip07Field, 1985, {}, []), null);
    assert.ok(validateProfileField(ip08Field, -5, {}, []));
    assert.ok(validateProfileField(ip08Field, 0, {}, []));
    assert.equal(validateProfileField(ip08Field, 18500, {}, []), null);

    // Step validation rejects empty step
    const step1Errors = validateProfileStep(steps[0], {}, []);
    assert.ok(Object.keys(step1Errors).length >= 5);

    // Backend rejects out-of-range numbers & mismatched state/district with HTTP 400
    const badYear = await reqJson(`/api/v1/assessments/${asmId}/profile`, 'PUT', token, {
      values: { IP07: 999 },
    });
    assert.equal(badYear.status, 400);

    const badCount = await reqJson(`/api/v1/assessments/${asmId}/profile`, 'PUT', token, {
      values: { IP08: -10 },
    });
    assert.equal(badCount.status, 400);

    const badDist = await reqJson(`/api/v1/assessments/${asmId}/profile`, 'PUT', token, {
      values: { IP04: 'Maharashtra', IP05: 'Bengaluru Urban' },
    });
    assert.equal(badDist.status, 400);
  });

  it('3. Preserves previously saved step values on multi-step saves and reaches 100% completeness with all 25 fields (IP01-IP25)', async () => {
    const formRes = await reqJson('/api/v1/methodology/profile-form');
    const steps = formRes.body.steps;

    // Step 1 partial save (simulate navigating from Step 1 -> Step 2)
    const step1 = {
      IP01: 'Apex Verified Institute of AI & Technology',
      IP02: 'comprehensive',
      IP03: 'private_nonprofit',
      IP04: 'Karnataka',
      IP05: 'Bengaluru Urban',
      IP06: 'metro',
      IP07: 1998,
    };
    const r1 = await reqJson(`/api/v1/assessments/${asmId}/profile`, 'PUT', token, { values: step1 });
    assert.equal(r1.status, 200);
    assert.ok(r1.body.completenessScore > 0 && r1.body.completenessScore < 100);

    // Step 2 save WITHOUT resending Step 1 -> Step 1 fields MUST remain preserved!
    const step2 = {
      IP08: 18500,
      IP09: 750,
      IP10: 48,
      IP11: 24,
      IP12: 18,
      IP13: 6,
      IP14: ['engineering_cs', 'sciences', 'management_commerce'],
    };
    const r2 = await reqJson(`/api/v1/assessments/${asmId}/profile`, 'PUT', token, { values: step2 });
    assert.equal(r2.status, 200);
    assert.equal(r2.body.values.IP01, step1.IP01, 'Step 1 IP01 must survive Step 2 save');
    assert.equal(r2.body.values.IP04, 'Karnataka');
    assert.equal(r2.body.values.IP05, 'Bengaluru Urban');
    assert.equal(r2.body.values.IP07, 1998);
    assert.equal(r2.body.values.IP08, 18500);

    // Switching State in Step 1 clears stale Karnataka district cleanly if omitted/different
    const switchState = await reqJson(`/api/v1/assessments/${asmId}/profile`, 'PUT', token, {
      values: { IP04: 'Maharashtra' },
    });
    assert.equal(switchState.status, 200);
    assert.equal(switchState.body.values.IP04, 'Maharashtra');
    assert.equal(switchState.body.values.IP05, null, 'Switching state clears mismatched old district');

    // Re-select valid district for Maharashtra + save Step 3 and Step 4
    const step3and4 = {
      IP05: 'Pune',
      IP15: 'high',
      IP16: 'tier2_medium',
      IP17: 'it_medium',
      IP18: 'rf_medium',
      IP19: 'extensive',
      IP20: 'advanced',
      IP21: ['state_regional', 'national', 'international'],
      IP22: ['residential', 'commuter'],
      IP23: ['broad_teaching_research', 'research_intensive'],
      IP24: 'mixed',
      IP25: 'moderate',
    };
    const rFinal = await reqJson(`/api/v1/assessments/${asmId}/profile`, 'PUT', token, {
      values: step3and4,
    });
    assert.equal(rFinal.status, 200);
    assert.equal(rFinal.body.completenessScore, 100, `Expected 100% completeness, got ${rFinal.body.completenessScore}`);
    assert.equal(rFinal.body.complete, true);

    // Verify GET profile returns all 25 fields and 100% completeness
    const getFinal = await reqJson(`/api/v1/assessments/${asmId}/profile`, 'GET', token);
    assert.equal(getFinal.status, 200);
    assert.equal(getFinal.body.completenessScore, 100);
    assert.equal(getFinal.body.complete, true);

    for (let i = 1; i <= 25; i++) {
      const code = `IP${String(i).padStart(2, '0')}`;
      const val = getFinal.body.values[code];
      assert.ok(val !== null && val !== undefined && val !== '', `Saved profile must preserve ${code}`);
    }

    // Verify shared frontend completeness helper agrees 100% (25/25 filled, 22/22 required valid)
    const summary = computeProfileCompleteness(
      steps,
      getFinal.body.values,
      ['Mumbai', 'Pune', 'Nagpur', 'Thane', 'Nashik', 'Aurangabad'].map((d) => ({ value: d, label: d }))
    );
    assert.equal(summary.totalFields, 25);
    assert.equal(summary.filledTotalCount, 25);
    assert.equal(summary.requiredCount, 22);
    assert.equal(summary.requiredValidCount, 22);
    assert.equal(summary.completenessScore, 100);
  });
});
