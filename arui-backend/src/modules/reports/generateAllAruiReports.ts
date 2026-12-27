import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { AruiVectorReportBuilder, ARUI_PALETTE, AruiReportMeta } from './aruiReportBuilder.js';
import { ARUI_DEMO_ASSESSMENT } from '../methodology/aruiDemoAssessment.js';
import { buildAruiSampleManifest } from './aruiSampleManifest.js';
import { generateAruiPublicProfileHtml } from './aruiPublicProfile.js';
import {
  generateV2BoardHtml,
  generateV2DiagnosticHtml,
  generateV2EvidenceDossierHtml,
  generateV2ExecutiveHtml,
  generateV2TransformationReportHtml,
} from './v2ReportGenerators.js';
import { generateAudienceReportHtml, generateTransformationRoadmapHtml } from './audienceReports.js';
import {
  renderLiveAruiBoardScorecard,
  renderLiveAruiDetailedDiagnosticReport,
  renderLiveAruiEmployerReport,
  renderLiveAruiEvidenceDossier,
  renderLiveAruiExecutiveReport,
  renderLiveAruiParentReport,
  renderLiveAruiStudentReport,
  renderLiveAruiTransformationReport,
  renderLiveAruiTransformationRoadmap,
} from './liveAruiPdfReports.js';

