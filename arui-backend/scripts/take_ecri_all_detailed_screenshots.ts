import { chromium } from 'playwright';
import path from 'node:path';
import fs from 'node:fs';
import process from 'node:process';

declare const window: any;

const BASE_URL = process.env.BASE_URL || 'http://localhost:8080';

const workspaceRoot = process.cwd().endsWith('arui-backend')
  ? path.resolve(process.cwd(), '..')
  : process.cwd();

const TARGET_FOLDER = path.resolve(workspaceRoot, 'sample_full_screenshots');
const ARTIFACT_FOLDER = process.env.ARTIFACT_FOLDER || '/Users/sahilkhan/.gemini/antigravity-ide/brain/a02a8bc1-4485-4554-9bc7-79cbe3f35950/sample_full_screenshots';

for (const dir of [TARGET_FOLDER, ARTIFACT_FOLDER]) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

async function saveScreenshot(filename: string, buffer: Buffer) {
  const targetPath = path.join(TARGET_FOLDER, filename);
  const artifactPath = path.join(ARTIFACT_FOLDER, filename);
  fs.writeFileSync(targetPath, buffer);
  fs.writeFileSync(artifactPath, buffer);
  const kb = Math.round(buffer.length / 1024);
  console.log(`   ✅ Saved: ${filename} (${kb} KB)`);
}

