import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import app from '../server.js';
import { query, pool } from '../db/index.js';
import { migrate } from '../db/migrate.js';
import { seed } from '../db/seed.js';
import { getJwtSecret } from '../middleware/auth.js';

function startTestServer(): Promise<{ server: http.Server; baseUrl: string }> {
  return new Promise((resolve) => {
    const server = app.listen(0, '127.0.0.1', () => {
      const addr = server.address() as { port: number };
      resolve({ server, baseUrl: `http://127.0.0.1:${addr.port}/api/v1` });
    });
  });
}

async function apiGet(baseUrl: string, path: string, token: string) {
  const res = await fetch(`${baseUrl}${path}`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
      'x-engine': 'arui',
    },
  });
  const data: any = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

describe('ARII Lifecycle Cross-Tenant Authorization', () => {
  const cleanupInstIds: string[] = [];
  const cleanupUserIds: string[] = [];

  let instAId = '';
  let instBId = '';
  let asmAId = '';
  let asmBId = '';
  let cycleAId = '';
  let cycleBId = '';
  let adminAToken = '';
  let adminBToken = '';
  let noInstAdminToken = '';
  let assessorToken = '';
  let superAdminToken = '';

  before(async () => {
    await migrate();
    await seed();

    const mvRes = await query(
      `SELECT id, version FROM methodology_versions WHERE product_code = 'arui' AND is_active = true LIMIT 1`
    );
    assert.ok(mvRes.rows.length > 0, 'Active ARII methodology version is required');
    const versionId = mvRes.rows[0].id;
    const versionLabel = String(mvRes.rows[0].version || 'v4.0');

    const hex = `${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;

    instAId = (
      await query(
        `INSERT INTO institutions (name, slug, country, state, district, timezone)
         VALUES ($1, $2, 'India', 'Karnataka', 'Bengaluru Urban', 'Asia/Kolkata') RETURNING id`,
        [`ARII CrossTenant Alpha ${hex}`, `arii-xt-alpha-${hex}`]
      )
    ).rows[0].id;
    cleanupInstIds.push(instAId);

    instBId = (
      await query(
        `INSERT INTO institutions (name, slug, country, state, district, timezone)
         VALUES ($1, $2, 'India', 'Maharashtra', 'Pune', 'Asia/Kolkata') RETURNING id`,
        [`ARII CrossTenant Beta ${hex}`, `arii-xt-beta-${hex}`]
      )
    ).rows[0].id;
    cleanupInstIds.push(instBId);

    await query(
      `INSERT INTO engine_entitlements (institution_id, product_code, status, cycle, activated_at)
       VALUES ($1, 'arui', 'ACTIVE', '2026-2027', NOW()),
              ($2, 'arui', 'ACTIVE', '2026-2027', NOW())`,
      [instAId, instBId]
    );

    const passHash = await bcrypt.hash('CrossTenant#2026!', 6);

    const adminAId = (
      await query(
        `INSERT INTO users (institution_id, email, password_hash, name, role)
         VALUES ($1, $2, $3, 'Alpha Admin', 'INSTITUTION_ADMIN') RETURNING id`,
        [instAId, `alpha.admin.${hex}@test.edu`, passHash]
      )
    ).rows[0].id;
    cleanupUserIds.push(adminAId);

    const adminBId = (
      await query(
        `INSERT INTO users (institution_id, email, password_hash, name, role)
         VALUES ($1, $2, $3, 'Beta Admin', 'INSTITUTION_ADMIN') RETURNING id`,
        [instBId, `beta.admin.${hex}@test.edu`, passHash]
      )
    ).rows[0].id;
    cleanupUserIds.push(adminBId);

    const assessorId = (
      await query(
        `INSERT INTO users (institution_id, email, password_hash, name, role)
         VALUES (NULL, $1, $2, 'CrossTenant Assessor', 'ASSESSOR') RETURNING id`,
        [`xt.assessor.${hex}@test.edu`, passHash]
      )
    ).rows[0].id;
    cleanupUserIds.push(assessorId);

    const superAdminId = (
      await query(
        `INSERT INTO users (institution_id, email, password_hash, name, role)
         VALUES (NULL, $1, $2, 'CrossTenant SuperAdmin', 'SUPER_ADMIN') RETURNING id`,
        [`xt.super.${hex}@test.edu`, passHash]
      )
    ).rows[0].id;
    cleanupUserIds.push(superAdminId);

    const noInstAdminId = (
      await query(
        `INSERT INTO users (institution_id, email, password_hash, name, role)
         VALUES (NULL, $1, $2, 'Unassigned Inst Admin', 'INSTITUTION_ADMIN') RETURNING id`,
        [`xt.noinst.${hex}@test.edu`, passHash]
      )
    ).rows[0].id;
    cleanupUserIds.push(noInstAdminId);

    asmAId = (
      await query(
        `INSERT INTO assessments (product_code, institution_id, methodology_version_id, title, status, stage)
         VALUES ('arui', $1, $2, 'Alpha ARII Assessment', 'ASSESSMENT', 'assessment') RETURNING id`,
        [instAId, versionId]
      )
    ).rows[0].id;

    asmBId = (
      await query(
        `INSERT INTO assessments (product_code, institution_id, methodology_version_id, title, status, stage)
         VALUES ('arui', $1, $2, 'Beta ARII Assessment', 'ASSESSMENT', 'assessment') RETURNING id`,
        [instBId, versionId]
      )
    ).rows[0].id;

    cycleAId = (
      await query(
        `INSERT INTO arii_assessment_cycles
           (institution_id, assessment_id, cycle_type, cycle_number, anchor_date, reminder_date,
            window_opens_at, window_closes_at, status, methodology_version, timezone)
         VALUES ($1, $2, 'BASELINE', 0, CURRENT_DATE, CURRENT_DATE + 75,
                 NOW() - INTERVAL '1 day', NOW() + INTERVAL '14 days', 'COMPLETED', $3, 'Asia/Kolkata')
         RETURNING id`,
        [instAId, asmAId, versionLabel]
      )
    ).rows[0].id;

    await query(
      `INSERT INTO arii_assessment_cycles
         (institution_id, assessment_id, baseline_cycle_id, previous_cycle_id, cycle_type, cycle_number,
          anchor_date, reminder_date, window_opens_at, window_closes_at, status, methodology_version, timezone)
       VALUES ($1, $2, $3, $3, 'Q1', 1, CURRENT_DATE, CURRENT_DATE + 75,
               NOW() + INTERVAL '75 days', NOW() + INTERVAL '104 days', 'SCHEDULED', $4, 'Asia/Kolkata')`,
      [instAId, asmAId, cycleAId, versionLabel]
    );

    cycleBId = (
      await query(
        `INSERT INTO arii_assessment_cycles
           (institution_id, assessment_id, cycle_type, cycle_number, anchor_date, reminder_date,
            window_opens_at, window_closes_at, status, methodology_version, timezone)
         VALUES ($1, $2, 'BASELINE', 0, CURRENT_DATE, CURRENT_DATE + 75,
                 NOW() - INTERVAL '1 day', NOW() + INTERVAL '14 days', 'COMPLETED', $3, 'Asia/Kolkata')
         RETURNING id`,
        [instBId, asmBId, versionLabel]
      )
    ).rows[0].id;

    const secret = getJwtSecret();
    adminAToken = jwt.sign(
      {
        id: adminAId,
        email: `alpha.admin.${hex}@test.edu`,
        name: 'Alpha Admin',
        role: 'INSTITUTION_ADMIN',
        institutionId: instAId,
        assessmentId: asmAId,
        engine: 'arui',
        productCode: 'arui',
      },
      secret,
      { expiresIn: '2h' }
    );
    adminBToken = jwt.sign(
      {
        id: adminBId,
        email: `beta.admin.${hex}@test.edu`,
        name: 'Beta Admin',
        role: 'INSTITUTION_ADMIN',
        institutionId: instBId,
        assessmentId: asmBId,
        engine: 'arui',
        productCode: 'arui',
      },
      secret,
      { expiresIn: '2h' }
    );
    assessorToken = jwt.sign(
      {
        id: assessorId,
        email: `xt.assessor.${hex}@test.edu`,
        name: 'CrossTenant Assessor',
        role: 'ASSESSOR',
        institutionId: null,
        assessmentId: null,
        engine: 'arui',
        productCode: 'arui',
      },
      secret,
      { expiresIn: '2h' }
    );
    superAdminToken = jwt.sign(
      {
        id: superAdminId,
        email: `xt.super.${hex}@test.edu`,
        name: 'CrossTenant SuperAdmin',
        role: 'SUPER_ADMIN',
        institutionId: null,
        assessmentId: null,
        engine: 'arui',
        productCode: 'arui',
      },
      secret,
      { expiresIn: '2h' }
    );
    noInstAdminToken = jwt.sign(
      {
        id: noInstAdminId,
        email: `xt.noinst.${hex}@test.edu`,
        name: 'Unassigned Inst Admin',
        role: 'INSTITUTION_ADMIN',
        institutionId: null,
        assessmentId: null,
        engine: 'arui',
        productCode: 'arui',
      },
      secret,
      { expiresIn: '2h' }
    );
  });

  after(async () => {
    for (const instId of cleanupInstIds) {
      await query(`DELETE FROM audit_logs WHERE institution_id = $1`, [instId]).catch(() => {});
      await query(`DELETE FROM arii_cycle_notifications WHERE institution_id = $1`, [instId]).catch(() => {});
      await query(`DELETE FROM arii_assessment_cycles WHERE institution_id = $1`, [instId]).catch(() => {});
      await query(`DELETE FROM assessments WHERE institution_id = $1`, [instId]).catch(() => {});
      await query(`DELETE FROM engine_entitlements WHERE institution_id = $1`, [instId]).catch(() => {});
    }
    for (const uId of cleanupUserIds) {
      await query(`DELETE FROM users WHERE id = $1`, [uId]).catch(() => {});
    }
    for (const instId of cleanupInstIds) {
      await query(`DELETE FROM institutions WHERE id = $1`, [instId]).catch(() => {});
    }
    await pool.end().catch(() => {});
  });

  it('rejects Institution A requesting Institution B assessmentId and vice versa with HTTP 403', async () => {
    const { server, baseUrl } = await startTestServer();
    try {
      // A -> B on /cycles must return 403 (never silently fallback to A)
      const aToB = await apiGet(baseUrl, `/arii/cycles?assessmentId=${asmBId}`, adminAToken);
      assert.equal(aToB.status, 403, `Expected 403 for Inst A -> Inst B assessmentId, got ${aToB.status}`);
      assert.match(String(aToB.data?.error || ''), /forbidden|cross-tenant/i);
      assert.equal(aToB.data?.cycles, undefined);

      // B -> A on /cycles must return 403 (never silently fallback to B)
      const bToA = await apiGet(baseUrl, `/arii/cycles?assessmentId=${asmAId}`, adminBToken);
      assert.equal(bToA.status, 403, `Expected 403 for Inst B -> Inst A assessmentId, got ${bToA.status}`);
      assert.match(String(bToA.data?.error || ''), /forbidden|cross-tenant/i);
      assert.equal(bToA.data?.cycles, undefined);

      // A -> B even when passing own institutionId alongside foreign assessmentId -> 403
      const aToBWithOwnInst = await apiGet(
        baseUrl,
        `/arii/cycles?assessmentId=${asmBId}&institutionId=${instAId}`,
        adminAToken
      );
      assert.equal(aToBWithOwnInst.status, 403);

      // A -> B and B -> A on /continuity-report?assessmentId=... -> 403
      const repAToB = await apiGet(baseUrl, `/arii/continuity-report?assessmentId=${asmBId}`, adminAToken);
      assert.equal(repAToB.status, 403);
      const repBToA = await apiGet(baseUrl, `/arii/continuity-report?assessmentId=${asmAId}`, adminBToken);
      assert.equal(repBToA.status, 403);

      // A -> B and B -> A on /cycles/:id/adaptive-probes -> 403
      const probesAToB = await apiGet(baseUrl, `/arii/cycles/${cycleBId}/adaptive-probes`, adminAToken);
      assert.equal(probesAToB.status, 403);
      const probesBToA = await apiGet(baseUrl, `/arii/cycles/${cycleAId}/adaptive-probes`, adminBToken);
      assert.equal(probesBToA.status, 403);
    } finally {
      server.close();
    }
  });

  it('preserves valid institution-owned cycle and continuity access', async () => {
    const { server, baseUrl } = await startTestServer();
    try {
      // Institution A own assessmentId -> 200 and only A cycles
      const aOwn = await apiGet(baseUrl, `/arii/cycles?assessmentId=${asmAId}`, adminAToken);
      assert.equal(aOwn.status, 200);
      assert.ok(Array.isArray(aOwn.data?.cycles) && aOwn.data.cycles.length >= 2);
      assert.ok(aOwn.data.cycles.some((c: any) => c.id === cycleAId));
      assert.ok(aOwn.data.cycles.every((c: any) => c.assessment_id === asmAId));

      // Institution B own assessmentId -> 200 and only B cycles
      const bOwn = await apiGet(baseUrl, `/arii/cycles?assessmentId=${asmBId}`, adminBToken);
      assert.equal(bOwn.status, 200);
      assert.ok(Array.isArray(bOwn.data?.cycles) && bOwn.data.cycles.length >= 1);
      assert.ok(bOwn.data.cycles.some((c: any) => c.id === cycleBId));
      assert.ok(bOwn.data.cycles.every((c: any) => c.assessment_id === asmBId));

      // Omitting assessmentId returns authenticated institution's cycles
      const aNoParam = await apiGet(baseUrl, `/arii/cycles`, adminAToken);
      assert.equal(aNoParam.status, 200);
      assert.ok(aNoParam.data.cycles.every((c: any) => c.assessment_id === asmAId));

      // Spoofed ?institutionId without assessmentId stays scoped to caller's own institution
      const bSpoofInst = await apiGet(baseUrl, `/arii/cycles?institutionId=${instAId}`, adminBToken);
      assert.equal(bSpoofInst.status, 200);
      assert.ok(bSpoofInst.data.cycles.every((c: any) => c.assessment_id === asmBId));

      // Continuity report succeeds for own assessment
      const repA = await apiGet(baseUrl, `/arii/continuity-report?assessmentId=${asmAId}`, adminAToken);
      assert.equal(repA.status, 200);
      assert.equal(repA.data.institutionId, instAId);
      assert.equal(repA.data.assessmentId, asmAId);

      const repB = await apiGet(baseUrl, `/arii/continuity-report?assessmentId=${asmBId}`, adminBToken);
      assert.equal(repB.status, 200);
      assert.equal(repB.data.institutionId, instBId);
      assert.equal(repB.data.assessmentId, asmBId);
    } finally {
      server.close();
    }
  });

  it('rejects malformed or missing assessmentId cleanly and enforces consistency for privileged roles', async () => {
    const { server, baseUrl } = await startTestServer();
    try {
      const badUuid = await apiGet(baseUrl, `/arii/cycles?assessmentId=not-a-uuid`, adminAToken);
      assert.equal(badUuid.status, 400);

      const missingUuid = await apiGet(
        baseUrl,
        `/arii/cycles?assessmentId=00000000-0000-4000-8000-000000009999`,
        adminAToken
      );
      assert.equal(missingUuid.status, 404);

      const badReportUuid = await apiGet(baseUrl, `/arii/continuity-report?assessmentId=invalid`, adminAToken);
      assert.equal(badReportUuid.status, 400);

      // Privileged assessor and super admin can inspect either assessment by assessmentId
      const assessorA = await apiGet(baseUrl, `/arii/cycles?assessmentId=${asmAId}`, assessorToken);
      assert.equal(assessorA.status, 200);
      assert.ok(assessorA.data.cycles.some((c: any) => c.id === cycleAId));
      assert.ok(assessorA.data.cycles.every((c: any) => c.assessment_id === asmAId));

      const superB = await apiGet(baseUrl, `/arii/cycles?assessmentId=${asmBId}`, superAdminToken);
      assert.equal(superB.status, 200);
      assert.ok(superB.data.cycles.some((c: any) => c.id === cycleBId));
      assert.ok(superB.data.cycles.every((c: any) => c.assessment_id === asmBId));

      // Unassigned institution admin without institutionId must get 403 even with assessmentId
      const noInstCycles = await apiGet(baseUrl, `/arii/cycles?assessmentId=${asmAId}`, noInstAdminToken);
      assert.equal(noInstCycles.status, 403);

      // Even privileged callers get 403 if supplied institutionId conflicts with assessmentId owner
      const mismatchedPair = await apiGet(
        baseUrl,
        `/arii/cycles?assessmentId=${asmBId}&institutionId=${instAId}`,
        assessorToken
      );
      assert.equal(mismatchedPair.status, 403);
    } finally {
      server.close();
    }
  });
});
