import { chromium } from 'playwright';
import path from 'path';
import fs from 'fs';

const ARTIFACT_DIR = '/Users/sahilkhan/.gemini/antigravity-ide/brain/0bb369bf-39f6-450e-885f-0127265a452f';
const BASE_URL = 'http://localhost:8080';
const ASSESSMENT_ID = '5441e024-902a-468f-a753-c2da67348909';

async function main() {
  console.log('====================================================');
  console.log('📸 ENHANCED ARUI FULL-SPECTRUM SCREENSHOT CAPTURE');
  console.log('====================================================\n');

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 960 },
    deviceScaleFactor: 2, // Retina resolution for crystal clear screenshots
  });
  const page = await context.newPage();

  // 1. ARUI Sample Landing Page
  console.log('1. Capturing ARUI Sample Explorer: ' + `${BASE_URL}/arui/sample`);
  await page.goto(`${BASE_URL}/arui/sample`, { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'arui_sample_page.png') });
  console.log('   Saved: arui_sample_page.png\n');

  // 2. ARUI Login Page
  console.log('2. Capturing ARUI Login Page: ' + `${BASE_URL}/arui/login`);
  await page.goto(`${BASE_URL}/arui/login`, { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'arui_login_page.png') });
  console.log('   Saved: arui_login_page.png\n');

  // 3. Login as admin@lucknow-test.edu
  console.log('3. Logging in as admin@lucknow-test.edu...');
  await page.fill('input[type="email"]', 'admin@lucknow-test.edu');
  await page.fill('input[type="password"]', process.env.TEST_ADMIN_PASSWORD || 'TestAuthToken_Live2026!');
  await page.click('button[type="submit"]');
  await page.waitForURL('**/arui/overview**', { timeout: 15000 });
  await page.waitForTimeout(2000);

  // 4. ARUI Overview Workspace (Test University - Lucknow)
  console.log('4. Capturing Overview Workspace: ' + `${BASE_URL}/arui/overview`);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'arui_overview_page.png') });
  console.log('   Saved: arui_overview_page.png\n');

  // 5. ARUI Institutional Context Profile
  console.log('5. Capturing Institutional Profile: ' + `${BASE_URL}/arui/profile`);
  await page.goto(`${BASE_URL}/arui/profile`, { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'arui_profile_page.png') });
  console.log('   Saved: arui_profile_page.png\n');

  // 6. ARUI Orientation & Rubric Briefing
  console.log('6. Capturing Orientation & Rubric: ' + `${BASE_URL}/arui/orientation`);
  await page.goto(`${BASE_URL}/arui/orientation`, { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'arui_orientation_page.png') });
  console.log('   Saved: arui_orientation_page.png\n');

  // 7. ARUI Institutional Pulse
  console.log('7. Capturing Institutional Pulse: ' + `${BASE_URL}/arui/pulse`);
  await page.goto(`${BASE_URL}/arui/pulse`, { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'arui_pulse_page.png') });
  console.log('   Saved: arui_pulse_page.png\n');

  // 8. ARUI Assessment Index (11 Domains)
  console.log('8. Capturing Assessment Index: ' + `${BASE_URL}/arui/assessment`);
  await page.goto(`${BASE_URL}/arui/assessment`, { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'arui_assessment_index_page.png') });
  console.log('   Saved: arui_assessment_index_page.png\n');

  // 9. ARUI Domain D01 Assessment Detail
  console.log('9. Capturing Domain D01 Assessment: ' + `${BASE_URL}/arui/assessment/D01`);
  await page.goto(`${BASE_URL}/arui/assessment/D01`, { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'arui_domain_d01_page.png') });
  console.log('   Saved: arui_domain_d01_page.png\n');

  // 10. ARUI Evidence Repository
  console.log('10. Capturing Evidence Repository: ' + `${BASE_URL}/arui/evidence`);
  await page.goto(`${BASE_URL}/arui/evidence`, { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'arui_evidence_page.png') });
  console.log('   Saved: arui_evidence_page.png\n');

  // 11. ARUI Strategic Intelligence Dashboard
  console.log('11. Capturing Strategic Intelligence Dashboard: ' + `${BASE_URL}/arui/intelligence`);
  await page.goto(`${BASE_URL}/arui/intelligence`, { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'arui_intelligence_page.png') });
  console.log('   Saved: arui_intelligence_page.png\n');

  // 12. Standalone Public HTML Profile (Test University - Lucknow)
  console.log('12. Capturing Public HTML Profile: ' + `${BASE_URL}/api/v1/assessments/${ASSESSMENT_ID}/profile/html`);
  await page.goto(`${BASE_URL}/api/v1/assessments/${ASSESSMENT_ID}/profile/html`, { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'arui_public_html_profile.png') });
  console.log('   Saved: arui_public_html_profile.png\n');

  // 13. Health Endpoint
  console.log('13. Capturing Health Endpoint: ' + `${BASE_URL}/health`);
  await page.goto(`${BASE_URL}/health`, { waitUntil: 'networkidle', timeout: 10000 });
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'arui_health_page.png') });
  console.log('   Saved: arui_health_page.png\n');

  await browser.close();

  console.log('====================================================');
  console.log('🎉 ALL 12 HIGH-RES SCREENSHOTS CAPTURED SUCCESSFULLY!');
  console.log('====================================================');
}

main().catch((err) => {
  console.error('Playwright screenshot capture error:', err);
  process.exit(1);
});