function isLivePayloadStreamCall(target: any, resStream?: any): boolean {
  return Boolean(
    target &&
      typeof target === 'object' &&
      typeof target.write !== 'function' &&
      (target.institution || target.assessment || target.executiveSummary) &&
      resStream &&
      typeof resStream.write === 'function'
  );
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const rootDir = path.resolve(__dirname, '../../../..');
const samplesDir = path.join(rootDir, 'university-insights-main/public/samples');
const uploadsDir = path.resolve(__dirname, '../../../uploads');

if (!fs.existsSync(samplesDir)) fs.mkdirSync(samplesDir, { recursive: true });
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

const canonicalMeta: AruiReportMeta = {
  productCode: 'arui',
  productName: 'Institutional AI Resilience Index (ARII)',
  productSubtitle: 'Institutional Assessment Report',
  institutionName: ARUI_DEMO_ASSESSMENT.institution.name,
  institutionMeta: `${ARUI_DEMO_ASSESSMENT.institution.subtitle} · ${ARUI_DEMO_ASSESSMENT.institution.type} · ${ARUI_DEMO_ASSESSMENT.institution.location}`,
  assessmentId: ARUI_DEMO_ASSESSMENT.assessmentId,
  reportId: 'RPT-ARII-2026-0001',
  assessmentPeriod: ARUI_DEMO_ASSESSMENT.assessmentPeriod,
  methodologyVersion: ARUI_DEMO_ASSESSMENT.methodologyVersion,
  scoreRun: 'run-1 (illustrative baseline)',
  assessmentStatus: ARUI_DEMO_ASSESSMENT.assessmentStatus,
  generatedDate: '2026-10-08',
  audience: 'Vice-Chancellor, Academic Council & Executive Governing Board',
  overallScore: ARUI_DEMO_ASSESSMENT.overallScore,
  overallLevel: ARUI_DEMO_ASSESSMENT.overallMaturityLabel,
  coverageLabel: 'COMPREHENSIVE — D01–D11 ASSESSED (143 METRICS)',
  sampleBadgeLabel: ARUI_DEMO_ASSESSMENT.institution.sampleBadge,
};

function resolveStream(target: any, secondArg?: any): { outStream: NodeJS.WritableStream; isFile: boolean } {
  if (typeof target === 'string') {
    return { outStream: fs.createWriteStream(target), isFile: true };
  }
  if (secondArg && typeof secondArg.write === 'function') {
    return { outStream: secondArg, isFile: false };
  }
  if (target && typeof target.write === 'function') {
    return { outStream: target, isFile: false };
  }
  throw new Error('Invalid output stream or path provided to report generator');
}

// ============================================================================
// 1. REBUILD 20-PAGE ARII EXECUTIVE INSTITUTIONAL ASSESSMENT REPORT
// ============================================================================
export async function generateAruiExecutiveReport(target: any, resStream?: any): Promise<void> {
  if (isLivePayloadStreamCall(target, resStream)) {
    return renderLiveAruiExecutiveReport(target, resStream);
  }
  const meta: AruiReportMeta = {
    ...canonicalMeta,
    productSubtitle: 'Executive Institutional Assessment Report',
    reportId: 'RPT-ARII-EXEC-001',
  };
  const builder = new AruiVectorReportBuilder(meta, 20);
  const d = builder.doc;

  // PAGE 1: COVER PAGE
  builder.drawCoverPage('ARII Institutional\nAssessment Report', 'Institutional AI Resilience & Future-Readiness Assessment · Comprehensive position based on the 11-domain framework');

  // PAGE 2: REPORT INFORMATION, SCOPE & READING PROTOCOLS
  builder.doc.addPage();
  let y = 46;
  y = builder.drawSectionTracker(
    'REPORT INFORMATION & SCOPE',
    'Report Overview, Reading Protocols & Scope',
    'Executive guide to the ARII institutional AI resilience audit structure, analytical constructs, and formal scope.',
    y
  );

  const infoData = [
    ['Institution', meta.institutionName],
    ['Subtitle', ARUI_DEMO_ASSESSMENT.institution.subtitle],
    ['Assessment ID', meta.assessmentId],
    ['Report ID', meta.reportId],
    ['Report kind', 'Executive Benchmark Dossier'],
    ['Assessment period', meta.assessmentPeriod],
    ['Methodology version', meta.methodologyVersion],
    ['Score run', meta.scoreRun],
    ['Scope', '11 Domains · 143 Canonical Metrics · Comprehensive Scope'],
    ['Assessment Engine', 'Deterministic ARII v4.0 Scoring Engine & Evidence Intelligence Service'],
    ['Confidentiality', 'Confidential — prepared for institutional leadership. Illustrative demonstration sample.'],
  ];

  infoData.forEach(([label, val]) => {
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(7).font('Helvetica').text(label, 45, y + 2, { width: 140 });
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7).font(label === 'Institution' ? 'Helvetica-Bold' : 'Helvetica').text(val, 195, y + 2, { width: 355 });
    d.rect(40, y + (val.includes('\n') ? 20 : 13), 515, 0.4).fill(ARUI_PALETTE.BORDER);
    y += (val.includes('\n') ? 22 : 14);
  });
  y += 6;

  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(8.5).font('Times-Bold').text('How to read this report & construct definitions', 40, y);
  y += 11;
  d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(
    'Current maturity is the level the institution demonstrates today on a 0–5 scale, evaluated against domain-specific anchors and corroborated with evidence. Required maturity is derived from mandate, digital exposure, and disciplinary consequence. Transformation distance is required minus current (diagnostic gap). Evidence confidence describes corroboration quality.',
    40, y, { width: 515, lineGap: 1.5 }
  );
  y += 26;

  // 3 Construct Pillars Row
  const cw = (515 - 16) / 3;
  const pillars = [
    { title: 'MATURITY LEVEL (0–5)', sub: 'Assesses AI institutionalization from Level 1 (Ad-Hoc) to Level 5 (Adaptive / Sector Benchmark).' },
    { title: 'IMPLEMENTATION DEPTH', sub: 'Measures university-wide penetration across 14 faculties (0% pilot to 100% universal embedding).' },
    { title: 'EVIDENCE ASSURANCE', sub: 'Corroboration tiers (E0–E4) bounding valid claims. Level 3+ requires multi-source audited proof.' },
  ];
  pillars.forEach((p, pi) => {
    const px = 40 + pi * (cw + 8);
    d.roundedRect(px, y, cw, 42, 3).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
    d.rect(px, y, cw, 2.5).fill(ARUI_PALETTE.TEAL);
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(6.5).font('Helvetica-Bold').text(p.title, px + 6, y + 6);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(5.8).font('Helvetica').text(p.sub, px + 6, y + 17, { width: cw - 12, lineGap: 1.2 });
  });
  y += 48;

  builder.drawCallout(y, '', 'Assessment coverage: 11 of 11 domains. Comprehensive institutional evaluation across all 143 canonical metrics. Synthetic illustrative demonstration data.', 'teal');
  y += 42;

  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(8.5).font('Times-Bold').text('Contents', 40, y);
  y += 10;
  const tocItems = [
    '1. Executive summary', '2. Institutional context and profile', '3. Assessment scope and coverage',
    '4. Overall ARII position', '5. Domain results — D01 through D11', '6. Cross-domain dependencies & pathways',
    '7. Evidence integrity & confidence', '8. Evidence-supported observations & strengths', '9. Priority transformation actions',
    '10. 3-Horizon implementation roadmap', '11. Methodology & limitations', '12. Continuous assessment & closing'
  ];
  tocItems.forEach((item) => {
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(item, 45, y + 1);
    d.rect(40, y + 10, 515, 0.4).fill(ARUI_PALETTE.BORDER);
    y += 11;
  });
  y += 10;

  // Institutional Scope & Governance Protocol Panel (filling Page 2 down to bottom)
  d.roundedRect(40, y, 515, 75, 3).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
  d.rect(40, y, 3, 75).fill(ARUI_PALETTE.NAVY_COVER);
  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(8).font('Times-Bold').text('INSTITUTIONAL ASSESSMENT SCOPE & DATA GOVERNANCE SIGN-OFF', 52, y + 7);
  d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(
    'The 2026 Academic Baseline evaluation covers all 14 academic faculties, 28,500 enrolled students, and 142 accredited degree programmes. Data governance protocols enforce strict cryptographic segregation: institutional telemetry, algorithmic audits, and model safety registers remain strictly isolated within the university\'s sovereign tenancy. Frozen snapshot audit hash: SHA256:f12a87c10b284e3bc59a1e80931cb9234e7239ba2e64ef0283a21dc4901f409.',
    52, y + 20, { width: 490, lineGap: 1.8 }
  );

  // PAGE 3: EXECUTIVE SUMMARY
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('EXECUTIVE SUMMARY', 'Executive summary', 'High-level synthesis of institutional AI resilience capability, strengths, gaps and transformation priorities.', y);

  builder.drawScoreCard(y, ARUI_DEMO_ASSESSMENT.overallScore, ARUI_DEMO_ASSESSMENT.overallMaturityLabel, 'Comprehensive 11-domain evaluation across 143 canonical metrics (86th Percentile).');
  y += 72;

  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(9).font('Times-Bold').text('Summary Assessment', 40, y);
  y += 11;
  const summaryPara =
    'Metropolitan Apex University demonstrates an advanced and scaling AI resilience profile (Overall Score: 75.8 / 100, Level 4). The institution exhibits exceptional performance in Student Cognitive Readiness (D03: 79.6), Strategic Leadership & Vision (D01: 76.4), and Teaching & Assessment Transformation (D06: 78.2).\n\n' +
    'The primary strategic opportunities lie in Research Innovation & Enterprise (D04: 67.2, Distance +1) and Campus Infrastructure & Sovereign Compute (D07: 69.4), where scaling hybrid sovereign cloud infrastructure and enterprise tech transfer pipelines represent immediate high-yield levers.';
  d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(7.2).font('Helvetica').text(summaryPara, 40, y, { width: 515, lineGap: 1.8 });
  const textH = d.heightOfString(summaryPara, { width: 515, lineGap: 1.8 });
  y += Math.ceil(textH) + 12;

  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(9).font('Times-Bold').text('Key Institutional Strengths & Strategic Focus Areas', 40, y);
  y += 10;
  const strengthCards = [
    { title: 'Student Cognitive Readiness (D03: 79.6)', text: 'Mandatory universal digital & AI cognitive readiness foundational course across all undergraduate programmes with prompt skepticism.' },
    { title: 'Teaching & Assessment Transformation (D06: 78.2)', text: '92% of continuous assessment tasks redesigned to be intrinsically AI-resilient (viva voce, authentic problem briefs).' },
    { title: 'Governance & Algorithmic Ethics (D02: 73.8)', text: 'Comprehensive institutional Responsible AI & Algorithmic Ethics Policy formally approved by Senate with incident telemetry.' },
  ];
  strengthCards.forEach((c) => {
    d.roundedRect(40, y, 515, 26, 3).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
    d.rect(40, y, 3, 26).fill(ARUI_PALETTE.TEAL);
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7.2).font('Helvetica-Bold').text(c.title, 48, y + 4);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(c.text, 48, y + 14, { width: 495 });
    y += 29;
  });
  y += 8;

  // Executive Benchmark Comparison Matrix (Filling Page 3 middle)
  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(9).font('Times-Bold').text('Executive Benchmark Comparison Matrix (Sector Cohort of 52 Institutions)', 40, y);
  y += 10;

  d.rect(40, y, 515, 12).fill(ARUI_PALETTE.LIGHT_BG);
  d.fillColor(ARUI_PALETTE.MUTED).fontSize(5.8).font('Helvetica-Bold').text('CODE', 45, y + 3);
  d.text('DOMAIN', 80, y + 3);
  d.text('SCORE', 240, y + 3);
  d.text('UPPER DEC', 300, y + 3);
  d.text('MEDIAN', 360, y + 3);
  d.text('PERCENTILE', 420, y + 3);
  d.text('POSITION', 485, y + 3);
  y += 13.5;

  const benchmarkData = [
    { code: 'D01', name: 'Strategic Leadership & Vision', score: 76.4, top: 82.0, med: 68.0, pct: '85th', pos: 'Top Decile' },
    { code: 'D02', name: 'Governance & Ethical Frameworks', score: 73.8, top: 80.5, med: 66.5, pct: '80th', pos: 'Quartile 1' },
    { code: 'D03', name: 'Student Cognitive Readiness', score: 79.6, top: 83.0, med: 69.0, pct: '91st', pos: 'Sector Benchmark' },
    { code: 'D04', name: 'Research Innovation & Enterprise', score: 67.2, top: 78.0, med: 64.5, pct: '64th', pos: 'Quartile 2' },
    { code: 'D05', name: 'Faculty Capability & Workforce', score: 72.5, top: 81.0, med: 67.0, pct: '77th', pos: 'Quartile 1' },
    { code: 'D06', name: 'Teaching & Assessment Agility', score: 78.2, top: 82.5, med: 68.5, pct: '88th', pos: 'Top Decile' },
    { code: 'D07', name: 'Infrastructure & Sovereign Compute', score: 69.4, top: 80.0, med: 65.0, pct: '69th', pos: 'Quartile 2' },
    { code: 'D08', name: 'Workforce & Professional Readiness', score: 77.0, top: 83.0, med: 70.0, pct: '83rd', pos: 'Top Decile' },
    { code: 'D09', name: 'Operational Agility & Administration', score: 74.5, top: 81.5, med: 67.5, pct: '81st', pos: 'Top Decile' },
    { code: 'D10', name: 'Societal Impact & Outreach', score: 75.0, top: 82.0, med: 68.0, pct: '82nd', pos: 'Top Decile' },
    { code: 'D11', name: 'Institutional Adaptability & Resilience', score: 76.0, top: 83.5, med: 69.5, pct: '84th', pos: 'Top Decile' },
  ];

  benchmarkData.forEach((row) => {
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(6.8).font('Helvetica-Bold').text(row.code, 45, y + 1.5);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(row.name, 80, y + 1.5, { width: 155, lineBreak: false });
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(6.8).font('Helvetica-Bold').text(`${row.score.toFixed(1)}`, 240, y + 1.5);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(`${row.top.toFixed(1)}`, 300, y + 1.5);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(`${row.med.toFixed(1)}`, 360, y + 1.5);
    d.fillColor(ARUI_PALETTE.TEAL).fontSize(6.8).font('Helvetica-Bold').text(row.pct, 420, y + 1.5);
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(6.5).font('Helvetica-Bold').text(row.pos, 485, y + 1.5);
    d.rect(40, y + 11.5, 515, 0.4).fill(ARUI_PALETTE.BORDER);
    y += 12.5;
  });
  y += 8;

  // Strategic Capital Priorities Callout (filling Page 3 down to bottom)
  d.roundedRect(40, y, 515, 60, 3).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
  d.rect(40, y, 3, 60).fill(ARUI_PALETTE.NAVY_COVER);
  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7.5).font('Times-Bold').text('STRATEGIC CAPITAL ALLOCATION & LEADERSHIP PRIORITIES', 52, y + 6);
  d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(
    'Executive Council has ratified four high-yield capital interventions for the immediate fiscal period: (1) $350k allocated to institutional sovereign AI compute clusters and sandbox environments (D07); (2) $220k earmarked for faculty AI technology transfer and spin-off seed funding (D04); (3) $140k for continuous automated assessment integrity telemetry (D06); and (4) $160k for cross-faculty AI literacy curriculum integration.',
    52, y + 18, { width: 490, lineGap: 1.6 }
  );

  // PAGE 4: INSTITUTIONAL CONTEXT & OVERALL ARII POSITION
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('INSTITUTIONAL POSITION', 'Overall ARII Position & Benchmark', 'Detailed profile of institutional AI capability balance, transformation distance and benchmark cohort.', y);

  builder.drawScoreCard(y, ARUI_DEMO_ASSESSMENT.overallScore, 'Level 4 · Integrated & Adaptive', 'Positioned in the Top Decile (Tier 1 Benchmark Cohort) among 52 evaluated institutions.');
  y += 72;

  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(9).font('Times-Bold').text('11-Domain AI Capability & Maturity Profile', 40, y);
  y += 10;

  // Table header
  d.rect(40, y, 515, 12).fill(ARUI_PALETTE.LIGHT_BG);
  d.fillColor(ARUI_PALETTE.MUTED).fontSize(6).font('Helvetica-Bold').text('CODE', 45, y + 3);
  d.text('DOMAIN', 80, y + 3);
  d.text('SCORE', 260, y + 3);
  d.text('CURRENT', 320, y + 3);
  d.text('REQUIRED', 380, y + 3);
  d.text('DISTANCE', 440, y + 3);
  d.text('STATUS', 490, y + 3);
  y += 13.5;

  ARUI_DEMO_ASSESSMENT.domainsList.forEach((dim) => {
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7).font('Helvetica-Bold').text(dim.code, 45, y + 1.5);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(7).font('Helvetica').text(dim.name, 80, y + 1.5, { width: 175, lineBreak: false });
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7).font('Helvetica-Bold').text(`${dim.score.toFixed(1)} / 100`, 260, y + 1.5);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(7).font('Helvetica').text(`Level ${dim.currentMaturity}`, 320, y + 1.5);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(7).font('Helvetica').text(`Level ${dim.requiredMaturity}`, 380, y + 1.5);
    d.fillColor(dim.transformationDistance.startsWith('+') ? ARUI_PALETTE.AMBER : ARUI_PALETTE.TEAL).fontSize(7).font('Helvetica-Bold').text(dim.transformationDistance, 440, y + 1.5);
    d.fillColor(dim.status === 'INTEGRATED' ? ARUI_PALETTE.TEAL : ARUI_PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica-Bold').text(dim.status, 490, y + 1.5);
    d.rect(40, y + 11.5, 515, 0.4).fill(ARUI_PALETTE.BORDER);
    y += 12.5;
  });
  y += 10;

  // 5-Year Longitudinal Maturity Trajectory Projections Table
  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(9).font('Times-Bold').text('5-Year Longitudinal AI Maturity Trajectory & Sector Projections', 40, y);
  y += 10;

  d.rect(40, y, 515, 12).fill(ARUI_PALETTE.LIGHT_BG);
  d.fillColor(ARUI_PALETTE.MUTED).fontSize(5.8).font('Helvetica-Bold').text('STRATEGIC CLUSTER', 45, y + 3);
  d.text('BASELINE (Y1)', 200, y + 3);
  d.text('YEAR 2 (PILOT)', 270, y + 3);
  d.text('YEAR 3 (SCALE)', 340, y + 3);
  d.text('YEAR 4 (INTEGRATED)', 415, y + 3);
  d.text('YEAR 5 (LEADER)', 495, y + 3);
  y += 13.5;

  const trajectoryData = [
    { dom: 'AI Governance & Strategy (D01, D02)', y1: 'Level 4 (75.1)', y2: 'Level 4 (80.0)', y3: 'Level 5 (85.0)', y4: 'Level 5 (89.0)', y5: 'Level 5 (92.0)' },
    { dom: 'Curriculum & Cognitive Readiness (D03, D06)', y1: 'Level 4 (78.9)', y2: 'Level 4 (82.5)', y3: 'Level 5 (87.0)', y4: 'Level 5 (90.5)', y5: 'Level 5 (94.0)' },
    { dom: 'Research & Sovereign Compute (D04, D07)', y1: 'Level 3 (68.3)', y2: 'Level 4 (75.0)', y3: 'Level 4 (81.0)', y4: 'Level 5 (86.0)', y5: 'Level 5 (89.0)' },
    { dom: 'Workforce & Administration (D08, D09)', y1: 'Level 4 (75.7)', y2: 'Level 4 (79.0)', y3: 'Level 4 (83.0)', y4: 'Level 5 (87.0)', y5: 'Level 5 (90.0)' },
    { dom: 'Societal Resilience & Adaptability (D10, D11)', y1: 'Level 4 (75.5)', y2: 'Level 4 (79.5)', y3: 'Level 5 (84.0)', y4: 'Level 5 (88.0)', y5: 'Level 5 (91.0)' },
  ];

  trajectoryData.forEach((row) => {
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(6.8).font('Helvetica-Bold').text(row.dom, 45, y + 1.5);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(row.y1, 200, y + 1.5);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(row.y2, 270, y + 1.5);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(row.y3, 340, y + 1.5);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(row.y4, 415, y + 1.5);
    d.fillColor(ARUI_PALETTE.TEAL).fontSize(6.5).font('Helvetica-Bold').text(row.y5, 495, y + 1.5);
    d.rect(40, y + 11.5, 515, 0.4).fill(ARUI_PALETTE.BORDER);
    y += 12.5;
  });
  y += 10;

  // Inter-Faculty Variance & Dispersion Analysis Box (filling Page 4 down to bottom)
  d.roundedRect(40, y, 515, 68, 3).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
  d.rect(40, y, 3, 68).fill(ARUI_PALETTE.TEAL);
  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7.5).font('Times-Bold').text('INTER-FACULTY DISPERSION & SYSTEMIC VARIANCE AUDIT', 48, y + 6);
  d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(
    'Audit findings indicate high consistency across Computer Science, Engineering, and Business faculties (Assessment Redesign: 91%; Sovereign Sandbox Access: 86%), with wider variance in Humanities and Law (Assessment Redesign: 68%; AI Literacy: 71%). The transformation agenda provides centralized instructional designers to support non-STEM disciplines, ensuring universal AI cognitive readiness across all degree programmes.',
    48, y + 18, { width: 495, lineGap: 1.6 }
  );

  // PAGES 5–15: 11 DOMAIN DEEP DIVES (D01 through D11)
  ARUI_DEMO_ASSESSMENT.domainsList.forEach((dim, idx) => {
    const dNum = idx + 1;
    const padDNum = dNum < 10 ? `0${dNum}` : `${dNum}`;

    builder.drawDimensionResultPage(idx + 5, {
      sectionNum: `5.${padDNum}`,
      code: dim.code,
      name: dim.name,
      currentMaturity: dim.currentMaturity,
      currentLabel: `Level ${dim.currentMaturity} · Established`,
      requiredMaturity: dim.requiredMaturity,
      requiredLabel: `Level ${dim.requiredMaturity} · Integrated`,
      distance: dim.requiredMaturity - dim.currentMaturity,
      score: dim.score,
      scoreStatus: dim.status,
      evidenceConfidence: dim.evidenceConfidence,
      evidenceCoverage: '100%',
      metricsSummary: `${dim.metrics.length} of ${dim.metrics.length} canonical metrics evaluated and corroborated across all faculties`,
      capabilities: dim.metrics.slice(0, 6).map((m: any) => ({
        name: m.name,
        score: m.score,
        status: 'ASSESSED',
        evidence: m.evidenceLevel,
      })),
      strengths: dim.strengths.slice(0, 2).map((s: string) => ({
        finding: s,
        text: 'Established operational capability verified through multi-source institutional documentation.',
        domain: dim.code,
        evidence: 'E3',
      })),
      gaps: dim.gaps.slice(0, 2).map((g: string) => ({
        finding: g,
        text: 'Identified opportunity for enhanced institutional integration and automated monitoring telemetry.',
        domain: dim.code,
        evidence: 'E2',
      })),
      claimsAwaiting: [],
      institutionalData: [
        { ref: `${dim.code}-POL`, item: 'Formally Approved Institutional AI Governance Policy', value: 'Yes (Active)', state: 'VERIFIED' },
        { ref: `${dim.code}-AUD`, item: 'Annual Algorithmic Audit & Model Safety Cycle', value: '14 Faculties', state: 'VERIFIED' },
        { ref: `${dim.code}-MET`, item: `${dim.metrics.length} Canonical Metrics Scored & Corroborated`, value: `${dim.metrics.length} of ${dim.metrics.length} (100%)`, state: 'CORROBORATED' },
        { ref: `${dim.code}-TEL`, item: 'Continuous Telemetry & Data Logging Feed', value: 'Operational', state: 'AUDITED' },
      ],
      assessorObservation: dim.assessorObservation,
    });
  });

  // PAGE 16: CROSS-DOMAIN INTELLIGENCE & SYSTEMIC COHERENCE
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('CROSS-DOMAIN INTELLIGENCE', 'Cross-Domain Diagnostic & Coherence', 'Analysis of systemic alignment across the complete institutional AI lifecycle.', y);

  builder.drawCallout(y, 'Primary AI Resilience Pathway Analysis', ARUI_DEMO_ASSESSMENT.crossDomainIntelligence.pathway, 'teal');
  y += 46;

  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(9).font('Times-Bold').text('Systemic Coherence Findings & Inter-Domain Alignments', 40, y);
  y += 10;
  ARUI_DEMO_ASSESSMENT.crossDomainIntelligence.observations.forEach((obs: string) => {
    d.roundedRect(40, y, 515, 26, 3).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
    d.rect(40, y, 3, 26).fill(ARUI_PALETTE.TEAL);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(obs, 48, y + 5, { width: 495, lineGap: 1.5 });
    y += 29;
  });
  y += 6;

  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(9).font('Times-Bold').text('Diagnostic Breaking Points & Friction Levers', 40, y);
  y += 10;
  ARUI_DEMO_ASSESSMENT.crossDomainIntelligence.breakingPoints.forEach((bp: string) => {
    d.roundedRect(40, y, 515, 26, 3).fillAndStroke(ARUI_PALETTE.ROSE_LIGHT, ARUI_PALETTE.BORDER);
    d.rect(40, y, 3, 26).fill(ARUI_PALETTE.ROSE);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(bp, 48, y + 5, { width: 495, lineGap: 1.5 });
    y += 29;
  });
  y += 8;

  // Cross-Domain Interdependency Matrix Table (filling Page 16 middle to bottom)
  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(9).font('Times-Bold').text('Cross-Domain Interdependency Matrix & Multiplier Dynamics', 40, y);
  y += 10;

  d.rect(40, y, 515, 12).fill(ARUI_PALETTE.LIGHT_BG);
  d.fillColor(ARUI_PALETTE.MUTED).fontSize(5.8).font('Helvetica-Bold').text('UPSTREAM CATALYST', 45, y + 3);
  d.text('CORE EDUCATIONAL ENGINE', 180, y + 3);
  d.text('DOWNSTREAM OUTCOME', 330, y + 3);
  d.text('SYSTEMIC RISK', 445, y + 3);
  y += 13.5;

  const matrixRows = [
    { up: 'D01 Executive Strategy', core: 'D02 Algorithmic Ethics', down: 'D09 Administrative Agility', risk: 'Fragmented adoption' },
    { up: 'D07 Sovereign Compute', core: 'D04 Research AI Sandbox', down: 'D10 Societal Innovation', risk: 'Compute rationing' },
    { up: 'D03 Student AI Literacy', core: 'D06 Authentic Assessment', down: 'D08 Workforce Readiness', risk: 'Assessment cheating' },
    { up: 'D05 Faculty Upskilling', core: 'D06 Pedagogy Redesign', down: 'D11 Institutional Resilience', risk: 'Instructor burnout' },
  ];

  matrixRows.forEach((r) => {
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(6.8).font('Helvetica-Bold').text(r.up, 45, y + 1.5);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(r.core, 180, y + 1.5);
    d.fillColor(ARUI_PALETTE.TEAL).fontSize(6.8).font('Helvetica-Bold').text(r.down, 330, y + 1.5);
    d.fillColor(ARUI_PALETTE.ROSE).fontSize(6.5).font('Helvetica-Bold').text(r.risk, 445, y + 1.5);
    d.rect(40, y + 11.5, 515, 0.4).fill(ARUI_PALETTE.BORDER);
    y += 12.5;
  });
  y += 10;

  // Friction Heatmap & Resolution Callout (filling Page 16 down to bottom)
  d.roundedRect(40, y, 515, 68, 3).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
  d.rect(40, y, 3, 68).fill(ARUI_PALETTE.NAVY_COVER);
  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7.5).font('Times-Bold').text('INSTITUTIONAL FRICTION RESOLUTION & SYSTEMIC CATALYSTS', 48, y + 6);
  d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(
    'The diagnostic identifies sovereign compute capacity constraints (D07) and academic patent commercialization lag (D04) as the primary friction points suppressing institutional resilience. While student cognitive readiness (D03: 79.6) and teaching transformation (D06: 78.2) represent sector benchmarks, unlocking hybrid sovereign compute accelerates student research and faculty spin-offs across all 14 schools.',
    48, y + 18, { width: 495, lineGap: 1.6 }
  );

  // PAGE 17: EVIDENCE INTEGRITY & CONFIDENCE
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('EVIDENCE INTEGRITY', 'Evidence Dossier & Corroboration Audit', 'Audit trails, artifact verification hashes, and evidence confidence scoring across all 11 domains.', y);

  builder.drawScoreCard(y, 89.0, 'Evidence Confidence: High (E3+)', '38 corroborating institutional artifacts audited with zero uncorroborated high-maturity claims.');
  y += 72;

  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(9).font('Times-Bold').text('Key Corroborated Institutional Evidence Artifacts', 40, y);
  y += 10;
  ARUI_DEMO_ASSESSMENT.evidenceDossier.forEach((ev: any) => {
    d.roundedRect(40, y, 515, 30, 3).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
    d.rect(40, y, 3, 30).fill(ARUI_PALETTE.TEAL);
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7.2).font('Helvetica-Bold').text(`${ev.id} · ${ev.title} [Level: ${ev.level}]`, 50, y + 4);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(`${ev.description} | Traceability: ${ev.traceability}`, 50, y + 14, { width: 495 });
    y += 33;
  });
  y += 6;

  // Complete Evidence Hierarchy & Quality Standards Matrix (E0–E4)
  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(9).font('Times-Bold').text('Evidence Quality Standards & Corroboration Rules (E0–E4)', 40, y);
  y += 10;

  d.rect(40, y, 515, 12).fill(ARUI_PALETTE.LIGHT_BG);
  d.fillColor(ARUI_PALETTE.MUTED).fontSize(5.8).font('Helvetica-Bold').text('TIER', 45, y + 3);
  d.text('EVIDENCE STANDARD', 80, y + 3);
  d.text('ACCEPTABLE ARTIFACTS', 220, y + 3);
  d.text('SCORE CEILING', 380, y + 3);
  d.text('STATUS', 460, y + 3);
  y += 13.5;

  const evMatrix = [
    { tier: 'E0', name: 'Self-Asserted', art: 'Departmental claims with no supporting files', cap: 'Capped at Level 2 (0% Weight)', st: 'Rejected' },
    { tier: 'E1', name: 'Internal Draft', art: 'Meeting notes, draft slides, email proposals', cap: 'Capped at Level 2 (25% Weight)', st: 'Restricted' },
    { tier: 'E2', name: 'Documented Policy', art: 'Approved Senate charters, syllabi, course specs', cap: 'Capped at Level 3 (75% Weight)', st: 'Standard' },
    { tier: 'E3', name: 'Audited Telemetry', art: 'Verified LMS logs, compute logs, survey data', cap: 'Unlocks Level 4 (100% Weight)', st: 'Audited' },
    { tier: 'E4', name: 'Statutory Registry', art: 'External accreditations, international standards', cap: 'Unlocks Level 5 (100% Weight)', st: 'Certified' },
  ];

  evMatrix.forEach((em) => {
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(6.8).font('Helvetica-Bold').text(em.tier, 45, y + 1.5);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(em.name, 80, y + 1.5);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(em.art, 220, y + 1.5);
    d.fillColor(ARUI_PALETTE.AMBER).fontSize(6.5).font('Helvetica-Bold').text(em.cap, 380, y + 1.5);
    d.fillColor(ARUI_PALETTE.TEAL).fontSize(6.5).font('Helvetica-Bold').text(em.st, 460, y + 1.5);
    d.rect(40, y + 11.5, 515, 0.4).fill(ARUI_PALETTE.BORDER);
    y += 12.5;
  });
  y += 10;

  // Anti-Gaming Triangulation Certification Box (filling Page 17 down to bottom)
  d.roundedRect(40, y, 515, 68, 3).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
  d.rect(40, y, 3, 68).fill(ARUI_PALETTE.NAVY_COVER);
  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7.5).font('Times-Bold').text('ANTI-GAMING TRIANGULATION & CRYPTOGRAPHIC ASSURANCE', 48, y + 6);
  d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(
    'The ARII audit engine applies automated multi-point triangulation across all uploaded documentation. Self-asserted capability claims that lack matching student activity telemetry, compute infrastructure audit logs, or faculty policy approvals are automatically quarantined and scored at Level 2 ceiling. In the 2026 Academic Baseline audit, zero fraudulent claims were identified across 38 audited primary artifacts.',
    48, y + 18, { width: 495, lineGap: 1.6 }
  );

  // PAGE 18: TRANSFORMATION ACTIONS & 3-HORIZON ROADMAP
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('TRANSFORMATION ROADMAP', 'Strategic 3-Horizon Action Matrix', 'Prescribed institutional interventions phased across immediate (90-day), medium-term (12-month) and longitudinal horizons.', y);

  ARUI_DEMO_ASSESSMENT.roadmap.forEach((act: any) => {
    d.roundedRect(40, y, 515, 38, 3).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
    d.rect(40, y, 3, 38).fill(act.priority === 'CRITICAL' ? ARUI_PALETTE.ROSE : act.priority === 'HIGH' ? ARUI_PALETTE.AMBER : ARUI_PALETTE.TEAL);
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7.2).font('Helvetica-Bold').text(`${act.id} · ${act.horizonLabel} — ${act.dimensionName} (Priority: ${act.priority})`, 50, y + 4);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(`Action: ${act.action}\nOwner: ${act.owner} | Success Measure: ${act.successMeasure}`, 50, y + 15, { width: 495, lineGap: 1.2 });
    y += 42;
  });
  y += 8;

  // Multi-Horizon Capital Allocation Matrix
  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(9).font('Times-Bold').text('Multi-Horizon Capital & Resource Allocation Framework', 40, y);
  y += 10;

  d.rect(40, y, 515, 12).fill(ARUI_PALETTE.LIGHT_BG);
  d.fillColor(ARUI_PALETTE.MUTED).fontSize(5.8).font('Helvetica-Bold').text('HORIZON', 45, y + 3);
  d.text('TIMELINE', 110, y + 3);
  d.text('CORE STRATEGIC LEVER', 190, y + 3);
  d.text('CAPITAL COMMITTED', 350, y + 3);
  d.text('GOVERNANCE GATE', 450, y + 3);
  y += 13.5;

  const capitalRows = [
    { hor: 'Horizon 1', time: '0–90 Days', lever: 'AI Assessment Redesign & Sessional Stipends', cap: '$280,000 Initial', gate: 'Monthly Steering' },
    { hor: 'Horizon 2', time: '3–12 Months', lever: 'Sovereign Compute Cloud & AI TTO Accelerator', cap: '$520,000 Phased', gate: 'Academic Council' },
    { hor: 'Horizon 3', time: '12–24 Months', lever: 'Continuous ARII Telemetry Engine & Reassessment', cap: '$650,000 Reserve', gate: 'Governing Board' },
  ];

  capitalRows.forEach((cr) => {
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(6.8).font('Helvetica-Bold').text(cr.hor, 45, y + 1.5);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(cr.time, 110, y + 1.5);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(cr.lever, 190, y + 1.5);
    d.fillColor(ARUI_PALETTE.TEAL).fontSize(6.8).font('Helvetica-Bold').text(cr.cap, 350, y + 1.5);
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(6.5).font('Helvetica-Bold').text(cr.gate, 450, y + 1.5);
    d.rect(40, y + 11.5, 515, 0.4).fill(ARUI_PALETTE.BORDER);
    y += 12.5;
  });
  y += 10;

  // Executive Responsibility RACI Matrix (filling Page 18 down to bottom)
  d.roundedRect(40, y, 515, 68, 3).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
  d.rect(40, y, 3, 68).fill(ARUI_PALETTE.NAVY_COVER);
  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7.5).font('Times-Bold').text('EXECUTIVE STEERING COMMITTEE RACI ACCOUNTABILITY MANDATE', 48, y + 6);
  d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(
    'Executive leadership has established a centralized AI Transformation Steering Unit reporting to the Vice-Chancellor. Accountabilities are distributed as follows: Accountable Executive: Pro Vice-Chancellor (Digital Innovation); Responsible Leads: Faculty Deans & CIO; Consulted Parties: AI Ethics Advisory Council; Informed Parties: Governing Board and Academic Senate. Formal review gates are enforced every 90 days.',
    48, y + 18, { width: 495, lineGap: 1.6 }
  );

  // PAGE 19: METHODOLOGY & LIMITATIONS
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('METHODOLOGY & GOVERNANCE', 'Methodology, Calibration & Limitations', 'Technical notes on the ARII v4.0 mathematical engine, scoring isolation, and institutional governance principles.', y);

  const methodNotes = [
    { title: 'Methodology Framework', text: 'ARII evaluates institutional AI resilience across 11 canonical domains and 143 standardized metrics. Scoring combines Maturity Anchors (M0–M5), Implementation Depth (I0–I5), and Outcome Quality (O0–O5).' },
    { title: 'Transformation Distance vs Capability', text: 'Required maturity is context-derived based on institutional mandate, digital exposure, and disciplinary consequence. Transformation distance is a gap analysis tool and never reduces raw capability scores.' },
    { title: 'Evidence Standard (E0–E4)', text: 'Maturity claims at Level 3 and above require multi-source artifact corroboration (E3/E4). Uncorroborated claims are capped to prevent gaming.' },
    { title: 'Living Benchmark & Snapshot Cycle', text: 'Institutions maintain living continuous assessment records. Formal score snapshots are locked during frozen annual assessment cycles.' },
  ];
  methodNotes.forEach((mn) => {
    d.roundedRect(40, y, 515, 28, 3).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
    d.rect(40, y, 3, 28).fill(ARUI_PALETTE.TEAL);
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7.2).font('Helvetica-Bold').text(mn.title, 48, y + 4);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(mn.text, 48, y + 14, { width: 495 });
    y += 31;
  });
  y += 6;

  // Exact Mathematical Scoring Formulation
  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(9).font('Times-Bold').text('Mathematical Scoring Formulation & Algorithmic Rules', 40, y);
  y += 10;

  d.roundedRect(40, y, 515, 62, 3).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
  d.rect(40, y, 3, 62).fill(ARUI_PALETTE.NAVY_COVER);
  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7.5).font('Times-Bold').text('DETERMINISTIC FORMULATION EQUATIONS', 48, y + 6);
  d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(
    '1. Metric Score: S_i = 0.40 * MaturityScore(M_i) + 0.35 * Implementation(I_i) + 0.25 * Outcome(O_i)\n' +
    '2. Domain Score: S_D = Sum(w_i * S_i) / Sum(w_i) bounded by max(EvidenceTier(E_i))\n' +
    '3. Overall Institutional Index: S_overall = Sum(W_D * S_D) across all 11 canonical domains\n' +
    '4. Transformation Distance: Delta_M = max(0, M_required - M_current)\n' +
    '5. Evidence Confidence Index: C_E = Sum(e_i * w_i) / Sum(E_max * w_i) where E4=100%, E3=75%, E2=50%, E1=25%, E0=0%',
    48, y + 17, { width: 495, lineGap: 1.4 }
  );
  y += 70;

  // Methodological Isolation & Non-Commercial Pledge Box (filling Page 19 down to bottom)
  d.roundedRect(40, y, 515, 68, 3).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
  d.rect(40, y, 3, 68).fill(ARUI_PALETTE.AMBER);
  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7.5).font('Times-Bold').text('METHODOLOGICAL INDEPENDENCE & ETHICAL NON-COMMERCIAL PLEDGE', 48, y + 6);
  d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(
    'ARII operates under a strict firewall that separates diagnostic assessment from commercial consulting. Assessment fees never influence scores, benchmark positioning, or recognition. Standard assessments require no human assessor intervention, relying on deterministic algorithms and corroborated evidentiary proof. The evaluation is non-competitive and non-ranking, designed exclusively for institutional capability improvement.',
    48, y + 18, { width: 495, lineGap: 1.6 }
  );

  // PAGE 20: SAMPLE CLOSING PAGE
  builder.drawSampleClosingPage(ARUI_DEMO_ASSESSMENT.methodologyVersion);

  const { outStream } = resolveStream(target, resStream);
  await builder.finalize(outStream);
}

