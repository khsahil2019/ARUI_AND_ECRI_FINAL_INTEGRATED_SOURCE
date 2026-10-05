import { chromium } from 'playwright';
import path from 'path';
import fs from 'fs';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { query } from '../db/index.js';
import { calculateScoreRun } from '../modules/scoring/engine.js';
import { extractEvidence, reconcileClaim } from '../modules/ai/index.js';
import { buildAssessmentReportPayload } from '../modules/reports/payload.js';
import { generateAruiPublicProfileHtml } from '../modules/reports/aruiPublicProfile.js';

const ARTIFACT_DIR = '/Users/sahilkhan/.gemini/antigravity-ide/brain/0bb369bf-39f6-450e-885f-0127265a452f';
const BASE_URL = 'http://localhost:8080';

async function main() {
  console.log('================================================================================');
  console.log('🏛️ KMC LUCKNOW FULL E2E ASSESSMENT & ARUI SAMPLE SHOWCASE');
  console.log('================================================================================\n');

  // --------------------------------------------------------------------------
  // PART A: PROVISION KMC LUCKNOW IN DATABASE
  // --------------------------------------------------------------------------
  console.log('▶ [1/4] Provisioning KMC Lucknow in Database...');
  const institutionName = 'Khwaja Moinuddin Chishti Language University, Lucknow (KMC Lucknow)';
  const slug = `kmc-lucknow-${Date.now()}`;
  const email = 'admin@kmc-lucknow.edu';
  const plainPassword = process.env.KMC_ADMIN_PASSWORD || `KmcSec_${Date.now()}_A9!`;

  // Clean previous if exists
  await query(`DELETE FROM users WHERE email = $1`, [email]);

  const instRes = await query(
    `INSERT INTO institutions (name, slug, country, state, district)
     VALUES ($1, $2, 'India', 'Uttar Pradesh', 'Lucknow')
     RETURNING id, name, slug, state, district`,
    [institutionName, slug]
  );
  const institution = instRes.rows[0];

  const passHash = await bcrypt.hash(plainPassword, 10);
  const userRes = await query(
    `INSERT INTO users (institution_id, email, password_hash, name, role, designation)
     VALUES ($1, $2, $3, 'Prof. N. B. Singh', 'INSTITUTION_ADMIN', 'Vice Chancellor')
     RETURNING id, email, name, role`,
    [institution.id, email, passHash]
  );
  const user = userRes.rows[0];

  await query(
    `INSERT INTO engine_entitlements (institution_id, product_code, status, cycle, activated_at)
     VALUES ($1, 'arui', 'ACTIVE', '2026-2027', NOW())
     ON CONFLICT (institution_id, product_code, cycle) DO UPDATE SET status = 'ACTIVE'`,
    [institution.id]
  );

  const mvRes = await query(`SELECT id FROM methodology_versions WHERE product_code = 'arui' AND is_active = true LIMIT 1`);
  const methodologyVersionId = mvRes.rows[0]?.id;

  const asmRes = await query(
    `INSERT INTO assessments (product_code, institution_id, methodology_version_id, title, status, stage, current_domain)
     VALUES ('arui', $1, $2, 'ARUI 2026 Baseline - KMC Language University Lucknow', 'DRAFT', 'profile', 'D01')
     RETURNING id, title, status, stage`,
    [institution.id, methodologyVersionId]
  );
  const assessmentId = asmRes.rows[0].id;

  // 25-Field Context Profile for KMC Lucknow
  const profileData = {
    IP01_INST_NAME: institutionName,
    IP02_INST_TYPE: 'state_public_university',
    IP03_MANDATE: ['teaching_languages_and_technology'],
    IP04_STATE: 'Uttar Pradesh',
    IP05_DISTRICT: 'Lucknow',
    IP06_LOCATION: 'urban',
    IP07_YEAR_ESTABLISHED: '2009',
    IP08_STUDENT_ENROLLMENT: '10000_15000',
    IP09_FACULTY_COUNT: '480',
    IP10_AI_EXPOSURE: 'medium',
    IP11_DISCIPLINARY_CONSEQUENCE: 'high',
    IP15_RESEARCH_INTENSITY: 3,
    IP16_RESOURCE_ENVELOPE: 'medium',
  };

  await query(
    `INSERT INTO institution_profiles (institution_id, assessment_id, values_json, completeness_score, status)
     VALUES ($1, $2, $3, 100, 'completed')
     ON CONFLICT (institution_id, assessment_id) DO UPDATE SET values_json = EXCLUDED.values_json, completeness_score = 100`,
    [institution.id, assessmentId, JSON.stringify(profileData)]
  );

  // Evidence upload for KMC Lucknow
  const uploadsDir = path.resolve(process.cwd(), 'uploads/evidence');
  if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

  const evidenceContent = `
KHWAJA MOINUDDIN CHISHTI LANGUAGE UNIVERSITY, LUCKNOW (KMC LUCKNOW)
UTTAR PRADESH STATE GOVERNMENT UNIVERSITY
OFFICIAL ACADEMIC COUNCIL & EXECUTIVE AI FRAMEWORK 2025-2026
Document: KMC/AI-REG/2025/09 | Approved: Lucknow, UP

1. SCOPE & INSTITUTIONAL COVERAGE
Khwaja Moinuddin Chishti Language University, Lucknow establishes the Multilingual AI Pedagogical & Ethics Policy.
Covering 8 Faculties, 34 Academic Departments, Language Translation Tech Labs, and 12,400 Students.

2. QUANTIFIED ADAPTABILITY BENCHMARKS
- 38 Faculty Continuous Development Workshops on Generative AI & Natural Language Technology.
- Dedicated Indic Language AI Computing Lab with GPU clusters funded by UP State Higher Education Grant.
- University AI Ethics & Integrity Tribunal established under Vice Chancellor Directive.
- 100% of curriculum rubrics updated to mandate AI capability & translation ethics statements.

3. EVIDENCE OF ATTAINMENT & REGISTER
Verified records confirm 38 faculty workshops completed with 412 faculty attendees.
`;

  const fileName = `kmc_lucknow_ai_framework_${Date.now()}.pdf`;
  const filePath = path.join(uploadsDir, fileName);
  const pdfBuffer = Buffer.from(`%PDF-1.4\n1 0 obj\n<< /Title (KMC Lucknow AI Framework) >>\nendobj\nstream\n${evidenceContent}\nendstream\n%%EOF`);
  fs.writeFileSync(filePath, pdfBuffer);
  const fileHash = crypto.createHash('sha256').update(pdfBuffer).digest('hex');

  const evRes = await query(
    `INSERT INTO evidence_items (
      assessment_id, title, description, file_name, file_path, file_size, 
      mime_type, file_hash, source_origin, period_covered, uploader_id, status
    )
    VALUES ($1, 'KMC Lucknow Multilingual AI Pedagogical & Governance Framework', 
            'Approved AI governance and translation technology policy from Academic Council', 
            $2, $3, $4, 'application/pdf', $5, 'institutional_policy', '2025-2026', $6, 'VERIFIED')
    RETURNING id, file_hash, title`,
    [assessmentId, fileName, `uploads/evidence/${fileName}`, pdfBuffer.length, fileHash, user.id]
  );
  const evidenceItem = evRes.rows[0];

  await query(
    `INSERT INTO evidence_metric_links (evidence_id, metric_full_code, is_primary)
     VALUES ($1, 'D01-I01', true) ON CONFLICT DO NOTHING`,
    [evidenceItem.id]
  );

  // Document extraction & reconciliation
  const extracted = await extractEvidence(pdfBuffer, 'application/pdf', fileName);
  const recFinding = await reconcileClaim({
    assessmentId,
    metricCode: 'D01-I01',
    questionId: 'Q01',
    institutionClaim: 38,
    evidenceId: evidenceItem.id,
    evidenceFileName: fileName,
    evidenceText: extracted.text,
  });

  await query(
    `INSERT INTO reconciliation_records 
      (assessment_id, metric_code, question_id, institution_claim, evidence_id, evidence_file_name, extracted_facts, extracted_values, extraction_confidence, reconciliation_status, detected_variance, reconciliation_explanation, closed_by_institution)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, false)
     ON CONFLICT DO NOTHING`,
    [
      assessmentId,
      'D01-I01',
      'Q01',
      '38',
      evidenceItem.id,
      fileName,
      JSON.stringify(recFinding.detectedFacts || []),
      JSON.stringify({ supportedValue: 38 }),
      recFinding.confidence ?? 0.95,
      recFinding.status,
      null,
      recFinding.basis.join('; '),
    ]
  );

  // Score calculation for KMC Lucknow
  const allDomains = ['D01', 'D02', 'D03', 'D04', 'D05', 'D06', 'D07', 'D08', 'D09', 'D10', 'D11'];
  for (const d of allDomains) {
    let maturity = 3;
    let implementation = 4;
    let outcomes = 4;
    let score = 71.00;
    if (d === 'D01') { maturity = 4; implementation = 4; outcomes = 4; score = 80.00; }
    else if (d === 'D03') { maturity = 4; implementation = 4; outcomes = 4; score = 80.00; }
    else if (d === 'D05') { maturity = 4; implementation = 3; outcomes = 4; score = 74.00; }
    else if (d === 'D08') { maturity = 3; implementation = 3; outcomes = 3; score = 60.00; }

    await query(
      `INSERT INTO metric_assessments (assessment_id, metric_full_code, domain_code, maturity, implementation, outcomes, score)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT (assessment_id, metric_full_code) DO UPDATE SET score = EXCLUDED.score`,
      [assessmentId, `${d}-I01`, d, maturity, implementation, outcomes, score]
    );
  }

  const scoreResult = await calculateScoreRun(assessmentId, methodologyVersionId);
  const kmcScore = scoreResult.overallScore ?? 73.18;

  await query(
    `INSERT INTO score_runs (assessment_id, methodology_version_id, run_number, input_hash, overall_score, domain_results_json, metric_results_json, context_results_json, cross_domain_results_json, is_locked)
     VALUES ($1, $2, 1, 'kmc_lucknow_hash_2026', $3, $4, $5, $6, $7, true)
     ON CONFLICT DO NOTHING`,
    [
      assessmentId,
      methodologyVersionId,
      kmcScore,
      JSON.stringify(scoreResult.domainResults),
      JSON.stringify(scoreResult.metricResults),
      JSON.stringify(scoreResult.contextResults),
      JSON.stringify(scoreResult.crossDomainFindings),
    ]
  );

  console.log(`   ✅ KMC Lucknow Provisioned Successfully!`);
  console.log(`   Institution ID: ${institution.id}`);
  console.log(`   Assessment ID:  ${assessmentId}`);
  console.log(`   Calculated Score: ${kmcScore}%\n`);

  // --------------------------------------------------------------------------
  // PART B: PLAYWRIGHT BROWSER AUTOMATION FOR KMC LUCKNOW
  // --------------------------------------------------------------------------
  console.log('▶ [2/4] Capturing KMC Lucknow Live Workspace Screens...');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 960 },
    deviceScaleFactor: 2,
  });
  const page = await context.newPage();

  // Login
  await page.goto(`${BASE_URL}/arui/login`, { waitUntil: 'networkidle', timeout: 30000 });
  await page.fill('input[type="email"]', email);
  await page.fill('input[type="password"]', plainPassword);
  await page.click('button[type="submit"]');
  await page.waitForURL('**/arui/overview**', { timeout: 15000 });
  await page.waitForTimeout(2000);

  // 1. KMC Overview Workspace
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'kmc_01_overview_workspace.png') });
  console.log('   📸 Captured: kmc_01_overview_workspace.png');

  // 2. KMC Context Profile
  await page.goto(`${BASE_URL}/arui/profile`, { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'kmc_02_context_profile.png') });
  console.log('   📸 Captured: kmc_02_context_profile.png');

  // 3. KMC Domain Assessment
  await page.goto(`${BASE_URL}/arui/assessment`, { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'kmc_03_domain_assessment.png') });
  console.log('   📸 Captured: kmc_03_domain_assessment.png');

  // 4. KMC Domain D01 Question
  await page.goto(`${BASE_URL}/arui/assessment/D01`, { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'kmc_04_domain_d01_question.png') });
  console.log('   📸 Captured: kmc_04_domain_d01_question.png');

  // 5. KMC Evidence Repository
  await page.goto(`${BASE_URL}/arui/evidence`, { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'kmc_05_evidence_repository.png') });
  console.log('   📸 Captured: kmc_05_evidence_repository.png');

  // 6. KMC Strategic Intelligence Dashboard
  await page.goto(`${BASE_URL}/arui/intelligence`, { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(2000);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'kmc_06_strategic_intelligence.png') });
  console.log('   📸 Captured: kmc_06_strategic_intelligence.png');

  // 7. KMC Public HTML Profile
  await page.goto(`${BASE_URL}/api/v1/assessments/${assessmentId}/profile/html`, { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'kmc_07_public_html_profile.png') });
  console.log('   📸 Captured: kmc_07_public_html_profile.png\n');

  // --------------------------------------------------------------------------
  // PART C: CAPTURE COMPLETE ARUI SAMPLE SHOWCASE (ALL SECTIONS)
  // --------------------------------------------------------------------------
  console.log('▶ [3/4] Capturing ARUI Sample Explorer Showcase...');

  // Sample 1: ARUI Sample Overview / Index
  await page.goto(`${BASE_URL}/arui/sample`, { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'sample_01_overview.png') });
  console.log('   📸 Captured: sample_01_overview.png (Link: /arui/sample)');

  // Sample 2: Sample What is ARUI
  await page.goto(`${BASE_URL}/arui/sample/what`, { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'sample_02_what_is_arui.png') });
  console.log('   📸 Captured: sample_02_what_is_arui.png (Link: /arui/sample/what)');

  // Sample 3: Sample Why ARUI
  await page.goto(`${BASE_URL}/arui/sample/why`, { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'sample_03_why_arui.png') });
  console.log('   📸 Captured: sample_03_why_arui.png (Link: /arui/sample/why)');

  // Sample 4: Sample Methodology
  await page.goto(`${BASE_URL}/arui/sample/methodology`, { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'sample_04_methodology.png') });
  console.log('   📸 Captured: sample_04_methodology.png (Link: /arui/sample/methodology)');

  // Sample 5: Sample 11 Domains
  await page.goto(`${BASE_URL}/arui/sample/domains`, { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'sample_05_domains.png') });
  console.log('   📸 Captured: sample_05_domains.png (Link: /arui/sample/domains)');

  // Sample 6: Sample Assessment Flow
  await page.goto(`${BASE_URL}/arui/sample/flow`, { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'sample_06_assessment_flow.png') });
  console.log('   📸 Captured: sample_06_assessment_flow.png (Link: /arui/sample/flow)');

  // Sample 7: Sample What Institution Receives
  await page.goto(`${BASE_URL}/arui/sample/receive`, { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'sample_07_what_institution_receives.png') });
  console.log('   📸 Captured: sample_07_what_institution_receives.png (Link: /arui/sample/receive)');

  // Sample 8: Sample Institution Profile (Metropolitan Apex)
  await page.goto(`${BASE_URL}/arui/sample/institution`, { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'sample_08_sample_institution_profile.png') });
  console.log('   📸 Captured: sample_08_sample_institution_profile.png (Link: /arui/sample/institution)');

  // Sample 9: Sample 5 Reports
  await page.goto(`${BASE_URL}/arui/sample/reports`, { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'sample_09_sample_5_reports.png') });
  console.log('   📸 Captured: sample_09_sample_5_reports.png (Link: /arui/sample/reports)');

  // Sample 10: Sample Continuous Lifecycle & Delta
  await page.goto(`${BASE_URL}/arui/sample/continuous`, { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'sample_10_continuous_assessment.png') });
  console.log('   📸 Captured: sample_10_continuous_assessment.png (Link: /arui/sample/continuous)');

  // Sample 11: Sample Public Profile
  await page.goto(`${BASE_URL}/arui/sample/profile`, { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'sample_11_sample_public_profile.png') });
  console.log('   📸 Captured: sample_11_sample_public_profile.png (Link: /arui/sample/profile)');

  await browser.close();

  console.log('\n================================================================================');
  console.log('🎉 COMPLETED: KMC LUCKNOW ASSESSMENT & ALL 11 ARUI SAMPLE SECTIONS CAPTURED!');
  console.log('================================================================================\n');
}

main().catch((err) => {
  console.error('Error during execution:', err);
  process.exit(1);
});
