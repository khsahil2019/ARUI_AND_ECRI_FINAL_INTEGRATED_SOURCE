import { chromium } from 'playwright';
import path from 'path';

const ARTIFACTS_DIR = '/Users/sahilkhan/.gemini/antigravity-ide/brain/7974b2bf-4857-44e5-aa9e-daf79c73543f';

async function captureAllReports() {
  console.log('🚀 Capturing Full Report Suite & Transformation Workflows...');

  const browser = await chromium.launch({
    executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless: true,
  });

  const context = await browser.newContext({
    viewport: { width: 1440, height: 1100 },
  });

  const page = await context.newPage();

  // 1. ARUI Login & Reports
  await page.goto('http://localhost:8082/arui/login', { waitUntil: 'networkidle' });
  await page.fill('input[type="email"]', 'lead@apex.edu');
  await page.fill('input[type="password"]', '123456');
  await page.click('button[type="submit"]');
  await page.waitForTimeout(1500);

  // ARUI Transformation Roadmap
  console.log('Navigating to ARUI Transformation Roadmap...');
  await page.goto('http://localhost:8082/arui/transformation', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'arui_transformation_roadmap.png'), fullPage: true });
  console.log('📸 Saved arui_transformation_roadmap.png');

  // ARUI Audience Reports
  console.log('Navigating to ARUI Audience Reports...');
  await page.goto('http://localhost:8082/arui/audience-reports', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'arui_audience_report.png'), fullPage: true });
  console.log('📸 Saved arui_audience_report.png');

  // ARUI Sample Reports Hub
  console.log('Navigating to ARUI Sample Reports...');
  await page.goto('http://localhost:8082/arui/sample/reports', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'arui_sample_reports.png'), fullPage: true });
  console.log('📸 Saved arui_sample_reports.png');

  // 2. ECRI Login & Reports
  await page.goto('http://localhost:8082/ecri/login', { waitUntil: 'networkidle' });
  await page.fill('input[type="email"]', 'lead@apex.edu');
  await page.fill('input[type="password"]', '123456');
  await page.click('button[type="submit"]');
  await page.waitForTimeout(1500);

  // ECRI Transformation Roadmap
  console.log('Navigating to ECRI Transformation Roadmap...');
  await page.goto('http://localhost:8082/ecri/transformation', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'ecri_transformation_roadmap.png'), fullPage: true });
  console.log('📸 Saved ecri_transformation_roadmap.png');

  // ECRI Audience Reports
  console.log('Navigating to ECRI Audience Reports...');
  await page.goto('http://localhost:8082/ecri/audience-reports', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'ecri_audience_report.png'), fullPage: true });
  console.log('📸 Saved ecri_audience_report.png');

  // ECRI Sample Reports Hub
  console.log('Navigating to ECRI Sample Reports...');
  await page.goto('http://localhost:8082/ecri/sample/reports', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'ecri_sample_reports.png'), fullPage: true });
  console.log('📸 Saved ecri_sample_reports.png');

  await browser.close();
  console.log('✅ All report screenshots captured successfully!');
  process.exit(0);
}

captureAllReports().catch((err) => {
  console.error('❌ Failed capturing reports:', err);
  process.exit(1);
});