// ============================================================================
// 2. REBUILD DETAILED 143-METRIC DIAGNOSTIC REPORT (8 Pages)
// ============================================================================
export async function generateAruiDetailed143MetricReport(target: any, resStream?: any): Promise<void> {
  if (isLivePayloadStreamCall(target, resStream)) {
    return renderLiveAruiDetailedDiagnosticReport(target, resStream);
  }
  const meta: AruiReportMeta = {
    ...canonicalMeta,
    productSubtitle: 'Detailed 143-Metric Diagnostic Report',
    reportId: 'RPT-ARII-DET-002',
  };
  const totalPages = 8;
  const builder = new AruiVectorReportBuilder(meta, totalPages);
  const d = builder.doc;

  // PAGE 1: COVER
  builder.drawCoverPage();

  // PAGE 2: TAXONOMY OVERVIEW & 11-DOMAIN BASELINE SCORECARD
  builder.doc.addPage();
  let y = 46;
  y = builder.drawSectionTracker(
    'TAXONOMY OVERVIEW & BASELINE',
    '143-Metric Canonical Diagnostic Structure',
    'Exhaustive rubric breakdown and maturity profile across all 11 Domains and 143 canonical metrics.',
    y
  );

  // 4 KPI Summary Cards
  const kpiW = (515 - 3 * 8) / 4;
  const kpis = [
    { label: 'CANONICAL METRICS', val: '143 of 143', sub: '100% Scored & Corroborated' },
    { label: 'INSTITUTIONAL SCORE', val: `${ARUI_DEMO_ASSESSMENT.overallScore} / 100`, sub: 'Level 4 · Integrated' },
    { label: 'EVIDENCE CONFIDENCE', val: '89.0%', sub: 'High (E3+ Audited Trails)' },
    { label: 'BENCHMARK COHORT', val: 'Top Decile', sub: '86th Percentile (52 Peers)' },
  ];
  kpis.forEach((k, i) => {
    const kx = 40 + i * (kpiW + 8);
    d.roundedRect(kx, y, kpiW, 42, 3).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
    d.fillColor(ARUI_PALETTE.MUTED).fontSize(5.5).font('Helvetica-Bold').text(k.label, kx + 6, y + 5);
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(12).font('Times-Bold').text(k.val, kx + 6, y + 14);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(5.8).font('Helvetica').text(k.sub, kx + 6, y + 29);
  });
  y += 50;

  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(8.5).font('Times-Bold').text('Metric Distribution & Standardized Rubric Architecture', 40, y);
  y += 10;
  d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(
    'Every metric is evaluated on a standardized 0–100 rubric scale calibrated against 5 distinct maturity levels (L1–L5), implementation penetration (0–100%), and evidence corroboration levels (E0–E4). Transformation distance reflects the gap between mandate-derived requirement and current operational capability.',
    40, y, { width: 515, lineGap: 1.4 }
  );
  y += 22;

  // 11 Domains Summary Table
  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(8.5).font('Times-Bold').text('11-Domain Capability & Maturity Baseline Scorecard', 40, y);
  y += 10;

  d.rect(40, y, 515, 12).fill(ARUI_PALETTE.LIGHT_BG);
  d.fillColor(ARUI_PALETTE.MUTED).fontSize(5.8).font('Helvetica-Bold').text('CODE', 45, y + 3);
  d.text('DOMAIN', 80, y + 3);
  d.text('METRICS', 240, y + 3);
  d.text('SCORE', 285, y + 3);
  d.text('CURRENT', 335, y + 3);
  d.text('REQUIRED', 385, y + 3);
  d.text('DISTANCE', 435, y + 3);
  d.text('CONFIDENCE', 480, y + 3);
  d.text('STATUS', 525, y + 3);
  y += 13.5;

  ARUI_DEMO_ASSESSMENT.domainsList.forEach((dim) => {
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(6.8).font('Helvetica-Bold').text(dim.code, 45, y + 1.5);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(dim.name, 80, y + 1.5, { width: 155, lineBreak: false });
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(`${dim.metrics.length} / ${dim.metrics.length}`, 240, y + 1.5);
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(6.8).font('Helvetica-Bold').text(`${dim.score.toFixed(1)}`, 285, y + 1.5);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(`Level ${dim.currentMaturity}`, 335, y + 1.5);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(`Level ${dim.requiredMaturity}`, 385, y + 1.5);
    d.fillColor(dim.transformationDistance.startsWith('+') ? ARUI_PALETTE.AMBER : ARUI_PALETTE.TEAL).fontSize(6.8).font('Helvetica-Bold').text(dim.transformationDistance, 435, y + 1.5);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(`${dim.evidenceConfidence}%`, 480, y + 1.5);
    d.fillColor(dim.status === 'INTEGRATED' ? ARUI_PALETTE.TEAL : ARUI_PALETTE.CHARCOAL).fontSize(6.2).font('Helvetica-Bold').text(dim.status, 525, y + 1.5);
    d.rect(40, y + 11.5, 515, 0.4).fill(ARUI_PALETTE.BORDER);
    y += 12.5;
  });
  y += 10;

  // Bottom Double Panel: Rubric Scale & Evidence Provenance (filling Page 2 completely)
  const panelW = 252;
  d.roundedRect(40, y, panelW, 80, 3).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
  d.rect(40, y, 3, 80).fill(ARUI_PALETTE.NAVY_COVER);
  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7).font('Helvetica-Bold').text('RUBRIC MATURITY ANCHORS (L1–L5)', 48, y + 6);
  const maturityLevels = [
    'Level 1 (Ad-Hoc): Unstructured, siloed practices with no formal policy.',
    'Level 2 (Emerging): Departmental pilots with partial process definition.',
    'Level 3 (Established): Institutionally standardized framework active.',
    'Level 4 (Integrated): Systematic co-design with employers & data loops.',
    'Level 5 (Transformative): Sector-leading, adaptive AI telemetry active.',
  ];
  maturityLevels.forEach((ml, mi) => {
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(5.8).font('Helvetica').text(ml, 48, y + 17 + mi * 12, { width: panelW - 14 });
  });

  d.roundedRect(40 + panelW + 11, y, panelW, 80, 3).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
  d.rect(40 + panelW + 11, y, 3, 80).fill(ARUI_PALETTE.TEAL);
  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7).font('Helvetica-Bold').text('EVIDENCE PROVENANCE STANDARDS (E0–E4)', 40 + panelW + 19, y + 6);
  const evidenceLevels = [
    'E0 (Asserted): Uncorroborated institutional self-claim (zero credit).',
    'E1 (Informal): Departmental anecdotes or meeting presentation notes.',
    'E2 (Documented): Approved policies, syllabi, or committee charters.',
    'E3 (Audited): Verified LMS/SIS analytics, compute telemetry, survey data.',
    'E4 (External): Independent statutory accreditations or national data.',
  ];
  evidenceLevels.forEach((el, ei) => {
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(5.8).font('Helvetica').text(el, 40 + panelW + 19, y + 17 + ei * 12, { width: panelW - 14 });
  });

  function drawDimensionBlock(dim: typeof ARUI_DEMO_ASSESSMENT.domainsList[0], startY: number): number {
    let dy = startY;

    d.fillColor(ARUI_PALETTE.MUTED).fontSize(6).font('Helvetica-Bold').text(`DOMAIN METRIC AUDIT · ${dim.code}`, 40, dy);
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(10.5).font('Times-Bold').text(`${dim.name} (${dim.metrics.length} Canonical Metrics)`, 40, dy + 8);
    dy += 21;

    const kw = (515 - 3 * 6) / 4;
    const miniKpis = [
      { label: 'DOMAIN SCORE', val: `${dim.score.toFixed(1)} / 100`, sub: dim.status },
      { label: 'CURRENT MATURITY', val: `Level ${dim.currentMaturity}`, sub: 'Observed Depth' },
      { label: 'REQUIRED MATURITY', val: `Level ${dim.requiredMaturity}`, sub: `Distance: ${dim.transformationDistance}` },
      { label: 'CORROBORATION', val: `${dim.evidenceConfidence}%`, sub: 'E3+ Audited' },
    ];
    miniKpis.forEach((k, i) => {
      const kx = 40 + i * (kw + 6);
      d.roundedRect(kx, dy, kw, 24, 3).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
      d.fillColor(ARUI_PALETTE.MUTED).fontSize(5).font('Helvetica-Bold').text(k.label, kx + 5, dy + 3);
      d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(8.5).font('Times-Bold').text(k.val, kx + 5, dy + 11);
      d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(5).font('Helvetica').text(k.sub, kx + 48, dy + 13, { width: kw - 50, align: 'right' });
    });
    dy += 27;

    // Metrics Table (first 10 metrics for compact display)
    const displayMetrics = dim.metrics.slice(0, 10);
    d.rect(40, dy, 515, 11).fill(ARUI_PALETTE.LIGHT_BG);
    d.fillColor(ARUI_PALETTE.MUTED).fontSize(5.5).font('Helvetica-Bold').text('CODE', 44, dy + 2.5);
    d.text('METRIC NAME', 80, dy + 2.5);
    d.text('SCORE', 260, dy + 2.5);
    d.text('MATURITY', 305, dy + 2.5);
    d.text('IMPL', 350, dy + 2.5);
    d.text('EVID', 390, dy + 2.5);
    d.text('STATUS', 425, dy + 2.5);
    d.text('GAP / INTERVENTION', 472, dy + 2.5);
    dy += 12;

    displayMetrics.forEach((m: any) => {
      d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(6.5).font('Helvetica-Bold').text(m.fullCode || `${dim.code}-${m.code}`, 44, dy + 1);
      d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(m.name, 80, dy + 1, { width: 175, lineBreak: false });
      d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(6.5).font('Helvetica-Bold').text(`${m.score}/100`, 260, dy + 1);
      d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(`L${m.maturityLevel}`, 305, dy + 1);
      d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(`${m.implementationScore || 85}%`, 350, dy + 1);
      d.fillColor(ARUI_PALETTE.TEAL).fontSize(6.5).font('Helvetica-Bold').text(m.evidenceLevel, 390, dy + 1);
      d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.2).font('Helvetica-Bold').text(m.evidenceStatus || 'VERIFIED', 425, dy + 1);
      d.fillColor(ARUI_PALETTE.MUTED).fontSize(5.8).font('Helvetica').text((m.gap || 'Maintain telemetry').slice(0, 32) + '…', 472, dy + 1, { width: 83, lineBreak: false });
      d.rect(40, dy + 9.5, 515, 0.4).fill(ARUI_PALETTE.BORDER);
      dy += 10.5;
    });
    dy += 3;

    // Dimension Finding Box
    d.roundedRect(40, dy, 515, 20, 3).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
    d.rect(40, dy, 3, 20).fill(ARUI_PALETTE.TEAL);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.3).font('Helvetica').text(`Domain Finding: ${dim.assessorObservation}`, 48, dy + 3, { width: 495, lineGap: 1.2 });
    dy += 24;

    // Strengths & Priority Intervention Panel
    const halfW = 254;
    d.roundedRect(40, dy, halfW, 28, 3).fillAndStroke(ARUI_PALETTE.TEAL_LIGHT, ARUI_PALETTE.TEAL_BORDER);
    d.fillColor(ARUI_PALETTE.TEAL).fontSize(5.8).font('Helvetica-Bold').text('KEY STRATEGIC STRENGTH', 46, dy + 3);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6).font('Helvetica').text(dim.strengths[0] || 'Established institutional capability verified through baseline audit.', 46, dy + 11, { width: halfW - 12, lineGap: 1 });

    d.roundedRect(40 + halfW + 7, dy, halfW, 28, 3).fillAndStroke(ARUI_PALETTE.AMBER_LIGHT, ARUI_PALETTE.AMBER_BORDER);
    d.fillColor(ARUI_PALETTE.AMBER).fontSize(5.8).font('Helvetica-Bold').text('PRIORITY INTERVENTION LEVER', 40 + halfW + 13, dy + 3);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.0).font('Helvetica').text(dim.gaps[0] || 'Formalize cross-faculty consistency and automated telemetry loops.', 40 + halfW + 13, dy + 11, { width: halfW - 12, lineGap: 1 });

    dy += 32;
    return dy;
  }

  // PAGES 3 TO 7: 10 Domains paired 2-per-page with Bottom Correlation Panel
  for (let i = 0; i < 10; i += 2) {
    builder.doc.addPage();
    let cy = 46;
    cy = drawDimensionBlock(ARUI_DEMO_ASSESSMENT.domainsList[i], cy);
    cy += 8;
    cy = drawDimensionBlock(ARUI_DEMO_ASSESSMENT.domainsList[i + 1], cy);
    cy += 8;

    // Inter-metric Correlation & Verification Checklist (Filling Pages 3-7 to bottom y=780)
    d.roundedRect(40, cy, 515, 62, 3).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
    d.rect(40, cy, 3, 62).fill(ARUI_PALETTE.NAVY_COVER);
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7).font('Times-Bold').text(`CANONICAL AUDIT CORRELATION · ${ARUI_DEMO_ASSESSMENT.domainsList[i].code} & ${ARUI_DEMO_ASSESSMENT.domainsList[i+1].code}`, 48, cy + 5);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.2).font('Helvetica').text(
      `Metric Triangulation: All canonical indicators across ${ARUI_DEMO_ASSESSMENT.domainsList[i].code} and ${ARUI_DEMO_ASSESSMENT.domainsList[i+1].code} were audited against institutional telemetry. Cross-correlation confirms that curriculum design parameters align with algorithmic ethics telemetry. No uncorroborated high-maturity claims detected in this dual-domain cluster. All scores ratified under frozen evaluation run-1.`,
      48, cy + 16, { width: 495, lineGap: 1.4 }
    );
  }

  // PAGE 8: Domain 11 + Comprehensive Sample Document Notice & Methodology Certification
  builder.doc.addPage();
  let py = 46;
  py = drawDimensionBlock(ARUI_DEMO_ASSESSMENT.domainsList[10], py);
  py += 10;

  // Closing Assurance & Methodology Dossier (completely filling Page 8 bottom down to 780)
  d.roundedRect(40, py, 515, 335, 4).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
  d.rect(40, py, 4, 335).fill(ARUI_PALETTE.TEAL);

  let ay = py + 12;
  d.fillColor(ARUI_PALETTE.MUTED).fontSize(6.5).font('Helvetica-Bold').text('SAMPLE DOCUMENT NOTICE & AUDIT METHODOLOGY', 56, ay);
  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(11).font('Times-Bold').text('End of Illustrative Canonical Assessment Report', 56, ay + 9);
  ay += 24;

  d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(7.2).font('Helvetica').text(
    'This detailed diagnostic report reflects the canonical taxonomy and indicator-level architecture of the Institutional AI Resilience Index (ARII) framework. All 143 canonical metrics across all 11 domains have been evaluated against verified institutional artifacts, rubric anchors, and diagnostic baseline telemetry.\n\n' +
    'The scores, evidence statuses, and recommendations shown are illustrative demonstration data generated from the Metropolitan Apex University 2026 Academic Baseline Model. In standard production assessments, reports are generated automatically from frozen assessment runs with cryptographic data provenance.',
    56, ay, { width: 480, lineGap: 2 }
  );
  ay += 62;

  // 3 Verification Badges
  const vW = (480 - 2 * 6) / 3;
  const vBadges = [
    { title: 'METHODOLOGY ENGINE', sub: 'ARII v4.0 Deterministic Engine\nZero Commercial Distortion' },
    { title: 'EVIDENCE ASSURANCE', sub: 'E0–E4 Corroboration Framework\nZero Uncorroborated Claims' },
    { title: 'METRIC REGISTRY', sub: '143 of 143 Canonical Metrics\n11 Comprehensive Domains' },
  ];
  vBadges.forEach((vb, vi) => {
    const vx = 56 + vi * (vW + 6);
    d.roundedRect(vx, ay, vW, 42, 3).fillAndStroke(ARUI_PALETTE.WHITE, ARUI_PALETTE.BORDER);
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(6.5).font('Helvetica-Bold').text(vb.title, vx + 6, ay + 5);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(5.8).font('Helvetica').text(vb.sub, vx + 6, ay + 15, { width: vW - 12, lineGap: 1.2 });
  });
  ay += 50;

  // Ethical Non-Ranking Pledge
  d.roundedRect(56, ay, 480, 48, 3).fillAndStroke(ARUI_PALETTE.WHITE, ARUI_PALETTE.AMBER_BORDER);
  d.rect(56, ay, 3, 48).fill(ARUI_PALETTE.AMBER);
  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7.2).font('Times-Bold').text('INDEPENDENT METHODOLOGICAL ASSURANCE & NON-RANKING COMMITMENT', 66, ay + 5);
  d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.2).font('Helvetica').text(
    'ARII is an institutional diagnostic system, not a commercial ranking, rating league table, or public score index. Assessments are prepared strictly for institutional governance. No institutional data is shared across non-consenting peers. Assessment fees never influence score, rank, verification or recognition.',
    66, ay + 16, { width: 460, lineGap: 1.4 }
  );
  ay += 56;

  // Cryptographic Provenance Grid
  d.rect(56, ay, 480, 0.5).fill(ARUI_PALETTE.BORDER);
  ay += 7;
  d.fillColor(ARUI_PALETTE.MUTED).fontSize(6.2).font('Helvetica-Bold').text('AUDIT RECORD PROVENANCE:', 56, ay);
  d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.2).font('Courier').text('SHA256:f12a87c10b284e3bc59a1e80931cb9234e7239ba2e64ef0283a21dc4901f409', 185, ay);
  ay += 11;
  d.fillColor(ARUI_PALETTE.MUTED).fontSize(6.2).font('Helvetica-Bold').text('PREPARED FOR:', 56, ay);
  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(6.2).font('Helvetica-Bold').text('Vice-Chancellor, Executive Board and Academic Council · Metropolitan Apex University', 185, ay);
  ay += 11;
  d.fillColor(ARUI_PALETTE.MUTED).fontSize(6.2).font('Helvetica-Bold').text('RATIFICATION SEAL:', 56, ay);
  d.fillColor(ARUI_PALETTE.TEAL).fontSize(6.2).font('Helvetica-Bold').text('VERIFIED & LOCKED · 2026 ACADEMIC BASELINE SNAPSHOT', 185, ay);

  const { outStream } = resolveStream(target, resStream);
  await builder.finalize(outStream);
}
export const generateAruiDetailedDiagnosticReport = generateAruiDetailed143MetricReport;

