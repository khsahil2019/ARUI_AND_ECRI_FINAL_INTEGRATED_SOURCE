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

  it('4. Assessment that is both partial and provisional is classified as provisional with score withheld everywhere', async () => {
    const aruiVerRes = await query(`SELECT id FROM methodology_versions WHERE product_code = 'arui' AND is_active = true LIMIT 1`);
    const versionId = aruiVerRes.rows[0].id;
    const slug = `test-task6-part-prov-${crypto.randomBytes(4).toString('hex')}`;

    const instRes = await query(
      `INSERT INTO institutions (name, slug, country, state, district)
       VALUES ('Partial & Provisional University', $1, 'India', 'Tamil Nadu', 'Chennai')
       RETURNING id`,
      [slug]
    );
    const instId = instRes.rows[0].id;

    // Partial: only D01 and D02 scoped
    const assessRes = await query(
      `INSERT INTO assessments (product_code, institution_id, methodology_version_id, title, status, stage, scope_domains_json)
       VALUES ('arui', $1, $2, 'Partial & Provisional Test Assessment', 'ASSESSOR_REVIEW', 'evaluation', $3::jsonb)
       RETURNING id`,
      [instId, versionId, JSON.stringify(['D01', 'D02'])]
    );
    const assessmentId = assessRes.rows[0].id;

    // Insert scored metrics for D01 and D02
    await query(
      `INSERT INTO metric_assessments (assessment_id, metric_full_code, domain_code, maturity, implementation, outcomes, is_na, score)
       VALUES ($1, 'D01-I01', 'D01', 4, 4, 4, false, NULL),
              ($1, 'D02-I01', 'D02', 3, 3, 3, false, NULL)`,
      [assessmentId]
    );

    // Insert material contradiction / reconciliation mismatch to trigger provisional status
    await query(
      `INSERT INTO reconciliation_records (assessment_id, metric_code, reconciliation_status, institution_claim, extracted_values)
       VALUES ($1, 'D01-I01', 'UNRECONCILED', 'Claimed 95% metric compliance', '{"numerator": 10, "denominator": 100}'::jsonb)`,
      [assessmentId]
    );

    const calc = await calculateScoreRun(assessmentId, versionId, { enforceEvidenceGuard: true });

    // Assert calculation level flags
    assert.strictEqual(calc.isPartial, true, 'Assessment must be flagged as partial');
    assert.strictEqual(calc.isProvisional, true, 'Assessment must be flagged as provisional');
    assert.strictEqual(calc.overallScore, null, 'Calculation overallScore must be strictly withheld (null)');

    // Assert report payload consistency
    const payload = await buildAssessmentReportPayload(assessmentId);

    // CRITICAL: When both partial and provisional, report.kind must be 'provisional', NEVER 'preliminary' or 'final'
    assert.strictEqual(payload.report.kind, 'provisional', 'Report kind must be provisional when both partial and provisional');
    assert.strictEqual(payload.report.isProvisional, true, 'report.isProvisional must be true');
    assert.strictEqual(payload.report.isPartial, true, 'report.isPartial must be true');
    assert.strictEqual(payload.executiveSummary.isProvisional, true, 'executiveSummary.isProvisional must be true');
    assert.strictEqual(payload.publicProfile.verificationStatus, 'Withheld Pending Resolution', 'Verification status must be Withheld Pending Resolution');

    // Overall score must be strictly null across all payload sections
    assert.strictEqual(payload.executiveSummary.overallScore, null, 'executiveSummary.overallScore must be null');
    assert.strictEqual(payload.executiveSummary.overallIndex, null, 'executiveSummary.overallIndex must be null');
    assert.strictEqual(payload.publicProfile.overallScore, null, 'publicProfile.overallScore must be null');
    assert.strictEqual(payload.overall.domainScore, null, 'overall.domainScore must be null');

    // Badges must be strictly withheld on provisional assessments
    assert.strictEqual(payload.badges.length, 0, 'No badges can be awarded on provisional assessments');
    assert.strictEqual(payload.publicProfile.badges.length, 0, 'publicProfile.badges must be empty');
  });

  it('5. Unvalidated outcome denominators trigger provisional status and withhold overall score', async () => {
    const aruiVerRes = await query(`SELECT id FROM methodology_versions WHERE product_code = 'arui' AND is_active = true LIMIT 1`);
    const versionId = aruiVerRes.rows[0].id;
    const slug = `test-task6-denom-${crypto.randomBytes(4).toString('hex')}`;

    const instRes = await query(
      `INSERT INTO institutions (name, slug, country, state, district)
       VALUES ('Outcome Denominator Test University', $1, 'India', 'Telangana', 'Hyderabad')
       RETURNING id`,
      [slug]
    );
    const instId = instRes.rows[0].id;

    // Comprehensive 11 domains
    const assessRes = await query(
      `INSERT INTO assessments (product_code, institution_id, methodology_version_id, title, status, stage, scope_domains_json)
       VALUES ('arui', $1, $2, 'Denominator Validation Test Assessment', 'ASSESSOR_REVIEW', 'evaluation', $3::jsonb)
       RETURNING id`,
      [instId, versionId, JSON.stringify(Array.from({ length: 11 }, (_, i) => `D${String(i + 1).padStart(2, '0')}`))]
    );
    const assessmentId = assessRes.rows[0].id;

    // Insert scored metrics across all 11 domains
    for (let d = 1; d <= 11; d++) {
      const dCode = `D${String(d).padStart(2, '0')}`;
      await query(
        `INSERT INTO metric_assessments (assessment_id, metric_full_code, domain_code, maturity, implementation, outcomes, is_na, score)
         VALUES ($1, $2, $3, 4, 4, 4, false, NULL)`,
        [assessmentId, `${dCode}-I01`, dCode]
      );
    }

    // Flag unvalidated outcome denominator via anti_gaming_flags
    await query(
      `INSERT INTO anti_gaming_flags (assessment_id, rule_code, severity, message, metric_full_code)
       VALUES ($1, 'AG-DENOMINATOR', 'WARNING', 'Outcome denominator unverified for graduating cohort', 'D01-I01')`,
      [assessmentId]
    );

    const calc = await calculateScoreRun(assessmentId, versionId, { enforceEvidenceGuard: true });

    // Assert calculation level flags
    assert.strictEqual(calc.isPartial, false, 'Assessment has all 11 domains assessed');
    assert.strictEqual(calc.isProvisional, true, 'Assessment must be flagged as provisional due to unvalidated denominator');
    assert.ok(calc.flags.includes('OUTCOME_DENOMINATOR_UNVALIDATED'), 'Flags must contain OUTCOME_DENOMINATOR_UNVALIDATED');
    assert.strictEqual(calc.overallScore, null, 'Calculation overallScore must be withheld on unvalidated denominator');

    // Assert report payload consistency
    const payload = await buildAssessmentReportPayload(assessmentId);
    assert.strictEqual(payload.report.kind, 'provisional', 'Report kind must be provisional');
    assert.strictEqual(payload.report.isProvisional, true, 'report.isProvisional must be true');
    assert.strictEqual(payload.executiveSummary.isProvisional, true, 'executiveSummary.isProvisional must be true');
    assert.strictEqual(payload.publicProfile.verificationStatus, 'Withheld Pending Resolution', 'Verification status must be Withheld Pending Resolution');

    assert.strictEqual(payload.executiveSummary.overallScore, null, 'executiveSummary.overallScore must be null');
    assert.strictEqual(payload.executiveSummary.overallIndex, null, 'executiveSummary.overallIndex must be null');
    assert.strictEqual(payload.publicProfile.overallScore, null, 'publicProfile.overallScore must be null');
    assert.strictEqual(payload.overall.domainScore, null, 'overall.domainScore must be null');
  });

  it('6. Badges are strictly prohibited on provisional/partial assessments and awarded only on final release', async () => {
    const aruiVerRes = await query(`SELECT id FROM methodology_versions WHERE product_code = 'arui' AND is_active = true LIMIT 1`);
    const versionId = aruiVerRes.rows[0].id;
    const slug = `test-task6-badge-${crypto.randomBytes(4).toString('hex')}`;

    // Ensure an active ARUI badge definition exists
    await query(
      `INSERT INTO badge_definitions (product_code, code, name, meaning, difficulty, criteria_json, award_rule, is_active)
       VALUES ('arui', 'ARUI_BENCHMARK_EXCELLENCE', 'ARUI Benchmark Excellence', 'Verified comprehensive benchmark capability', 'Gold', '{"minOverallScore": 20}'::jsonb, 'Overall score >= 20', true)
       ON CONFLICT (product_code, code) DO NOTHING`
    );

    const instRes = await query(
      `INSERT INTO institutions (name, slug, country, state, district)
       VALUES ('Badge Testing University', $1, 'India', 'Karnataka', 'Bengaluru')
       RETURNING id`,
      [slug]
    );
    const instId = instRes.rows[0].id;

    // Full 11 domains, scored metrics across all domains
    const assessRes = await query(
      `INSERT INTO assessments (product_code, institution_id, methodology_version_id, title, status, stage, scope_domains_json)
       VALUES ('arui', $1, $2, 'Comprehensive Final Assessment with Badges', 'ASSESSOR_REVIEW', 'evaluation', $3::jsonb)
       RETURNING id`,
      [instId, versionId, JSON.stringify(Array.from({ length: 11 }, (_, i) => `D${String(i + 1).padStart(2, '0')}`))]
    );
    const assessmentId = assessRes.rows[0].id;

    for (let d = 1; d <= 11; d++) {
      const dCode = `D${String(d).padStart(2, '0')}`;
      await query(
        `INSERT INTO metric_assessments (assessment_id, metric_full_code, domain_code, maturity, implementation, outcomes, is_na, score)
         VALUES ($1, $2, $3, 3, 3, 3, false, NULL)`,
        [assessmentId, `${dCode}-I01`, dCode]
      );
    }

    // Baseline Clean Run -> Final Report
    const calcClean = await calculateScoreRun(assessmentId, versionId, { enforceEvidenceGuard: true });
    assert.strictEqual(calcClean.isPartial, false);
    assert.strictEqual(calcClean.isProvisional, false);
    assert.ok(calcClean.overallScore !== null && calcClean.overallScore >= 20, `Clean score was ${calcClean.overallScore}`);

    const payloadClean = await buildAssessmentReportPayload(assessmentId);
    assert.strictEqual(payloadClean.report.kind, 'final');
    assert.strictEqual(payloadClean.report.isProvisional, false);
    assert.ok(payloadClean.badges.length > 0, 'Final clean assessment with qualifying score must earn badges');

    // Now insert a provisional trigger (unresolved contradiction) into the same assessment
    await query(
      `INSERT INTO anti_gaming_flags (assessment_id, rule_code, severity, message, metric_full_code)
       VALUES ($1, 'AG-CONTRADICTION', 'HIGH', 'Material contradiction in reporting', 'D01-I01')`,
      [assessmentId]
    );

    const calcProvisional = await calculateScoreRun(assessmentId, versionId, { enforceEvidenceGuard: true });
    assert.strictEqual(calcProvisional.isProvisional, true);
    assert.strictEqual(calcProvisional.overallScore, null);

    const payloadProvisional = await buildAssessmentReportPayload(assessmentId);
    assert.strictEqual(payloadProvisional.report.kind, 'provisional');
    assert.strictEqual(payloadProvisional.report.isProvisional, true);
    assert.strictEqual(payloadProvisional.badges.length, 0, 'Provisional assessment must NOT be awarded any badges');
    assert.strictEqual(payloadProvisional.publicProfile.badges.length, 0, 'publicProfile.badges must be empty on provisional assessment');
  });

  it('7. Complete, non-provisional assessment with null overall score fails closed to preliminary and is never labelled final', async () => {
    const aruiVerRes = await query(`SELECT id FROM methodology_versions WHERE product_code = 'arui' AND is_active = true LIMIT 1`);
    assert.ok(aruiVerRes.rows.length > 0, 'Active ARUI methodology version must exist');
    const versionId = aruiVerRes.rows[0].id;
    const slug = `test-task6-failclosed-${crypto.randomBytes(4).toString('hex')}`;

    const instRes = await query(
      `INSERT INTO institutions (name, slug, country, state, district)
       VALUES ('Fail-Closed Complete University', $1, 'India', 'Uttar Pradesh', 'Lucknow')
       RETURNING id`,
      [slug]
    );
    const instId = instRes.rows[0].id;

    // Assessment with all 11 domains in scope (complete scope)
    const all11Domains = Array.from({ length: 11 }, (_, i) => `D${String(i + 1).padStart(2, '0')}`);
    const assessRes = await query(
      `INSERT INTO assessments (product_code, institution_id, methodology_version_id, title, status, stage, scope_domains_json)
       VALUES ('arui', $1, $2, 'Complete Scope Assessment Without Overall Score', 'ASSESSOR_REVIEW', 'evaluation', $3::jsonb)
       RETURNING id`,
      [instId, versionId, JSON.stringify(all11Domains)]
    );
    const assessmentId = assessRes.rows[0].id;

    // All 11 domains assessed with valid inputs -> complete coverage (isPartial = false, isProvisional = false)
    for (let d = 1; d <= 11; d++) {
      const dCode = `D${String(d).padStart(2, '0')}`;
      await query(
        `INSERT INTO metric_assessments (assessment_id, metric_full_code, domain_code, maturity, implementation, outcomes, is_na, score)
         VALUES ($1, $2, $3, 3, 3, 3, false, NULL)`,
        [assessmentId, `${dCode}-I01`, dCode]
      );
    }

    const calcClean = await calculateScoreRun(assessmentId, versionId, { enforceEvidenceGuard: true });
    assert.strictEqual(calcClean.isPartial, false, 'All 11 domains must be assessed (isPartial must be false)');
    assert.strictEqual(calcClean.isProvisional, false, 'No contradictions or flags (isProvisional must be false)');
    assert.ok(calcClean.overallScore !== null && calcClean.overallScore > 0, 'Clean assessment produces numeric score');

    // Test the fail-closed edge case: Complete, non-provisional assessment with calculation.overallScore === null
    const payload = await buildAssessmentReportPayload(assessmentId, {
      calculationOverride: { overallScore: null }
    });

    // CRITICAL REQUIREMENT: Must fail closed to 'preliminary' and NEVER be labelled 'final'
    assert.strictEqual(payload.report.kind, 'preliminary', "Report kind must fail closed to 'preliminary'");
    assert.notStrictEqual(payload.report.kind, 'final', "Report kind must NEVER be 'final'");
    assert.strictEqual(payload.report.isPartial, false, 'Report isPartial remains false (11 domains evaluated)');
    assert.strictEqual(payload.report.isProvisional, false, 'Report isProvisional remains false');

    // Status banner must reflect preliminary withheld status and never 'Final'
    assert.ok(payload.report.statusBanner.includes('Preliminary'), `Status banner must indicate Preliminary: ${payload.report.statusBanner}`);
    assert.ok(!payload.report.statusBanner.startsWith('Final'), `Status banner must not claim Final: ${payload.report.statusBanner}`);

    // Verification status must be preliminary self-assessment, never corroborated
    assert.strictEqual(payload.publicProfile.verificationStatus, 'Preliminary Self-Assessment');
    assert.notStrictEqual(payload.publicProfile.verificationStatus, 'Evidence Corroborated');

    // Score fields must remain strictly null everywhere
    assert.strictEqual(payload.executiveSummary.overallScore, null);
    assert.strictEqual(payload.executiveSummary.overallIndex, null);
    assert.strictEqual(payload.publicProfile.overallScore, null);
    assert.strictEqual(payload.overall.domainScore, null);

    // Badges must be strictly empty (never awarded when overall score is null)
    assert.strictEqual(payload.badges.length, 0, 'Badges must be withheld when overall score is null');
    assert.strictEqual(payload.publicProfile.badges.length, 0, 'Public profile badges must be withheld');
  });
});

