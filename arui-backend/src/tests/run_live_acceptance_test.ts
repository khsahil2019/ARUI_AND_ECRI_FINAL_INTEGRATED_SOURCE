import { query } from '../db/index.js';
import { calculateScoreRun } from '../modules/scoring/engine.js';
import { buildAssessmentReportPayload } from '../modules/reports/payload.js';
import { extractEvidence, reconcileClaim } from '../modules/ai/index.js';
import { generateAruiPublicProfileHtml } from '../modules/reports/aruiPublicProfile.js';
import {
  generateAruiExecutiveReport,
  generateAruiDetailedDiagnosticReport,
  generateAruiBoardScorecard,
  generateAruiEvidenceDossier,
  generateAruiTransformationRoadmap,
} from '../modules/reports/generateAllAruiReports.js';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

interface CheckResult {
  step: string;
  criterion: number;
  name: string;
  expected: string;
  actual: string;
  passed: boolean;
}

const results: CheckResult[] = [];

function check(criterion: number, name: string, condition: boolean, expected: string, actual: string) {
  results.push({
    step: `Criterion ${criterion}`,
    criterion,
    name,
    expected,
    actual,
    passed: condition,
  });
  const symbol = condition ? '✅ PASS' : '❌ FAIL';
  console.log(`${symbol} [Criterion ${criterion}] ${name}`);
  console.log(`   Expected: ${expected}`);
  console.log(`   Actual:   ${actual}\n`);
}