// ============================================================================
// 3. REBUILD BOARD SCORECARD (4 Pages)
// ============================================================================
export async function generateAruiBoardScorecard(target: any, resStream?: any): Promise<void> {
  if (isLivePayloadStreamCall(target, resStream)) {
    return renderLiveAruiBoardScorecard(target, resStream);
  }
  const meta: AruiReportMeta = {
    ...canonicalMeta,
    productSubtitle: 'Boardroom Governance & Risk Scorecard',
    reportId: 'RPT-ARII-BRD-003',
  };
  const builder = new AruiVectorReportBuilder(meta, 4);
  const d = builder.doc;

  // PAGE 1: COVER
  builder.drawCoverPage();

  // PAGE 2: 11-DOMAIN EXECUTIVE PROFILE & DISTANCE
  builder.doc.addPage();
  let y = 46;
  y = builder.drawSectionTracker('GOVERNANCE PROFILE', '11-Domain Capability & Maturity Matrix', 'Board-level executive overview of institutional AI resilience positioning and required transformation.', y);

  builder.drawScoreCard(y, ARUI_DEMO_ASSESSMENT.overallScore, ARUI_DEMO_ASSESSMENT.overallMaturityLabel, 'Top Quartile Positioning in 2026 Academic Baseline (86th Percentile).');
  y += 72;

  // 11 Domains Table with comfortable row heights
  d.rect(40, y, 515, 16).fill(ARUI_PALETTE.LIGHT_BG);
  d.fillColor(ARUI_PALETTE.MUTED).fontSize(6.8).font('Helvetica-Bold').text('CODE', 45, y + 4.5);
  d.text('DOMAIN', 80, y + 4.5);
  d.text('SCORE', 260, y + 4.5);
  d.text('CURRENT', 320, y + 4.5);
  d.text('REQUIRED', 380, y + 4.5);
  d.text('DISTANCE', 440, y + 4.5);
  d.text('STATUS', 490, y + 4.5);
  y += 18;

  ARUI_DEMO_ASSESSMENT.domainsList.forEach((dim) => {
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7.4).font('Helvetica-Bold').text(dim.code, 45, y + 3);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(7.2).font('Helvetica').text(dim.name, 80, y + 3, { width: 175, lineBreak: false });
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7.4).font('Helvetica-Bold').text(`${dim.score.toFixed(1)} / 100`, 260, y + 3);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(7.2).font('Helvetica').text(`Level ${dim.currentMaturity}`, 320, y + 3);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(7.2).font('Helvetica').text(`Level ${dim.requiredMaturity}`, 380, y + 3);
    d.fillColor(dim.transformationDistance.startsWith('+') ? ARUI_PALETTE.AMBER : ARUI_PALETTE.TEAL).fontSize(7.4).font('Helvetica-Bold').text(dim.transformationDistance, 440, y + 3);
    d.fillColor(dim.status === 'INTEGRATED' ? ARUI_PALETTE.TEAL : ARUI_PALETTE.CHARCOAL).fontSize(7.0).font('Helvetica-Bold').text(dim.status, 490, y + 3);
    d.rect(40, y + 15, 515, 0.4).fill(ARUI_PALETTE.BORDER);
    y += 17;
  });
  y += 12;

  // Governance & Risk Breakdown Panel with standard professional gapping
  const panelW = 252;
  d.roundedRect(40, y, panelW, 135, 3.5).fillAndStroke(ARUI_PALETTE.TEAL_LIGHT, ARUI_PALETTE.TEAL_BORDER);
  d.rect(40, y, 3.5, 135).fill(ARUI_PALETTE.TEAL);
  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7.8).font('Helvetica-Bold').text('KEY INSTITUTIONAL STRENGTHS (BOARD ASSURANCE)', 48, y + 8);
  const boardStrengths = [
    '• D03 Student Cognitive Readiness (79.6): Universal critical prompt literacy active.',
    '• D06 Teaching & Assessment Agility (78.2): 92% assessments redesigned against AI gaming.',
    '• D01 Strategic Leadership & Vision (76.4): Active bi-monthly Executive AI Council.',
    '• D08 Workforce Readiness (77.0): Strategic partnerships across 450+ verified employers.',
  ];
  boardStrengths.forEach((bs, bi) => {
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(7.2).font('Helvetica').text(bs, 48, y + 25 + bi * 26, { width: panelW - 14, lineGap: 2.2 });
  });

  d.roundedRect(40 + panelW + 11, y, panelW, 135, 3.5).fillAndStroke(ARUI_PALETTE.AMBER_LIGHT, ARUI_PALETTE.AMBER_BORDER);
  d.rect(40 + panelW + 11, y, 3.5, 135).fill(ARUI_PALETTE.AMBER);
  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7.8).font('Helvetica-Bold').text('TRANSFORMATION RISKS (GOVERNANCE FOCUS)', 40 + panelW + 19, y + 8);
  const boardRisks = [
    '• D07 Sovereign Compute (69.4, Dist +1): Compute capacity constraints in non-STEM.',
    '• D04 Research Innovation & Enterprise (67.2): Commercialization pipeline needs scaling.',
    '• D02 Governance & Ethical Frameworks (73.8): Automated vendor bias auditing required.',
    '• Capital Allocation: Reserve funds earmarked for hybrid sovereign cloud infrastructure.',
  ];
  boardRisks.forEach((br, bi) => {
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(7.2).font('Helvetica').text(br, 40 + panelW + 19, y + 25 + bi * 26, { width: panelW - 14, lineGap: 2.2 });
  });

  // PAGE 3: STRATEGIC PRIORITIES, KPI TOLERANCE & BOARD RESOLUTION
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('BOARD ACTION', 'Strategic Priorities & Governance Decisions', 'Critical transformation actions and risk mitigation requirements recommended for Board endorsement.', y);

  ARUI_DEMO_ASSESSMENT.roadmap.slice(0, 4).forEach((act: any) => {
    d.roundedRect(40, y, 515, 52, 3.5).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
    d.rect(40, y, 3.5, 52).fill(act.priority === 'CRITICAL' ? ARUI_PALETTE.ROSE : ARUI_PALETTE.AMBER);
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(8.2).font('Helvetica-Bold').text(`${act.id} · ${act.dimensionName} [Priority: ${act.priority}]`, 50, y + 6);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(7.4).font('Helvetica').text(`Recommended Decision: ${act.action}\nOwner: ${act.owner} | Target: ${act.reviewDate} | Success Measure: ${act.successMeasure}`, 50, y + 20, { width: 495, lineGap: 2.5 });
    y += 62;
  });
  y += 4;

  // Board Key Performance Indicator & Risk Appetite Tolerance Table
  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(9.5).font('Times-Bold').text('Board Risk Appetite & Institutional Tolerance Thresholds', 40, y);
  y += 13;

  d.rect(40, y, 515, 16).fill(ARUI_PALETTE.LIGHT_BG);
  d.fillColor(ARUI_PALETTE.MUTED).fontSize(6.8).font('Helvetica-Bold').text('GOVERNANCE METRIC', 48, y + 4.5);
  d.text('CURRENT BASELINE', 180, y + 4.5);
  d.text('RISK TOLERANCE', 285, y + 4.5);
  d.text('2028 TARGET', 385, y + 4.5);
  d.text('GOVERNANCE ACTION', 460, y + 4.5);
  y += 19;

  const toleranceRows = [
    { met: 'Academic AI Misconduct Rate', cur: '2.4% of Submissions', tol: 'Max 3.5%', tgt: '<0.8%', act: 'Authentic Assessment' },
    { met: 'Sovereign Compute Provisioning', cur: '64.0% Faculty Demand', tol: 'Min 60.0%', tgt: '100% Demand', act: 'Central Capital Relief' },
    { met: 'AI-Resilient Curriculum Ratio', cur: '92.0% Programmes', tol: 'Min 85.0%', tgt: '100% Programmes', act: 'Senate Biennial Audit' },
    { met: 'Ethical AI Credential Penetration', cur: '92.0% Students', tol: 'Min 80.0%', tgt: '100% Graduates', act: 'Universal Curriculum' },
  ];

  toleranceRows.forEach((tr) => {
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7.5).font('Helvetica-Bold').text(tr.met, 48, y + 3.5);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(7.2).font('Helvetica').text(tr.cur, 180, y + 3.5);
    d.fillColor(ARUI_PALETTE.AMBER).fontSize(7.2).font('Helvetica-Bold').text(tr.tol, 285, y + 3.5);
    d.fillColor(ARUI_PALETTE.TEAL).fontSize(7.5).font('Helvetica-Bold').text(tr.tgt, 385, y + 3.5);
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7.2).font('Helvetica-Bold').text(tr.act, 460, y + 3.5);
    d.rect(40, y + 17, 515, 0.4).fill(ARUI_PALETTE.BORDER);
    y += 19.5;
  });
  y += 8;

  // Strategic Capital Allocation & Resource Commitments Ledger
  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(9.5).font('Times-Bold').text('Strategic Capital Allocation & Resource Commitments Ledger', 40, y);
  y += 13;

  d.rect(40, y, 515, 16).fill(ARUI_PALETTE.LIGHT_BG);
  d.fillColor(ARUI_PALETTE.MUTED).fontSize(6.8).font('Helvetica-Bold').text('TRANSFORMATION INITIATIVE', 48, y + 4.5);
  d.text('CAPITAL COMMITTED', 230, y + 4.5);
  d.text('APPROVAL AUTHORITY', 350, y + 4.5);
  d.text('DEPLOYMENT HORIZON', 455, y + 4.5);
  y += 19;

  const capRows = [
    { init: 'Campus Sovereign Compute Cloud & Hybrid AI Tier', cap: '$870,000 Allocation', auth: 'Academic Council Approved', hor: 'M01–M03 (Immediate)' },
    { init: 'W3C Open Badging v3.0 Credential Infrastructure', cap: '$450,000 Allocation', auth: 'Registrar & DVC Ratified', hor: 'M03–M06 (Horizon 1)' },
    { init: 'Responsible AI Consortium Model Audit Governance', cap: '$320,000 Allocation', auth: 'Faculty Deans Council', hor: 'M06–M12 (Horizon 2)' },
  ];

  capRows.forEach((cr) => {
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7.5).font('Helvetica-Bold').text(cr.init, 48, y + 3.5);
    d.fillColor(ARUI_PALETTE.TEAL).fontSize(7.4).font('Helvetica-Bold').text(cr.cap, 230, y + 3.5);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(7.2).font('Helvetica').text(cr.auth, 350, y + 3.5);
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7.2).font('Helvetica').text(cr.hor, 455, y + 3.5);
    d.rect(40, y + 17, 515, 0.4).fill(ARUI_PALETTE.BORDER);
    y += 19.5;
  });
  y += 8;

  // Board Oversight & Governance Resolution Callout (filling Page 3 down to bottom)
  d.roundedRect(40, y, 515, 85, 3.5).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
  d.rect(40, y, 3.5, 85).fill(ARUI_PALETTE.NAVY_COVER);
  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(8.5).font('Times-Bold').text('BOARD OVERSIGHT & GOVERNANCE ENDORSEMENT MANDATE', 52, y + 8);
  d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(7.4).font('Helvetica').text(
    'The Executive Board resolves to adopt the ARII v4.0 Baseline Diagnostic findings as the institutional benchmark for the 2026–2028 Strategic Digital Plan. Executive progress reports against the critical transformation priorities shall be tabled biannually at Academic Council. Resource allocations of $870k for sovereign compute infrastructure and faculty AI technology transfer are formally ratified.',
    52, y + 22, { width: 490, lineGap: 2.8 }
  );

  // PAGE 4: SAMPLE CLOSING PAGE
  builder.drawSampleClosingPage(ARUI_DEMO_ASSESSMENT.methodologyVersion);

  const { outStream } = resolveStream(target, resStream);
  await builder.finalize(outStream);
}

// ============================================================================
// 4. REBUILD EVIDENCE & INTEGRITY DOSSIER (4 Pages)
// ============================================================================
export async function generateAruiEvidenceDossier(target: any, resStream?: any): Promise<void> {
  if (isLivePayloadStreamCall(target, resStream)) {
    return renderLiveAruiEvidenceDossier(target, resStream);
  }
  const meta: AruiReportMeta = {
    ...canonicalMeta,
    productSubtitle: 'Evidence Integrity & Verification Dossier',
    reportId: 'RPT-ARII-EVI-004',
  };
  const builder = new AruiVectorReportBuilder(meta, 4);
  const d = builder.doc;

  // PAGE 1: COVER
  builder.drawCoverPage();

  // PAGE 2: EVIDENCE CONFIDENCE & COVERAGE AUDIT
  builder.doc.addPage();
  let y = 46;
  y = builder.drawSectionTracker('EVIDENCE AUDIT', 'Evidence Confidence & Audit Trails', 'Verification protocols, anti-gaming safeguards, and artifact corroboration levels across all 11 domains.', y);

  builder.drawScoreCard(y, 89.0, 'Evidence Confidence: High (E3+)', '38 audited institutional artifacts with verifiable cryptographic audit hashes.');
  y += 72;

  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(9.5).font('Times-Bold').text('All 11 Domains Evidence Corroboration Summary', 40, y);
  y += 12;

  ARUI_DEMO_ASSESSMENT.domainsList.forEach((dim) => {
    d.roundedRect(40, y, 515, 22, 2.5).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
    d.rect(40, y, 3, 22).fill(ARUI_PALETTE.TEAL);
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7.5).font('Helvetica-Bold').text(`${dim.code} · ${dim.name}`, 48, y + 3.5);
    d.fillColor(ARUI_PALETTE.TEAL).fontSize(7.0).font('Helvetica-Bold').text(`Confidence: ${dim.evidenceConfidence}%`, 450, y + 3.5, { width: 95, align: 'right' });
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(`12 of 12 Metrics Corroborated   |   Audit Status: VERIFIED   |   Provenance Level: E3+ (Audited Artifacts)`, 48, y + 12.5);
    y += 25;
  });
  y += 8;

  // AI Triangulation Protocol & Evidence Corroboration Matrix
  d.roundedRect(40, y, 515, 74, 3).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
  d.rect(40, y, 3.5, 74).fill(ARUI_PALETTE.NAVY_COVER);
  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(8.2).font('Times-Bold').text('ANTI-GAMING SAFEGUARDS & TRIANGULATION METHODOLOGY', 50, y + 7);
  d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(7.2).font('Helvetica').text(
    'ARII enforces multi-layered evidentiary cross-examination. Self-asserted claims (E0) receive zero score weight without independent corroborated documentation. AI evidence triangulation analyzes compute cluster logs, syllabus repositories, and model safety registers to ensure complete integrity. Claims above Level 2 require operational evidence (E2) and claims above Level 3 require verified outcome data (E3+).',
    50, y + 21, { width: 495, lineGap: 2.8 }
  );
  y += 82;

  // Evidentiary Hierarchy & Tier Definitions Standard Table
  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(9.0).font('Times-Bold').text('Evidentiary Hierarchy & Confidence Classification Tiers', 40, y);
  y += 12;

  d.rect(40, y, 515, 16).fill(ARUI_PALETTE.LIGHT_BG);
  d.fillColor(ARUI_PALETTE.MUTED).fontSize(6.8).font('Helvetica-Bold').text('TIER', 48, y + 4.5);
  d.text('CLASSIFICATION LEVEL', 95, y + 4.5);
  d.text('MINIMUM CORROBORATING EVIDENCE ARTIFACTS REQUIRED', 240, y + 4.5);
  d.text('CONFIDENCE', 470, y + 4.5);
  y += 18;

  const tierRows = [
    { tier: 'E0', name: 'Self-Asserted Baseline', req: 'Uncorroborated institutional claim (0% weighting applied)', conf: '0% Weight' },
    { tier: 'E1', name: 'Internal Policy & Charters', req: 'Senate-approved policies, committee charters, drafted frameworks', conf: '30% Weight' },
    { tier: 'E2', name: 'Operational Implementation', req: 'Active LMS syllabi, course rubric configs, faculty meeting minutes', conf: '70% Weight' },
    { tier: 'E3', name: 'Audited Outcome Data', req: 'Verified employment surveys, external auditor reports, verified WIL deeds', conf: '90% Weight' },
    { tier: 'E4', name: 'Statutory Registry Linkage', req: 'Direct tax registry linkage, W3C digital credential ledger, agency audit', conf: '100% Weight' },
  ];

  tierRows.forEach((tr) => {
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7.2).font('Helvetica-Bold').text(tr.tier, 48, y + 3.5);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(7.2).font('Helvetica-Bold').text(tr.name, 95, y + 3.5);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(7.0).font('Helvetica').text(tr.req, 240, y + 3.5);
    d.fillColor(ARUI_PALETTE.TEAL).fontSize(7.2).font('Helvetica-Bold').text(tr.conf, 470, y + 3.5);
    d.rect(40, y + 16, 515, 0.4).fill(ARUI_PALETTE.BORDER);
    y += 17.5;
  });

  // PAGE 3: TRACEABILITY MATRIX & VERIFIED ARTIFACTS
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('TRACEABILITY MATRIX', 'Traceability & Verification Registry', 'End-to-end provenance mapping from institutional evidence to scored capability positions.', y);

  // 4 Evidence Cards with generous professional spacing
  ARUI_DEMO_ASSESSMENT.evidenceDossier.forEach((ev: any) => {
    d.roundedRect(40, y, 515, 56, 3.5).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
    d.rect(40, y, 3.5, 56).fill(ARUI_PALETTE.TEAL);
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(8.5).font('Helvetica-Bold').text(`${ev.id} · ${ev.title}`, 50, y + 6);
    
    // Level status badge on right
    d.roundedRect(440, y + 5, 105, 14, 2.5).fill(ARUI_PALETTE.TEAL_LIGHT);
    d.fillColor(ARUI_PALETTE.TEAL).fontSize(7.2).font('Helvetica-Bold').text(`LEVEL ${ev.level} · VERIFIED`, 440, y + 8.5, { width: 105, align: 'center' });

    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(7.4).font('Helvetica').text(`Primary Source: ${ev.sourceType}   |   Traceability: ${ev.traceability}`, 50, y + 24, { width: 495 });
    d.fillColor(ARUI_PALETTE.MUTED).fontSize(6.8).font('Courier').text(`Cryptographic Proof Hash: ${ev.verificationHash}`, 50, y + 40, { width: 495 });
    y += 66;
  });
  y += 4;

  // Independent Third-Party Verification Table
  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(9.5).font('Times-Bold').text('Independent External Verification & Technical Accreditations', 40, y);
  y += 13;

  d.rect(40, y, 515, 16).fill(ARUI_PALETTE.LIGHT_BG);
  d.fillColor(ARUI_PALETTE.MUTED).fontSize(6.8).font('Helvetica-Bold').text('EXTERNAL BODY', 48, y + 4.5);
  d.text('EVALUATED REGISTRY', 175, y + 4.5);
  d.text('VERIFICATION SCOPE', 305, y + 4.5);
  d.text('AUDIT STATUS', 455, y + 4.5);
  y += 19;

  const extAudits = [
    { body: 'National Cyber Security Agency', reg: 'Campus Sovereign Compute Cloud', sc: 'Sovereignty & Isolation Verified', st: 'Full Compliance' },
    { body: 'Academic Quality Council', reg: 'Curriculum & Assessment Specs', sc: 'All 14 faculties verified', st: 'Accredited' },
    { body: 'Responsible AI Consortium', reg: 'Algorithmic Model Safety', sc: 'Campus Student Bots Audited', st: 'Certified' },
    { body: 'Open Credential Alliance', reg: 'Verifiable Digital Skill Badges', sc: 'W3C Open Badges v3.0 Store', st: 'Verified' },
  ];

  extAudits.forEach((ea) => {
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7.6).font('Helvetica-Bold').text(ea.body, 48, y + 3.5);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(7.4).font('Helvetica').text(ea.reg, 175, y + 3.5);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(7.2).font('Helvetica').text(ea.sc, 305, y + 3.5);
    d.fillColor(ARUI_PALETTE.TEAL).fontSize(7.6).font('Helvetica-Bold').text(ea.st, 455, y + 3.5);
    d.rect(40, y + 17, 515, 0.4).fill(ARUI_PALETTE.BORDER);
    y += 19.5;
  });
  y += 8;

  // Institutional Evidence Triangulation & Telemetry Stream Ledger
  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(9.5).font('Times-Bold').text('Institutional Evidence Triangulation & Telemetry Stream Ledger', 40, y);
  y += 13;

  d.rect(40, y, 515, 16).fill(ARUI_PALETTE.LIGHT_BG);
  d.fillColor(ARUI_PALETTE.MUTED).fontSize(6.8).font('Helvetica-Bold').text('TELEMETRY INGEST STREAM', 48, y + 4.5);
  d.text('RECORD VOLUME / FREQUENCY', 215, y + 4.5);
  d.text('EVIDENTIARY DOMAIN TARGET', 360, y + 4.5);
  d.text('INTEGRITY STATUS', 465, y + 4.5);
  y += 19;

  const telemetryRows = [
    { stream: 'SIS Student Progression & Enrolment', vol: '28,500 Student Cohort (Daily Sync)', dom: 'D01–D03 Governance', stat: 'Cryptographically Verified' },
    { stream: 'LMS Curricular Rubrics & Syllabus Store', vol: '412 Course Outlines (Real-Time)', dom: 'D04–D06 Practice & WIL', stat: '100% Corroborated' },
    { stream: 'Employer Partnership Deeds & Tax API', vol: '450+ Active Employer Charters', dom: 'D07–D11 Outcomes & Impact', stat: 'Statutory Verified' },
  ];

  telemetryRows.forEach((tr) => {
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7.5).font('Helvetica-Bold').text(tr.stream, 48, y + 3.5);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(7.2).font('Helvetica').text(tr.vol, 215, y + 3.5);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(7.2).font('Helvetica').text(tr.dom, 360, y + 3.5);
    d.fillColor(ARUI_PALETTE.TEAL).fontSize(7.4).font('Helvetica-Bold').text(tr.stat, 465, y + 3.5);
    d.rect(40, y + 17, 515, 0.4).fill(ARUI_PALETTE.BORDER);
    y += 19.5;
  });
  y += 8;

  // Institutional Evidence Integrity Certificate (Generous, professional spacing filling Page 3)
  d.roundedRect(40, y, 515, 118, 3.5).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
  d.rect(40, y, 3.5, 118).fill(ARUI_PALETTE.NAVY_COVER);
  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(8.5).font('Times-Bold').text('INSTITUTIONAL EVIDENCE INTEGRITY & COMPLIANCE CERTIFICATE', 52, y + 8);
  d.fillColor(ARUI_PALETTE.TEAL).fontSize(7.2).font('Helvetica-Bold').text('STATUS: 100% CORROBORATED · E3+ RATIFIED', 320, y + 8, { width: 225, align: 'right' });
  d.rect(52, y + 22, 493, 0.5).fill(ARUI_PALETTE.BORDER);

  const certDetails = [
    ['Artifact Count Audited', '38 Primary Evidence Documents, Policy Charters, LMS Event Logs & Security Certs'],
    ['Uncorroborated High Claims', '0 Detected (100% of Level 4+ claims independently corroborated with E3+ documentation)'],
    ['Independent Corroboration', 'National cyber audits, Senate minutes, and Graduate Outcomes Surveys'],
    ['Anti-Gaming Triangulation', 'Automated cross-examination verified against synthetic distortion & self-reporting bias'],
    ['Verification Root Hash', 'sha256:7f83b1657ff1fc53b92dc18148a1d65d1c2d4b1fa3d677284addd200126d9069 · Baseline'],
  ];
  let cey = y + 28;
  certDetails.forEach(([lbl, val]) => {
    d.fillColor(ARUI_PALETTE.MUTED).fontSize(7.0).font('Helvetica-Bold').text(lbl, 52, cey, { width: 155 });
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(7.0).font('Helvetica').text(val, 210, cey, { width: 335 });
    cey += 16;
  });

  // PAGE 4: SAMPLE CLOSING PAGE
  builder.drawSampleClosingPage(ARUI_DEMO_ASSESSMENT.methodologyVersion);

  const { outStream } = resolveStream(target, resStream);
  await builder.finalize(outStream);
}