async function run() {
  console.log('🚀 Starting Comprehensive ECRI Sample Sidebar & Section Screenshot Capture...');
  console.log(`📁 Saving to: ${TARGET_FOLDER}\n`);

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1080 },
    deviceScaleFactor: 2,
  });
  const page = await context.newPage();

  // ==========================================================================
  // PART 1: The Main ECRI Sample Page and its 7 Sidebar Section Anchors
  // ==========================================================================
  console.log('▶ [1/4] Navigating to /ecri/sample...');
  await page.goto(`${BASE_URL}/ecri/sample`, { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(1000);

  // 1. Overview & Scope (Top Hero & Navigation Banner)
  console.log('📸 1. Capturing: Overview & Scope...');
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(500);
  const bufOverview = await page.screenshot({ fullPage: false });
  await saveScreenshot('ECRI_SIDEBAR_01_Overview_and_Scope.png', bufOverview);

  // 2. What is ECRI? (#what-is-ecri)
  console.log('📸 2. Capturing: What is ECRI? (#what-is-ecri)...');
  const locWhat = page.locator('#what-is-ecri');
  await locWhat.scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  const bufWhat = await locWhat.screenshot();
  await saveScreenshot('ECRI_SIDEBAR_02_What_Is_ECRI.png', bufWhat);

  // 3. Why ECRI? (#why-ecri)
  console.log('📸 3. Capturing: Why ECRI? (#why-ecri)...');
  const locWhy = page.locator('#why-ecri');
  await locWhy.scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  const bufWhy = await locWhy.screenshot();
  await saveScreenshot('ECRI_SIDEBAR_03_Why_ECRI.png', bufWhy);

  // 4. ECRI Methodology (#methodology)
  console.log('📸 4. Capturing: ECRI Methodology (#methodology)...');
  const locMeth = page.locator('#methodology');
  await locMeth.scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  const bufMeth = await locMeth.screenshot();
  await saveScreenshot('ECRI_SIDEBAR_04_ECRI_Methodology.png', bufMeth);

  // 5. 11 Dimensions (#dimensions) - default closed view
  console.log('📸 5. Capturing: 11 Dimensions Section (#dimensions)...');
  const locDim = page.locator('#dimensions');
  await locDim.scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  const bufDim = await locDim.screenshot();
  await saveScreenshot('ECRI_SIDEBAR_05_11_Dimensions.png', bufDim);

  // 6. How the Assessment Works (#how-it-works)
  console.log('📸 6. Capturing: How the Assessment Works (#how-it-works)...');
  const locHow = page.locator('#how-it-works');
  await locHow.scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  const bufHow = await locHow.screenshot();
  await saveScreenshot('ECRI_SIDEBAR_06_How_The_Assessment_Works.png', bufHow);

  // 7. What Your Institution Receives (#what-you-receive)
  console.log('📸 7. Capturing: What Your Institution Receives (#what-you-receive)...');
  const locReceive = page.locator('#what-you-receive');
  await locReceive.scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  const bufReceive = await locReceive.screenshot();
  await saveScreenshot('ECRI_SIDEBAR_07_What_Your_Institution_Receives.png', bufReceive);

  // ==========================================================================
  // PART 2: Capturing ALL 11 Canonical Dimensions (Individual Expanded Cards)
  // ==========================================================================
  console.log('\n▶ [2/4] Expanding & Capturing Each of the 11 Dimensions...');
  const dimCodes = [
    { code: 'D01', slug: '01_D01_Employer_Demand_Intelligence' },
    { code: 'D02', slug: '02_D02_Institutional_Leadership_and_Strategy' },
    { code: 'D03', slug: '03_D03_Industry_Aligned_Curriculum' },
    { code: 'D04', slug: '04_D04_Applied_Learning_and_Pedagogy' },
    { code: 'D05', slug: '05_D05_Faculty_Readiness_and_Development' },
    { code: 'D06', slug: '06_D06_Work_Integrated_Learning_and_Internships' },
    { code: 'D07', slug: '07_D07_Employability_Infrastructure_and_Career_Services' },
    { code: 'D08', slug: '08_D08_Industry_Partnerships_and_Ecosystem' },
    { code: 'D09', slug: '09_D09_Student_Agency_and_Employability_Skills' },
    { code: 'D10', slug: '10_D10_Employment_Outcome_Quality' },
    { code: 'D11', slug: '11_D11_Alumni_Engagement_and_Long_Term_Success' },
  ];

  for (const dim of dimCodes) {
    console.log(`📸 Expanding: ${dim.code} (${dim.slug})...`);
    // Find the button with this dimension code
    const btn = locDim.locator('button').filter({ hasText: dim.code }).first();
    if (await btn.isVisible()) {
      await btn.scrollIntoViewIfNeeded();
      const cardContainer = btn.locator('..');
      
      // If not already expanded, click to expand
      const detailsVisible = await cardContainer.locator('text=Why this matters:').isVisible();
      if (!detailsVisible) {
        await btn.click();
        await page.waitForTimeout(400);
      }

      const bufCard = await cardContainer.screenshot();
      await saveScreenshot(`ECRI_DIMENSION_${dim.slug}.png`, bufCard);
    }
  }

  // ==========================================================================
  // PART 3: The Dedicated Standalone ECRI Sample Sub-Pages
  // ==========================================================================
  console.log('\n▶ [3/4] Capturing Dedicated ECRI Sample Sub-Pages...');

  const subPages = [
    { name: 'ECRI_SIDEBAR_08_Institution_View.png', path: '/ecri/sample/institution', title: 'Institution View' },
    { name: 'ECRI_SIDEBAR_09_Assessor_View.png', path: '/ecri/sample/assessor', title: 'Assessor View' },
    { name: 'ECRI_SIDEBAR_10_Report_Centre_5_Outputs.png', path: '/ecri/sample/reports', title: 'Report Centre' },
    { name: 'ECRI_SIDEBAR_11_Continuous_Assessment_and_Delta.png', path: '/ecri/sample/continuous', title: 'Continuous Assessment' },
    { name: 'ECRI_SIDEBAR_12_Public_ECRI_Institutional_Profile.png', path: '/ecri/sample/profile', title: 'Public Profile' },
  ];

  for (const sp of subPages) {
    console.log(`📸 Capturing: ${sp.title} (${sp.path})...`);
    await page.goto(`${BASE_URL}${sp.path}`, { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(1000);
    const buf = await page.screenshot({ fullPage: true });
    await saveScreenshot(sp.name, buf);
  }

  // ==========================================================================
  // PART 4: Entire Full-Page Long Overview (Scroll Top-to-Bottom)
  // ==========================================================================
  console.log('\n▶ [4/4] Capturing Complete Long Overview Page (/ecri/sample)...');
  await page.goto(`${BASE_URL}/ecri/sample`, { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(1000);
  const bufFullLong = await page.screenshot({ fullPage: true });
  await saveScreenshot('ECRI_COMPLETE_Long_Page_All_Sections.png', bufFullLong);

  await browser.close();
  console.log(`\n🎉 All ECRI Sample Screenshots Successfully Captured and Saved in: ${TARGET_FOLDER}`);
}

run().catch(err => {
  console.error('Fatal execution error:', err);
  process.exit(1);
});