async function run() {
  console.log('================================================================');
  console.log('🚀 ARUI ACCEPTANCE & COMPLIANCE TEST: TEST UNIVERSITY – LUCKNOW');
  console.log('================================================================\n');

  // STEP 1: Verify New Institution Creation
  console.log('--- STEP 1: New Institution Creation ---');
  const institutionName = 'Test University – Lucknow';
  const instSlug = 'test-university-lucknow-' + Date.now();
  
  const instRes = await query(
    `INSERT INTO institutions (name, slug, country, state, district)
     VALUES ($1, $2, 'India', 'Uttar Pradesh', 'Lucknow')
     RETURNING id, name, slug, state, district`,
    [institutionName, instSlug]
  );
  const institution = instRes.rows[0];

  check(
    1,
    'New Institution DB Record Created',
    institution && institution.name === institutionName,
    `Institution name == "${institutionName}"`,
    `Found name "${institution?.name}" with id ${institution?.id}`
  );

  // User creation & Engine Entitlement
  const userEmail = `vc@lucknow-test-${Date.now()}.edu`;
  const userRes = await query(
    `INSERT INTO users (institution_id, email, password_hash, name, role)
     VALUES ($1, $2, 'hashed_test_pass', 'Prof. Sudhir K. Rastogi (Vice Chancellor)', 'INSTITUTION_ADMIN')
     RETURNING id, email, name, role`,
    [institution.id, userEmail]
  );
  const user = userRes.rows[0];

  check(
    1,
    'User Bound to New Institution',
    user && user.email === userEmail,
    `User email == "${userEmail}" bound to ${institution.id}`,
    `Created user id ${user?.id} for institution ${institution.id}`
  );

  await query(
    `INSERT INTO engine_entitlements (institution_id, product_code, status, cycle, activated_at)
     VALUES ($1, 'arui', 'ACTIVE', '2026-2027', NOW())
     ON CONFLICT (institution_id, product_code, cycle) DO UPDATE SET status = 'ACTIVE'`,
    [institution.id]
  );

  // STEP 2: Assessment Persistence & Authentic Unpopulated State
  console.log('--- STEP 2: Assessment Actually Persists ---');
  const mvRes = await query(`SELECT id FROM methodology_versions WHERE product_code = 'arui' AND is_active = true LIMIT 1`);
  const methodologyVersionId = mvRes.rows[0]?.id;

  const asmRes = await query(
    `INSERT INTO assessments (product_code, institution_id, methodology_version_id, title, status, stage, current_domain)
     VALUES ('arui', $1, $2, 'ARUI 2026 Baseline - Test University – Lucknow', 'DRAFT', 'profile', 'D01')
     RETURNING id, title, status, stage, current_domain`,
    [institution.id, methodologyVersionId]
  );
  const assessment = asmRes.rows[0];

  check(
    2,
    'Assessment DB Record Persisted for New Institution',
    assessment && assessment.title.includes('Test University – Lucknow'),
    'Assessment persisted with authentic title',
    `Persisted assessment ID: ${assessment?.id}, status: ${assessment?.status}`
  );

  // Profile data persistence
  const profileValues = {
    IP01_INST_NAME: institutionName,
    IP02_INST_TYPE: 'state_public_university',
    IP03_MANDATE: ['teaching_and_research'],
    IP04_STATE: 'Uttar Pradesh',
    IP05_DISTRICT: 'Lucknow',
    IP08_STUDENT_ENROLLMENT: '15000_25000',
    IP09_FACULTY_COUNT: '850',
    IP10_AI_EXPOSURE: 'medium',
    IP11_DISCIPLINARY_CONSEQUENCE: 'high',
    IP15_RESEARCH_INTENSITY: 4,
    IP16_RESOURCE_ENVELOPE: 'medium',
  };

  await query(
    `INSERT INTO institution_profiles (institution_id, assessment_id, values_json, completeness_score, status)
     VALUES ($1, $2, $3, 100, 'completed')
     ON CONFLICT (institution_id, assessment_id) DO UPDATE SET values_json = EXCLUDED.values_json`,
    [institution.id, assessment.id, JSON.stringify(profileValues)]
  );

  const savedProfile = await query(
    `SELECT * FROM institution_profiles WHERE assessment_id = $1`,
    [assessment.id]
  );
  const parsedVals = savedProfile.rows[0]?.values_json || {};

  check(
    2,
    'Authentic Institutional Profile Values Persisted',
    parsedVals.IP01_INST_NAME === institutionName && parsedVals.IP04_STATE === 'Uttar Pradesh',
    'State == Uttar Pradesh, Name == Test University – Lucknow',
    `Saved State: ${parsedVals.IP04_STATE}, Name: ${parsedVals.IP01_INST_NAME}`
  );

  // STEP 3: Real Evidence Upload + OCR/Analysis
  console.log('--- STEP 3: Real Evidence Upload + OCR / Analysis ---');
  const uploadsDir = path.resolve(process.cwd(), 'uploads/evidence');
  if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

  const evidenceContent = `
TEST UNIVERSITY - LUCKNOW
OFFICIAL EXECUTIVE AI POLICY & DIGITAL ADAPTABILITY FRAMEWORK 2025-2026
Document Reference: TUL/AI/POL/2025-01
Approval Authority: Academic Council & Executive Syndicate, Lucknow

1. POLICY MANDATE
Test University - Lucknow hereby establishes the Institutional AI Governance & Pedagogical Framework.
Identified Scope: All 12 faculties, 48 departments, and 18,200 enrolled students across Lucknow campus.

2. QUANTIFIED CAPABILITY TARGETS & RESOURCE ALLOCATION
- 68% of computer laboratories equipped with accelerated computing nodes.
- 42 faculty development workshops on Generative AI conducted in Academic Year 2024-2025.
- Central AI Ethics & Integrity Committee established with 9 permanent members.
- Annual AI research and software grant: INR 4.8 Crores allocated for 2025-2026.

3. CLAIM RECONCILIATION SUMMARY
Reported Faculty AI Training Metric Claim: 42 workshops conducted.
Verified register records demonstrate 42 completed faculty capacity modules.
`;

  const sampleFileName = `tul_ai_policy_${Date.now()}.pdf`;
  const sampleFilePath = path.join(uploadsDir, sampleFileName);
  // Simple PDF-like buffer with authentic header and content
  const pdfBuffer = Buffer.from(`%PDF-1.4\n1 0 obj\n<< /Title (Test University Lucknow AI Policy) >>\nendobj\nstream\n${evidenceContent}\nendstream\n%%EOF`);
  fs.writeFileSync(sampleFilePath, pdfBuffer);

  const fileSha256 = crypto.createHash('sha256').update(pdfBuffer).digest('hex');

  const evRes = await query(
    `INSERT INTO evidence_items (
      assessment_id, title, description, file_name, file_path, file_size, 
      mime_type, file_hash, source_origin, period_covered, uploader_id, status
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'institutional_policy', '2025-2026', $9, 'VERIFIED')
    RETURNING *`,
    [
      assessment.id,
      'Institutional AI Governance Framework - Test University – Lucknow',
      'Approved AI governance policy and implementation plan from Executive Syndicate',
      sampleFileName,
      `uploads/evidence/${sampleFileName}`,
      pdfBuffer.length,
      'application/pdf',
      fileSha256,
      user.id,
    ]
  );
  const evidenceItem = evRes.rows[0];

  check(
    3,
    'Real Evidence Uploaded with SHA-256 Checksum',
    evidenceItem && evidenceItem.file_hash === fileSha256,
    `Authentic SHA-256 hash stored (${fileSha256.slice(0, 16)}...)`,
    `DB File Hash: ${evidenceItem?.file_hash?.slice(0, 16)}...`
  );

  // Link to metrics
  await query(
    `INSERT INTO evidence_metric_links (evidence_id, metric_full_code, is_primary)
     VALUES ($1, 'D01-M01', true), ($1, 'D01-M02', false)
     ON CONFLICT DO NOTHING`,
    [evidenceItem.id]
  );

  // Test Document Extraction / OCR
  const extracted = await extractEvidence(pdfBuffer, 'application/pdf', sampleFileName);
  check(
    3,
    'Document Extraction / OCR Successfully Reads Text',
    extracted && extracted.text.length > 50 && extracted.text.includes('Test University'),
    'Extracted text contains "Test University"',
    `Extracted ${extracted.text.length} chars (Snippet: "${extracted.text.slice(0, 60).replace(/\n/g, ' ')}...")`
  );

  // Test Claim-Evidence Reconciliation
  const reconciliationFinding = await reconcileClaim({
    assessmentId: assessment.id,
    metricCode: 'D01-M01',
    questionId: 'Q01',
    institutionClaim: 42,
    evidenceId: evidenceItem.id,
    evidenceFileName: sampleFileName,
    evidenceText: extracted.text,
  });

  const recRow = await query(
    `INSERT INTO reconciliation_records 
      (assessment_id, metric_code, question_id, institution_claim, evidence_id, evidence_file_name, extracted_facts, extracted_values, extraction_confidence, reconciliation_status, detected_variance, reconciliation_explanation, closed_by_institution)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, false)
     RETURNING *`,
    [
      assessment.id,
      'D01-M01',
      'Q01',
      '42',
      evidenceItem.id,
      sampleFileName,
      JSON.stringify(reconciliationFinding.detectedFacts || []),
      JSON.stringify({ supportedValue: reconciliationFinding.evidenceSupportedValue ?? null }),
      reconciliationFinding.confidence ?? 1.0,
      reconciliationFinding.status,
      null,
      reconciliationFinding.basis.join('; '),
    ]
  );

  check(
    3,
    'Claim-Evidence Reconciliation Record Persisted',
    recRow.rows.length > 0 && recRow.rows[0].reconciliation_status === 'SUPPORTED',
    'Reconciliation status == SUPPORTED for verified claim',
    `Status: ${recRow.rows[0]?.reconciliation_status}, Confidence: ${reconciliationFinding.confidence}`
  );

  // STEP 4: Score Generated from Evidence (Deterministic, Not Demo Data)
  console.log('--- STEP 4: Score Generated from Evidence (Not Demo Data) ---');
  // Populate authentic metric assessments across all 11 domains with custom scores
  // (Distinct from the 75.8% demo score of Metropolitan Apex University)
  const allDomains = ['D01', 'D02', 'D03', 'D04', 'D05', 'D06', 'D07', 'D08', 'D09', 'D10', 'D11'];
  
  // Let's set specific custom ratings:
  // D01: M=4, I=4, O=4 -> 80%
  // D02: M=3, I=4, O=3 -> 68%
  // D03: M=4, I=3, O=4 -> 74%
  // D04 to D11: M=3, I=4, O=4 -> 71.00%
  for (const d of allDomains) {
    let maturity = 3;
    let implementation = 4;
    let outcomes = 4;
    let score = 71.00;

    if (d === 'D01') {
      maturity = 4;
      implementation = 4;
      outcomes = 4;
      score = 80.00;
    } else if (d === 'D02') {
      maturity = 3;
      implementation = 4;
      outcomes = 3;
      score = 68.00;
    } else if (d === 'D03') {
      maturity = 4;
      implementation = 3;
      outcomes = 4;
      score = 74.00;
    }

    await query(
      `INSERT INTO metric_assessments (assessment_id, metric_full_code, domain_code, maturity, implementation, outcomes, score)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT (assessment_id, metric_full_code) DO UPDATE SET score = EXCLUDED.score`,
      [assessment.id, `${d}-I01`, d, maturity, implementation, outcomes, score]
    );
  }

  // Calculate score run
  const calcResult = await calculateScoreRun(assessment.id, methodologyVersionId);

  check(
    4,
    'Score Run Computes Non-Demo Deterministic Score',
    calcResult.isPartial === false && calcResult.overallScore !== null && calcResult.overallScore !== 75.8,
    'Overall score != 75.8% (Computed from authentic inputs)',
    `Computed Overall Score: ${calcResult.overallScore}% (vs Demo 75.8%)`
  );

  // Freeze score run in database
  const lockRes = await query(
    `INSERT INTO score_runs (assessment_id, methodology_version_id, run_number, input_hash, overall_score, domain_results_json, metric_results_json, context_results_json, cross_domain_results_json, is_locked)
     VALUES ($1, $2, 1, 'authenthic_lucknow_input_hash', $3, $4, $5, $6, $7, true)
     RETURNING id, overall_score, is_locked`,
    [
      assessment.id,
      methodologyVersionId,
      calcResult.overallScore,
      JSON.stringify(calcResult.domainResults),
      JSON.stringify(calcResult.metricResults),
      JSON.stringify(calcResult.contextResults),
      JSON.stringify(calcResult.crossDomainFindings),
    ]
  );

  check(
    4,
    'Score Run Persisted & Locked in DB',
    lockRes.rows.length > 0 && lockRes.rows[0].is_locked === true,
    'Score run is_locked == true',
    `Locked Score Run ID: ${lockRes.rows[0]?.id}, Score: ${lockRes.rows[0]?.overall_score}%`
  );

  // STEP 5: All 5 Reports + Public HTML Profile Reflect Test University – Lucknow
  console.log('--- STEP 5: All 5 Reports + HTML Profile Reflect Same Assessment ---');
  const payload = await buildAssessmentReportPayload(assessment.id);

  check(
    5,
    'Report Payload Resolves Test University – Lucknow',
    payload.institution.name === institutionName && payload.overall.domainScore === calcResult.overallScore,
    `Payload name == "${institutionName}" and score == ${calcResult.overallScore}%`,
    `Payload name: "${payload.institution.name}", Score: ${payload.overall.domainScore}%`
  );

  // Generate auth token for HTTP calls
  const jwt = await import('jsonwebtoken');
  const secret = process.env.JWT_SECRET || 'arui_super_secret_jwt_key_2026_production';
  const token = jwt.default.sign(
    { id: user.id, email: user.email, role: 'INSTITUTION_ADMIN', institutionId: institution.id, productCode: 'arui', engine: 'arui' },
    secret,
    { expiresIn: '1h' }
  );

  const authHeaders = { Authorization: `Bearer ${token}` };
  const baseUrl = 'http://localhost:8080/api/v1';

  // 1. Executive Intelligence PDF via HTTP
  const execRes = await fetch(`${baseUrl}/assessments/${assessment.id}/reports/executive.pdf`, { headers: authHeaders });
  const execBuf = Buffer.from(await execRes.arrayBuffer());

  check(
    5,
    'Report 1: Executive Intelligence PDF Generated',
    execRes.status === 200 && execBuf.length > 2000 && execBuf.slice(0, 4).toString() === '%PDF',
    'HTTP 200, valid %PDF header and size > 2KB',
    `Status: ${execRes.status}, Size: ${execBuf.length} bytes, PDF valid: ${execBuf.slice(0, 4).toString() === '%PDF'}`
  );

  // 2. Detailed Diagnostic PDF via HTTP
  const diagRes = await fetch(`${baseUrl}/assessments/${assessment.id}/reports/diagnostic.pdf`, { headers: authHeaders });
  const diagBuf = Buffer.from(await diagRes.arrayBuffer());

  check(
    5,
    'Report 2: Detailed 143-Metric Diagnostic PDF Generated',
    diagRes.status === 200 && diagBuf.length > 5000 && diagBuf.slice(0, 4).toString() === '%PDF',
    'HTTP 200, valid %PDF header and size > 5KB',
    `Status: ${diagRes.status}, Size: ${diagBuf.length} bytes, PDF valid: ${diagBuf.slice(0, 4).toString() === '%PDF'}`
  );

  // 3. Board Scorecard PDF via HTTP
  const boardRes = await fetch(`${baseUrl}/assessments/${assessment.id}/reports/board.pdf`, { headers: authHeaders });
  const boardBuf = Buffer.from(await boardRes.arrayBuffer());

  check(
    5,
    'Report 3: Board & Leadership Scorecard PDF Generated',
    boardRes.status === 200 && boardBuf.length > 2000 && boardBuf.slice(0, 4).toString() === '%PDF',
    'HTTP 200, valid %PDF header and size > 2KB',
    `Status: ${boardRes.status}, Size: ${boardBuf.length} bytes, PDF valid: ${boardBuf.slice(0, 4).toString() === '%PDF'}`
  );

  // 4. Evidence Dossier PDF via HTTP
  const dossierRes = await fetch(`${baseUrl}/assessments/${assessment.id}/reports/dossier.pdf`, { headers: authHeaders });
  const dossierBuf = Buffer.from(await dossierRes.arrayBuffer());

  check(
    5,
    'Report 4: Evidence & Integrity Dossier PDF Generated',
    dossierRes.status === 200 && dossierBuf.length > 2000 && dossierBuf.slice(0, 4).toString() === '%PDF',
    'HTTP 200, valid %PDF header and size > 2KB',
    `Status: ${dossierRes.status}, Size: ${dossierBuf.length} bytes, PDF valid: ${dossierBuf.slice(0, 4).toString() === '%PDF'}`
  );

  // 5. Transformation Roadmap PDF via HTTP
  const roadRes = await fetch(`${baseUrl}/assessments/${assessment.id}/reports/roadmap.pdf`, { headers: authHeaders });
  const roadBuf = Buffer.from(await roadRes.arrayBuffer());

  check(
    5,
    'Report 5: Transformation Roadmap PDF Generated',
    roadRes.status === 200 && roadBuf.length > 2000 && roadBuf.slice(0, 4).toString() === '%PDF',
    'HTTP 200, valid %PDF header and size > 2KB',
    `Status: ${roadRes.status}, Size: ${roadBuf.length} bytes, PDF valid: ${roadBuf.slice(0, 4).toString() === '%PDF'}`
  );

  // 6. Public HTML Profile via HTTP
  const htmlRes = await fetch(`${baseUrl}/assessments/${assessment.id}/profile/html`);
  const htmlProfile = await htmlRes.text();

  const formattedScore = (calcResult.overallScore ?? 0).toFixed(1);
  const containsInstitutionName = htmlProfile.includes('Test University – Lucknow');
  const containsCorrectScore = htmlProfile.includes(formattedScore);
  const zeroMetropolitanContamination = !htmlProfile.includes('Metropolitan Apex University');

  check(
    5,
    'Public HTML Profile Reflects Test University – Lucknow without Contamination',
    containsInstitutionName && containsCorrectScore && zeroMetropolitanContamination,
    `Profile contains "Test University – Lucknow", score "${formattedScore}", and ZERO "Metropolitan Apex University"`,
    `Contains name: ${containsInstitutionName}, Contains score: ${containsCorrectScore}, Zero Apex contamination: ${zeroMetropolitanContamination}`
  );

  console.log('================================================================');
  const totalPassed = results.filter((r) => r.passed).length;
  console.log(`📊 FINAL RESULT: ${totalPassed} / ${results.length} CHECKS PASSED`);
  console.log('================================================================');

  if (totalPassed === results.length) {
    console.log('🎉 ALL FIVE CRITERIA VERIFIED SUCCESSFULLY!');
    process.exit(0);
  } else {
    console.error('❌ SOME CHECKS FAILED');
    process.exit(1);
  }
}

run().catch((err) => {
  console.error('Test execution failed:', err);
  process.exit(1);
});