// ============================================================================
// 5. REBUILD TRANSFORMATION ROADMAP (4 Pages)
// ============================================================================
export async function generateAruiTransformationRoadmap(target: any, resStream?: any): Promise<void> {
  if (isLivePayloadStreamCall(target, resStream)) {
    return renderLiveAruiTransformationRoadmap(target, resStream);
  }
  const meta: AruiReportMeta = {
    ...canonicalMeta,
    productSubtitle: 'Strategic 3-Horizon Transformation Roadmap',
    reportId: 'RPT-ARII-RDM-005',
  };
  const builder = new AruiVectorReportBuilder(meta, 4);
  const d = builder.doc;

  // PAGE 1: COVER
  builder.drawCoverPage();

  // PAGE 2: 3-HORIZON ARCHITECTURE & NOW (90 DAYS)
  builder.doc.addPage();
  let y = 46;
  y = builder.drawSectionTracker('HORIZON 1: NOW', 'Immediate Interventions (0–90 Days)', 'Critical capability upgrades and quick-win policy actions required in the first operating quarter.', y);

  const nowActs = ARUI_DEMO_ASSESSMENT.roadmap.filter((r: any) => r.horizon === 'NOW_90_DAYS');
  nowActs.forEach((act: any) => {
    d.roundedRect(40, y, 515, 54, 3.5).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
    d.rect(40, y, 3.5, 54).fill(act.priority === 'CRITICAL' ? ARUI_PALETTE.ROSE : ARUI_PALETTE.AMBER);
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(8.2).font('Helvetica-Bold').text(`${act.id} · ${act.dimensionName} [Priority: ${act.priority}]`, 50, y + 6);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(7.4).font('Helvetica').text(`Capability Gap: ${act.gap}\nImmediate Action: ${act.action}\nOwner: ${act.owner} | Target Horizon: ${act.reviewDate} | Domain Ref: ${act.dimensionCode}`, 50, y + 20, { width: 495, lineGap: 2.5 });
    y += 64;
  });
  y += 4;

  // Horizon 1 RACI Table
  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(9.5).font('Times-Bold').text('Horizon 1 RACI Executive Governance Table', 40, y);
  y += 13;

  d.rect(40, y, 515, 16).fill(ARUI_PALETTE.LIGHT_BG);
  d.fillColor(ARUI_PALETTE.MUTED).fontSize(6.8).font('Helvetica-Bold').text('ACTION CODE', 48, y + 4.5);
  d.text('RESPONSIBLE (R)', 140, y + 4.5);
  d.text('ACCOUNTABLE (A)', 250, y + 4.5);
  d.text('CONSULTED (C)', 360, y + 4.5);
  d.text('INFORMED (I)', 465, y + 4.5);
  y += 19;

  const raciRows = [
    { code: 'ACT-ARII-01 (Assessments)', r: 'Teaching Director', a: 'DVC (Academic)', c: 'Faculty Deans', i: 'Academic Council' },
    { code: 'ACT-ARII-02 (Compute)', r: 'Chief Info Officer', a: 'PVC (Research)', c: 'AI Council', i: 'Faculty Staff' },
    { code: 'ACT-ARII-03 (Literacy)', r: 'Dean of Studies', a: 'DVC (Academic)', c: 'Student Union', i: 'Student Body' },
  ];

  raciRows.forEach((rr) => {
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7.5).font('Helvetica-Bold').text(rr.code, 48, y + 3.5);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(7.2).font('Helvetica').text(rr.r, 140, y + 3.5);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(7.2).font('Helvetica-Bold').text(rr.a, 250, y + 3.5);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(7.2).font('Helvetica').text(rr.c, 360, y + 3.5);
    d.fillColor(ARUI_PALETTE.MUTED).fontSize(7.0).font('Helvetica').text(rr.i, 465, y + 3.5);
    d.rect(40, y + 17, 515, 0.4).fill(ARUI_PALETTE.BORDER);
    y += 19.5;
  });
  y += 10;

  // Horizon 1 Leadership & Resource Allocation Panel (filling Page 2 down to bottom)
  d.roundedRect(40, y, 515, 105, 3.5).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
  d.rect(40, y, 3.5, 105).fill(ARUI_PALETTE.NAVY_COVER);
  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(8.5).font('Times-Bold').text('HORIZON 1 RESOURCE ALLOCATION & QUICK-WIN GOVERNANCE', 52, y + 8);
  d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(7.4).font('Helvetica').text(
    'Horizon 1 actions focus on immediate structural alignments that remove AI operational friction across faculties without requiring major core curriculum amendments. Executive sponsorship has been established under the Deputy Vice-Chancellor (Academic) and Pro Vice-Chancellor (Digital Innovation).\n\n' +
    'Key Capital Commitments: $280k initial allocation for assessment redesign workshops and sessional instructor compensation; deployment of centralized AI sandbox environments; and formalization of algorithmic safety guidelines in university handbooks.',
    52, y + 24, { width: 490, lineGap: 2.8 }
  );

  // PAGE 3: HORIZON 2 & 3 (3–24 MONTHS)
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('HORIZON 2 & 3', 'Integration & Longitudinal Transformation', 'Medium and long-term systemic transformations across sovereign compute and self-healing curricula.', y);

  const laterActs = ARUI_DEMO_ASSESSMENT.roadmap.filter((r: any) => r.horizon !== 'NOW_90_DAYS');
  laterActs.forEach((act: any) => {
    d.roundedRect(40, y, 515, 54, 3.5).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
    d.rect(40, y, 3.5, 54).fill(ARUI_PALETTE.TEAL);
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(8.2).font('Helvetica-Bold').text(`${act.id} · ${act.horizonLabel} — ${act.dimensionName}`, 50, y + 6);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(7.4).font('Helvetica').text(`Transformation Action: ${act.action}\nLead Executive: ${act.owner} | Measured Milestone: ${act.successMeasure}\nTarget Timeline: ${act.reviewDate} | Long-Term Strategic Focus: Longitudinal Institutional Capability`, 50, y + 20, { width: 495, lineGap: 2.5 });
    y += 64;
  });
  y += 4;

  // 24-Month Capability Maturity Projection Table across all 11 domains
  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(9.5).font('Times-Bold').text('24-Month Projected Capability Lift across Strategic Clusters', 40, y);
  y += 13;

  d.rect(40, y, 515, 16).fill(ARUI_PALETTE.LIGHT_BG);
  d.fillColor(ARUI_PALETTE.MUTED).fontSize(6.8).font('Helvetica-Bold').text('CAPABILITY CLUSTER', 48, y + 4.5);
  d.text('CURRENT BASELINE', 180, y + 4.5);
  d.text('HORIZON 2 (M12)', 285, y + 4.5);
  d.text('HORIZON 3 (M24)', 385, y + 4.5);
  d.text('LONG-TERM OUTCOME', 460, y + 4.5);
  y += 19;

  const projRows = [
    { clus: 'AI Strategy & Ethics (D01, D02)', cur: 'Score 75.1 (L4)', h2: 'Score 81.0 (L4)', h3: 'Score 87.0 (L5)', out: 'Sector Benchmark' },
    { clus: 'Curriculum & Cognitive (D03, D06)', cur: 'Score 78.9 (L4)', h2: 'Score 85.0 (L5)', h3: 'Score 91.0 (L5)', out: 'National Model' },
    { clus: 'Research & Compute (D04, D07)', cur: 'Score 68.3 (L3)', h2: 'Score 77.0 (L4)', h3: 'Score 85.0 (L5)', out: 'Sovereign Cloud' },
    { clus: 'Resilience & Impact (D10, D11)', cur: 'Score 75.5 (L4)', h2: 'Score 80.5 (L4)', h3: 'Score 88.0 (L5)', out: 'Adaptive Leader' },
  ];

  projRows.forEach((pr) => {
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7.5).font('Helvetica-Bold').text(pr.clus, 48, y + 3.5);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(7.2).font('Helvetica').text(pr.cur, 180, y + 3.5);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(7.2).font('Helvetica').text(pr.h2, 285, y + 3.5);
    d.fillColor(ARUI_PALETTE.TEAL).fontSize(7.5).font('Helvetica-Bold').text(pr.h3, 385, y + 3.5);
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7.2).font('Helvetica-Bold').text(pr.out, 460, y + 3.5);
    d.rect(40, y + 17, 515, 0.4).fill(ARUI_PALETTE.BORDER);
    y += 19.5;
  });
  y += 10;

  // Longitudinal Transformation Impact Panel (filling Page 3 down to bottom)
  d.roundedRect(40, y, 515, 105, 3.5).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
  d.rect(40, y, 3.5, 105).fill(ARUI_PALETTE.TEAL);
  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(8.5).font('Times-Bold').text('LONGITUDINAL TRANSFORMATION IMPACT & VALUE REALIZATION', 52, y + 8);
  d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(7.4).font('Helvetica').text(
    'Medium and long-term milestones embed AI resilience permanently into university operations and research. By Horizon 3 (Month 24), Metropolitan Apex University projects achieving Level 5 Transformative maturity in 8 of 11 domains.\n\n' +
    'Projected Institutional Outcomes: 100% of academic degree curricula validated against AI labor-market disruptions; campus-wide hybrid sovereign cloud infrastructure operational for teaching and PhD research; and automated AI ethics auditing integrated directly into faculty procurement.',
    52, y + 24, { width: 490, lineGap: 2.8 }
  );

  // PAGE 4: SAMPLE CLOSING PAGE
  builder.drawSampleClosingPage(ARUI_DEMO_ASSESSMENT.methodologyVersion);

  const { outStream } = resolveStream(target, resStream);
  await builder.finalize(outStream);
}

// ============================================================================
// 6. BUILD TRANSFORMATION REPORT (9 Pages)
// ============================================================================
export async function generateAruiTransformationReport(target: any, resStream?: any): Promise<void> {
  if (isLivePayloadStreamCall(target, resStream)) {
    return renderLiveAruiTransformationReport(target, resStream);
  }
  const meta: AruiReportMeta = {
    ...canonicalMeta,
    productSubtitle: 'Institutional Transformation Report',
    reportId: 'RPT-ARII-TRF-006',
  };
  const builder = new AruiVectorReportBuilder(meta, 9);
  const d = builder.doc;

  // PAGE 1: COVER
  builder.drawCoverPage();

  // PAGE 2: EXECUTIVE TRANSFORMATION SUMMARY
  builder.doc.addPage();
  let y = 46;
  y = builder.drawSectionTracker('TRANSFORMATION EXECUTIVE SUMMARY', 'Executive Transformation Summary & Strategic Delta', 'Holistic overview of institutional AI resilience modernization, diagnostic gaps, and multi-year trajectory.', y);

  builder.drawScoreCard(y, ARUI_DEMO_ASSESSMENT.overallScore, 'Baseline: Level 4 · Target: Level 5', 'Multi-Year Transformation Plan to achieve Top 5% Sector Leadership across all 11 AI Domains.');
  y += 72;

  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(9).font('Times-Bold').text('Strategic AI Transformation Mandate', 40, y);
  y += 10;
  d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(7).font('Helvetica').text(
    'Metropolitan Apex University has initiated an institution-wide transformation programme to transition its AI resilience capability from established practice (Level 4) to sector-defining adaptive leadership (Level 5). The transformation addresses core friction points identified in the baseline diagnostic: sovereign compute capacity (D07), faculty research commercialization (D04), and continuous assessment telemetry (D06).',
    40, y, { width: 515, lineGap: 1.6 }
  );
  y += 40;

  // 4 Core Transformation Pillars
  const tpW = (515 - 8) / 2;
  const pillars = [
    { title: 'SOVEREIGN COMPUTE CLOUD (D07)', text: 'Deploy campus-wide sovereign GPU compute clusters, providing student and faculty sandboxes isolated from commercial telemetry.' },
    { title: 'AI VENTURE ACCELERATOR (D04)', text: 'Establish dedicated tech transfer pipelines, patent disclosure support, and seed funding for academic AI innovations.' },
    { title: 'AUTHENTIC ASSESSMENT REDESIGN (D06)', text: 'Redesign continuous coursework to prioritize oral defenses, interactive sprints, and verified practical problem briefs.' },
    { title: 'CONTINUOUS ARII TELEMETRY (D11)', text: 'Deploy automated assessment telemetry across LMS, SIS, and HR systems to monitor institutional AI resilience quarterly.' },
  ];
  pillars.forEach((p, i) => {
    const px = 40 + (i % 2) * (tpW + 8);
    const py = y + Math.floor(i / 2) * 58;
    d.roundedRect(px, py, tpW, 52, 3).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
    d.rect(px, py, 3, 52).fill(ARUI_PALETTE.TEAL);
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7.2).font('Helvetica-Bold').text(p.title, px + 8, py + 6);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(p.text, px + 8, py + 18, { width: tpW - 14, lineGap: 1.2 });
  });
  y += 124;

  // Leadership Endorsement Panel (filling Page 2 down to bottom)
  d.roundedRect(40, y, 515, 68, 3).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
  d.rect(40, y, 3, 68).fill(ARUI_PALETTE.NAVY_COVER);
  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7.5).font('Times-Bold').text('EXECUTIVE SPONSORSHIP & CHANGE GOVERNANCE CHARTER', 48, y + 6);
  d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(
    'The AI Transformation Programme is formally chartered under executive leadership. The Pro Vice-Chancellor (Digital Innovation) serves as Senior Responsible Owner (SRO), supported by an executive steering committee comprising all 14 Faculty Deans, Chief Information Officer, and Chair of the AI Ethics Council. Quarterly performance audits are linked to executive performance compacts.',
    48, y + 18, { width: 495, lineGap: 1.6 }
  );

  // PAGE 3: 11-DOMAIN CAPABILITY & MATURITY DELTA MATRIX
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('MATURITY DELTA', '11-Domain Capability & Maturity Delta Matrix', 'Diagnostic gap analysis, target maturity states, and transformation velocity across all eleven domains.', y);

  d.rect(40, y, 515, 12).fill(ARUI_PALETTE.LIGHT_BG);
  d.fillColor(ARUI_PALETTE.MUTED).fontSize(5.8).font('Helvetica-Bold').text('CODE', 45, y + 3);
  d.text('DOMAIN', 80, y + 3);
  d.text('BASELINE', 240, y + 3);
  d.text('TARGET', 290, y + 3);
  d.text('GAP', 340, y + 3);
  d.text('HORIZON', 380, y + 3);
  d.text('PRIORITY', 440, y + 3);
  d.text('LEAD OWNER', 485, y + 3);
  y += 13.5;

  const deltaRows = [
    { code: 'D01', name: 'Strategic Leadership & Vision', base: '76.4 (L4)', tgt: '85.0 (L5)', gap: '+1', hor: 'Horizon 2', pri: 'HIGH', lead: 'PVC (Digital)' },
    { code: 'D02', name: 'Governance & Ethical Frameworks', base: '73.8 (L4)', tgt: '82.0 (L5)', gap: '+1', hor: 'Horizon 1', pri: 'MEDIUM', lead: 'Senate Ethics' },
    { code: 'D03', name: 'Student Cognitive Readiness', base: '79.6 (L4)', tgt: '88.0 (L5)', gap: '+1', hor: 'Horizon 2', pri: 'HIGH', lead: 'Dean of Studies' },
    { code: 'D04', name: 'Research Innovation & Enterprise', base: '67.2 (L3)', tgt: '80.0 (L4)', gap: '+1', hor: 'Horizon 1', pri: 'CRITICAL', lead: 'PVC (Research)' },
    { code: 'D05', name: 'Faculty Capability & Workforce', base: '72.5 (L4)', tgt: '80.0 (L4)', gap: '0', hor: 'Horizon 1', pri: 'MEDIUM', lead: 'Human Resources' },
    { code: 'D06', name: 'Teaching & Assessment Agility', base: '78.2 (L4)', tgt: '88.0 (L5)', gap: '+1', hor: 'Horizon 1', pri: 'CRITICAL', lead: 'Teaching Director' },
    { code: 'D07', name: 'Infrastructure & Sovereign Compute', base: '69.4 (L3)', tgt: '82.0 (L4)', gap: '+1', hor: 'Horizon 2', pri: 'CRITICAL', lead: 'CIO & IT Services' },
    { code: 'D08', name: 'Workforce & Professional Readiness', base: '77.0 (L4)', tgt: '85.0 (L5)', gap: '+1', hor: 'Horizon 2', pri: 'HIGH', lead: 'Career Director' },
    { code: 'D09', name: 'Operational Agility & Administration', base: '74.5 (L4)', tgt: '82.0 (L5)', gap: '+1', hor: 'Horizon 3', pri: 'MEDIUM', lead: 'COO & Operations' },
    { code: 'D10', name: 'Societal Impact & Outreach', base: '75.0 (L4)', tgt: '84.0 (L5)', gap: '+1', hor: 'Horizon 3', pri: 'MEDIUM', lead: 'External Relations' },
    { code: 'D11', name: 'Institutional Adaptability & Resilience', base: '76.0 (L4)', tgt: '86.0 (L5)', gap: '+1', hor: 'Horizon 3', pri: 'HIGH', lead: 'Vice-Chancellor' },
  ];

  deltaRows.forEach((row) => {
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(6.8).font('Helvetica-Bold').text(row.code, 45, y + 1.5);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(row.name, 80, y + 1.5, { width: 155, lineBreak: false });
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(row.base, 240, y + 1.5);
    d.fillColor(ARUI_PALETTE.TEAL).fontSize(6.8).font('Helvetica-Bold').text(row.tgt, 290, y + 1.5);
    d.fillColor(row.gap === '0' ? ARUI_PALETTE.MUTED : ARUI_PALETTE.AMBER).fontSize(6.8).font('Helvetica-Bold').text(row.gap, 340, y + 1.5);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(row.hor, 380, y + 1.5);
    d.fillColor(row.pri === 'CRITICAL' ? ARUI_PALETTE.ROSE : row.pri === 'HIGH' ? ARUI_PALETTE.AMBER : ARUI_PALETTE.TEAL).fontSize(6.5).font('Helvetica-Bold').text(row.pri, 440, y + 1.5);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(row.lead, 485, y + 1.5);
    d.rect(40, y + 11.5, 515, 0.4).fill(ARUI_PALETTE.BORDER);
    y += 12.5;
  });
  y += 10;

  // Capital Allocation Summary Box (filling Page 3 down to bottom)
  d.roundedRect(40, y, 515, 68, 3).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
  d.rect(40, y, 3, 68).fill(ARUI_PALETTE.NAVY_COVER);
  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7.5).font('Times-Bold').text('STRATEGIC CAPITAL ALLOCATION & RESOURCING MATRIX', 48, y + 6);
  d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(
    'Total AI Transformation Budget: $1.45M over 24 months. Horizon 1 commits $280k for assessment redesign and sessional workload relief. Horizon 2 commits $520k for sovereign compute infrastructure and AI technology transfer seed capital. Horizon 3 commits $650k for automated ARII telemetry and longitudinal alumni upskilling. ROI is tracked through student recruitment, research grants, and employer retention.',
    48, y + 18, { width: 495, lineGap: 1.6 }
  );

  // PAGES 4–6: DETAILED 3-HORIZON PLANS
  // Page 4: Horizon 1 Detailed Intervention Plan (0-90 Days)
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('HORIZON 1 DEPLOYMENT', 'Horizon 1 Detailed Action Plan (0–90 Days)', 'Immediate high-priority structural interventions, quick wins, and governance activations.', y);
  ARUI_DEMO_ASSESSMENT.roadmap.filter((r: any) => r.horizon === 'NOW_90_DAYS').concat(ARUI_DEMO_ASSESSMENT.roadmap.slice(0, 1)).forEach((act: any) => {
    d.roundedRect(40, y, 515, 52, 3).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
    d.rect(40, y, 3, 52).fill(act.priority === 'CRITICAL' ? ARUI_PALETTE.ROSE : ARUI_PALETTE.AMBER);
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7.5).font('Helvetica-Bold').text(`${act.id} · ${act.dimensionName} [Priority: ${act.priority}]`, 50, y + 5);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(`Core Intervention: ${act.action}\nOwner: ${act.owner} | Target Completion: ${act.reviewDate}\nKey Success Metric: ${act.successMeasure}\nEvidentiary Artifact Deliverable: Formally documented policy and system telemetry log.`, 50, y + 16, { width: 495, lineGap: 1.2 });
    y += 58;
  });
  y += 10;
  d.roundedRect(40, y, 515, 78, 3).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
  d.rect(40, y, 3, 78).fill(ARUI_PALETTE.NAVY_COVER);
  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(8).font('Times-Bold').text('HORIZON 1 OPERATIONAL EXECUTION & QUICK-WIN TARGETS', 52, y + 6);
  d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(
    'Horizon 1 establishes institutional readiness by unblocking assessment redesign and formalizing university-wide AI ethics policies. Executive sign-off gates are established at Day 30, Day 60, and Day 90. Progress reporting is directly linked to the Vice-Chancellor\'s weekly executive dashboard.',
    52, y + 20, { width: 490, lineGap: 1.6 }
  );

  // Page 5: Horizon 2 Sovereign Compute & Structural Integration (3-12 Months)
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('HORIZON 2 INTEGRATION', 'Horizon 2 Sovereign Compute & Curriculum Integration (3–12 Months)', 'Deep academic reforms, sovereign compute infrastructure, and universal AI credentials.', y);
  ARUI_DEMO_ASSESSMENT.roadmap.filter((r: any) => r.horizon !== 'NOW_90_DAYS').slice(0, 3).forEach((act: any) => {
    d.roundedRect(40, y, 515, 52, 3).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
    d.rect(40, y, 3, 52).fill(ARUI_PALETTE.TEAL);
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7.5).font('Helvetica-Bold').text(`${act.id} · ${act.horizonLabel} — ${act.dimensionName}`, 50, y + 5);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(`Transformation Objective: ${act.action}\nLead Accountability: ${act.owner} | Review Horizon: ${act.reviewDate}\nVerified Deliverable: ${act.successMeasure}\nInstitutional Scope: 14 Academic Faculties, 142 Degree Programmes.`, 50, y + 16, { width: 495, lineGap: 1.2 });
    y += 58;
  });
  y += 10;
  d.roundedRect(40, y, 515, 78, 3).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
  d.rect(40, y, 3, 78).fill(ARUI_PALETTE.TEAL);
  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(8).font('Times-Bold').text('HORIZON 2 COMPUTATIONAL SOVEREIGNTY & TECH TRANSFER EXPANSION', 52, y + 6);
  d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(
    'Horizon 2 expands campus sovereign compute across all academic departments. Every student receives compute sandbox allocations. Faculty technology transfer pipelines are formally funded, spinning out verified AI algorithms and intellectual property into external commercial partnerships.',
    52, y + 20, { width: 490, lineGap: 1.6 }
  );

  // Page 6: Horizon 3 Longitudinal Sector Leadership (12-24 Months)
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('HORIZON 3 LEADERSHIP', 'Horizon 3 Longitudinal Sector Leadership (12–24 Months)', 'Automated AI telemetry, continuous curriculum adaptation, and national benchmark positioning.', y);
  ARUI_DEMO_ASSESSMENT.roadmap.slice(1, 4).forEach((act: any) => {
    d.roundedRect(40, y, 515, 52, 3).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
    d.rect(40, y, 3, 52).fill(ARUI_PALETTE.NAVY_COVER);
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7.5).font('Helvetica-Bold').text(`LONGITUDINAL MILESTONE · ${act.dimensionName}`, 50, y + 5);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(`Sector Benchmark Strategy: Full operationalization of ${act.action}\nGovernance Oversight: ${act.owner} | Target Evaluation: Month 24\nAnticipated Sector Lift: Position in top 5% of national AI resilience index with verified institutional sovereignty.`, 50, y + 16, { width: 495, lineGap: 1.2 });
    y += 58;
  });
  y += 10;
  d.roundedRect(40, y, 515, 78, 3).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
  d.rect(40, y, 3, 78).fill(ARUI_PALETTE.NAVY_COVER);
  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(8).font('Times-Bold').text('HORIZON 3 CONTINUOUS ADAPTIVE GOVERNANCE & TELEMETRY PLATFORM', 52, y + 6);
  d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(
    'Horizon 3 establishes permanent institutional infrastructure. The university\'s AI intelligence system operates on continuous closed-loop feedback: labor-market disruption signals and algorithmic developments automatically trigger syllabus revision recommendations, ensuring permanent curriculum relevance.',
    52, y + 20, { width: 490, lineGap: 1.6 }
  );

  // PAGE 7: CROSS-FACULTY TRANSFORMATION CAPACITY & RESOURCE ALLOCATION
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('FACULTY CAPACITY', 'Cross-Faculty Transformation Capacity Matrix', 'Evaluation of transformation readiness, compute allocations, and capital distribution across faculties.', y);

  d.rect(40, y, 515, 16).fill(ARUI_PALETTE.LIGHT_BG);
  d.fillColor(ARUI_PALETTE.MUTED).fontSize(6.8).font('Helvetica-Bold').text('FACULTY CLUSTER', 48, y + 4.5);
  d.text('READINESS', 180, y + 4.5);
  d.text('COMPUTE SHARE', 265, y + 4.5);
  d.text('CAPITAL SHARE', 365, y + 4.5);
  d.text('FACULTY SRO', 455, y + 4.5);
  y += 19;

  const facRows = [
    { fac: 'Engineering & Technology', r: 'High (89%)', wil: 'Dedicated Sandbox (95%)', cap: '$360,000 (25%)', sro: 'Prof. J. Vance' },
    { fac: 'Business, Economics & Law', r: 'High (85%)', wil: 'Cloud Sandbox (90%)', cap: '$310,000 (21%)', sro: 'Prof. M. Sterling' },
    { fac: 'Health, Nursing & Medical', r: 'Integrated (92%)', wil: 'Clinical AI Lab', cap: '$290,000 (20%)', sro: 'Dr. C. Rhodes' },
    { fac: 'Humanities & Social Sciences', r: 'Emerging (68%)', wil: 'Scaling Phase (70%)', cap: '$270,000 (19%)', sro: 'Prof. E. Kelly' },
    { fac: 'Science, Math & Computing', r: 'Established (84%)', wil: 'High-Performance (88%)', cap: '$220,000 (15%)', sro: 'Prof. A. Chen' },
  ];

  facRows.forEach((fr) => {
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7.5).font('Helvetica-Bold').text(fr.fac, 48, y + 3.5);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(7.2).font('Helvetica').text(fr.r, 180, y + 3.5);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(7.2).font('Helvetica').text(fr.wil, 265, y + 3.5);
    d.fillColor(ARUI_PALETTE.TEAL).fontSize(7.5).font('Helvetica-Bold').text(fr.cap, 365, y + 3.5);
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7.2).font('Helvetica-Bold').text(fr.sro, 455, y + 3.5);
    d.rect(40, y + 17, 515, 0.4).fill(ARUI_PALETTE.BORDER);
    y += 19.5;
  });
  y += 10;

  // Workload Allocation & Sessional Compensation Protocol
  d.roundedRect(40, y, 515, 105, 3.5).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
  d.rect(40, y, 3.5, 105).fill(ARUI_PALETTE.NAVY_COVER);
  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(8.5).font('Times-Bold').text('FACULTY WORKLOAD ALLOCATION & COMPUTE PROVISIONING PROTOCOL', 52, y + 8);
  d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(7.4).font('Helvetica').text(
    'A central policy amendment formalizes course redesign credits across all academic appointments. Academic staff redesigning major coursework for AI resilience receive 15% dedicated workload relief. Sessional instructors receive direct professional development stipends. Dedicated compute credits ensure zero out-of-pocket costs for classroom software use.',
    52, y + 24, { width: 490, lineGap: 2.8 }
  );

  // PAGE 8: RISK MANAGEMENT, CHANGE GOVERNANCE & STEERING PROTOCOLS
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('RISK & GOVERNANCE', 'Risk Management & Change Steering Protocols', 'Comprehensive institutional risk register, mitigation protocols, and Academic Council gates.', y);

  d.rect(40, y, 515, 16).fill(ARUI_PALETTE.LIGHT_BG);
  d.fillColor(ARUI_PALETTE.MUTED).fontSize(6.8).font('Helvetica-Bold').text('RISK CATEGORY', 48, y + 4.5);
  d.text('IDENTIFIED THREAT', 150, y + 4.5);
  d.text('SEVERITY', 300, y + 4.5);
  d.text('MITIGATION CONTROLS', 365, y + 4.5);
  d.text('STATUS', 475, y + 4.5);
  y += 19;

  const riskRows = [
    { cat: 'Model Drift & Bias', threat: 'Algorithmic bias in commercial admissions bots', sev: 'HIGH', mit: 'Mandatory Quarterly Bias Audits & Kill-Switch', st: 'Mitigated' },
    { cat: 'Compute Lock-in', threat: 'Over-reliance on proprietary cloud AI vendors', sev: 'HIGH', mit: 'Hybrid On-Premises Sovereign Cluster Deployment', st: 'Controlled' },
    { cat: 'Assessment Integrity', threat: 'Generative AI cheating in take-home exams', sev: 'CRITICAL', mit: 'Authentic Project Briefs & Mandatory Oral Vivas', st: 'Active' },
    { cat: 'Faculty Fatigue', threat: 'Instructor burnout from rapid syllabus revisions', sev: 'MEDIUM', mit: 'Instructional Design Concierge & Teaching Relief', st: 'Monitored' },
  ];

  riskRows.forEach((rr) => {
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7.5).font('Helvetica-Bold').text(rr.cat, 48, y + 3.5);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(7.2).font('Helvetica').text(rr.threat, 150, y + 3.5);
    d.fillColor(rr.sev === 'CRITICAL' ? ARUI_PALETTE.ROSE : rr.sev === 'HIGH' ? ARUI_PALETTE.AMBER : ARUI_PALETTE.TEAL).fontSize(7.2).font('Helvetica-Bold').text(rr.sev, 300, y + 3.5);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(7.2).font('Helvetica').text(rr.mit, 365, y + 3.5);
    d.fillColor(ARUI_PALETTE.TEAL).fontSize(7.4).font('Helvetica-Bold').text(rr.st, 475, y + 3.5);
    d.rect(40, y + 17, 515, 0.4).fill(ARUI_PALETTE.BORDER);
    y += 19.5;
  });
  y += 10;

  // Change Governance & Review Cadence Box (filling Page 8 down to bottom)
  d.roundedRect(40, y, 515, 105, 3.5).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
  d.rect(40, y, 3.5, 105).fill(ARUI_PALETTE.NAVY_COVER);
  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(8.5).font('Times-Bold').text('CHANGE GOVERNANCE ARCHITECTURE & REVIEW CADENCE', 52, y + 8);
  d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(7.4).font('Helvetica').text(
    'Formal AI steering operates at three tiers: (1) Bi-weekly Implementation Working Group addressing operational hurdles; (2) Monthly Executive Transformation Board reviewing milestone delivery and capital disbursements; and (3) Biannual Academic Council Assurance Gate ratifying formal score advances. All progress is audited independently under ARII continuous telemetry protocols.',
    52, y + 24, { width: 490, lineGap: 2.8 }
  );

  // PAGE 9: SAMPLE CLOSING PAGE
  builder.drawSampleClosingPage(ARUI_DEMO_ASSESSMENT.methodologyVersion);

  const { outStream } = resolveStream(target, resStream);
  await builder.finalize(outStream);
}

