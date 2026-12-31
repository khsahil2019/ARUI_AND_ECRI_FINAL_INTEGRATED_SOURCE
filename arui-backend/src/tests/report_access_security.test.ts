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

let server: http.Server;
let baseUrl = '';

const createdInstIds: string[] = [];
const createdUserEmails: string[] = [];

const NINE_REPORT_REQUESTS = [
  { name: '01-executive-pdf', path: (id: string) => `/api/v1/assessments/${id}/reports/executive.pdf`, kind: 'pdf' },
  { name: '01-executive-html', path: (id: string) => `/api/v1/assessments/${id}/reports/executive?format=html`, kind: 'html' },
  { name: '02-diagnostic-pdf', path: (id: string) => `/api/v1/assessments/${id}/reports/diagnostic.pdf`, kind: 'pdf' },
  { name: '02-diagnostic-html', path: (id: string) => `/api/v1/assessments/${id}/reports/diagnostic?format=html`, kind: 'html' },
  { name: '03-board-pdf', path: (id: string) => `/api/v1/assessments/${id}/reports/board.pdf`, kind: 'pdf' },
  { name: '03-board-html', path: (id: string) => `/api/v1/assessments/${id}/reports/board?format=html`, kind: 'html' },
  { name: '04-dossier-pdf', path: (id: string) => `/api/v1/assessments/${id}/reports/dossier.pdf`, kind: 'pdf' },
  { name: '04-dossier-html', path: (id: string) => `/api/v1/assessments/${id}/reports/dossier?format=html`, kind: 'html' },
  { name: '05-transformation-pdf', path: (id: string) => `/api/v1/assessments/${id}/reports/transformation.pdf`, kind: 'pdf' },
  { name: '05-transformation-html', path: (id: string) => `/api/v1/assessments/${id}/reports/transformation?format=html`, kind: 'html' },
  { name: '06-roadmap-pdf', path: (id: string) => `/api/v1/assessments/${id}/reports/roadmap.pdf`, kind: 'pdf' },
  { name: '06-roadmap-html', path: (id: string) => `/api/v1/assessments/${id}/transformation/roadmap.html`, kind: 'html' },
  { name: '07-parents-pdf', path: (id: string) => `/api/v1/assessments/${id}/audience/parents.pdf`, kind: 'pdf' },
  { name: '07-parents-html', path: (id: string) => `/api/v1/assessments/${id}/audience/parents.html`, kind: 'html' },
  { name: '08-students-pdf', path: (id: string) => `/api/v1/assessments/${id}/audience/students.pdf`, kind: 'pdf' },
  { name: '08-students-html', path: (id: string) => `/api/v1/assessments/${id}/audience/students.html`, kind: 'html' },
  { name: '09-employers-pdf', path: (id: string) => `/api/v1/assessments/${id}/audience/employers.pdf`, kind: 'pdf' },
  { name: '09-employers-html', path: (id: string) => `/api/v1/assessments/${id}/audience/employers.html`, kind: 'html' },
] as const;

const EXTRA_PRIVATE_ENDPOINTS = [
  (id: string) => `/api/v1/assessments/${id}/report`,
  (id: string) => `/api/v1/assessments/${id}/report/payload`,
  (id: string) => `/api/v1/reports/${id}/pdf`,
  (id: string) => `/api/v1/assessments/${id}/reports/public-profile?format=html`,
  (id: string) => `/api/v1/assessments/${id}/reports/profile?format=html`,
  (id: string) => `/api/v1/assessments/${id}/continuity-report`,
  (id: string) => `/api/v1/assessments/${id}/transformation/delta`,
];

async function reqRaw(path: string, headers: Record<string, string> = {}) {
  const res = await fetch(`${baseUrl}${path}`, { headers });
  const buf = Buffer.from(await res.arrayBuffer());
  return { status: res.status, headers: res.headers, buf, text: buf.toString('utf8') };
}

