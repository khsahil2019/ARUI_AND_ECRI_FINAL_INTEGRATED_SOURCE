import { chromium } from 'playwright';
import path from 'node:path';
import fs from 'node:fs';
import process from 'node:process';

const BASE_URL = 'http://localhost:8080';

// Robust root directory resolution whether run from arui-backend or project root
const workspaceRoot = process.cwd().endsWith('arui-backend')
  ? path.resolve(process.cwd(), '..')
  : process.cwd();

const TARGET_FOLDER = path.resolve(workspaceRoot, 'sample_full_screenshots');
const ARTIFACT_FOLDER = '/Users/sahilkhan/.gemini/antigravity-ide/brain/a02a8bc1-4485-4554-9bc7-79cbe3f35950/sample_full_screenshots';

// Ensure output directories exist
for (const dir of [TARGET_FOLDER, ARTIFACT_FOLDER]) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

interface PageItem {
  id: string;
  name: string;
  path: string;
  category: 'ARUI' | 'ECRI';
}

const pagesToCapture: PageItem[] = [
  // ARUI Sample Pages
  { id: '01', name: 'ARUI_01_Sample_Home_Overview', path: '/arui/sample', category: 'ARUI' },
  { id: '02', name: 'ARUI_02_What_Is_ARUI', path: '/arui/sample/what', category: 'ARUI' },
  { id: '03', name: 'ARUI_03_Why_ARUI', path: '/arui/sample/why', category: 'ARUI' },
  { id: '04', name: 'ARUI_04_Methodology_143_Metrics', path: '/arui/sample/methodology', category: 'ARUI' },
  { id: '05', name: 'ARUI_05_11_Domains_Model', path: '/arui/sample/domains', category: 'ARUI' },
  { id: '06', name: 'ARUI_06_Assessment_Flow', path: '/arui/sample/flow', category: 'ARUI' },
  { id: '07', name: 'ARUI_07_What_Institution_Receives', path: '/arui/sample/receive', category: 'ARUI' },
  { id: '08', name: 'ARUI_08_Sample_Institution_View', path: '/arui/sample/institution', category: 'ARUI' },
  { id: '09', name: 'ARUI_09_Sample_Reports_Showcase', path: '/arui/sample/reports', category: 'ARUI' },
  { id: '10', name: 'ARUI_10_Continuous_Reassessment', path: '/arui/sample/continuous', category: 'ARUI' },
  { id: '11', name: 'ARUI_11_Sample_Public_Profile', path: '/arui/sample/profile', category: 'ARUI' },
  { id: '12', name: 'ARUI_12_Standalone_HTML_Profile', path: '/samples/ARUI_Institutional_Profile.html', category: 'ARUI' },

  // ECRI Sample Pages
  { id: '01', name: 'ECRI_01_Sample_Home_Overview', path: '/ecri/sample', category: 'ECRI' },
  { id: '02', name: 'ECRI_02_Sample_Institution_Scorecard', path: '/ecri/sample/institution', category: 'ECRI' },
  { id: '03', name: 'ECRI_03_Sample_Reports_Showcase', path: '/ecri/sample/reports', category: 'ECRI' },
  { id: '04', name: 'ECRI_04_Continuous_Employability_Tracking', path: '/ecri/sample/continuous', category: 'ECRI' },
  { id: '05', name: 'ECRI_05_Assessor_Portal_Demo_View', path: '/ecri/sample/assessor', category: 'ECRI' },
  { id: '06', name: 'ECRI_06_Sample_Public_Profile', path: '/ecri/sample/profile', category: 'ECRI' }
];

async function captureAllLongScreenshots() {
  console.log('🚀 Starting Full-Page (Long) Screenshot Capture for ARUI & ECRI...');
  console.log(`📁 Saving to: ${TARGET_FOLDER}\n`);

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1080 },
    deviceScaleFactor: 2, // High resolution retina capture
  });
  const page = await context.newPage();

  let successCount = 0;

  for (const item of pagesToCapture) {
    const fullUrl = `${BASE_URL}${item.path}`;
    const filename = `${item.name}.png`;
    const targetFile = path.join(TARGET_FOLDER, filename);
    const artifactFile = path.join(ARTIFACT_FOLDER, filename);

    console.log(`📸 [${item.category}] Capturing: ${item.path} -> ${filename}`);

    try {
      await page.goto(fullUrl, { waitUntil: 'networkidle', timeout: 30000 });
      // Allow animations and render transitions to settle
      await page.waitForTimeout(1000);

      // Capture full-page / long screenshot
      await page.screenshot({
        path: targetFile,
        fullPage: true,
      });

      // Copy to artifact folder
      fs.copyFileSync(targetFile, artifactFile);

      const stats = fs.statSync(targetFile);
      const sizeKb = Math.round(stats.size / 1024);
      console.log(`   ✅ Success (${sizeKb} KB)`);
      successCount++;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error(`   ❌ Failed to capture ${item.path}:`, msg);
    }
  }

  await browser.close();

  console.log(`\n🎉 Capture Complete! Successfully captured ${successCount}/${pagesToCapture.length} long screenshots.`);
  console.log(`📁 Destination Folder: ${TARGET_FOLDER}`);
}

captureAllLongScreenshots().catch(err => {
  console.error('Fatal execution error:', err);
  process.exit(1);
});