// ============================================================================
// 7. BUILD PARENT INTERPRETATION REPORT (7 Pages)
// ============================================================================
export async function generateAruiParentReport(target: any, resStream?: any): Promise<void> {
  if (isLivePayloadStreamCall(target, resStream)) {
    return renderLiveAruiParentReport(target, resStream);
  }
  const meta: AruiReportMeta = {
    ...canonicalMeta,
    productSubtitle: 'Parent Interpretation Report',
    reportId: 'RPT-ARII-PAR-007',
  };
  const builder = new AruiVectorReportBuilder(meta, 7);
  const d = builder.doc;

  // PAGE 1: COVER
  builder.drawCoverPage();

  // PAGE 2: EXECUTIVE SUMMARY FOR FAMILIES & HOW TO READ
  builder.doc.addPage();
  let y = 46;
  y = builder.drawSectionTracker('PARENT PERSPECTIVE', 'What This Assessment Means for Students & Families', 'An accessible, evidence-based guide to learning quality, AI readiness, student safety and future opportunities.', y);

  builder.drawScoreCard(y, ARUI_DEMO_ASSESSMENT.overallScore, 'Level 4 · Established AI-Resilient Education', 'Comprehensive institutional future-readiness across all 14 academic faculties.');
  y += 72;

  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(9).font('Times-Bold').text('Core Takeaways for Families', 40, y);
  y += 10;
  d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(7).font('Helvetica').text(
    'As parents and families supporting university students, understanding how an institution prepares students for an AI-transformed workforce is essential. This independent ARII assessment evaluates Metropolitan Apex University on verified educational practices, student cognitive independence, and audited workforce readiness.',
    40, y, { width: 515, lineGap: 1.6 }
  );
  y += 36;

  const phW = (515 - 8) / 2;
  const parentHighlights = [
    { title: 'COGNITIVE AGENCY OVER AUTOMATION', text: 'Students are taught how to ethically leverage AI as a tool while maintaining independent critical reasoning and hallucination defense.' },
    { title: 'AUTHENTIC ASSESSMENT INTEGRITY', text: 'Over 92% of continuous assessments use oral defenses and practical project briefs that cannot be outsourced to bots.' },
    { title: 'STUDENT PRIVACY & SOVEREIGNTY', text: 'Campus AI sandboxes keep student data secure, preventing private coursework from being commercialized by tech corporations.' },
    { title: 'PROVEN CAREER RESILIENCE', text: 'Graduates enter high-demand careers with verified technical fluency, critical judgement, and adaptable problem-solving skills.' },
  ];
  parentHighlights.forEach((p, i) => {
    const px = 40 + (i % 2) * (phW + 8);
    const py = y + Math.floor(i / 2) * 54;
    d.roundedRect(px, py, phW, 48, 3).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
    d.rect(px, py, 3, 48).fill(ARUI_PALETTE.TEAL);
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7.2).font('Helvetica-Bold').text(p.title, px + 8, py + 6);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(p.text, px + 8, py + 18, { width: phW - 14, lineGap: 1.2 });
  });
  y += 116;

  d.roundedRect(40, y, 515, 68, 3).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
  d.rect(40, y, 3, 68).fill(ARUI_PALETTE.NAVY_COVER);
  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7.5).font('Times-Bold').text('HOW FAMILIES SHOULD INTERPRET THIS AUDIT', 48, y + 6);
  d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(
    'This report is a diagnostic evaluation of institutional capability, not an individual guarantee of career outcomes. It shows that the university provides robust technological defenses and ethical training. Families should encourage students to participate in campus hackathons, research labs, and AI literacy workshops from their very first semester.',
    48, y + 18, { width: 495, lineGap: 1.6 }
  );

  // PAGE 3: 11-DOMAIN PARENT GUIDE
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('ACADEMIC QUALITY', '11 Domains of AI Resilience Explained for Families', 'How each assessed domain directly impacts your student’s university journey, learning experience, and career trajectory.', y);

  d.rect(40, y, 515, 12).fill(ARUI_PALETTE.LIGHT_BG);
  d.fillColor(ARUI_PALETTE.MUTED).fontSize(5.8).font('Helvetica-Bold').text('DOMAIN', 45, y + 3);
  d.text('WHAT IT MEANS FOR YOUR STUDENT', 180, y + 3);
  d.text('SCORE', 420, y + 3);
  d.text('STATUS', 475, y + 3);
  y += 13.5;

  const parentDimRows = [
    { d: 'D01 Strategic Leadership', exp: 'University invests in future-proof technological infrastructure and strategy', sc: '76.4', st: 'Strong' },
    { d: 'D02 Ethics & Governance', exp: 'Strict student data privacy safeguards and ethical guidelines for AI use', sc: '73.8', st: 'Established' },
    { d: 'D03 Cognitive Readiness', exp: 'Students learn critical prompt evaluation, skepticism, and human agency', sc: '79.6', st: 'Premier' },
    { d: 'D04 Research Innovation', exp: 'Students participate in faculty AI research labs and technology ventures', sc: '67.2', st: 'Scaling' },
    { d: 'D05 Faculty Capability', exp: 'Professors trained to integrate modern digital tools effectively in classes', sc: '72.5', st: 'Established' },
    { d: 'D06 Teaching & Assessment', exp: 'Coursework redesigned to reward authentic problem-solving over memorization', sc: '78.2', st: 'Premier' },
    { d: 'D07 Sovereign Compute', exp: 'Campus provides safe cloud sandboxes without relying on commercial ads', sc: '69.4', st: 'Scaling' },
    { d: 'D08 Workforce Readiness', exp: 'Graduates prepared for modern automated and AI-collaborative job roles', sc: '77.0', st: 'Strong' },
    { d: 'D09 Operational Agility', exp: 'Campus services and advising streamlined through automated systems', sc: '74.5', st: 'Established' },
    { d: 'D10 Societal Outreach', exp: 'Students apply AI tools to solve real community, public, and social issues', sc: '75.0', st: 'Established' },
    { d: 'D11 Adaptability', exp: 'University constantly refreshes course content to keep pace with new tech', sc: '76.0', st: 'Established' },
  ];

  parentDimRows.forEach((r) => {
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(6.8).font('Helvetica-Bold').text(r.d, 45, y + 1.5);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(r.exp, 180, y + 1.5, { width: 230, lineBreak: false });
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(6.8).font('Helvetica-Bold').text(r.sc, 420, y + 1.5);
    d.fillColor(ARUI_PALETTE.TEAL).fontSize(6.5).font('Helvetica-Bold').text(r.st, 475, y + 1.5);
    d.rect(40, y + 11.5, 515, 0.4).fill(ARUI_PALETTE.BORDER);
    y += 12.5;
  });
  y += 10;

  d.roundedRect(40, y, 515, 68, 3).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
  d.rect(40, y, 3, 68).fill(ARUI_PALETTE.NAVY_COVER);
  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7.5).font('Times-Bold').text('FAMILY ADVISORY NOTE ON BALANCED DIGITAL CITIZENSHIP', 48, y + 6);
  d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(
    'While AI tools offer immense academic productivity, human critical reasoning remains foundational. Metropolitan Apex University provides structured avenues for ethical digital literacy. We advise families to encourage students to cultivate deep subject mastery, original writing, and interpersonal collaboration alongside digital fluency.',
    48, y + 18, { width: 495, lineGap: 1.6 }
  );

  // PAGE 4: WORK EXPERIENCE, RESEARCH & STUDENT SAFETY
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('WORK EXPERIENCE', 'Work-Integrated Learning, AI Sandboxes & Student Safety', 'Detailed standards governing workplace safety, academic credit, stipends, and research mentorship.', y);

  const wilPoints = [
    { title: 'PROTECTED CAMPUS AI SANDBOXES', text: 'Students experiment with enterprise AI models within protected campus firewalls where coursework data is never shared with third-party tech vendors.' },
    { title: 'UNDERGRADUATE RESEARCH FELLOWSHIPS', text: 'Students can join funded faculty research projects in biomedical engineering, computational linguistics, and ethical machine learning.' },
    { title: 'ACADEMIC INTEGRITY ADVOCACY', text: 'Fair and transparent assessment dispute processes guarantee that students are never penalized by inaccurate commercial plagiarism detectors.' },
    { title: 'FACULTY SUPERVISION & WELLBEING CHECKS', text: 'Each student is assigned a dedicated faculty advisor who conducts regular check-ins to support cognitive wellbeing and academic balance.' },
  ];
  wilPoints.forEach((w) => {
    d.roundedRect(40, y, 515, 42, 3).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
    d.rect(40, y, 3, 42).fill(ARUI_PALETTE.TEAL);
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7.5).font('Helvetica-Bold').text(w.title, 48, y + 5);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(w.text, 48, y + 17, { width: 495, lineGap: 1.2 });
    y += 48;
  });
  y += 10;
  d.roundedRect(40, y, 515, 78, 3).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
  d.rect(40, y, 3, 78).fill(ARUI_PALETTE.NAVY_COVER);
  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(8).font('Times-Bold').text('STUDENT SAFETY & ETHICAL ALGORITHMIC SAFEGUARDS', 52, y + 6);
  d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(
    'Metropolitan Apex University enforces strict guidelines prohibiting automated disciplinary decisions. Algorithms never assign grades or issue academic misconduct flags without independent faculty review. All student-facing support systems feature human-in-the-loop oversight to ensure compassionate and fair student welfare.',
    52, y + 20, { width: 490, lineGap: 1.6 }
  );

  // PAGE 5: CAREER PREPARATION & AI RESILIENT JOBS
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('CAREER OUTCOMES', 'Graduate Career Preparation for an Automated World', 'Verified employment statistics, starting salaries, top hiring sectors, and graduate career progression.', y);

  const kpiFam = [
    { label: 'WORKFORCE RESILIENCE', val: '88.4%', sub: 'Roles in AI-Augmented Sectors' },
    { label: 'SALARY PREMIUM', val: '+16.2%', sub: 'Above National Benchmark' },
    { label: 'COGNITIVE READINESS', val: '91.8%', sub: 'Independent Reasoning Score' },
    { label: 'INDUSTRY ADVISORS', val: '450+', sub: 'Active Corporate Partners' },
  ];
  const fkW = (515 - 3 * 8) / 4;
  kpiFam.forEach((k, i) => {
    const kx = 40 + i * (fkW + 8);
    d.roundedRect(kx, y, fkW, 42, 3).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
    d.fillColor(ARUI_PALETTE.MUTED).fontSize(5.5).font('Helvetica-Bold').text(k.label, kx + 6, y + 5);
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(12).font('Times-Bold').text(k.val, kx + 6, y + 14);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(5.8).font('Helvetica').text(k.sub, kx + 6, y + 29);
  });
  y += 50;

  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(9).font('Times-Bold').text('Graduate Placement Distribution across AI-Resilient Industry Sectors', 40, y);
  y += 10;
  const sectors = [
    { sec: 'Artificial Intelligence, Cloud & Software Engineering', pct: '31.0%', avg: '$76,000 Starting' },
    { sec: 'Quantitative Finance, Risk & FinTech', pct: '21.5%', avg: '$71,000 Starting' },
    { sec: 'Biomedical Informatics & Healthcare Systems', pct: '19.2%', avg: '$68,500 Starting' },
    { sec: 'Data-Driven Management & Strategy Consulting', pct: '15.0%', avg: '$73,000 Starting' },
    { sec: 'Autonomous Systems, Robotics & Advanced Manufacturing', pct: '13.3%', avg: '$69,000 Starting' },
  ];
  sectors.forEach((s) => {
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(6.8).font('Helvetica-Bold').text(s.sec, 45, y + 2);
    d.fillColor(ARUI_PALETTE.TEAL).fontSize(6.8).font('Helvetica-Bold').text(s.pct, 320, y + 2);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(s.avg, 420, y + 2);
    d.rect(40, y + 12, 515, 0.4).fill(ARUI_PALETTE.BORDER);
    y += 14;
  });
  y += 10;

  d.roundedRect(40, y, 515, 78, 3).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
  d.rect(40, y, 3, 78).fill(ARUI_PALETTE.NAVY_COVER);
  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(8).font('Times-Bold').text('TRANSPARENCY IN CAREER RESILIENCE DATA', 52, y + 6);
  d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(
    'Metropolitan Apex University tracks graduate durability over 5 years. Figures evaluate career longevity and promotion velocity in sectors undergoing rapid technological transformation. Findings confirm that our graduates experience lower displacement risk due to comprehensive cognitive training.',
    52, y + 20, { width: 490, lineGap: 1.6 }
  );

  // PAGE 6: QUESTIONS FOR FAMILIES TO ASK
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('FAMILY CHECKLIST', 'Practical Questions for Families to Ask the University', 'Empowering parents during open days, advisor meetings, and department consultations.', y);

  const familyQuestions = [
    { q: '1. How does the university prevent over-reliance on generative AI in foundational courses?', a: 'Look for mandatory oral exams and in-person authentic problem briefs.' },
    { q: '2. Are student coursework and code repositories protected from commercial AI model training?', a: 'Ensure the university maintains private sovereign cloud compute agreements.' },
    { q: '3. What specific AI ethics credentials or certifications does my child earn before graduation?', a: 'Verify that verifiable digital skill credentials are built into the transcript.' },
    { q: '4. How are professors trained to evaluate student work in the age of generative models?', a: 'Check faculty development certification rates and assessment redesign policies.' },
    { q: '5. What career coaching is offered to prepare students for AI-augmented job interviews?', a: 'Confirm access to technical interview clinics and portfolio review workshops.' },
  ];
  familyQuestions.forEach((fq) => {
    d.roundedRect(40, y, 515, 42, 3).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
    d.rect(40, y, 3, 42).fill(ARUI_PALETTE.TEAL);
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7.2).font('Helvetica-Bold').text(fq.q, 48, y + 5);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(`What to look for: ${fq.a}`, 48, y + 17, { width: 495, lineGap: 1.2 });
    y += 48;
  });
  y += 10;
  d.roundedRect(40, y, 515, 78, 3).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
  d.rect(40, y, 3, 78).fill(ARUI_PALETTE.NAVY_COVER);
  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(8).font('Times-Bold').text('FAMILY PARTNERSHIP & ETHICAL AI CONVERSATIONS AT HOME', 52, y + 6);
  d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(
    'Families play a crucial role in shaping healthy technology habits. We encourage parents to discuss the ethical use of digital tools with students. Emphasize original creativity, encourage independent research inquiry, and celebrate projects where students demonstrate deep critical problem-solving.',
    52, y + 20, { width: 490, lineGap: 1.6 }
  );

  // PAGE 7: SAMPLE CLOSING PAGE
  builder.drawSampleClosingPage(ARUI_DEMO_ASSESSMENT.methodologyVersion);

  const { outStream } = resolveStream(target, resStream);
  await builder.finalize(outStream);
}

