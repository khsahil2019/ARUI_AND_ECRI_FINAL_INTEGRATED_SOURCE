import { chromium } from 'playwright';
import path from 'path';
import fs from 'fs';
import { marked } from 'marked';

const INPUT_MD = path.join(process.cwd(), '..', 'KMC_Lucknow_Acceptance_Report.md');
const ARTIFACT_DIR = '/Users/sahilkhan/.gemini/antigravity-ide/brain/0bb369bf-39f6-450e-885f-0127265a452f';
const CURRENT_ARTIFACT_DIR = '/Users/sahilkhan/.gemini/antigravity-ide/brain/a02a8bc1-4485-4554-9bc7-79cbe3f35950';

function convertImageToBase64(rawPath: string): string {
  try {
    let cleanPath = rawPath.replace('file://', '').trim();
    if (!fs.existsSync(cleanPath)) {
      cleanPath = path.join(ARTIFACT_DIR, path.basename(cleanPath));
    }
    if (fs.existsSync(cleanPath)) {
      const data = fs.readFileSync(cleanPath);
      const ext = path.extname(cleanPath).replace('.', '') || 'png';
      return `data:image/${ext};base64,${data.toString('base64')}`;
    }
  } catch (e) {
    console.warn(`Could not load image: ${rawPath}`);
  }
  return rawPath;
}

async function run() {
  console.log(`Reading: ${INPUT_MD}`);
  let mdContent = fs.readFileSync(INPUT_MD, 'utf-8');

  // Replace all image references with base64 data URIs
  mdContent = mdContent.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (match, alt, imgPath) => {
    const b64 = convertImageToBase64(imgPath);
    return `![${alt}](${b64})`;
  });

  const parsedHtml = marked.parse(mdContent);

  const fullHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>KMC Lucknow Final Acceptance Report — ARUI</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Newsreader:ital,wght@0,600;0,700;1,600&display=swap');
    
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      color: #0f172a;
      background: #ffffff;
      line-height: 1.6;
      font-size: 12.5px;
      padding: 24px 32px;
    }

    h1 {
      font-family: 'Newsreader', Georgia, serif;
      font-size: 26px;
      font-weight: 700;
      color: #0f2744;
      border-bottom: 2px solid #0f766e;
      padding-bottom: 10px;
      margin-top: 10px;
      margin-bottom: 16px;
    }

    h2 {
      font-size: 17px;
      font-weight: 700;
      color: #0f2744;
      border-bottom: 1px solid #e2e8f0;
      padding-bottom: 6px;
      margin-top: 28px;
      margin-bottom: 12px;
      page-break-after: avoid;
    }

    h3 {
      font-size: 14px;
      font-weight: 700;
      color: #0f766e;
      margin-top: 20px;
      margin-bottom: 8px;
      page-break-after: avoid;
    }

    p {
      margin-bottom: 12px;
      color: #334155;
    }

    strong {
      color: #0f2744;
    }

    hr {
      border: 0;
      border-top: 1px solid #e2e8f0;
      margin: 20px 0;
    }

    table {
      width: 100%;
      border-collapse: collapse;
      margin: 14px 0 20px 0;
      font-size: 11.5px;
      page-break-inside: avoid;
    }

    th {
      background: #f1f5f9;
      color: #0f2744;
      font-weight: 700;
      text-align: left;
      padding: 7px 10px;
      border: 1px solid #cbd5e1;
    }

    td {
      padding: 7px 10px;
      border: 1px solid #e2e8f0;
      color: #1e293b;
      vertical-align: top;
    }

    tr:nth-child(even) td {
      background: #f8fafc;
    }

    a {
      color: #0f766e;
      text-decoration: none;
      font-weight: 600;
      word-break: break-all;
    }

    code {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 11px;
      background: #f1f5f9;
      padding: 2px 5px;
      border-radius: 4px;
      border: 1px solid #e2e8f0;
      color: #0f2744;
    }

    ul, ol {
      margin-left: 20px;
      margin-bottom: 12px;
    }

    li {
      margin-bottom: 6px;
    }

    img {
      max-width: 100%;
      height: auto;
      display: block;
      margin: 12px auto 16px auto;
      border: 1px solid #cbd5e1;
      border-radius: 6px;
      box-shadow: 0 2px 6px rgba(0,0,0,0.06);
      page-break-inside: avoid;
    }

    .header-tag {
      display: inline-block;
      background: #0f766e;
      color: white;
      font-size: 11px;
      font-weight: 700;
      padding: 4px 10px;
      border-radius: 4px;
      letter-spacing: 0.05em;
      margin-bottom: 8px;
    }
  </style>
</head>
<body>
  <div class="header-tag">ARUI OFFICIAL AUDIT REPORT</div>
  ${parsedHtml}
</body>
</html>`;

  console.log('Launching headless browser to compile PDF...');
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  
  await page.setContent(fullHtml, { waitUntil: 'networkidle' });
  
  const destPaths = [
    path.join(CURRENT_ARTIFACT_DIR, 'KMC_Lucknow_Acceptance_Report.pdf'),
    path.join(process.cwd(), '..', 'KMC_Lucknow_Acceptance_Report.pdf'),
    path.join(process.cwd(), '..', 'university-insights-main', 'public', 'KMC_Lucknow_Acceptance_Report.pdf'),
  ];

  for (const dest of destPaths) {
    const dir = path.dirname(dest);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    console.log(`Printing PDF to: ${dest}`);
    await page.pdf({
      path: dest,
      format: 'A4',
      printBackground: true,
      margin: {
        top: '15mm',
        bottom: '15mm',
        left: '12mm',
        right: '12mm',
      },
      displayHeaderFooter: true,
      headerTemplate: '<div></div>',
      footerTemplate: `
        <div style="width: 100%; font-size: 9px; padding: 0 15mm; color: #94a3b8; display: flex; justify-content: space-between; font-family: sans-serif;">
          <span>Khwaja Moinuddin Chishti Language University, Lucknow · ARUI Final Acceptance Report</span>
          <span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span>
        </div>
      `
    });
  }

  await browser.close();
  console.log(`✅ Acceptance Report PDF successfully created across all targets!`);
}

run().catch(err => {
  console.error('Failed to convert Markdown to PDF:', err);
  process.exit(1);
});
