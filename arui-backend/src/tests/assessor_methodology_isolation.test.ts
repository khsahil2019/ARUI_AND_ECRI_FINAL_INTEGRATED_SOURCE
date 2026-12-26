import { before, describe, it, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import app from '../server.js';
import { query } from '../db/index.js';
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

describe('Assessor API Methodology Isolation (ARII, ECRI, IIRA)', () => {
  const cleanupInstIds: string[] = [];
  const cleanupUserIds: string[] = [];

  before(async () => {
    await migrate();
    await seed();
  });

  after(async () => {
    for (const uId of cleanupUserIds) {
      await query(`DELETE FROM users WHERE id = $1`, [uId]).catch(() => {});
    }
    for (const iId of cleanupInstIds) {
      await query(`DELETE FROM institutions WHERE id = $1`, [iId]).catch(() => {});
    }
  });

  it('isolates ARII, ECRI, and IIRA assessments in assessor overview, domains, metrics, responses, context, and score runs with zero duplicates', async () => {
    const { server, baseUrl } = await startTestServer();
    try {
      const mvRows = (
        await query(
          `SELECT id, product_code, version FROM methodology_versions WHERE is_active = true`,
        )
      ).rows;
      const aruiMv = mvRows.find((r: any) => r.product_code === 'arui');
      const ecriMv = mvRows.find((r: any) => r.product_code === 'ecri');
      const iiraMv = mvRows.find((r: any) => r.product_code === 'iira');

      assert.ok(aruiMv?.id && ecriMv?.id && iiraMv?.id, 'All 3 active methodologies must be seeded');

      const suffix = `${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
      const instId = (
        await query(
          `INSERT INTO institutions (name, slug, country, state, district)
           VALUES ($1, $2, 'India', 'Karnataka', 'Bengaluru Urban') RETURNING id`,
          [`Assessor Iso Univ ${suffix}`, `assessor-iso-${suffix}`],
        )
      ).rows[0].id;
      cleanupInstIds.push(instId);

      const passHash = await bcrypt.hash('AssessorIso#2026!', 6);
      const assessorId = (
        await query(
          `INSERT INTO users (institution_id, email, password_hash, name, role)
           VALUES (NULL, $1, $2, 'Iso Lead Assessor', 'ASSESSOR') RETURNING id`,
          [`assessor.iso.${suffix}@test.org`, passHash],
        )
      ).rows[0].id;
      cleanupUserIds.push(assessorId);

      await query(
        `INSERT INTO engine_entitlements (institution_id, product_code, status, cycle, activated_at)
         VALUES ($1, 'arui', 'ACTIVE', '2026-2027', NOW()),
                ($1, 'ecri', 'ACTIVE', '2026-2027', NOW()),
                ($1, 'iira', 'ACTIVE', '2026-2027', NOW())`,
        [instId],
      );

      const aruiAsmId = (
        await query(
          `INSERT INTO assessments (product_code, institution_id, methodology_version_id, title, status, stage)
           VALUES ('arui', $1, $2, 'ARII Assessor Iso', 'ASSESSOR_REVIEW', 'assessor_review') RETURNING id`,
          [instId, aruiMv.id],
        )
      ).rows[0].id;

      const ecriAsmId = (
        await query(
          `INSERT INTO assessments (product_code, institution_id, methodology_version_id, title, status, stage)
           VALUES ('ecri', $1, $2, 'ECRI Assessor Iso', 'ASSESSOR_REVIEW', 'assessor_review') RETURNING id`,
          [instId, ecriMv.id],
        )
      ).rows[0].id;

      const iiraAsmId = (
        await query(
          `INSERT INTO assessments (product_code, institution_id, methodology_version_id, title, status, stage, scope_domains_json)
           VALUES ('iira', $1, $2, 'IIRA Assessor Iso', 'ASSESSOR_REVIEW', 'assessor_review', '["D1","D2","D3","D4","D5","D6","D7","D8","D9","D10","D11"]'::jsonb) RETURNING id`,
          [instId, iiraMv.id],
        )
      ).rows[0].id;

      const assessorToken = jwt.sign(
        { id: assessorId, email: `assessor.iso.${suffix}@test.org`, role: 'ASSESSOR' },
        getJwtSecret(),
      );
      const authHeaders = { Authorization: `Bearer ${assessorToken}` };

      // -----------------------------------------------------------------------
      // 1. ARII Independent Verification (11 Domains, 143 Metrics, 63 Questions)
      // -----------------------------------------------------------------------
      const aruiOvRes = await fetch(`${baseUrl}/assessor/assessments/${aruiAsmId}`, { headers: authHeaders });
      assert.equal(aruiOvRes.status, 200);
      const aruiOv = (await aruiOvRes.json()) as any;
      assert.equal(aruiOv.methodologyVersion, aruiMv.version);
      assert.equal(aruiOv.methodologyVersionId, aruiMv.id);
      assert.equal(aruiOv.counts.metricsTotal, 143, `ARII metricsTotal must be 143, got ${aruiOv.counts.metricsTotal}`);
      assert.equal(aruiOv.applicability.length, 11, 'ARII applicability must have exactly 11 domains (no duplicates)');
      assert.equal(
        new Set(aruiOv.applicability.map((d: any) => d.domainCode)).size,
        11,
        'ARII domainCodes must be unique',
      );
      assert.equal(aruiOv.applicability[0].domainName, 'Institutional Strategy, Foresight & AI Direction');
      assert.equal(
        aruiOv.applicability.some((d: any) => /Employer Demand|Industry Intelligence/i.test(d.domainName)),
        false,
        'ARII applicability must never contain ECRI or IIRA domain names',
      );

      const aruiMetRes = await fetch(`${baseUrl}/assessor/assessments/${aruiAsmId}/metrics`, { headers: authHeaders });
      assert.equal(aruiMetRes.status, 200);
      const aruiMetrics = (await aruiMetRes.json()) as any[];
      assert.equal(aruiMetrics.length, 143, `ARII /metrics must return exactly 143 unique metrics, got ${aruiMetrics.length}`);
      assert.equal(new Set(aruiMetrics.map((m) => m.metricId)).size, 143, 'ARII metricIds must have zero duplicates');
      assert.ok(aruiMetrics.every((m) => m.methodologyVersionId === aruiMv.id));
      assert.equal(aruiMetrics.find((m) => m.metricId === 'D01-I01')?.metricName, 'Strategic AI Integration');
      assert.equal(
        aruiMetrics.some((m) => m.metricName === 'Employer Demand Coverage' || m.metricId.startsWith('MET-')),
        false,
        'ARII metrics must never include ECRI or IIRA metrics',
      );

      const aruiCtxRes = await fetch(`${baseUrl}/assessor/assessments/${aruiAsmId}/context`, { headers: authHeaders });
      assert.equal(aruiCtxRes.status, 200);
      const aruiCtx = (await aruiCtxRes.json()) as any[];
      assert.equal(aruiCtx.length, 11, 'ARII context must return exactly 11 domains');
      assert.equal(new Set(aruiCtx.map((c) => c.domainCode)).size, 11);
      assert.equal(aruiCtx[0].methodologyVersionId, aruiMv.id);
      assert.equal(aruiCtx[0].domainName, 'Institutional Strategy, Foresight & AI Direction');

      const aruiRespRes = await fetch(`${baseUrl}/assessor/assessments/${aruiAsmId}/responses`, { headers: authHeaders });
      assert.equal(aruiRespRes.status, 200);
      const aruiResps = (await aruiRespRes.json()) as any[];
      assert.equal(aruiResps.length, 63, 'ARII response review must return exactly 63 ARII questions');

      // Scoring calculation preservation + cross-engine rejection on ARII
      const badAruiMetric = await fetch(`${baseUrl}/assessor/assessments/${aruiAsmId}/metrics/MET-D1-C1`, {
        method: 'PATCH',
        headers: { ...authHeaders, 'Content-Type': 'application/json' },
        body: JSON.stringify({ maturity: 4, implementation: 3 }),
      });
      assert.equal(badAruiMetric.status, 400, 'Foreign IIRA metric code must be rejected on ARII assessment');

      const scoreAruiRes = await fetch(`${baseUrl}/assessor/assessments/${aruiAsmId}/metrics/D01-I01`, {
        method: 'PATCH',
        headers: { ...authHeaders, 'Content-Type': 'application/json' },
        body: JSON.stringify({ maturity: 4, implementation: 3, outcome: 4, rationale: 'Verified ARII calculation' }),
      });
      assert.equal(scoreAruiRes.status, 200);
      const scoreAruiBody = (await scoreAruiRes.json()) as any;
      // ARII D01-I01 hasOutcome=true: 100 * (0.45*4 + 0.30*3 + 0.25*4) / 5 = 74
      assert.equal(scoreAruiBody.score, 74, 'ARII outcome-weighted scoring formula must be preserved');

      const aruiRunRes = await fetch(`${baseUrl}/assessor/assessments/${aruiAsmId}/score-runs`, {
        method: 'POST',
        headers: { ...authHeaders, 'Content-Type': 'application/json' },
        body: JSON.stringify({ enforceEvidenceGuard: false }),
      });
      assert.equal(aruiRunRes.status, 201);
      const aruiRun = (await aruiRunRes.json()) as any;
      assert.equal(Object.keys(aruiRun.calculation.domainResults).length, 11);
      assert.equal(aruiRun.calculation.domainResults['D01'].domainScore, 74);

      // -----------------------------------------------------------------------
      // 2. ECRI Independent Verification (11 Dimensions, 132 Metrics, 153 Questions)
      // -----------------------------------------------------------------------
      const ecriOvRes = await fetch(`${baseUrl}/assessor/assessments/${ecriAsmId}`, { headers: authHeaders });
      assert.equal(ecriOvRes.status, 200);
      const ecriOv = (await ecriOvRes.json()) as any;
      assert.equal(ecriOv.methodologyVersion, ecriMv.version);
      assert.equal(ecriOv.counts.metricsTotal, 132, `ECRI metricsTotal must be 132, got ${ecriOv.counts.metricsTotal}`);
      assert.equal(ecriOv.applicability.length, 11, 'ECRI applicability must have exactly 11 dimensions');
      assert.equal(new Set(ecriOv.applicability.map((d: any) => d.domainCode)).size, 11);
      assert.equal(ecriOv.applicability[0].domainName, 'Employer Demand Intelligence');
      assert.equal(
        ecriOv.applicability.some((d: any) => /AI Direction|Industry Intelligence/i.test(d.domainName)),
        false,
        'ECRI applicability must never contain ARII or IIRA domain names',
      );

      const ecriMetRes = await fetch(`${baseUrl}/assessor/assessments/${ecriAsmId}/metrics`, { headers: authHeaders });
      assert.equal(ecriMetRes.status, 200);
      const ecriMetrics = (await ecriMetRes.json()) as any[];
      assert.equal(ecriMetrics.length, 132, `ECRI /metrics must return exactly 132 unique metrics, got ${ecriMetrics.length}`);
      assert.equal(new Set(ecriMetrics.map((m) => m.metricId)).size, 132, 'ECRI metricIds must have zero duplicates');
      assert.ok(ecriMetrics.every((m) => m.methodologyVersionId === ecriMv.id));
      assert.equal(ecriMetrics.find((m) => m.metricId === 'D01-I01')?.metricName, 'Employer Demand Coverage');
      assert.equal(
        ecriMetrics.some((m) => m.metricName === 'Strategic AI Integration' || m.metricId.startsWith('MET-')),
        false,
        'ECRI metrics must never include ARII or IIRA metrics',
      );

      const ecriCtxRes = await fetch(`${baseUrl}/assessor/assessments/${ecriAsmId}/context`, { headers: authHeaders });
      assert.equal(ecriCtxRes.status, 200);
      const ecriCtx = (await ecriCtxRes.json()) as any[];
      assert.equal(ecriCtx.length, 11);
      assert.equal(ecriCtx[0].methodologyVersionId, ecriMv.id);
      assert.equal(ecriCtx[0].domainName, 'Employer Demand Intelligence');

      const ecriRespRes = await fetch(`${baseUrl}/assessor/assessments/${ecriAsmId}/responses`, { headers: authHeaders });
      assert.equal(ecriRespRes.status, 200);
      const ecriResps = (await ecriRespRes.json()) as any[];
      assert.equal(ecriResps.length, 153, 'ECRI response review must return exactly 153 ECRI questions');

      // ARII-only metric code D02-I14 rejected on ECRI
      const badEcriMetric = await fetch(`${baseUrl}/assessor/assessments/${ecriAsmId}/metrics/D02-I14`, {
        method: 'PATCH',
        headers: { ...authHeaders, 'Content-Type': 'application/json' },
        body: JSON.stringify({ maturity: 4, implementation: 4 }),
      });
      assert.equal(badEcriMetric.status, 400, 'ARII-only D02-I14 must be rejected on ECRI assessment');

      const scoreEcriRes = await fetch(`${baseUrl}/assessor/assessments/${ecriAsmId}/metrics/D01-I01`, {
        method: 'PATCH',
        headers: { ...authHeaders, 'Content-Type': 'application/json' },
        body: JSON.stringify({ maturity: 4, implementation: 4, rationale: 'Verified ECRI calculation' }),
      });
      assert.equal(scoreEcriRes.status, 200);
      const scoreEcriBody = (await scoreEcriRes.json()) as any;
      // ECRI D01-I01 hasOutcome=false: 100 * (0.60*4 + 0.40*4) / 5 = 80
      assert.equal(scoreEcriBody.score, 80, 'ECRI metric scoring formula must be preserved');

      const ecriRunRes = await fetch(`${baseUrl}/assessor/assessments/${ecriAsmId}/score-runs`, {
        method: 'POST',
        headers: { ...authHeaders, 'Content-Type': 'application/json' },
        body: JSON.stringify({ enforceEvidenceGuard: false }),
      });
      assert.equal(ecriRunRes.status, 201);
      const ecriRun = (await ecriRunRes.json()) as any;
      assert.equal(Object.keys(ecriRun.calculation.domainResults).length, 11);
      assert.equal(ecriRun.calculation.domainResults['D01'].domainScore, 80);

      // -----------------------------------------------------------------------
      // 3. IIRA Independent Verification (11 Dimensions D1..D11, 55 Metrics, 65 Questions)
      // -----------------------------------------------------------------------
      const iiraOvRes = await fetch(`${baseUrl}/assessor/assessments/${iiraAsmId}`, { headers: authHeaders });
      assert.equal(iiraOvRes.status, 200);
      const iiraOv = (await iiraOvRes.json()) as any;
      assert.equal(iiraOv.methodologyVersion, iiraMv.version);
      assert.equal(iiraOv.counts.metricsTotal, 55, `IIRA metricsTotal must be 55, got ${iiraOv.counts.metricsTotal}`);
      assert.equal(iiraOv.applicability.length, 11, 'IIRA applicability must have exactly 11 dimensions');
      assert.equal(new Set(iiraOv.applicability.map((d: any) => d.domainCode)).size, 11);
      assert.equal(iiraOv.applicability[0].domainCode, 'D1');
      assert.equal(iiraOv.applicability[0].domainName, 'Industry Intelligence & Foresight');

      const iiraMetRes = await fetch(`${baseUrl}/assessor/assessments/${iiraAsmId}/metrics`, { headers: authHeaders });
      assert.equal(iiraMetRes.status, 200);
      const iiraMetrics = (await iiraMetRes.json()) as any[];
      assert.equal(iiraMetrics.length, 55, `IIRA /metrics must return exactly 55 unique metrics, got ${iiraMetrics.length}`);
      assert.equal(new Set(iiraMetrics.map((m) => m.metricId)).size, 55, 'IIRA metricIds must have zero duplicates');
      assert.ok(iiraMetrics.every((m) => m.methodologyVersionId === iiraMv.id));
      assert.equal(iiraMetrics[0].metricId, 'MET-D1-C1');
      assert.equal(iiraMetrics[0].metricName, 'Industry Landscape Awareness');
      assert.equal(
        iiraMetrics.some((m) => /^D0\d-I/.test(m.metricId)),
        false,
        'IIRA metrics must never contain ARII/ECRI D0x-Iyy metric IDs',
      );

      const iiraCtxRes = await fetch(`${baseUrl}/assessor/assessments/${iiraAsmId}/context`, { headers: authHeaders });
      assert.equal(iiraCtxRes.status, 200);
      const iiraCtx = (await iiraCtxRes.json()) as any[];
      assert.equal(iiraCtx.length, 11);
      assert.equal(iiraCtx[0].methodologyVersionId, iiraMv.id);
      assert.equal(iiraCtx[0].domainCode, 'D1');
      assert.equal(iiraCtx[0].domainName, 'Industry Intelligence & Foresight');

      const iiraRespRes = await fetch(`${baseUrl}/assessor/assessments/${iiraAsmId}/responses`, { headers: authHeaders });
      assert.equal(iiraRespRes.status, 200);
      const iiraResps = (await iiraRespRes.json()) as any[];
      assert.equal(iiraResps.length, 65, 'IIRA response review must return exactly 65 IIRA questions');

      // ARII/ECRI metric code rejected on IIRA
      const badIiraMetric = await fetch(`${baseUrl}/assessor/assessments/${iiraAsmId}/metrics/D01-I01`, {
        method: 'PATCH',
        headers: { ...authHeaders, 'Content-Type': 'application/json' },
        body: JSON.stringify({ maturity: 4, implementation: 4 }),
      });
      assert.equal(badIiraMetric.status, 400, 'Foreign ARII/ECRI metric D01-I01 must be rejected on IIRA assessment');

      const scoreIiraRes = await fetch(`${baseUrl}/assessor/assessments/${iiraAsmId}/metrics/MET-D1-C1`, {
        method: 'PATCH',
        headers: { ...authHeaders, 'Content-Type': 'application/json' },
        body: JSON.stringify({ maturity: 5, implementation: 4, rationale: 'Verified IIRA calculation' }),
      });
      assert.equal(scoreIiraRes.status, 200);
      const scoreIiraBody = (await scoreIiraRes.json()) as any;
      assert.equal(scoreIiraBody.item.domain_code, 'D1', 'IIRA MET-D1-C1 must map to domain_code D1 (never MET)');
      // hasOutcome=false: 100 * (0.60*5 + 0.40*4) / 5 = 92
      assert.equal(scoreIiraBody.score, 92);

      const iiraRunRes = await fetch(`${baseUrl}/assessor/assessments/${iiraAsmId}/score-runs`, {
        method: 'POST',
        headers: { ...authHeaders, 'Content-Type': 'application/json' },
        body: JSON.stringify({ enforceEvidenceGuard: false }),
      });
      assert.equal(iiraRunRes.status, 201);

      const iiraRunsList = (await (await fetch(`${baseUrl}/assessor/assessments/${iiraAsmId}/score-runs`, { headers: authHeaders })).json()) as any[];
      assert.equal(iiraRunsList.length, 1);
      assert.deepEqual(iiraRunsList[0].scope, ['D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8', 'D9', 'D10', 'D11']);

      // -----------------------------------------------------------------------
      // 4. Assessor Queue & 404 Non-existent Assessment Safety (No unfiltered dumps!)
      // -----------------------------------------------------------------------
      const qRes = await fetch(`${baseUrl}/assessor/queue`, { headers: authHeaders });
      assert.equal(qRes.status, 200);
      const queue = (await qRes.json()) as any[];
      const qArui = queue.find((x) => x.assessmentId === aruiAsmId);
      const qEcri = queue.find((x) => x.assessmentId === ecriAsmId);
      const qIira = queue.find((x) => x.assessmentId === iiraAsmId);
      assert.equal(qArui?.methodologyVersion, aruiMv.version);
      assert.equal(qEcri?.methodologyVersion, ecriMv.version);
      assert.equal(qIira?.methodologyVersion, iiraMv.version);
      assert.equal(qIira?.domainsInScope[0], 'D1');

      const missingId = '00000000-0000-0000-0000-000000000000';
      for (const ep of ['', '/metrics', '/context', '/responses', '/score-runs']) {
        const missRes = await fetch(`${baseUrl}/assessor/assessments/${missingId}${ep}`, { headers: authHeaders });
        assert.equal(missRes.status, 404, `Missing assessment GET /assessor/assessments/:id${ep} must return 404`);
      }
    } finally {
      await new Promise((r) => server.close(r));
    }
  });
});