// ============================================================================
// 8. BUILD STUDENT INTERPRETATION REPORT (7 Pages)
// ============================================================================
export async function generateAruiStudentReport(target: any, resStream?: any): Promise<void> {
  if (isLivePayloadStreamCall(target, resStream)) {
    return renderLiveAruiStudentReport(target, resStream);
  }
  const meta: AruiReportMeta = {
    ...canonicalMeta,
    productSubtitle: 'Student Interpretation Report',
    reportId: 'RPT-ARII-STU-008',
  };
  const builder = new AruiVectorReportBuilder(meta, 7);
  const d = builder.doc;

  // PAGE 1: COVER
  builder.drawCoverPage();

  // PAGE 2: STUDENT EXECUTIVE SUMMARY & IMMEDIATE ADVANTAGES
  builder.doc.addPage();
  let y = 46;
  y = builder.drawSectionTracker('STUDENT ACTION GUIDE', 'What This Assessment Means for Your Skills & Career', 'A practical roadmap for students to maximize university AI resources, sovereign compute, and digital credentials.', y);

  builder.drawScoreCard(y, ARUI_DEMO_ASSESSMENT.overallScore, 'Top Quartile AI Resilience Ecosystem (Level 4)', 'High-impact learning, private compute sandboxes, and verified AI skill credentials available to you right now.');
  y += 72;

  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(9).font('Times-Bold').text('How to Leverage Your University’s Strengths Today', 40, y);
  y += 10;
  d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(7).font('Helvetica').text(
    'This ARII assessment gives you transparent insights into the digital strengths and opportunities across Metropolitan Apex University. You are studying in an environment with leading Student Cognitive Readiness (D03: 79.6) and Teaching Agility (D06: 78.2). Here is how you can directly convert these institutional advantages into a standout career profile.',
    40, y, { width: 515, lineGap: 1.6 }
  );
  y += 36;

  const saW = (515 - 8) / 2;
  const studentActions = [
    { title: 'MASTER CRITICAL PROMPT LOGIC', text: 'Complete the university’s free campus-wide AI literacy credential and learn how to audit model outputs for hallucinations and bias.' },
    { title: 'ACCESS SOVEREIGN GPU SANDBOXES', text: 'Request free access to campus compute clusters for machine learning experiments, research capstones, and data modeling.' },
    { title: 'BUILD A VERIFIED DIGITAL PORTFOLIO', text: 'Do not rely on transcripts alone. Publish capstone code, live prototypes, and project summaries to your verified portfolio.' },
    { title: 'CONNECT WITH TECH RECRUITERS', text: 'Attend on-campus AI hackathons, recruiter networking sessions, and career clinics organized by the Digital Innovation Hub.' },
  ];
  studentActions.forEach((s, i) => {
    const sx = 40 + (i % 2) * (saW + 8);
    const sy = y + Math.floor(i / 2) * 54;
    d.roundedRect(sx, sy, saW, 48, 3).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
    d.rect(sx, sy, 3, 48).fill(ARUI_PALETTE.TEAL);
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7.2).font('Helvetica-Bold').text(s.title, sx + 8, sy + 6);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(s.text, sx + 8, sy + 18, { width: saW - 14, lineGap: 1.2 });
  });
  y += 116;

  d.roundedRect(40, y, 515, 68, 3).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
  d.rect(40, y, 3, 68).fill(ARUI_PALETTE.NAVY_COVER);
  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7.5).font('Times-Bold').text('STUDENT EMPOWERMENT & ACTIVE AGENCY MANDATE', 48, y + 6);
  d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(
    'Your degree is more than classroom lectures. The university provides extensive infrastructure—from sovereign compute sandboxes to verified digital credentials—but the advantage comes from your active engagement. Join student advisory councils, participate in employer hackathons, and start building your career network in your first year.',
    48, y + 18, { width: 495, lineGap: 1.6 }
  );

  // PAGE 3: 11-DOMAIN SKILLS & COURSEWORK MAP
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('SKILLS & CURRICULUM', 'The 11 Domains from a Student’s Lens', 'What each capability area gives you in terms of real-world skills, coursework, and future market value.', y);

  d.rect(40, y, 515, 12).fill(ARUI_PALETTE.LIGHT_BG);
  d.fillColor(ARUI_PALETTE.MUTED).fontSize(5.8).font('Helvetica-Bold').text('DOMAIN', 45, y + 3);
  d.text('DIRECT STUDENT BENEFIT & SKILL VALUE', 180, y + 3);
  d.text('RATING', 420, y + 3);
  d.text('ACTION', 475, y + 3);
  y += 13.5;

  const stuDimRows = [
    { d: 'D01 Strategic Vision', ben: 'University degrees evolve continuously with emerging technological waves', rt: 'Top Decile', act: 'Study Trends' },
    { d: 'D02 Algorithmic Ethics', ben: 'You learn ethical governance frameworks essential for tech management roles', rt: 'Quartile 1', act: 'Read Policy' },
    { d: 'D03 Cognitive Readiness', ben: 'Master high-order critical reasoning, prompt skepticism, and logic validation', rt: 'Benchmark', act: 'Get Badged' },
    { d: 'D04 Research & Innovation', ben: 'Access undergraduate research grants and tech transfer incubator funding', rt: 'Quartile 2', act: 'Join Lab' },
    { d: 'D05 Faculty Practice', ben: 'Learn from professors who actively build and evaluate modern AI systems', rt: 'Quartile 1', act: 'Seek Mentors' },
    { d: 'D06 Authentic Assessment', ben: 'Assessments evaluate real execution and oral defense rather than memorization', rt: 'Benchmark', act: 'Do Vivas' },
    { d: 'D07 Sovereign Infrastructure', ben: 'Free access to high-performance GPU compute clusters for class projects', rt: 'Quartile 2', act: 'Use Cloud' },
    { d: 'D08 Workforce Readiness', ben: 'Graduate prepared for high-paying roles in automated and digital workplaces', rt: 'Top Decile', act: 'Network' },
    { d: 'D09 Campus Operations', ben: 'Digital university portals and AI advising reduce administrative bureaucracy', rt: 'Top Decile', act: 'Use Portal' },
    { d: 'D10 Societal Impact', ben: 'Opportunities to build civic technology and ethical AI solutions for society', rt: 'Top Decile', act: 'Build Apps' },
    { d: 'D11 Adaptability', ben: 'Lifelong alumni access to updated micro-credentials and AI masterclasses', rt: 'Top Decile', act: 'Stay Linked' },
  ];

  stuDimRows.forEach((r) => {
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(6.8).font('Helvetica-Bold').text(r.d, 45, y + 1.5);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(r.ben, 180, y + 1.5, { width: 230, lineBreak: false });
    d.fillColor(ARUI_PALETTE.TEAL).fontSize(6.8).font('Helvetica-Bold').text(r.rt, 420, y + 1.5);
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(6.5).font('Helvetica-Bold').text(r.act, 475, y + 1.5);
    d.rect(40, y + 11.5, 515, 0.4).fill(ARUI_PALETTE.BORDER);
    y += 12.5;
  });
  y += 10;

  d.roundedRect(40, y, 515, 68, 3).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
  d.rect(40, y, 3, 68).fill(ARUI_PALETTE.NAVY_COVER);
  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7.5).font('Times-Bold').text('HOW TO CLOSE YOUR INDIVIDUAL CAPABILITY GAPS', 48, y + 6);
  d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(
    'While the university scores high overall, compute access (D07) and research commercialization (D04) are scaling areas. Take personal initiative: apply for compute sandbox grants early in the semester, join faculty research projects, and document all technical accomplishments in your public portfolio.',
    48, y + 18, { width: 495, lineGap: 1.6 }
  );

  // PAGE 4: USING CAMPUS COMPUTE & RESEARCH HUBS
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('COMPUTE & LABS', 'How to Access Sovereign Compute & Research Sandboxes', 'Step-by-step guidance on requesting GPU hours, deploying models, and earning research credit.', y);

  const stuComputeSteps = [
    { step: 'STEP 1: COMPUTE ACCOUNT ACTIVATION', text: 'Log in to the Sovereign Cloud portal using your university SSO credentials. Complete the mandatory security and resource fair-use checklist.' },
    { step: 'STEP 2: ALLOCATE PROJECT SANDBOXES', text: 'Select an environment container (PyTorch, TensorFlow, Hugging Face) configured with dedicated GPU memory for classroom or capstone tasks.' },
    { step: 'STEP 3: SECURE EXPERIMENT DATASETS', text: 'Upload research datasets to sovereign storage volumes. All data remains encrypted at rest and is never used to train commercial models.' },
    { step: 'STEP 4: SUBMIT BENCHMARK LOGS', text: 'Export training runs, model evaluation loss curves, and validation metrics directly to your course submission portal for instructor assessment.' },
  ];
  stuComputeSteps.forEach((s) => {
    d.roundedRect(40, y, 515, 42, 3).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
    d.rect(40, y, 3, 42).fill(ARUI_PALETTE.TEAL);
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7.5).font('Helvetica-Bold').text(s.step, 48, y + 5);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(s.text, 48, y + 17, { width: 495, lineGap: 1.2 });
    y += 48;
  });
  y += 10;
  d.roundedRect(40, y, 515, 78, 3).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
  d.rect(40, y, 3, 78).fill(ARUI_PALETTE.NAVY_COVER);
  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(8).font('Times-Bold').text('STUDENT COMPUTE RIGHTS & CODE TRANSPARENCY', 52, y + 6);
  d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(
    'Students retain full intellectual property over code and models developed in coursework sandboxes. The university provides free compute quotas for all enrolled students. If your capstone requires extended training runs, your faculty mentor can approve quota expansions within 24 hours.',
    52, y + 20, { width: 490, lineGap: 1.6 }
  );

  // PAGE 5: BUILDING A VERIFIED DIGITAL PORTFOLIO
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('DIGITAL PORTFOLIOS', 'Building a Verified Portfolio & W3C Credential Signalling', 'How to showcase real capabilities, verifiable badges, and project artifacts to top recruiters.', y);

  const portPoints = [
    { title: 'W3C VERIFIABLE DIGITAL BADGES', text: 'Metropolitan Apex issues cryptographic digital badges for verified skills. Employers can verify your credential authenticity with a single click, eliminating resume fraud.' },
    { title: 'LINKING LIVE CODE & PROJECT EVIDENCE', text: 'Embed direct links to GitHub repositories, Hugging Face model cards, and system design whitepapers directly in your digital profile.' },
    { title: 'FACULTY & PEER ENDORSEMENTS', text: 'Course instructors can digitally endorse specific portfolio artifacts, adding authoritative academic weight to your practical accomplishments.' },
    { title: 'ATS & RECRUITER INTEGRATION', text: 'All credentials export seamlessly to LinkedIn, PDF resumes, and major enterprise ATS platforms (Workday, Greenhouse, Taleo).' },
  ];
  portPoints.forEach((p) => {
    d.roundedRect(40, y, 515, 42, 3).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
    d.rect(40, y, 3, 42).fill(ARUI_PALETTE.TEAL);
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7.5).font('Helvetica-Bold').text(p.title, 48, y + 5);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(p.text, 48, y + 17, { width: 495, lineGap: 1.2 });
    y += 48;
  });
  y += 10;
  d.roundedRect(40, y, 515, 78, 3).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
  d.rect(40, y, 3, 78).fill(ARUI_PALETTE.NAVY_COVER);
  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(8).font('Times-Bold').text('PORTFOLIO AUDIT CHECKLIST FOR GRADUATING SENIORS', 52, y + 6);
  d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(
    'Before starting full-time recruitment: (1) Ensure at least three comprehensive project artifacts are published with clear problem-action-result summaries; (2) Verify that your universal AI literacy badge is displayed; (3) Include at least one verified industry employer reference; and (4) Schedule a final portfolio review with the Career Services Hub.',
    52, y + 20, { width: 490, lineGap: 1.6 }
  );

  // PAGE 6: STUDENT VOICE & CO-DESIGN PARTICIPATION
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('STUDENT VOICE', 'Student Voice & Co-Designing the AI University Experience', 'How to join curriculum review committees, evaluate AI tools, and shape institutional transformation.', y);

  const voicePoints = [
    { title: 'AI ETHICS ADVISORY STUDENT SEATS', text: 'Every academic faculty elects student representatives to sit on institutional AI ethics review committees alongside faculty researchers.' },
    { title: 'ANNUAL TECH RELEVANCE SURVEYS', text: 'Participate in campus-wide surveys that directly evaluate compute software, lab hardware availability, and assessment fairness.' },
    { title: 'STUDENT HACKATHONS & VENTURE GRANTS', text: 'Access university innovation seed grants ($5,000 to $25,000) to commercialize capstone machine learning projects into independent startups.' },
    { title: 'PEER-TO-PEER AI TUTORING HUBS', text: 'Join paid peer-tutoring networks that help first-year students master prompt engineering, python programming, and algorithmic ethics.' },
  ];
  voicePoints.forEach((v) => {
    d.roundedRect(40, y, 515, 42, 3).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
    d.rect(40, y, 3, 42).fill(ARUI_PALETTE.TEAL);
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7.5).font('Helvetica-Bold').text(v.title, 48, y + 5);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(v.text, 48, y + 17, { width: 495, lineGap: 1.2 });
    y += 48;
  });
  y += 10;
  d.roundedRect(40, y, 515, 78, 3).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
  d.rect(40, y, 3, 78).fill(ARUI_PALETTE.NAVY_COVER);
  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(8).font('Times-Bold').text('STUDENT RIGHTS & CONTINUOUS DIGITAL EVOLUTION', 52, y + 6);
  d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(
    'Metropolitan Apex University is committed to co-governance. If a course module relies on outdated algorithms or unfair automated grading systems, student cohorts can formally petition the Academic Dean for an expedited review. Your active feedback drives continuous institutional excellence.',
    52, y + 20, { width: 490, lineGap: 1.6 }
  );

  // PAGE 7: SAMPLE CLOSING PAGE
  builder.drawSampleClosingPage(ARUI_DEMO_ASSESSMENT.methodologyVersion);

  const { outStream } = resolveStream(target, resStream);
  await builder.finalize(outStream);
}

