import { describe, it, before, after } from 'node:test';
import assert from 'node:assert';
import crypto from 'node:crypto';
import { query } from '../db/index.js';
import { calculateScoreRun } from '../modules/scoring/engine.js';
import { buildAssessmentReportPayload } from '../modules/reports/payload.js';

describe('Task 6: Unanswered Responses, Coverage Rules & Stale Evidence Treatment', () => {

  before(async () => {
    await query(`DELETE FROM institutions WHERE slug LIKE 'test-task6-%' OR slug IN ('test-unanswered-inst', 'coverage-test-inst', 'stale-ev-inst')`);
  });

  after(async () => {
    await query(`DELETE FROM institutions WHERE slug LIKE 'test-task6-%' OR slug IN ('test-unanswered-inst', 'coverage-test-inst', 'stale-ev-inst')`);
  });

  it('1. Genuinely unanswered questions produce unscored/not assessed metric states', async () => {
    const aruiVerRes = await query(`SELECT id, version FROM methodology_versions WHERE product_code = 'arui' AND is_active = true LIMIT 1`);
    assert.ok(aruiVerRes.rows.length > 0, 'Active ARUI methodology version must exist');
    const versionId = aruiVerRes.rows[0].id;
    const slug = `test-task6-unans-${crypto.randomBytes(4).toString('hex')}`;

    const instRes = await query(
      `INSERT INTO institutions (name, slug, country, state, district)
       VALUES ('Integration Test University Unanswered', $1, 'India', 'Delhi', 'New Delhi')
       RETURNING id`,
      [slug]
    );
    const instId = instRes.rows[0].id;

    const assessRes = await query(
      `INSERT INTO assessments (product_code, institution_id, methodology_version_id, title, status, stage, scope_domains_json)
       VALUES ('arui', $1, $2, 'Unanswered & Coverage Test Assessment', 'ASSESSOR_REVIEW', 'evaluation', $3::jsonb)
       RETURNING id`,
      [instId, versionId, JSON.stringify(['D01', 'D02', 'D03'])]
    );
    const assessmentId = assessRes.rows[0].id;

    // Leave questions for D01-I01 in unanswered state, and DO NOT insert metric_assessments for D01-I02
    await query(
      `INSERT INTO assessment_responses (assessment_id, prompt_id, state, notes)
       VALUES ($1, 'D01-I01', 'not_answered', 'Intentionally unanswered test response')`,
      [assessmentId]
    );

    // Insert D01-I01 with null maturity, and omit D01-I02 completely
    await query(
      `INSERT INTO metric_assessments (assessment_id, metric_full_code, domain_code, maturity, implementation, outcomes, is_na, score)
       VALUES ($1, 'D01-I01', 'D01', NULL, NULL, NULL, false, NULL)`,
      [assessmentId]
    );

    // Insert scored row for D01-I03
    await query(
      `INSERT INTO metric_assessments (assessment_id, metric_full_code, domain_code, maturity, implementation, outcomes, is_na, score)
       VALUES ($1, 'D01-I03', 'D01', 3, 3, 3, false, NULL)`,
      [assessmentId]
    );

    // Run calculation
    const calc = await calculateScoreRun(assessmentId, versionId, { enforceEvidenceGuard: true });

    // Verify D01-I01 (null maturity)
    assert.strictEqual(calc.metricResults['D01-I01'].maturity, null);
    assert.strictEqual(calc.metricResults['D01-I01'].score, null);
    assert.strictEqual(calc.metricResults['D01-I01'].isNa, false);

    // Verify D01-I02 (omitted metric)
    assert.strictEqual(calc.metricResults['D01-I02'].maturity, null);
    assert.strictEqual(calc.metricResults['D01-I02'].score, null);

    // Verify D01-I03 (scored metric)
    assert.ok(calc.metricResults['D01-I03'].score !== null);
    assert.strictEqual(calc.metricResults['D01-I03'].maturity, 3);

    // Verify Report Payload Assurance Labels
    const payload = await buildAssessmentReportPayload(assessmentId);
    const appendix = payload.metricAuditAppendix || payload.report?.metricAuditAppendix || [];
    const d01I01Audit = appendix.find((m: any) => m.metricCode === 'D01-I01');
    const d01I02Audit = appendix.find((m: any) => m.metricCode === 'D01-I02');
    const d01I03Audit = appendix.find((m: any) => m.metricCode === 'D01-I03');

    assert.ok(d01I01Audit, 'D01-I01 must exist in metric audit appendix');
    assert.ok(d01I02Audit, 'D01-I02 must exist in metric audit appendix');
    assert.ok(d01I03Audit, 'D01-I03 must exist in metric audit appendix');

    assert.strictEqual(d01I01Audit.assessorStatus, 'not assessed');
    assert.strictEqual(d01I01Audit.status, 'Not Assessed');
    assert.strictEqual(d01I02Audit.assessorStatus, 'not assessed');
    assert.strictEqual(d01I02Audit.status, 'Not Assessed');
    assert.strictEqual(d01I03Audit.assessorStatus, 'scored');
  });

  it('2. Missing domain coverage withholds overall score under approved rules', async () => {
    const aruiVerRes = await query(`SELECT id FROM methodology_versions WHERE product_code = 'arui' AND is_active = true LIMIT 1`);
    const versionId = aruiVerRes.rows[0].id;
    const slug = `test-task6-cover-${crypto.randomBytes(4).toString('hex')}`;

    const instRes = await query(
      `INSERT INTO institutions (name, slug, country, state, district)
       VALUES ('Coverage Test Institution', $1, 'India', 'Maharashtra', 'Mumbai')
       RETURNING id`,
      [slug]
    );
    const instId = instRes.rows[0].id;

    const assessRes = await query(
      `INSERT INTO assessments (product_code, institution_id, methodology_version_id, title, status, stage, scope_domains_json)
       VALUES ('arui', $1, $2, 'Incomplete 10/11 Domain Coverage Test', 'ASSESSOR_REVIEW', 'evaluation', $3::jsonb)
       RETURNING id`,
      [instId, versionId, JSON.stringify(['D01','D02','D03','D04','D05','D06','D07','D08','D09','D10'])]
    );
    const assessmentId = assessRes.rows[0].id;

    // Score metrics in domains D01..D10, but completely omit D11
    for (let d = 1; d <= 10; d++) {
      const dCode = `D${String(d).padStart(2, '0')}`;
      await query(
        `INSERT INTO metric_assessments (assessment_id, metric_full_code, domain_code, maturity, implementation, outcomes, is_na, score)
         VALUES ($1, $2, $3, 3, 3, NULL, false, NULL)`,
        [assessmentId, `${dCode}-I01`, dCode]
      );
    }

    const calc = await calculateScoreRun(assessmentId, versionId, { enforceEvidenceGuard: true });

    // D11 was not assessed
    assert.strictEqual(calc.domainResults['D11'].assessed, false);
    assert.strictEqual(calc.domainResults['D11'].domainScore, null);
    assert.strictEqual(calc.assessedDomainsCount, 10);
    assert.strictEqual(calc.isPartial, true);
    // Overall score must be strictly withheld (null) when 11-domain coverage is incomplete
    assert.strictEqual(calc.overallScore, null);

    // Payload verification
    const payload = await buildAssessmentReportPayload(assessmentId);
    assert.strictEqual(payload.report.kind, 'preliminary');
    assert.strictEqual(payload.report.isPartial, true);
    assert.strictEqual(payload.executiveSummary.overallIndex, null);
  });

  it('3. Stale evidence treatment caps defensible maturity and reduces actual score', async () => {
    const ecriVerRes = await query(`SELECT id FROM methodology_versions WHERE product_code = 'ecri' AND is_active = true LIMIT 1`);
    assert.ok(ecriVerRes.rows.length > 0, 'Active ECRI methodology version must exist');
    const versionId = ecriVerRes.rows[0].id;
    const slug = `test-task6-stale-${crypto.randomBytes(4).toString('hex')}`;

    const instRes = await query(
      `INSERT INTO institutions (name, slug, country, state, district)
       VALUES ('Stale Evidence University', $1, 'India', 'Karnataka', 'Bengaluru')
       RETURNING id`,
      [slug]
    );
    const instId = instRes.rows[0].id;

    const assessRes = await query(
      `INSERT INTO assessments (product_code, institution_id, methodology_version_id, title, status, stage, scope_domains_json)
       VALUES ('ecri', $1, $2, 'Stale Evidence Scoring Test', 'ASSESSOR_REVIEW', 'evaluation', $3::jsonb)
       RETURNING id`,
      [instId, versionId, JSON.stringify(['D01'])]
    );
    const assessmentId = assessRes.rows[0].id;

    // Fetch or create an assessor user for foreign key constraint
    const userRes = await query(`SELECT id FROM users LIMIT 1`);
    let assessorId = userRes.rows[0]?.id;
    if (!assessorId) {
      const u = await query(
        `INSERT INTO users (email, password_hash, name, role)
         VALUES ('test-assessor@example.com', 'dummyhash', 'Test Assessor', 'LEAD_AUDITOR')
         RETURNING id`
      );
      assessorId = u.rows[0].id;
    }

    // 1. Submit claim claiming high maturity (Level 5) for D01-I01
    await query(
      `INSERT INTO metric_assessments (assessment_id, metric_full_code, domain_code, maturity, implementation, outcomes, is_na, score)
       VALUES ($1, 'D01-I01', 'D01', 5, 4, NULL, false, NULL)`,
      [assessmentId]
    );

    // 2. Upload stale evidence (>24 months old, expired)
    const evRes = await query(
      `INSERT INTO evidence_items (assessment_id, title, file_name, file_path, file_size, mime_type, file_hash, evidence_level, status, period_covered)
       VALUES ($1, 'Historical Strategy 2021', 'old_strategy_2021.pdf', 'uploads/evidence/old_strategy_2021.pdf', 1024, 'application/pdf', 'dummyhash123', 'E3', 'REVIEWED', '2021-2022')
       RETURNING id`,
      [assessmentId]
    );
    const evidenceId = evRes.rows[0].id;

    // Link evidence to D01-I01
    await query(
      `INSERT INTO evidence_metric_links (evidence_id, metric_full_code, is_primary)
       VALUES ($1, 'D01-I01', true)`,
      [evidenceId]
    );

    // Review evidence with expired temporal validity status
    await query(
      `INSERT INTO evidence_reviews (evidence_id, assessor_id, level, authenticity_status, temporal_validity_status, comments)
       VALUES ($1, $2, 'E3', 'verified', 'expired', 'Stale artifact older than 24 months')`,
      [evidenceId, assessorId]
    );

    // 3. Calculate score under evidence guard
    const guarded = await calculateScoreRun(assessmentId, versionId, { enforceEvidenceGuard: true });
    // 4. Calculate score with evidence guard bypassed (unguarded)
    const unguarded = await calculateScoreRun(assessmentId, versionId, { enforceEvidenceGuard: false });

    // Assertions on actual scoring path
    const guardedMetric = guarded.metricResults['D01-I01'];
    const unguardedMetric = unguarded.metricResults['D01-I01'];

    assert.ok(guarded.flags.includes('EVIDENCE_STALE'), 'Must include EVIDENCE_STALE flag');
    assert.strictEqual(guardedMetric.defensibleMaturity, 2, 'Stale evidence must cap defensible maturity at Level 2');
    assert.ok(guardedMetric.score !== null, 'Guarded metric must have a score');
    assert.ok(unguardedMetric.score !== null, 'Unguarded metric must have a score');

    // The guarded score with maturity capped at 2 MUST be strictly lower than the unguarded score with maturity 5
    assert.ok(
      guardedMetric.score < unguardedMetric.score,
      `Guarded score (${guardedMetric.score}) must be lower than unguarded score (${unguardedMetric.score}) due to stale evidence cap`
    );

    // Verify report payload
    const payload = await buildAssessmentReportPayload(assessmentId);
    assert.strictEqual(payload.executiveSummary.evidenceConfidence, 'preliminary', 'Stale evidence cannot achieve corroborated confidence');
    assert.strictEqual(payload.publicProfile.verificationStatus, 'Preliminary Self-Assessment');
  });
});
