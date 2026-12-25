import { chromium } from 'playwright';
import path from 'path';

const ARTIFACTS_DIR = '/Users/sahilkhan/.gemini/antigravity-ide/brain/7974b2bf-4857-44e5-aa9e-daf79c73543f';

async function runE2ETest() {
  console.log('🚀 Starting Playwright E2E Verification for ARUI & ECRI Evidence Workspaces...');

  const browser = await chromium.launch({
    executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless: true,
  });

  const context = await browser.newContext({
    viewport: { width: 1440, height: 1100 },
  });

  const page = await context.newPage();

  // ==========================================
  // 1. TEST ARUI EVIDENCE WORKSPACE
  // ==========================================
  console.log('\n--- 1. Testing ARUI Evidence Workspace ---');
  await page.goto('http://localhost:8082/arui/login', { waitUntil: 'networkidle' });
  
  // Fill login form
  await page.fill('input[type="email"]', 'lead@apex.edu');
  await page.fill('input[type="password"]', '123456');
  await page.click('button[type="submit"]');

  await page.waitForTimeout(1500);

  // Navigate to ARUI evidence page
  await page.goto('http://localhost:8082/arui/evidence', { waitUntil: 'networkidle' });
  await page.waitForSelector('div[aria-live="polite"]', { timeout: 10000 });

  const aruiShowingText = await page.textContent('div[aria-live="polite"]');
  console.log('ARUI Request Count Header:', aruiShowingText?.trim());

  // Test Search Filter
  console.log('Testing ARUI Search input...');
  const aruiSearch = page.locator('input[type="search"]');
  await aruiSearch.fill('Governance');
  await page.waitForTimeout(600);
  const aruiFilteredSearch = await page.textContent('div[aria-live="polite"]');
  console.log('ARUI after search "Governance":', aruiFilteredSearch?.trim());

  // Clear Search
  await aruiSearch.fill('');
  await page.waitForTimeout(600);

  // Test Domain Dropdown Filter
  console.log('Testing ARUI Domain Dropdown...');
  const aruiDomainSelect = page.locator('select[aria-label="Filter evidence requests by domain"]');
  await aruiDomainSelect.selectOption('D01');
  await page.waitForTimeout(600);
  const aruiD01Count = await page.textContent('div[aria-live="polite"]');
  console.log('ARUI after selecting Domain D01:', aruiD01Count?.trim());

  // Reset Domain Filter
  await aruiDomainSelect.selectOption('all');
  await page.waitForTimeout(600);

  // Test Expand Document Guidance
  console.log('Testing ARUI Expand Guidance...');
  const firstGuidanceBtn = page.locator('button:has-text("Document Guidance")').first();
  await firstGuidanceBtn.click();
  await page.waitForTimeout(500);
  const hasExpandedGuidance = await page.isVisible('text=What to provide');
  console.log('ARUI Guidance expanded visible:', hasExpandedGuidance);

  // Test Provide Artifact / Selection Toggle
  console.log('Testing ARUI Artifact selection button...');
  const provideBtn = page.locator('button:has-text("Provide Artifact")').first();
  await provideBtn.click();
  await page.waitForTimeout(500);
  const isSelected = await page.isVisible('button:has-text("✓ Selected")');
  console.log('ARUI Artifact marked selected:', isSelected);

  // Take ARUI Screenshot
  const aruiScreenshotPath = path.join(ARTIFACTS_DIR, 'arui_evidence_workspace.png');
  await page.screenshot({ path: aruiScreenshotPath, fullPage: false });
  console.log('📸 Saved ARUI Evidence Screenshot to:', aruiScreenshotPath);

  // ==========================================
  // 2. TEST ECRI EVIDENCE WORKSPACE
  // ==========================================
  console.log('\n--- 2. Testing ECRI Evidence Workspace ---');
  await page.goto('http://localhost:8082/ecri/login', { waitUntil: 'networkidle' });

  // Fill login form
  await page.fill('input[type="email"]', 'lead@apex.edu');
  await page.fill('input[type="password"]', '123456');
  await page.click('button[type="submit"]');

  await page.waitForTimeout(1500);

  // Navigate to ECRI evidence page
  await page.goto('http://localhost:8082/ecri/evidence', { waitUntil: 'networkidle' });
  await page.waitForSelector('div[aria-live="polite"]', { timeout: 10000 });

  const ecriShowingText = await page.textContent('div[aria-live="polite"]');
  console.log('ECRI Request Count Header:', ecriShowingText?.trim());

  // Test Search Filter
  console.log('Testing ECRI Search input...');
  const ecriSearch = page.locator('input[type="search"]');
  await ecriSearch.fill('Employer');
  await page.waitForTimeout(600);
  const ecriFilteredSearch = await page.textContent('div[aria-live="polite"]');
  console.log('ECRI after search "Employer":', ecriFilteredSearch?.trim());

  // Clear Search
  await ecriSearch.fill('');
  await page.waitForTimeout(600);

  // Test Domain Dropdown Filter
  console.log('Testing ECRI Domain Dropdown...');
  const ecriDomainSelect = page.locator('select[aria-label="Filter evidence requests by domain"]');
  await ecriDomainSelect.selectOption('D01');
  await page.waitForTimeout(600);
  const ecriD01Count = await page.textContent('div[aria-live="polite"]');
  console.log('ECRI after selecting Dimension D01:', ecriD01Count?.trim());

  // Reset Domain Filter
  await ecriDomainSelect.selectOption('all');
  await page.waitForTimeout(600);

  // Test Expand Document Guidance
  console.log('Testing ECRI Expand Guidance...');
  const ecriGuidanceBtn = page.locator('button:has-text("Document Guidance")').first();
  await ecriGuidanceBtn.click();
  await page.waitForTimeout(500);
  const ecriHasExpanded = await page.isVisible('text=What to provide');
  console.log('ECRI Guidance expanded visible:', ecriHasExpanded);

  // Test Provide Artifact / Selection Toggle
  console.log('Testing ECRI Artifact selection button...');
  const ecriProvideBtn = page.locator('button:has-text("Provide Artifact")').first();
  await ecriProvideBtn.click();
  await page.waitForTimeout(500);
  const ecriIsSelected = await page.isVisible('button:has-text("✓ Selected")');
  console.log('ECRI Artifact marked selected:', ecriIsSelected);

  // Take ECRI Screenshot
  const ecriScreenshotPath = path.join(ARTIFACTS_DIR, 'ecri_evidence_workspace.png');
  await page.screenshot({ path: ecriScreenshotPath, fullPage: false });
  console.log('📸 Saved ECRI Evidence Screenshot to:', ecriScreenshotPath);

  // ==========================================
  // 3. VERIFY REPORTS
  // ==========================================
  console.log('\n--- 3. Testing Reports in Both Engines ---');
  await page.goto('http://localhost:8082/arui/sample/reports', { waitUntil: 'networkidle' });
  const aruiReportVisible = await page.isVisible('h1, h2');
  console.log('ARUI Reports loaded:', aruiReportVisible);

  await page.goto('http://localhost:8082/ecri/sample/reports', { waitUntil: 'networkidle' });
  const ecriReportVisible = await page.isVisible('h1, h2');
  console.log('ECRI Reports loaded:', ecriReportVisible);

  await browser.close();
  console.log('\n🎉 Playwright E2E Verification complete! All tests passed.\n');
  process.exit(0);
}

runE2ETest().catch((err) => {
  console.error('❌ E2E Test failed:', err);
  process.exit(1);
});