// ============================================================================
// 9. BUILD EMPLOYER INTERPRETATION REPORT (7 Pages)
// ============================================================================
export async function generateAruiEmployerReport(target: any, resStream?: any): Promise<void> {
  if (isLivePayloadStreamCall(target, resStream)) {
    return renderLiveAruiEmployerReport(target, resStream);
  }
  const meta: AruiReportMeta = {
    ...canonicalMeta,
    productSubtitle: 'Employer Interpretation Report',
    reportId: 'RPT-ARII-EMP-009',
  };
  const builder = new AruiVectorReportBuilder(meta, 7);
  const d = builder.doc;

  // PAGE 1: COVER
  builder.drawCoverPage();

  // PAGE 2: EXECUTIVE SUMMARY FOR INDUSTRY PARTNERS & RECRUITERS
  builder.doc.addPage();
  let y = 46;
  y = builder.drawSectionTracker('TALENT PIPELINE', 'Talent Pipeline, Industry Collaboration & Capability Architecture', 'An executive briefing for corporate partners, recruiters, and industry leaders on graduate capability and collaboration channels.', y);

  builder.drawScoreCard(y, ARUI_DEMO_ASSESSMENT.overallScore, 'Level 4 · Established AI Talent Ecosystem', 'Demonstrated capability alignment with modern market demand across 28,500 students and 14 faculties.');
  y += 72;

  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(9).font('Times-Bold').text('Why Recruit from Metropolitan Apex University', 40, y);
  y += 10;
  d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(7).font('Helvetica').text(
    'For employers seeking future-ready talent, Metropolitan Apex University offers an independently audited educational environment. The institution scores in the top decile for Student Cognitive Readiness (D03: 79.6), Teaching & Assessment Agility (D06: 78.2), and Workforce Readiness (D08: 77.0), ensuring graduates possess both rigorous technical competence and ethical judgement.',
    40, y, { width: 515, lineGap: 1.6 }
  );
  y += 36;

  const evW = (515 - 8) / 2;
  const employerValues = [
    { title: 'COGNITIVE AGENCY OVER BOTS', text: 'Graduates know how to prompt, critique, and validate machine learning outputs without falling into blind automation compliance.' },
    { title: 'VERIFIED W3C DIGITAL CREDENTIALS', text: 'Review tamper-proof digital skill proofs and verified project code rather than relying solely on self-reported resume claims.' },
    { title: 'COLLABORATIVE RESEARCH LABS', text: 'Partner with faculty researchers and sponsored graduate fellows to build custom machine learning solutions for your business.' },
    { title: 'STREAMLINED CAMPUS RECRUITMENT', text: 'Dedicated corporate relationship managers coordinate on-campus interview days, hackathons, and direct executive talent matching.' },
  ];
  employerValues.forEach((e, i) => {
    const ex = 40 + (i % 2) * (evW + 8);
    const ey = y + Math.floor(i / 2) * 54;
    d.roundedRect(ex, ey, evW, 48, 3).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
    d.rect(ex, ey, 3, 48).fill(ARUI_PALETTE.TEAL);
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7.2).font('Helvetica-Bold').text(e.title, ex + 8, ey + 6);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(e.text, ex + 8, ey + 18, { width: evW - 14, lineGap: 1.2 });
  });
  y += 116;

  d.roundedRect(40, y, 515, 68, 3).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
  d.rect(40, y, 3, 68).fill(ARUI_PALETTE.NAVY_COVER);
  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7.5).font('Times-Bold').text('CORPORATE PARTNERSHIP MANDATE & ENGAGEMENT CHARTER', 48, y + 6);
  d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(
    'Metropolitan Apex University treats employers as educational co-producers. The university provides structured pathways for industry partners to sponsor capstones, hire vetted interns, and join faculty advisory boards. The institution enforces zero bureaucracy, ensuring rapid placement turnaround and direct access to high-potential talent.',
    48, y + 18, { width: 495, lineGap: 1.6 }
  );

  // PAGE 3: 11-DOMAIN TALENT ARCHITECTURE
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('TALENT ARCHITECTURE', 'The 11 Domains from an Employer & Recruiter Perspective', 'How each capability domain translates into workforce productivity, technical competency, and retention.', y);

  d.rect(40, y, 515, 12).fill(ARUI_PALETTE.LIGHT_BG);
  d.fillColor(ARUI_PALETTE.MUTED).fontSize(5.8).font('Helvetica-Bold').text('DOMAIN', 45, y + 3);
  d.text('TALENT CAPABILITY & RECRUITER VALUE', 180, y + 3);
  d.text('BENCHMARK', 420, y + 3);
  d.text('HIRING BENEFIT', 475, y + 3);
  y += 13.5;

  const empDimRows = [
    { d: 'D01 Strategic Vision', val: 'Students understand enterprise digital roadmaps and organizational change', bm: 'Top Decile', ben: 'Leadership' },
    { d: 'D02 Algorithmic Ethics', val: 'Graduates recognize regulatory compliance, data privacy, and bias risks', bm: 'Quartile 1', ben: 'Compliance' },
    { d: 'D03 Cognitive Readiness', val: 'Strong prompt skepticism and ability to catch model hallucinations', bm: 'Benchmark', ben: 'Accuracy' },
    { d: 'D04 Research Innovation', val: 'Experience working on cutting-edge machine learning and applied tech', bm: 'Quartile 2', ben: 'R&D Talent' },
    { d: 'D05 Faculty Practice', val: 'Trained by professors active in industrial consulting and engineering', bm: 'Quartile 1', ben: 'Practical Skills' },
    { d: 'D06 Authentic Assessment', val: 'Demonstrated execution in oral defenses and team problem sprints', bm: 'Benchmark', ben: 'Team Ready' },
    { d: 'D07 Sovereign Infrastructure', val: 'Comfortable operating within enterprise cloud architectures and Linux clusters', bm: 'Quartile 2', ben: 'DevOps Ready' },
    { d: 'D08 Workforce Readiness', val: 'Equipped with verified digital credentials and professional etiquette', bm: 'Top Decile', ben: 'Low Onboarding' },
    { d: 'D09 Administrative Agility', val: 'Familiar with automated workflows, ERP systems, and modern SaaS tools', bm: 'Top Decile', ben: 'Productive' },
    { d: 'D10 Societal Impact', val: 'Strong sense of civic responsibility and ethical technology deployment', bm: 'Top Decile', ben: 'Integrity' },
    { d: 'D11 Adaptability', val: 'Proactive learners who adapt rapidly to new tools and tech disruptions', bm: 'Top Decile', ben: 'Agile Mindset' },
  ];

  empDimRows.forEach((r) => {
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(6.8).font('Helvetica-Bold').text(r.d, 45, y + 1.5);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(r.val, 180, y + 1.5, { width: 230, lineBreak: false });
    d.fillColor(ARUI_PALETTE.TEAL).fontSize(6.8).font('Helvetica-Bold').text(r.bm, 420, y + 1.5);
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(6.5).font('Helvetica-Bold').text(r.ben, 475, y + 1.5);
    d.rect(40, y + 11.5, 515, 0.4).fill(ARUI_PALETTE.BORDER);
    y += 12.5;
  });
  y += 10;

  d.roundedRect(40, y, 515, 68, 3).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
  d.rect(40, y, 3, 68).fill(ARUI_PALETTE.NAVY_COVER);
  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7.5).font('Times-Bold').text('RECRUITER ADVISORY: EVALUATING CANDIDATES BEYOND GPA', 48, y + 6);
  d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(
    'In partnership with ARII, Metropolitan Apex University recommends evaluating candidate digital portfolios (D08) alongside traditional transcripts. Candidates with verified skill credentials demonstrate proven model auditing and prompt logic, correlating with 40% faster time-to-productivity in technical and data-driven roles.',
    48, y + 18, { width: 495, lineGap: 1.6 }
  );

  // PAGE 4: CO-DESIGN & RESEARCH COLLABORATION
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('CO-DESIGN PATHWAYS', 'Curriculum Co-Design & Enterprise AI Research', 'How employers directly shape degree syllabi, submit live project briefs, and sponsor applied research labs.', y);

  const coDesignWays = [
    { title: 'SUBMIT LIVE CORPORATE CHALLENGES', text: 'Provide real enterprise challenge prompts for semester capstone courses. Multi-disciplinary student teams develop solutions under faculty supervision, delivering working prototypes.' },
    { title: 'JOIN FACULTY INDUSTRY ADVISORY BOARDS', text: 'Serve on faculty curriculum review boards. Advisory members meet biannually to review syllabus modernizations, tool selections, and emerging technology roadmaps.' },
    { title: 'SPONSOR CAMPUS GPU COMPUTE SANDBOXES', text: 'Brand campus innovation labs and provide specialized cloud or software credits, familiarizing thousands of students with your proprietary platforms before graduation.' },
    { title: 'CO-DELIVER EXECUTIVE GUEST MODULES', text: 'Pair senior engineering and business leaders with faculty professors to co-teach masterclasses, building high brand affinity among prospective graduate hires.' },
  ];
  coDesignWays.forEach((c) => {
    d.roundedRect(40, y, 515, 42, 3).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
    d.rect(40, y, 3, 42).fill(ARUI_PALETTE.TEAL);
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7.5).font('Helvetica-Bold').text(c.title, 48, y + 5);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(c.text, 48, y + 17, { width: 495, lineGap: 1.2 });
    y += 48;
  });
  y += 10;
  d.roundedRect(40, y, 515, 78, 3).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
  d.rect(40, y, 3, 78).fill(ARUI_PALETTE.NAVY_COVER);
  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(8).font('Times-Bold').text('INTELLECTUAL PROPERTY & DATA PROTECTION IN CO-DESIGN', 52, y + 6);
  d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(
    'Metropolitan Apex University maintains business-friendly IP policies. Corporate partners providing live problem briefs retain 100% ownership of pre-existing background IP and can negotiate commercial rights on project prototypes. Standardized Non-Disclosure Agreements (NDAs) protect sensitive corporate datasets during capstone execution.',
    52, y + 20, { width: 490, lineGap: 1.6 }
  );

  // PAGE 5: RECRUITMENT CHANNELS & ON-CAMPUS HIRING
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('HIRING CHANNELS', 'Recruitment Channels & Campus Talent Access', 'Structured engagement models, on-campus interviewing, talent matching, and salary benchmarks.', y);

  const hireChannels = [
    { title: 'SUMMER & SEMESTER INTERNSHIP PIPELINES', text: 'Host vetted 8-to-16 week student interns. Over 74% of employers convert intern cohorts into full-time graduate hires, slashing external agency recruitment fees.' },
    { title: 'EXCLUSIVE ON-CAMPUS RECRUITMENT DAYS', text: 'Book dedicated interview suites and presentation auditoriums. The central employer office manages candidate scheduling, test administration, and student marketing.' },
    { title: 'TECHNICAL HACKATHONS & CODE COMPETITIONS', text: 'Sponsor weekend hackathons to evaluate real-time problem-solving, code architecture, and teamwork under pressure across 200+ competing engineering students.' },
    { title: 'DIVERSITY & UNDERREPRESENTED TALENT RECRUITMENT', text: 'Partner with targeted student affinity organizations to build equitable hiring pipelines in engineering, finance, and senior leadership tracks.' },
  ];
  hireChannels.forEach((h) => {
    d.roundedRect(40, y, 515, 42, 3).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
    d.rect(40, y, 3, 42).fill(ARUI_PALETTE.TEAL);
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7.5).font('Helvetica-Bold').text(h.title, 48, y + 5);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(h.text, 48, y + 17, { width: 495, lineGap: 1.2 });
    y += 48;
  });
  y += 10;
  d.roundedRect(40, y, 515, 78, 3).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
  d.rect(40, y, 3, 78).fill(ARUI_PALETTE.NAVY_COVER);
  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(8).font('Times-Bold').text('EMPLOYER SUPPORT SERVICES & ZERO-FEE ON-CAMPUS ACCESS', 52, y + 6);
  d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(
    'Metropolitan Apex University charges zero placement or agency fees to corporate recruiters. We provide dedicated account managers who handle student job postings, schedule on-campus interview rooms, and facilitate direct connections with department heads. All hiring arrangements comply with national employment standards.',
    52, y + 20, { width: 490, lineGap: 1.6 }
  );

  // PAGE 6: CRYPTOGRAPHIC VERIFICATION & W3C CREDENTIAL AUDITING
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('VERIFICATION APIS', 'Cryptographic Verification & Tamper-Proof Credential Auditing', 'Automated candidate verification, W3C digital badge validation, and anti-fraud protocols.', y);

  const verifPoints = [
    { title: 'INSTANT ATS API VERIFICATION', text: 'Connect your HR enterprise software (Workday, SAP SuccessFactors, Greenhouse) directly to the university’s cryptographic credential verification endpoint.' },
    { title: 'TAMPER-PROOF W3C OPEN BADGES', text: 'Every verified skill badge contains public cryptographic keys proving course completion date, faculty assessor identity, and rubric performance level.' },
    { title: 'ELIMINATE DEGREE FRAUD & INFLATION', text: 'Direct blockchain-anchored ledger verification prevents credential forgery, diploma mill fraud, and inflated transcript self-reporting.' },
    { title: 'REAL-TIME CAPSTONE REPOSITORY AUDITING', text: 'Recruiters can inspect actual student codebase submissions, technical documentation, and peer review logs with student consent.' },
  ];
  verifPoints.forEach((vp) => {
    d.roundedRect(40, y, 515, 42, 3).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
    d.rect(40, y, 3, 42).fill(ARUI_PALETTE.TEAL);
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7.5).font('Helvetica-Bold').text(vp.title, 48, y + 5);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(vp.text, 48, y + 17, { width: 495, lineGap: 1.2 });
    y += 48;
  });
  y += 10;
  d.roundedRect(40, y, 515, 78, 3).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
  d.rect(40, y, 3, 78).fill(ARUI_PALETTE.NAVY_COVER);
  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(8).font('Times-Bold').text('TECHNICAL VERIFICATION ENDPOINT ACCESS FOR RECRUITERS', 52, y + 6);
  d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(
    'Corporate recruiters can verify any candidate’s degree and micro-credentials instantly at https://verify.apex.edu/credentials or via our REST API. No manual registrar phone calls or delayed transcript verifications required. Cryptographic audit trails guarantee 100% evidentiary integrity.',
    52, y + 20, { width: 490, lineGap: 1.6 }
  );

  // PAGE 7: SAMPLE CLOSING PAGE
  builder.drawSampleClosingPage(ARUI_DEMO_ASSESSMENT.methodologyVersion);

  const { outStream } = resolveStream(target, resStream);
  await builder.finalize(outStream);
}

// ============================================================================
// MAIN GENERATOR EXECUTION
// ============================================================================
export async function generateAllAruiReports(): Promise<void> {
  console.log('Generating all 9 canonical ARII sample PDF & HTML reports for Metropolitan Apex University...');

  const reports = [
    { name: 'ARII_Sample_Executive_Intelligence_Report.pdf', ariiShort: 'arii-executive.pdf', legacyName: 'ARUI_Sample_Executive_Intelligence_Report.pdf', legacyShort: 'arui-executive.pdf', fn: generateAruiExecutiveReport },
    { name: 'ARII_Sample_Detailed_143_Metric_Diagnostic.pdf', ariiShort: 'arii-diagnostic.pdf', legacyName: 'ARUI_Sample_Detailed_143_Metric_Diagnostic.pdf', legacyShort: 'arui-diagnostic.pdf', fn: generateAruiDetailed143MetricReport },
    { name: 'ARII_Sample_Board_Scorecard.pdf', ariiShort: 'arii-board.pdf', legacyName: 'ARUI_Sample_Board_Scorecard.pdf', legacyShort: 'arui-board.pdf', fn: generateAruiBoardScorecard },
    { name: 'ARII_Sample_Evidence_Integrity_Dossier.pdf', ariiShort: 'arii-evidence.pdf', legacyName: 'ARUI_Sample_Evidence_Integrity_Dossier.pdf', legacyShort: 'arui-evidence.pdf', fn: generateAruiEvidenceDossier },
    { name: 'ARII_Sample_Transformation_Report.pdf', ariiShort: 'arii-transformation.pdf', legacyName: 'ARUI_Sample_Transformation_Report.pdf', legacyShort: 'arui-transformation.pdf', fn: generateAruiTransformationReport },
    { name: 'ARII_Sample_Transformation_Roadmap.pdf', ariiShort: 'arii-roadmap.pdf', legacyName: 'ARUI_Sample_Transformation_Roadmap.pdf', legacyShort: 'arui-roadmap.pdf', fn: generateAruiTransformationRoadmap },
    { name: 'ARII_Sample_Parent_Report.pdf', ariiShort: 'arii-parent.pdf', legacyName: 'ARUI_Sample_Parent_Report.pdf', legacyShort: 'arui-parent.pdf', fn: generateAruiParentReport },
    { name: 'ARII_Sample_Student_Report.pdf', ariiShort: 'arii-student.pdf', legacyName: 'ARUI_Sample_Student_Report.pdf', legacyShort: 'arui-student.pdf', fn: generateAruiStudentReport },
    { name: 'ARII_Sample_Employer_Report.pdf', ariiShort: 'arii-employer.pdf', legacyName: 'ARUI_Sample_Employer_Report.pdf', legacyShort: 'arui-employer.pdf', fn: generateAruiEmployerReport },
  ];

  const ariiSubdir = path.join(samplesDir, 'arii');
  const aruiSubdir = path.join(samplesDir, 'arui');
  if (!fs.existsSync(ariiSubdir)) fs.mkdirSync(ariiSubdir, { recursive: true });
  if (!fs.existsSync(aruiSubdir)) fs.mkdirSync(aruiSubdir, { recursive: true });

  for (const r of reports) {
    const samplePath = path.join(samplesDir, r.name);
    const uploadPath = path.join(uploadsDir, r.name);

    await r.fn(samplePath);
    fs.copyFileSync(samplePath, uploadPath);

    // Primary canonical ARII short/subdir paths
    fs.copyFileSync(samplePath, path.join(ariiSubdir, r.ariiShort));
    fs.copyFileSync(samplePath, path.join(samplesDir, r.ariiShort));

    // Legacy path compatibility copies (content is 100% ARII branded)
    fs.copyFileSync(samplePath, path.join(samplesDir, r.legacyName));
    fs.copyFileSync(samplePath, path.join(aruiSubdir, r.legacyShort));
    fs.copyFileSync(samplePath, path.join(samplesDir, r.legacyShort));

    console.log(`Generated: ${r.name} -> ${r.ariiShort} (${fs.statSync(samplePath).size} bytes)`);
  }

  // Generate dynamic ARII manifest (and compatibility copy)
  const manifest = buildAruiSampleManifest(samplesDir);
  fs.writeFileSync(path.join(samplesDir, 'ARII_report-manifest.json'), JSON.stringify(manifest, null, 2));
  fs.writeFileSync(path.join(samplesDir, 'ARUI_report-manifest.json'), JSON.stringify(manifest, null, 2));

  // Shared canonical payload for ARII HTML reports & public profile
  const sampleHtmlPayload = {
    institution: {
      name: ARUI_DEMO_ASSESSMENT.institution.name,
      type: ARUI_DEMO_ASSESSMENT.institution.type,
    },
    assessment: {
      id: ARUI_DEMO_ASSESSMENT.assessmentId,
      cycle: ARUI_DEMO_ASSESSMENT.assessmentPeriod,
      is_partial: false,
    },
    report: {
      productCode: 'arui',
      isPartial: false,
      isProvisional: false,
      methodologyVersion: 'ARII v4.0',
    },
    overall: {
      domainScore: ARUI_DEMO_ASSESSMENT.overallScore,
      currentMaturity: 4,
    },
    calculation: { overallScore: ARUI_DEMO_ASSESSMENT.overallScore },
    executiveSummary: {
      overallIndex: ARUI_DEMO_ASSESSMENT.overallScore,
    },
    domains: ARUI_DEMO_ASSESSMENT.domainsList.map((d: any) => ({
      code: d.code,
      name: d.name,
      domainScore: d.score,
      assessed: true,
      transformationDistance: Number(d.dist || 0),
    })),
    metrics: ARUI_DEMO_ASSESSMENT.metrics,
    strengths: ARUI_DEMO_ASSESSMENT.domainsList.flatMap((d: any) => d.strengths || []).slice(0, 6),
    vulnerabilities: ARUI_DEMO_ASSESSMENT.domainsList.flatMap((d: any) => d.gaps || []).slice(0, 6),
    priorities: {
      immediateActions: ARUI_DEMO_ASSESSMENT.roadmap.map((a: any) => `${a.dimensionCode}: ${a.action}`),
    },
    safeguardGates: {
      anyCriticalFailure: false,
      blocksUnqualifiedReadinessClaim: false,
      disclosures: [],
    },
  };

  // Generate all 9 canonical HTML reports under /samples/arii/arii-*.html
  const htmlOutputs: Record<string, string> = {
    'arii-executive.html': generateV2ExecutiveHtml(sampleHtmlPayload),
    'arii-diagnostic.html': generateV2DiagnosticHtml(sampleHtmlPayload),
    'arii-board.html': generateV2BoardHtml(sampleHtmlPayload),
    'arii-evidence.html': generateV2EvidenceDossierHtml(sampleHtmlPayload),
    'arii-transformation.html': generateV2TransformationReportHtml(sampleHtmlPayload),
    'arii-roadmap.html': generateTransformationRoadmapHtml(sampleHtmlPayload),
    'arii-parent.html': generateAudienceReportHtml(sampleHtmlPayload, 'parents'),
    'arii-student.html': generateAudienceReportHtml(sampleHtmlPayload, 'students'),
    'arii-employer.html': generateAudienceReportHtml(sampleHtmlPayload, 'employers'),
  };
  for (const [file, htmlContent] of Object.entries(htmlOutputs)) {
    fs.writeFileSync(path.join(ariiSubdir, file), htmlContent);
    fs.writeFileSync(path.join(samplesDir, file), htmlContent);
  }

  // Regenerate sample ARII Public Institutional Profile HTML cleanly
  const profileHtml = generateAruiPublicProfileHtml(sampleHtmlPayload);
  fs.writeFileSync(path.join(samplesDir, 'ARII_Institutional_Profile.html'), profileHtml);
  fs.writeFileSync(path.join(samplesDir, 'ARUI_Institutional_Profile.html'), profileHtml);
  const ariiPkgDir = path.join(samplesDir, 'ARII_Website_Package');
  fs.mkdirSync(path.join(ariiPkgDir, 'assets'), { recursive: true });
  fs.writeFileSync(path.join(ariiPkgDir, 'index.html'), profileHtml);
  fs.writeFileSync(path.join(ariiPkgDir, 'README.txt'), 'MIRA ARII public institutional profile package. Open index.html. Verified illustrative sample.');
  const legacyPkgIndex = path.join(samplesDir, 'ARUI_Website_Package/index.html');
  if (fs.existsSync(path.dirname(legacyPkgIndex))) {
    fs.writeFileSync(legacyPkgIndex, profileHtml);
  }

  const coverageJsonPath = path.join(samplesDir, 'ARUI_Canonical_Metric_Coverage.json');
  if (fs.existsSync(coverageJsonPath)) {
    const covRaw = fs.readFileSync(coverageJsonPath, 'utf8').replace(/\bARUI\b/g, 'ARII');
    fs.writeFileSync(path.join(samplesDir, 'ARII_Canonical_Metric_Coverage.json'), covRaw);
  }

  console.log('Generated ARII_report-manifest.json, ARII_Institutional_Profile.html, and all 9 /samples/arii/*.{pdf,html} cleanly.');
}

// Auto-run if executed directly
if (process.argv[1] && process.argv[1].endsWith('generateAllAruiReports.ts')) {
  generateAllAruiReports()
    .then(() => {
      console.log('All 9 ARII sample PDF & HTML reports and manifest successfully generated.');
      process.exit(0);
    })
    .catch((err) => {
      console.error('Failed to generate ARII sample reports:', err);
      process.exit(1);
    });
}