describe('Report Access Authentication & Multi-Tenant Authorization Security', () => {
  let instAName = '';
  let instBName = '';
  let instAId = '';
  let instBId = '';
  let asmAId = '';
  let asmBId = '';
  let ecriAsmAId = '';
  let tokenA = '';
  let tokenB = '';
  let assessorToken = '';
  let auditorToken = '';
  let superAdminToken = '';
  let contributorToken = '';
  let nullInstToken = '';
  let ecriTokenA = '';

  before(async () => {
    await migrate();
    const mvArui = await query(
      `SELECT id FROM methodology_versions WHERE product_code = 'arui' AND is_active = true LIMIT 1`
    );
    const mvEcri = await query(
      `SELECT id FROM methodology_versions WHERE product_code = 'ecri' AND is_active = true LIMIT 1`
    );
    assert.ok(mvArui.rows.length > 0 && mvEcri.rows.length > 0, 'Active methodologies required');
    const aruiVerId = mvArui.rows[0].id;
    const ecriVerId = mvEcri.rows[0].id;

    const suffix = `${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
    instAName = `ReportSec Alpha University ${suffix}`;
    instBName = `ReportSec Beta University ${suffix}`;

    const iA = await query(
      `INSERT INTO institutions (name, slug, country, state, district)
       VALUES ($1, $2, 'India', 'Delhi', 'New Delhi') RETURNING id`,
      [instAName, `reportsec-a-${suffix}`]
    );
    instAId = iA.rows[0].id;
    createdInstIds.push(instAId);

    const iB = await query(
      `INSERT INTO institutions (name, slug, country, state, district)
       VALUES ($1, $2, 'India', 'Maharashtra', 'Mumbai') RETURNING id`,
      [instBName, `reportsec-b-${suffix}`]
    );
    instBId = iB.rows[0].id;
    createdInstIds.push(instBId);

    const hash = await bcrypt.hash('StrongReport#2026!', 6);
    const emailA = `rep.alpha.${suffix}@repsec.edu`;
    const emailB = `rep.beta.${suffix}@repsec.edu`;
    const emailAss = `rep.ass.${suffix}@repsec.edu`;
    const emailAud = `rep.aud.${suffix}@repsec.edu`;
    const emailSup = `rep.sup.${suffix}@repsec.edu`;
    const emailCon = `rep.con.${suffix}@repsec.edu`;
    createdUserEmails.push(emailA, emailB, emailAss, emailAud, emailSup, emailCon);

    const uA = await query(
      `INSERT INTO users (institution_id, email, password_hash, name, role)
       VALUES ($1, $2, $3, 'Alpha Admin', 'INSTITUTION_ADMIN') RETURNING id`,
      [instAId, emailA, hash]
    );
    const uB = await query(
      `INSERT INTO users (institution_id, email, password_hash, name, role)
       VALUES ($1, $2, $3, 'Beta Admin', 'INSTITUTION_ADMIN') RETURNING id`,
      [instBId, emailB, hash]
    );
    const uAss = await query(
      `INSERT INTO users (institution_id, email, password_hash, name, role)
       VALUES (NULL, $1, $2, 'Assessor RepSec', 'ASSESSOR') RETURNING id`,
      [emailAss, hash]
    );
    const uAud = await query(
      `INSERT INTO users (institution_id, email, password_hash, name, role)
       VALUES (NULL, $1, $2, 'Auditor RepSec', 'LEAD_AUDITOR') RETURNING id`,
      [emailAud, hash]
    );
    const uSup = await query(
      `INSERT INTO users (institution_id, email, password_hash, name, role)
       VALUES (NULL, $1, $2, 'Super Admin RepSec', 'SUPER_ADMIN') RETURNING id`,
      [emailSup, hash]
    );
    const uCon = await query(
      `INSERT INTO users (institution_id, email, password_hash, name, role)
       VALUES ($1, $2, $3, 'Contributor RepSec', 'CONTRIBUTOR') RETURNING id`,
      [instAId, emailCon, hash]
    );

    // Grant A active ARUI only (NOT_PROVISIONED on ECRI); B active ARUI
    await query(
      `INSERT INTO engine_entitlements (institution_id, product_code, status, cycle, activated_at)
       VALUES
         ($1, 'arui', 'ACTIVE', '2026-2027', NOW()),
         ($1, 'ecri', 'NOT_PROVISIONED', '2026-2027', NULL),
         ($2, 'arui', 'ACTIVE', '2026-2027', NOW())`,
      [instAId, instBId]
    );

    const aA = await query(
      `INSERT INTO assessments (product_code, institution_id, methodology_version_id, title, status, stage)
       VALUES ('arui', $1, $2, 'Alpha Private Assessment', 'ASSESSOR_REVIEW', 'results') RETURNING id`,
      [instAId, aruiVerId]
    );
    asmAId = aA.rows[0].id;

    const aB = await query(
      `INSERT INTO assessments (product_code, institution_id, methodology_version_id, title, status, stage)
       VALUES ('arui', $1, $2, 'Beta Private Assessment', 'ASSESSOR_REVIEW', 'results') RETURNING id`,
      [instBId, aruiVerId]
    );
    asmBId = aB.rows[0].id;

    const aEcriA = await query(
      `INSERT INTO assessments (product_code, institution_id, methodology_version_id, title, status, stage)
       VALUES ('ecri', $1, $2, 'Alpha Unpurchased ECRI Assessment', 'DRAFT', 'profile') RETURNING id`,
      [instAId, ecriVerId]
    );
    ecriAsmAId = aEcriA.rows[0].id;

    // Seed one metric row and one private evidence file name to test both payload and leak checks
    await query(
      `INSERT INTO metric_assessments (assessment_id, metric_full_code, domain_code, maturity, implementation, outcomes, score)
       VALUES ($1, 'D01-I01', 'D01', 4, 4, 4, 80.00), ($2, 'D01-I01', 'D01', 2, 2, 2, 40.00)`,
      [asmAId, asmBId]
    );
    await query(
      `INSERT INTO evidence_items (assessment_id, title, file_name, file_path, evidence_level, status)
       VALUES ($1, 'Confidential Board Minute', 'secret_alpha_board_minutes.pdf', '/uploads/secret_alpha_board_minutes.pdf', 'E2', 'SUBMITTED')`,
      [asmAId]
    );

    const secret = getJwtSecret();
    tokenA = jwt.sign(
      { id: uA.rows[0].id, email: emailA, name: 'Alpha Admin', role: 'INSTITUTION_ADMIN', institutionId: instAId, assessmentId: asmAId, engine: 'arii', productCode: 'arii' },
      secret,
      { expiresIn: '1h' }
    );
    tokenB = jwt.sign(
      { id: uB.rows[0].id, email: emailB, name: 'Beta Admin', role: 'INSTITUTION_ADMIN', institutionId: instBId, assessmentId: asmBId, engine: 'arii', productCode: 'arii' },
      secret,
      { expiresIn: '1h' }
    );
    assessorToken = jwt.sign(
      { id: uAss.rows[0].id, email: emailAss, name: 'Assessor RepSec', role: 'ASSESSOR', institutionId: null },
      secret,
      { expiresIn: '1h' }
    );
    auditorToken = jwt.sign(
      { id: uAud.rows[0].id, email: emailAud, name: 'Auditor RepSec', role: 'LEAD_AUDITOR', institutionId: null },
      secret,
      { expiresIn: '1h' }
    );
    superAdminToken = jwt.sign(
      { id: uSup.rows[0].id, email: emailSup, name: 'Super Admin RepSec', role: 'SUPER_ADMIN', institutionId: null },
      secret,
      { expiresIn: '1h' }
    );
    contributorToken = jwt.sign(
      { id: uCon.rows[0].id, email: emailCon, name: 'Contributor RepSec', role: 'CONTRIBUTOR', institutionId: instAId },
      secret,
      { expiresIn: '1h' }
    );
    nullInstToken = jwt.sign(
      { id: uA.rows[0].id, email: emailA, name: 'Null Inst Admin', role: 'INSTITUTION_ADMIN', institutionId: null },
      secret,
      { expiresIn: '1h' }
    );
    ecriTokenA = jwt.sign(
      { id: uA.rows[0].id, email: emailA, name: 'Alpha ECRI', role: 'INSTITUTION_ADMIN', institutionId: instAId, engine: 'ecri', productCode: 'ecri' },
      secret,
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

  it('1. Rejects unauthenticated, invalid, expired, and malformed credentials with HTTP 401 across ALL 9 report types and private routes (including guessed UUIDs)', async () => {
    const secret = getJwtSecret();
    const expiredJwt = jwt.sign(
      { id: 'expired-id', role: 'INSTITUTION_ADMIN', institutionId: instAId },
      secret,
      { expiresIn: '-10s' }
    );
    const wrongSigJwt = jwt.sign(
      { id: 'forged-id', role: 'SUPER_ADMIN', institutionId: instAId },
      'wrong-signing-secret-must-be-rejected'
    );
    const missingRoleJwt = jwt.sign({ id: 'missing-role', institutionId: instAId }, secret);

    const guessedUuid = '00000000-0000-4000-8000-000000000099';
    const targetIds = [asmAId, asmBId, guessedUuid, 'not-a-uuid'];

    for (const rpt of NINE_REPORT_REQUESTS) {
      for (const id of targetIds) {
        const resNoAuth = await reqRaw(rpt.path(id));
        assert.equal(resNoAuth.status, 401, `${rpt.name} (${id}) without auth must return 401, got ${resNoAuth.status}`);
      }

      const resInvalidBearer = await reqRaw(rpt.path(asmAId), { Authorization: 'Bearer not.a.real.jwt' });
      assert.equal(resInvalidBearer.status, 401, `${rpt.name} with forged Bearer token must return 401`);

      const resWrongSig = await reqRaw(rpt.path(asmAId), { Authorization: `Bearer ${wrongSigJwt}` });
      assert.equal(resWrongSig.status, 401, `${rpt.name} with wrong JWT secret must return 401`);

      const resExpired = await reqRaw(rpt.path(asmAId), { Authorization: `Bearer ${expiredJwt}` });
      assert.equal(resExpired.status, 401, `${rpt.name} with expired JWT must return 401`);

      const resBadScheme = await reqRaw(rpt.path(asmAId), { Authorization: `Basic dXNlcjpwYXNz` });
      assert.equal(resBadScheme.status, 401, `${rpt.name} with Basic auth must return 401`);

      const resMissingRole = await reqRaw(rpt.path(asmAId), { Authorization: `Bearer ${missingRoleJwt}` });
      assert.equal(resMissingRole.status, 401, `${rpt.name} missing role claim must return 401`);

      const resInvalidCookie = await reqRaw(rpt.path(asmAId), { Cookie: 'arii_token=forged.cookie.jwt' });
      assert.equal(resInvalidCookie.status, 401, `${rpt.name} with invalid session cookie must return 401`);
    }

    for (const buildExtra of EXTRA_PRIVATE_ENDPOINTS) {
      for (const id of [asmAId, guessedUuid]) {
        const resNoAuth = await reqRaw(buildExtra(id));
        assert.equal(resNoAuth.status, 401, `${buildExtra(id)} without auth must return 401, got ${resNoAuth.status}`);

        const resBadQuery = await reqRaw(`${buildExtra(id)}${buildExtra(id).includes('?') ? '&' : '?'}token=tampered`);
        assert.equal(resBadQuery.status, 401, `${buildExtra(id)} with tampered ?token must return 401`);
      }
    }
  });

  it('2. Allows authorized institution owners (via Bearer JWT or Cookie session) & reviewers across ALL 9 report types without cross-tenant leakage', async () => {
    // Verify Institution A gets all 9 report types via Bearer token
    for (const rpt of NINE_REPORT_REQUESTS) {
      const res = await reqRaw(rpt.path(asmAId), { Authorization: `Bearer ${tokenA}` });
      assert.equal(res.status, 200, `${rpt.name} must succeed for owner tokenA, got ${res.status}: ${res.text.slice(0, 200)}`);
      if (rpt.kind === 'pdf') {
        assert.equal(res.buf.subarray(0, 5).toString('ascii'), '%PDF-', `${rpt.name} must return valid PDF bytes`);
        assert.ok(res.buf.length > 1500, `${rpt.name} PDF buffer must be non-trivial`);
      } else {
        assert.ok(res.text.toLowerCase().includes('<html') || res.text.toLowerCase().includes('<!doctype'), `${rpt.name} must return HTML`);
        assert.ok(res.text.includes(instAName), `${rpt.name} HTML must render own institution name`);
        assert.ok(!res.text.includes(instBName), `${rpt.name} HTML must not contain other institution`);
      }
    }

    // Verify Cookie-based authenticated session works for private reports
    const resCookieExec = await reqRaw(`/api/v1/assessments/${asmAId}/reports/executive.pdf`, {
      Cookie: `arii_token=${encodeURIComponent(tokenA)}`,
    });
    assert.equal(resCookieExec.status, 200, 'Authenticated session cookie arii_token must work');
    assert.equal(resCookieExec.buf.subarray(0, 5).toString('ascii'), '%PDF-');

    // Verify ASSESSOR, LEAD_AUDITOR, and SUPER_ADMIN reviewer roles retain authorized report access
    for (const [label, reviewerTok] of [
      ['ASSESSOR', assessorToken],
      ['LEAD_AUDITOR', auditorToken],
      ['SUPER_ADMIN', superAdminToken],
    ] as const) {
      const resRev = await reqRaw(`/api/v1/assessments/${asmAId}/reports/executive.pdf`, {
        Authorization: `Bearer ${reviewerTok}`,
      });
      assert.equal(resRev.status, 200, `${label} must retain report access`);
      assert.equal(resRev.buf.subarray(0, 5).toString('ascii'), '%PDF-');
    }
  });

  it('3. Prevents cross-tenant report access, enforces role/engine permissions, and refuses guessed UUID exposure (403 / 404)', async () => {
    // Institution B trying to read ALL 9 report types + extra private routes for Institution A -> 403 Forbidden
    for (const rpt of NINE_REPORT_REQUESTS) {
      const cross = await reqRaw(rpt.path(asmAId), { Authorization: `Bearer ${tokenB}` });
      assert.equal(cross.status, 403, `Beta accessing Alpha ${rpt.name} must be rejected 403, got ${cross.status}`);
      assert.ok(!cross.text.includes(instAName), `403 response for ${rpt.name} must not leak Alpha institution name`);
    }
    for (const buildExtra of EXTRA_PRIVATE_ENDPOINTS) {
      const cross = await reqRaw(buildExtra(asmAId), { Authorization: `Bearer ${tokenB}` });
      assert.equal(cross.status, 403, `Beta accessing Alpha ${buildExtra(asmAId)} must be 403, got ${cross.status}`);
    }

    // Regression: INSTITUTION_ADMIN token missing institutionId must be denied 403 (never bypass!)
    const nullInstRes = await reqRaw(`/api/v1/assessments/${asmAId}/reports/executive.pdf`, {
      Authorization: `Bearer ${nullInstToken}`,
    });
    assert.equal(nullInstRes.status, 403, 'INSTITUTION_ADMIN without institutionId must return 403');

    // Non-report role (CONTRIBUTOR) must be denied 403 on private reports
    const contribRes = await reqRaw(`/api/v1/assessments/${asmAId}/reports/executive.pdf`, {
      Authorization: `Bearer ${contributorToken}`,
    });
    assert.equal(contribRes.status, 403, 'CONTRIBUTOR role must not access institutional reports (403)');

    // Cross-engine session (ECRI token accessing own institution ARUI report) -> 403 CROSS_ENGINE_ACCESS_DENIED
    const crossEngineRes = await reqRaw(`/api/v1/assessments/${asmAId}/reports/executive.pdf`, {
      Authorization: `Bearer ${ecriTokenA}`,
    });
    assert.equal(crossEngineRes.status, 403, 'ECRI token accessing ARUI report must return 403');

    // Unprovisioned engine scope -> 403 ENGINE_NOT_PROVISIONED
    const unpurchasedRes = await reqRaw(`/api/v1/assessments/${ecriAsmAId}/reports/executive.pdf`, {
      Authorization: `Bearer ${ecriTokenA}`,
    });
    assert.equal(unpurchasedRes.status, 403, 'NOT_PROVISIONED ECRI assessment must return 403');

    // Authenticated requests with non-existent guessed UUIDs or malformed IDs -> 404 (no data, no 500)
    const guessedUuid = '00000000-0000-4000-8000-000000000099';
    for (const badId of [guessedUuid, 'not-a-valid-uuid']) {
      const rOwner = await reqRaw(`/api/v1/assessments/${badId}/reports/executive.pdf`, {
        Authorization: `Bearer ${tokenA}`,
      });
      assert.equal(rOwner.status, 404, `Authenticated guessed/invalid ID (${badId}) must return 404, got ${rOwner.status}`);
      assert.ok(!rOwner.text.includes('Metropolitan Apex'), 'Must not fall back to demo institution on guessed ID');

      const rAdmin = await reqRaw(`/api/v1/assessments/${badId}/reports/executive.pdf`, {
        Authorization: `Bearer ${superAdminToken}`,
      });
      assert.equal(rAdmin.status, 404, `Reviewer guessed/invalid ID (${badId}) must return 404`);
    }
  });

  it('4. Keeps ONLY explicitly designated public institutional profile HTML accessible without authentication and returns 404 on guessed UUIDs', async () => {
    for (const pubPath of [
      `/api/v1/assessments/${asmAId}/profile/html`,
      `/api/v1/assessments/${asmAId}/public-profile`,
    ]) {
      const res = await reqRaw(pubPath);
      assert.equal(res.status, 200, `${pubPath} must remain publicly accessible without auth`);
      assert.ok(res.text.toLowerCase().includes('<!doctype html>'), `${pubPath} must return HTML document`);
      assert.ok(res.text.includes(instAName), `${pubPath} must show designated institution profile`);
      assert.ok(!res.text.includes('secret_alpha_board_minutes.pdf'), `${pubPath} must never expose private evidence files`);
    }

    // Guessed / non-existent / malformed UUIDs on public profile return 404 cleanly (never 500 or leaked defaults)
    for (const badPubPath of [
      `/api/v1/assessments/00000000-0000-4000-8000-000000000099/profile/html`,
      `/api/v1/assessments/00000000-0000-4000-8000-000000000099/public-profile`,
      `/api/v1/assessments/invalid-uuid-123/profile/html`,
      `/api/v1/assessments/invalid-uuid-123/public-profile`,
    ]) {
      const res = await reqRaw(badPubPath);
      assert.equal(res.status, 404, `${badPubPath} must return 404 cleanly, got ${res.status}`);
      assert.ok(!res.text.includes('Metropolitan Apex'), `${badPubPath} must not leak demo data`);
    }

    // Unified private endpoint remains protected even for 'public-profile' / 'profile' reportType slugs
    const unifiedPubNoAuth = await reqRaw(`/api/v1/assessments/${asmAId}/reports/public-profile?format=html`);
    assert.equal(unifiedPubNoAuth.status, 401, 'Unified /reports/public-profile must require auth');
  });
});
