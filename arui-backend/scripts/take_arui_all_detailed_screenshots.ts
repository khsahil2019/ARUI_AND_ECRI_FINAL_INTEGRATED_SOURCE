import { chromium } from 'playwright';
import path from 'node:path';
import fs from 'node:fs';
import process from 'node:process';

const BASE_URL = 'http://localhost:8080';

const workspaceRoot = process.cwd().endsWith('arui-backend')
  ? path.resolve(process.cwd(), '..')
  : process.cwd();

const TARGET_FOLDER = path.resolve(workspaceRoot, 'sample_full_screenshots');
const ARTIFACT_FOLDER = '/Users/sahilkhan/.gemini/antigravity-ide/brain/a02a8bc1-4485-4554-9bc7-79cbe3f35950/sample_full_screenshots';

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
  console.log('🚀 Starting Comprehensive ARUI Sample Sidebar & Section Screenshot Capture...');
  console.log(`📁 Saving to: ${TARGET_FOLDER}\n`);

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1080 },
    deviceScaleFactor: 2,
  });
  const page = await context.newPage();

  // ==========================================================================
  // PART 1: The ARUI Sample Pages across all sidebar links
  // ==========================================================================
  console.log('▶ [1/3] Capturing all ARUI Sample Sidebar Pages...');

  const sidebarPages = [
    { name: 'ARUI_SIDEBAR_01_Overview_and_Scope.png', path: '/arui/sample', title: 'Overview & Scope' },
    { name: 'ARUI_SIDEBAR_02_What_Is_ARUI.png', path: '/arui/sample/what', title: 'What is ARUI?' },
    { name: 'ARUI_SIDEBAR_03_Why_ARUI.png', path: '/arui/sample/why', title: 'Why ARUI?' },
    { name: 'ARUI_SIDEBAR_04_Methodology.png', path: '/arui/sample/methodology', title: 'Methodology' },
    { name: 'ARUI_SIDEBAR_05_11_Domains_Overview.png', path: '/arui/sample/domains', title: '11 Domains' },
    { name: 'ARUI_SIDEBAR_06_How_Assessment_Works.png', path: '/arui/sample/flow', title: 'How Assessment Works' },
    { name: 'ARUI_SIDEBAR_07_What_Your_Institution_Receives.png', path: '/arui/sample/receive', title: 'What Institution Receives' },
    { name: 'ARUI_SIDEBAR_08_Institution_View.png', path: '/arui/sample/institution', title: 'Institution View' },
    { name: 'ARUI_SIDEBAR_09_Sample_Reports.png', path: '/arui/sample/reports', title: 'Sample Reports' },
    { name: 'ARUI_SIDEBAR_10_Continuous_Assessment.png', path: '/arui/sample/continuous', title: 'Continuous Assessment' },
    { name: 'ARUI_SIDEBAR_11_Public_HTML_Profile.png', path: '/arui/sample/profile', title: 'Public HTML Profile' },
    { name: 'ARUI_SIDEBAR_12_Standalone_HTML_Profile.png', path: '/samples/ARUI_Institutional_Profile.html', title: 'Standalone HTML Profile' },
  ];

  for (const sp of sidebarPages) {
    console.log(`📸 Capturing: ${sp.title} (${sp.path})...`);
    await page.goto(`${BASE_URL}${sp.path}`, { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(600);
    const buf = await page.screenshot({ fullPage: true });
    await saveScreenshot(sp.name, buf);
  }

  // ==========================================================================
  // PART 2: Capturing ALL 11 Canonical Domains (Individual Expanded Cards)
  // ==========================================================================
  console.log('\n▶ [2/3] Expanding & Capturing Each of the 11 ARUI Domains...');
  await page.goto(`${BASE_URL}/arui/sample/domains`, { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(600);

  const locDomainsList = page.locator('#arui-domains-list');

  const dimCodes = [
    { code: 'D01', slug: '01_D01_Institutional_Strategy_Foresight_and_AI_Direction' },
    { code: 'D02', slug: '02_D02_Governance_Responsible_AI_and_Institutional_Risk' },
    { code: 'D03', slug: '03_D03_Human_Capability_Cognitive_Readiness_and_AI_Ready_Education' },
    { code: 'D04', slug: '04_D04_Curriculum_and_Programme_Future_Resilience' },
    { code: 'D05', slug: '05_D05_Faculty_Capability_and_Academic_Workforce_Transformation' },
    { code: 'D06', slug: '06_D06_Student_Capability_Agency_and_Future_Readiness' },
    { code: 'D07', slug: '07_D07_Learning_Assessment_and_Evidence_of_Capability' },
    { code: 'D08', slug: '08_D08_Digital_Data_and_Institutional_Intelligence' },
    { code: 'D09', slug: '09_D09_Employability_Industry_and_Economic_Relevance' },
    { code: 'D10', slug: '10_D10_Research_Innovation_and_Knowledge_Creation' },
    { code: 'D11', slug: '11_D11_Institutional_Adaptability_and_AI_Resilience' },
  ];

  for (const dim of dimCodes) {
    console.log(`📸 Expanding: ${dim.code} (${dim.slug})...`);
    const btn = locDomainsList.locator('button').filter({ hasText: dim.code }).first();
    if (await btn.isVisible()) {
      await btn.scrollIntoViewIfNeeded();
      const cardContainer = btn.locator('..');

      // Check if already expanded
      const detailsVisible = await cardContainer.locator('text=Why this matters:').isVisible();
      if (!detailsVisible) {
        await btn.click();
        await page.waitForTimeout(400);
      }

      const bufCard = await cardContainer.screenshot();
      await saveScreenshot(`ARUI_DOMAIN_${dim.slug}.png`, bufCard);
    }
  }

  // ==========================================================================
  // PART 3: Long Complete Scroll Capture of 11 Domains and Institution View
  // ==========================================================================
  console.log('\n▶ [3/3] Capturing Complete Long Overview of 11 Domains Page...');
  await page.goto(`${BASE_URL}/arui/sample/domains`, { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(800);
  const bufFullDomains = await page.screenshot({ fullPage: true });
  await saveScreenshot('ARUI_COMPLETE_11_Domains_Long_Page.png', bufFullDomains);

  await browser.close();
  console.log(`\n🎉 All ARUI Sample Screenshots Successfully Captured and Saved in: ${TARGET_FOLDER}`);
}

run().catch((err) => {
  console.error('Fatal execution error:', err);
  process.exit(1);
});
