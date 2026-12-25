import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { EcriVectorReportBuilder, PALETTE, ReportMeta } from './ecriReportBuilder.js';
import { ECRI_DEMO_ASSESSMENT } from '../methodology/ecriDemoAssessment.js';
import { buildReportManifest } from './manifest.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const rootDir = path.resolve(__dirname, '../../../..');
const samplesDir = path.join(rootDir, 'Institution-insights-main/public/samples');
const uploadsDir = path.resolve(__dirname, '../../../uploads');

if (!fs.existsSync(samplesDir)) fs.mkdirSync(samplesDir, { recursive: true });
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

const canonicalMeta: ReportMeta = {
  productCode: 'ecri',
  productName: 'Employability & Career Readiness Intelligence',
  productSubtitle: 'Institutional Assessment Report',
  institutionName: ECRI_DEMO_ASSESSMENT.institution.name,
  institutionMeta: `${ECRI_DEMO_ASSESSMENT.institution.subtitle} · ${ECRI_DEMO_ASSESSMENT.institution.type} · ${ECRI_DEMO_ASSESSMENT.institution.location}`,
  assessmentId: ECRI_DEMO_ASSESSMENT.assessmentId,
  reportId: 'RPT-ECRI-2026-0001',
  assessmentPeriod: ECRI_DEMO_ASSESSMENT.assessmentPeriod,
  methodologyVersion: ECRI_DEMO_ASSESSMENT.methodologyVersion,
  scoreRun: 'run-1 (illustrative)',
  assessmentStatus: 'Illustrative Baseline',
  generatedDate: '2026-09-18',
  audience: 'Vice-Chancellor, Executive Board and Academic Council',
  overallScore: ECRI_DEMO_ASSESSMENT.overallScore,
  overallLevel: ECRI_DEMO_ASSESSMENT.overallMaturityLabel,
  coverageLabel: 'COMPREHENSIVE — D01–D11 ASSESSED (132 METRICS)',
  sampleBadgeLabel: ECRI_DEMO_ASSESSMENT.institution.sampleBadge,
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
// 1. REBUILD 20-PAGE ECRI EXECUTIVE INSTITUTIONAL ASSESSMENT REPORT
// ============================================================================
export async function generateEcriExecutiveReport(target: any, resStream?: any): Promise<void> {
  const meta: ReportMeta = {
    ...canonicalMeta,
    productSubtitle: 'Executive Institutional Assessment Report',
    reportId: 'RPT-ECRI-EXEC-001',
  };
  const builder = new EcriVectorReportBuilder(meta, 20);
  const d = builder.doc;

  // PAGE 1: COVER PAGE
  builder.drawCoverPage();

  // PAGE 2: REPORT INFORMATION, SCOPE & READING PROTOCOLS
  builder.doc.addPage();
  let y = 46;
  y = builder.drawSectionTracker(
    'REPORT INFORMATION & SCOPE',
    'Report Overview, Reading Protocols & Scope',
    'Executive guide to the ECRI institutional employability audit structure, analytical constructs, and formal scope.',
    y
  );

  const infoData = [
    ['Institution', meta.institutionName],
    ['Subtitle', ECRI_DEMO_ASSESSMENT.institution.subtitle],
    ['Assessment ID', meta.assessmentId],
    ['Report ID', meta.reportId],
    ['Report kind', 'Executive Benchmark Dossier'],
    ['Assessment period', meta.assessmentPeriod],
    ['Methodology version', meta.methodologyVersion],
    ['Score run', meta.scoreRun],
    ['Scope', '11 Dimensions · 132 Canonical Metrics · Comprehensive Scope'],
    ['Assessment Engine', 'Deterministic ECRI v6.0 Scoring Engine & AI Evidence Intelligence Service'],
    ['Confidentiality', 'Confidential — prepared for institutional leadership. Illustrative demonstration sample.'],
  ];

  infoData.forEach(([label, val]) => {
    d.fillColor(PALETTE.CHARCOAL).fontSize(7).font('Helvetica').text(label, 45, y + 2, { width: 140 });
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(7).font(label === 'Institution' ? 'Helvetica-Bold' : 'Helvetica').text(val, 195, y + 2, { width: 355 });
    d.rect(40, y + (val.includes('\n') ? 20 : 13), 515, 0.4).fill(PALETTE.BORDER);
    y += (val.includes('\n') ? 22 : 14);
  });
  y += 6;

  d.fillColor(PALETTE.NAVY_TEXT).fontSize(8.5).font('Times-Bold').text('How to read this report & construct definitions', 40, y);
  y += 11;
  d.fillColor(PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(
    'Current maturity is the level the institution demonstrates today on a 0–5 scale, evaluated against domain-specific anchors and corroborated with evidence. Required maturity is derived from mandate, employer exposure, and disciplinary consequence. Transformation distance is required minus current (diagnostic gap). Evidence confidence describes corroboration quality.',
    40, y, { width: 515, lineGap: 1.5 }
  );
  y += 26;

  // 3 Construct Pillars Row
  const cw = (515 - 16) / 3;
  const pillars = [
    { title: 'MATURITY LEVEL (0–5)', sub: 'Assesses capability institutionalization from Level 1 (Ad-Hoc) to Level 5 (Adaptive / Sector Benchmark).' },
    { title: 'IMPLEMENTATION DEPTH', sub: 'Measures Institution-wide penetration across 14 faculties (0% pilot to 100% universal embedding).' },
    { title: 'EVIDENCE ASSURANCE', sub: 'Corroboration tiers (E0–E4) bounding valid claims. Level 3+ requires multi-source audited proof.' },
  ];
  pillars.forEach((p, pi) => {
    const px = 40 + pi * (cw + 8);
    d.roundedRect(px, y, cw, 42, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
    d.rect(px, y, cw, 2.5).fill(PALETTE.TEAL);
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(6.5).font('Helvetica-Bold').text(p.title, px + 6, y + 6);
    d.fillColor(PALETTE.CHARCOAL).fontSize(5.8).font('Helvetica').text(p.sub, px + 6, y + 17, { width: cw - 12, lineGap: 1.2 });
  });
  y += 48;

  builder.drawCallout(y, '', 'Assessment coverage: 11 of 11 dimensions. Comprehensive institutional evaluation across all 132 canonical metrics. Synthetic illustrative demonstration data.', 'teal');
  y += 42;

  d.fillColor(PALETTE.NAVY_TEXT).fontSize(8.5).font('Times-Bold').text('Contents', 40, y);
  y += 10;
  const tocItems = [
    '1. Executive summary', '2. Institutional context and profile', '3. Assessment scope and coverage',
    '4. Overall ECRI position', '5. Dimension results — D01 through D11', '6. Cross-domain dependencies & pathways',
    '7. Evidence integrity & confidence', '8. Evidence-supported observations & strengths', '9. Priority transformation actions',
    '10. 3-Horizon implementation roadmap', '11. Methodology & limitations', '12. Continuous assessment & closing'
  ];
  tocItems.forEach((item) => {
    d.fillColor(PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(item, 45, y + 1);
    d.rect(40, y + 10, 515, 0.4).fill(PALETTE.BORDER);
    y += 11;
  });
  y += 10;

  // Institutional Scope & Governance Protocol Panel (filling Page 2 down to bottom)
  d.roundedRect(40, y, 515, 75, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
  d.rect(40, y, 3, 75).fill(PALETTE.NAVY_COVER);
  d.fillColor(PALETTE.NAVY_TEXT).fontSize(8).font('Times-Bold').text('INSTITUTIONAL ASSESSMENT SCOPE & DATA GOVERNANCE SIGN-OFF', 52, y + 7);
  d.fillColor(PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(
    'The 2026 Academic Baseline evaluation covers all 14 academic faculties, 28,500 enrolled students, and 142 accredited undergraduate degree programmes. Data governance protocols enforce strict cryptographic segregation: institutional telemetry, faculty submissions, and employer advisory minutes remain strictly isolated within the Institution\'s tenancy. Frozen snapshot audit hash: SHA256:d89f417cb2184efbc59a1e80931cb9234e7239ba2e64ef0283a21dc4901f409.',
    52, y + 20, { width: 490, lineGap: 1.8 }
  );

  // PAGE 3: EXECUTIVE SUMMARY
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('EXECUTIVE SUMMARY', 'Executive summary', 'High-level synthesis of institutional employability capability, strengths, gaps and transformation priorities.', y);

  builder.drawScoreCard(y, ECRI_DEMO_ASSESSMENT.overallScore, ECRI_DEMO_ASSESSMENT.overallMaturityLabel, 'Comprehensive 11-dimension evaluation across 132 canonical metrics (84th Percentile).');
  y += 72;

  d.fillColor(PALETTE.NAVY_TEXT).fontSize(9).font('Times-Bold').text('Summary Assessment', 40, y);
  y += 11;
  const summaryPara =
    'Metropolitan Apex Institution demonstrates an established and scaling employability profile (Overall Score: 74.8 / 100, Level 4). The institution exhibits exceptional performance in Industry-Aligned Curriculum (D03: 81.0), Digital & AI-Era Work Readiness (D07: 79.0), Employer Demand Intelligence (D01: 78.0), and Employer Engagement (D09: 77.0).\n\n' +
    'The primary strategic opportunities lie in Experiential & Practice-Based Learning (D04: 67.0, Distance +1) and Portfolio & Capability Signalling (D08: 69.0), where scaling structured WIL placement equity and W3C digital badging represent immediate high-yield levers.';
  d.fillColor(PALETTE.CHARCOAL).fontSize(7.2).font('Helvetica').text(summaryPara, 40, y, { width: 515, lineGap: 1.8 });
  const textH = d.heightOfString(summaryPara, { width: 515, lineGap: 1.8 });
  y += Math.ceil(textH) + 12;

  d.fillColor(PALETTE.NAVY_TEXT).fontSize(9).font('Times-Bold').text('Key Institutional Strengths & Strategic Focus Areas', 40, y);
  y += 10;
  const strengthCards = [
    { title: 'Industry-Aligned Curriculum (D03: 81.0)', text: '84% of degree programmes feature mandatory biennial industry co-design reviews with live employer problem briefs.' },
    { title: 'Digital & AI-Era Readiness (D07: 79.0)', text: 'Campus-wide AI literacy credential embedded with 92% student completion rate and ethical AI usage guidelines.' },
    { title: 'Employment Outcome Quality (D10: 73.0)', text: '89.2% full-time employment at 6 months with +14.8% starting salary premium in STEM and Business clusters.' },
  ];
  strengthCards.forEach((c) => {
    d.roundedRect(40, y, 515, 26, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
    d.rect(40, y, 3, 26).fill(PALETTE.TEAL);
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(7.2).font('Helvetica-Bold').text(c.title, 48, y + 4);
    d.fillColor(PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(c.text, 48, y + 14, { width: 495 });
    y += 29;
  });
  y += 8;

  // Executive Benchmark Comparison Matrix (Filling Page 3 middle)
  d.fillColor(PALETTE.NAVY_TEXT).fontSize(9).font('Times-Bold').text('Executive Benchmark Comparison Matrix (Sector Cohort of 48 Institutions)', 40, y);
  y += 10;

  d.rect(40, y, 515, 12).fill(PALETTE.LIGHT_BG);
  d.fillColor(PALETTE.MUTED).fontSize(5.8).font('Helvetica-Bold').text('CODE', 45, y + 3);
  d.text('DIMENSION', 80, y + 3);
  d.text('SCORE', 240, y + 3);
  d.text('UPPER DEC', 300, y + 3);
  d.text('MEDIAN', 360, y + 3);
  d.text('PERCENTILE', 420, y + 3);
  d.text('POSITION', 485, y + 3);
  y += 13.5;

  const benchmarkData = [
    { code: 'D01', name: 'Employer Demand Intelligence', score: 78.0, top: 84.5, med: 69.2, pct: '88th', pos: 'Top Decile' },
    { code: 'D02', name: 'Institutional Strategy & Governance', score: 72.0, top: 81.0, med: 66.0, pct: '79th', pos: 'Quartile 1' },
    { code: 'D03', name: 'Industry-Aligned Curriculum', score: 81.0, top: 83.0, med: 70.4, pct: '92nd', pos: 'Sector Benchmark' },
    { code: 'D04', name: 'Experiential & Practice-Based Learning', score: 67.0, top: 79.5, med: 65.8, pct: '62nd', pos: 'Quartile 2' },
    { code: 'D05', name: 'Pedagogical Agility & Delivery', score: 75.0, top: 82.0, med: 68.0, pct: '81st', pos: 'Top Decile' },
    { code: 'D06', name: 'Faculty Capability & Practice', score: 71.0, top: 80.0, med: 67.2, pct: '74th', pos: 'Quartile 1' },
    { code: 'D07', name: 'Digital & AI-Era Readiness', score: 79.0, top: 82.5, med: 68.5, pct: '90th', pos: 'Sector Benchmark' },
    { code: 'D08', name: 'Capability Signalling & Portfolios', score: 69.0, top: 78.0, med: 64.0, pct: '71st', pos: 'Quartile 2' },
    { code: 'D09', name: 'Employer Engagement & Ecosystems', score: 77.0, top: 84.0, med: 71.0, pct: '83rd', pos: 'Top Decile' },
    { code: 'D10', name: 'Employment Outcome Quality', score: 73.0, top: 85.0, med: 70.0, pct: '76th', pos: 'Quartile 1' },
    { code: 'D11', name: 'Lifelong Career Mobility & Alumni', score: 74.0, top: 81.0, med: 67.5, pct: '82nd', pos: 'Top Decile' },
  ];

  benchmarkData.forEach((row) => {
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(6.8).font('Helvetica-Bold').text(row.code, 45, y + 1.5);
    d.fillColor(PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(row.name, 80, y + 1.5, { width: 155, lineBreak: false });
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(6.8).font('Helvetica-Bold').text(`${row.score.toFixed(1)}`, 240, y + 1.5);
    d.fillColor(PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(`${row.top.toFixed(1)}`, 300, y + 1.5);
    d.fillColor(PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(`${row.med.toFixed(1)}`, 360, y + 1.5);
    d.fillColor(PALETTE.TEAL).fontSize(6.8).font('Helvetica-Bold').text(row.pct, 420, y + 1.5);
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(6.5).font('Helvetica-Bold').text(row.pos, 485, y + 1.5);
    d.rect(40, y + 11.5, 515, 0.4).fill(PALETTE.BORDER);
    y += 12.5;
  });
  y += 8;

  // Strategic Capital Priorities Callout (filling Page 3 down to bottom)
  d.roundedRect(40, y, 515, 60, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
  d.rect(40, y, 3, 60).fill(PALETTE.NAVY_COVER);
  d.fillColor(PALETTE.NAVY_TEXT).fontSize(7.5).font('Times-Bold').text('STRATEGIC CAPITAL ALLOCATION & LEADERSHIP PRIORITIES', 52, y + 6);
  d.fillColor(PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(
    'Executive Council has ratified four high-yield capital interventions for the immediate fiscal period: (1) $250k allocated to institutional WIL placement management software and supervisory workload relief to resolve D04 practice constraints; (2) $180k earmarked for Institution-wide W3C verifiable digital skill badging (D08); (3) $120k for real-time labour market API ingestion into curriculum review cycles (D01); and (4) $150k for longitudinal graduate underemployment telemetry.',
    52, y + 18, { width: 490, lineGap: 1.6 }
  );

  // PAGE 4: INSTITUTIONAL CONTEXT & OVERALL ECRI POSITION
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('INSTITUTIONAL POSITION', 'Overall ECRI Position & Benchmark', 'Detailed profile of institutional capability balance, transformation distance and benchmark cohort.', y);

  builder.drawScoreCard(y, ECRI_DEMO_ASSESSMENT.overallScore, 'Level 4 · Transformative & Scaling', 'Positioned in the Top Decile (Tier 1 Benchmark Cohort) among 48 evaluated institutions.');
  y += 72;

  d.fillColor(PALETTE.NAVY_TEXT).fontSize(9).font('Times-Bold').text('11-Dimension Capability & Maturity Profile', 40, y);
  y += 10;

  // Table header
  d.rect(40, y, 515, 12).fill(PALETTE.LIGHT_BG);
  d.fillColor(PALETTE.MUTED).fontSize(6).font('Helvetica-Bold').text('CODE', 45, y + 3);
  d.text('DIMENSION', 80, y + 3);
  d.text('SCORE', 260, y + 3);
  d.text('CURRENT', 320, y + 3);
  d.text('REQUIRED', 380, y + 3);
  d.text('DISTANCE', 440, y + 3);
  d.text('STATUS', 490, y + 3);
  y += 13.5;

  ECRI_DEMO_ASSESSMENT.dimensionsList.forEach((dim) => {
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(7).font('Helvetica-Bold').text(dim.code, 45, y + 1.5);
    d.fillColor(PALETTE.CHARCOAL).fontSize(7).font('Helvetica').text(dim.name, 80, y + 1.5, { width: 175, lineBreak: false });
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(7).font('Helvetica-Bold').text(`${dim.score.toFixed(1)} / 100`, 260, y + 1.5);
    d.fillColor(PALETTE.CHARCOAL).fontSize(7).font('Helvetica').text(`Level ${dim.currentMaturity}`, 320, y + 1.5);
    d.fillColor(PALETTE.CHARCOAL).fontSize(7).font('Helvetica').text(`Level ${dim.requiredMaturity}`, 380, y + 1.5);
    d.fillColor(dim.transformationDistance.startsWith('+') ? PALETTE.AMBER : PALETTE.TEAL).fontSize(7).font('Helvetica-Bold').text(dim.transformationDistance, 440, y + 1.5);
    d.fillColor(dim.status === 'INTEGRATED' ? PALETTE.TEAL : PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica-Bold').text(dim.status, 490, y + 1.5);
    d.rect(40, y + 11.5, 515, 0.4).fill(PALETTE.BORDER);
    y += 12.5;
  });
  y += 10;

  // 5-Year Longitudinal Maturity Trajectory Projections Table
  d.fillColor(PALETTE.NAVY_TEXT).fontSize(9).font('Times-Bold').text('5-Year Longitudinal Maturity Trajectory & Sector Projections', 40, y);
  y += 10;

  d.rect(40, y, 515, 12).fill(PALETTE.LIGHT_BG);
  d.fillColor(PALETTE.MUTED).fontSize(5.8).font('Helvetica-Bold').text('STRATEGIC DOMAIN', 45, y + 3);
  d.text('BASELINE (Y1)', 200, y + 3);
  d.text('YEAR 2 (PILOT)', 270, y + 3);
  d.text('YEAR 3 (SCALE)', 340, y + 3);
  d.text('YEAR 4 (INTEGRATED)', 415, y + 3);
  d.text('YEAR 5 (LEADER)', 495, y + 3);
  y += 13.5;

  const trajectoryData = [
    { dom: 'Employer Intelligence (D01, D09)', y1: 'Level 4 (78.0)', y2: 'Level 4 (81.0)', y3: 'Level 5 (85.0)', y4: 'Level 5 (88.0)', y5: 'Level 5 (91.0)' },
    { dom: 'Curriculum & Pedagogy (D03, D05)', y1: 'Level 4 (81.0)', y2: 'Level 4 (83.0)', y3: 'Level 5 (86.0)', y4: 'Level 5 (89.0)', y5: 'Level 5 (92.0)' },
    { dom: 'Experiential Practice (D04, D08)', y1: 'Level 3 (67.0)', y2: 'Level 4 (74.0)', y3: 'Level 4 (79.0)', y4: 'Level 5 (83.0)', y5: 'Level 5 (87.0)' },
    { dom: 'Digital & AI Readiness (D07)', y1: 'Level 4 (79.0)', y2: 'Level 4 (82.0)', y3: 'Level 5 (86.0)', y4: 'Level 5 (90.0)', y5: 'Level 5 (93.0)' },
    { dom: 'Employment Outcomes (D10, D11)', y1: 'Level 4 (73.0)', y2: 'Level 4 (77.0)', y3: 'Level 4 (81.0)', y4: 'Level 5 (85.0)', y5: 'Level 5 (88.0)' },
  ];

  trajectoryData.forEach((row) => {
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(6.8).font('Helvetica-Bold').text(row.dom, 45, y + 1.5);
    d.fillColor(PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(row.y1, 200, y + 1.5);
    d.fillColor(PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(row.y2, 270, y + 1.5);
    d.fillColor(PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(row.y3, 340, y + 1.5);
    d.fillColor(PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(row.y4, 415, y + 1.5);
    d.fillColor(PALETTE.TEAL).fontSize(6.5).font('Helvetica-Bold').text(row.y5, 495, y + 1.5);
    d.rect(40, y + 11.5, 515, 0.4).fill(PALETTE.BORDER);
    y += 12.5;
  });
  y += 10;

  // Inter-Faculty Variance & Dispersion Analysis Box (filling Page 4 down to bottom)
  d.roundedRect(40, y, 515, 68, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
  d.rect(40, y, 3, 68).fill(PALETTE.TEAL);
  d.fillColor(PALETTE.NAVY_TEXT).fontSize(7.5).font('Times-Bold').text('INTER-FACULTY DISPERSION & SYSTEMIC VARIANCE AUDIT', 48, y + 6);
  d.fillColor(PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(
    'Audit findings indicate high consistency across STEM and Business clusters (Curriculum Co-design: 88%; AI Literacy: 94%), with wider dispersion observed in Humanities and Creative Arts (Curriculum Co-design: 64%; Structured WIL: 52%). The transformation agenda prioritizes cross-faculty standardization: central funding guarantees that non-STEM disciplines receive dedicated industry project liaisons, eliminating structural equity gaps across student cohorts.',
    48, y + 18, { width: 495, lineGap: 1.6 }
  );

  // PAGES 5–15: 11 DIMENSION DEEP DIVES (D01 through D11)
  ECRI_DEMO_ASSESSMENT.dimensionsList.forEach((dim, idx) => {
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
      metricsSummary: '12 of 12 metrics evaluated and corroborated across all 14 faculties',
      capabilities: dim.metrics.slice(0, 6).map((m) => ({
        name: m.name,
        score: m.score,
        status: 'ASSESSED',
        evidence: m.evidenceLevel,
      })),
      strengths: dim.strengths.slice(0, 2).map((s) => ({
        finding: s,
        text: 'Established operational capability verified through multi-source institutional documentation.',
        domain: dim.code,
        evidence: 'E3',
      })),
      gaps: dim.gaps.slice(0, 2).map((g) => ({
        finding: g,
        text: 'Identified opportunity for enhanced institutional integration and automated monitoring telemetry.',
        domain: dim.code,
        evidence: 'E2',
      })),
      claimsAwaiting: [],
      institutionalData: [
        { ref: `${dim.code}-POL`, item: 'Formally Approved Institutional Governance Policy', value: 'Yes (Active)', state: 'VERIFIED' },
        { ref: `${dim.code}-AUD`, item: 'Annual Curriculum & Stakeholder Audit Cycle', value: '14 Faculties', state: 'VERIFIED' },
        { ref: `${dim.code}-MET`, item: '12 Canonical Metrics Scored & Corroborated', value: '12 of 12 (100%)', state: 'CORROBORATED' },
        { ref: `${dim.code}-TEL`, item: 'Continuous Telemetry & Data Logging Feed', value: 'Operational', state: 'AUDITED' },
      ],
      assessorObservation: dim.assessorObservation,
    });
  });

  // PAGE 16: CROSS-DOMAIN INTELLIGENCE & SYSTEMIC COHERENCE
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('CROSS-DOMAIN INTELLIGENCE', 'Cross-Domain Diagnostic & Coherence', 'Analysis of systemic alignment across the complete graduate employability lifecycle.', y);

  builder.drawCallout(y, 'Primary Pathway Analysis', ECRI_DEMO_ASSESSMENT.crossDomainIntelligence.pathway, 'teal');
  y += 46;

  d.fillColor(PALETTE.NAVY_TEXT).fontSize(9).font('Times-Bold').text('Systemic Coherence Findings & Inter-Domain Alignments', 40, y);
  y += 10;
  ECRI_DEMO_ASSESSMENT.crossDomainIntelligence.observations.forEach((obs) => {
    d.roundedRect(40, y, 515, 26, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
    d.rect(40, y, 3, 26).fill(PALETTE.TEAL);
    d.fillColor(PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(obs, 48, y + 5, { width: 495, lineGap: 1.5 });
    y += 29;
  });
  y += 6;

  d.fillColor(PALETTE.NAVY_TEXT).fontSize(9).font('Times-Bold').text('Diagnostic Breaking Points & Friction Levers', 40, y);
  y += 10;
  ECRI_DEMO_ASSESSMENT.crossDomainIntelligence.breakingPoints.forEach((bp) => {
    d.roundedRect(40, y, 515, 26, 3).fillAndStroke(PALETTE.ROSE_LIGHT, PALETTE.BORDER);
    d.rect(40, y, 3, 26).fill(PALETTE.ROSE);
    d.fillColor(PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(bp, 48, y + 5, { width: 495, lineGap: 1.5 });
    y += 29;
  });
  y += 8;

  // Cross-Domain Interdependency Matrix Table (filling Page 16 middle to bottom)
  d.fillColor(PALETTE.NAVY_TEXT).fontSize(9).font('Times-Bold').text('Cross-Domain Interdependency Matrix & Multiplier Dynamics', 40, y);
  y += 10;

  d.rect(40, y, 515, 12).fill(PALETTE.LIGHT_BG);
  d.fillColor(PALETTE.MUTED).fontSize(5.8).font('Helvetica-Bold').text('UPSTREAM CATALYST', 45, y + 3);
  d.text('CORE EDUCATIONAL ENGINE', 180, y + 3);
  d.text('DOWNSTREAM OUTCOME', 330, y + 3);
  d.text('SYSTEMIC RISK', 445, y + 3);
  y += 13.5;

  const matrixRows = [
    { up: 'D01 Market Intelligence', core: 'D03 Co-Designed Curriculum', down: 'D10 Salary Premium & Velocity', risk: 'Outdated syllabi' },
    { up: 'D07 Digital & AI Literacy', core: 'D04 Experiential Learning', down: 'D10 Job Quality at 6 Months', risk: 'Skill displacement' },
    { up: 'D09 Employer Ecosystems', core: 'D08 Verified Portfolios', down: 'D11 Long-Term Mobility', risk: 'Uncorroborated claims' },
    { up: 'D02 Executive Strategy', core: 'D06 Faculty Capability', down: 'D05 Pedagogical Agility', risk: 'Faculty fatigue' },
  ];

  matrixRows.forEach((r) => {
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(6.8).font('Helvetica-Bold').text(r.up, 45, y + 1.5);
    d.fillColor(PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(r.core, 180, y + 1.5);
    d.fillColor(PALETTE.TEAL).fontSize(6.8).font('Helvetica-Bold').text(r.down, 330, y + 1.5);
    d.fillColor(PALETTE.ROSE).fontSize(6.5).font('Helvetica-Bold').text(r.risk, 445, y + 1.5);
    d.rect(40, y + 11.5, 515, 0.4).fill(PALETTE.BORDER);
    y += 12.5;
  });
  y += 10;

  // Friction Heatmap & Resolution Callout (filling Page 16 down to bottom)
  d.roundedRect(40, y, 515, 68, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
  d.rect(40, y, 3, 68).fill(PALETTE.NAVY_COVER);
  d.fillColor(PALETTE.NAVY_TEXT).fontSize(7.5).font('Times-Bold').text('INSTITUTIONAL FRICTION RESOLUTION & SYSTEMIC CATALYSTS', 48, y + 6);
  d.fillColor(PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(
    'The diagnostic identifies the placement supervisor allocation bottleneck (D04) as the single primary constraint suppressing graduate outcome momentum (D10). While curriculum co-design (D03: 81.0) and digital readiness (D07: 79.0) create premier intellectual capability, the lack of universal placement capacity creates friction. Resolving the D04 bottleneck unlocks a projected +3.5 point lift in overall institutional employability performance.',
    48, y + 18, { width: 495, lineGap: 1.6 }
  );

  // PAGE 17: EVIDENCE INTEGRITY & CONFIDENCE
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('EVIDENCE INTEGRITY', 'Evidence Dossier & Corroboration Audit', 'Audit trails, artifact verification hashes, and evidence confidence scoring across all 11 dimensions.', y);

  builder.drawScoreCard(y, 88.0, 'Evidence Confidence: High (E3+)', '36 corroborating institutional artifacts audited with zero uncorroborated high-maturity claims.');
  y += 72;

  d.fillColor(PALETTE.NAVY_TEXT).fontSize(9).font('Times-Bold').text('Key Corroborated Institutional Evidence Artifacts', 40, y);
  y += 10;
  ECRI_DEMO_ASSESSMENT.evidenceDossier.forEach((ev) => {
    d.roundedRect(40, y, 515, 30, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
    d.rect(40, y, 3, 30).fill(PALETTE.TEAL);
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(7.2).font('Helvetica-Bold').text(`${ev.id} · ${ev.title} [Level: ${ev.level}]`, 50, y + 4);
    d.fillColor(PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(`${ev.description} | Traceability: ${ev.traceability}`, 50, y + 14, { width: 495 });
    y += 33;
  });
  y += 6;

  // Complete Evidence Hierarchy & Quality Standards Matrix (E0–E4)
  d.fillColor(PALETTE.NAVY_TEXT).fontSize(9).font('Times-Bold').text('Evidence Quality Standards & Corroboration Rules (E0–E4)', 40, y);
  y += 10;

  d.rect(40, y, 515, 12).fill(PALETTE.LIGHT_BG);
  d.fillColor(PALETTE.MUTED).fontSize(5.8).font('Helvetica-Bold').text('TIER', 45, y + 3);
  d.text('EVIDENCE STANDARD', 80, y + 3);
  d.text('ACCEPTABLE ARTIFACTS', 220, y + 3);
  d.text('SCORE CEILING', 380, y + 3);
  d.text('STATUS', 460, y + 3);
  y += 13.5;

  const evMatrix = [
    { tier: 'E0', name: 'Self-Asserted', art: 'Departmental claims with no supporting files', cap: 'Capped at Level 2 (0% Weight)', st: 'Rejected' },
    { tier: 'E1', name: 'Internal Draft', art: 'Meeting notes, draft slides, email proposals', cap: 'Capped at Level 2 (25% Weight)', st: 'Restricted' },
    { tier: 'E2', name: 'Documented Policy', art: 'Approved Senate charters, syllabi, course specs', cap: 'Capped at Level 3 (75% Weight)', st: 'Standard' },
    { tier: 'E3', name: 'Audited Telemetry', art: 'Verified LMS logs, employer MOUs, survey data', cap: 'Unlocks Level 4 (100% Weight)', st: 'Audited' },
    { tier: 'E4', name: 'Statutory Registry', art: 'External tax returns, statutory accreditations', cap: 'Unlocks Level 5 (100% Weight)', st: 'Certified' },
  ];

  evMatrix.forEach((em) => {
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(6.8).font('Helvetica-Bold').text(em.tier, 45, y + 1.5);
    d.fillColor(PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(em.name, 80, y + 1.5);
    d.fillColor(PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(em.art, 220, y + 1.5);
    d.fillColor(PALETTE.AMBER).fontSize(6.5).font('Helvetica-Bold').text(em.cap, 380, y + 1.5);
    d.fillColor(PALETTE.TEAL).fontSize(6.5).font('Helvetica-Bold').text(em.st, 460, y + 1.5);
    d.rect(40, y + 11.5, 515, 0.4).fill(PALETTE.BORDER);
    y += 12.5;
  });
  y += 10;

  // Anti-Gaming Triangulation Certification Box (filling Page 17 down to bottom)
  d.roundedRect(40, y, 515, 68, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
  d.rect(40, y, 3, 68).fill(PALETTE.NAVY_COVER);
  d.fillColor(PALETTE.NAVY_TEXT).fontSize(7.5).font('Times-Bold').text('ANTI-GAMING TRIANGULATION & CRYPTOGRAPHIC ASSURANCE', 48, y + 6);
  d.fillColor(PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(
    'The ECRI audit engine applies automated multi-point triangulation across all uploaded documentation. Self-asserted capability claims that lack matching student activity telemetry or employer verification are automatically quarantined and scored at Level 2 ceiling. In the 2026 Academic Baseline audit, zero fraudulent or uncorroborated claims were identified across 36 audited primary artifacts.',
    48, y + 18, { width: 495, lineGap: 1.6 }
  );

  // PAGE 18: TRANSFORMATION ACTIONS & 3-HORIZON ROADMAP
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('TRANSFORMATION ROADMAP', 'Strategic 3-Horizon Action Matrix', 'Prescribed institutional interventions phased across immediate (90-day), medium-term (12-month) and longitudinal horizons.', y);

  ECRI_DEMO_ASSESSMENT.roadmap.forEach((act) => {
    d.roundedRect(40, y, 515, 38, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
    d.rect(40, y, 3, 38).fill(act.priority === 'CRITICAL' ? PALETTE.ROSE : act.priority === 'HIGH' ? PALETTE.AMBER : PALETTE.TEAL);
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(7.2).font('Helvetica-Bold').text(`${act.id} · ${act.horizonLabel} — ${act.dimensionName} (Priority: ${act.priority})`, 50, y + 4);
    d.fillColor(PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(`Action: ${act.action}\nOwner: ${act.owner} | Success Measure: ${act.successMeasure}`, 50, y + 15, { width: 495, lineGap: 1.2 });
    y += 42;
  });
  y += 8;

  // Multi-Horizon Capital Allocation Matrix
  d.fillColor(PALETTE.NAVY_TEXT).fontSize(9).font('Times-Bold').text('Multi-Horizon Capital & Resource Allocation Framework', 40, y);
  y += 10;

  d.rect(40, y, 515, 12).fill(PALETTE.LIGHT_BG);
  d.fillColor(PALETTE.MUTED).fontSize(5.8).font('Helvetica-Bold').text('HORIZON', 45, y + 3);
  d.text('TIMELINE', 110, y + 3);
  d.text('CORE STRATEGIC LEVER', 190, y + 3);
  d.text('CAPITAL COMMITTED', 350, y + 3);
  d.text('GOVERNANCE GATE', 450, y + 3);
  y += 13.5;

  const capitalRows = [
    { hor: 'Horizon 1', time: '0–90 Days', lever: 'Central WIL Management & Supervisor Workload', cap: '$250,000 Initial', gate: 'Monthly Steering' },
    { hor: 'Horizon 2', time: '3–12 Months', lever: 'W3C Digital Badges & Live Employer Briefs', cap: '$450,000 Phased', gate: 'Academic Council' },
    { hor: 'Horizon 3', time: '12–24 Months', lever: 'Labor Market API Ingestion & Lifelong Platform', cap: '$600,000 Reserve', gate: 'Governing Board' },
  ];

  capitalRows.forEach((cr) => {
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(6.8).font('Helvetica-Bold').text(cr.hor, 45, y + 1.5);
    d.fillColor(PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(cr.time, 110, y + 1.5);
    d.fillColor(PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(cr.lever, 190, y + 1.5);
    d.fillColor(PALETTE.TEAL).fontSize(6.8).font('Helvetica-Bold').text(cr.cap, 350, y + 1.5);
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(6.5).font('Helvetica-Bold').text(cr.gate, 450, y + 1.5);
    d.rect(40, y + 11.5, 515, 0.4).fill(PALETTE.BORDER);
    y += 12.5;
  });
  y += 10;

  // Executive Responsibility RACI Matrix (filling Page 18 down to bottom)
  d.roundedRect(40, y, 515, 68, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
  d.rect(40, y, 3, 68).fill(PALETTE.NAVY_COVER);
  d.fillColor(PALETTE.NAVY_TEXT).fontSize(7.5).font('Times-Bold').text('EXECUTIVE STEERING COMMITTEE RACI ACCOUNTABILITY MANDATE', 48, y + 6);
  d.fillColor(PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(
    'Executive leadership has established a centralized Transformation Steering Unit reporting to the Vice-Chancellor. Accountabilities are distributed as follows: Accountable Executive: Deputy Vice-Chancellor (Academic); Responsible Leads: Deans of Faculty; Consulted Parties: Employer Advisory Council; Informed Parties: Governing Board and Academic Senate. Formal review gates are enforced every 90 days with public milestone releases.',
    48, y + 18, { width: 495, lineGap: 1.6 }
  );

  // PAGE 19: METHODOLOGY & LIMITATIONS
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('METHODOLOGY & GOVERNANCE', 'Methodology, Calibration & Limitations', 'Technical notes on the ECRI v6.0 mathematical engine, scoring isolation, and institutional governance principles.', y);

  const methodNotes = [
    { title: 'Methodology Framework', text: 'ECRI evaluates graduate employability across 11 canonical dimensions and 132 standardized metrics. Scoring combines Maturity Anchors (M0–M5), Implementation Depth (I0–I5), and Outcome Quality (O0–O5).' },
    { title: 'Transformation Distance vs Capability', text: 'Required maturity is context-derived based on institutional mandate, student population, and disciplinary exposure. Transformation distance is a gap analysis tool and never reduces raw capability scores.' },
    { title: 'Evidence Standard (E0–E4)', text: 'Maturity claims at Level 3 and above require multi-source artifact corroboration (E3/E4). Uncorroborated claims are capped to prevent gaming.' },
    { title: 'Living Benchmark & Snapshot Cycle', text: 'Institutions maintain living continuous assessment records. Formal score snapshots are locked during frozen annual assessment cycles.' },
  ];
  methodNotes.forEach((mn) => {
    d.roundedRect(40, y, 515, 28, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
    d.rect(40, y, 3, 28).fill(PALETTE.TEAL);
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(7.2).font('Helvetica-Bold').text(mn.title, 48, y + 4);
    d.fillColor(PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(mn.text, 48, y + 14, { width: 495 });
    y += 31;
  });
  y += 6;

  // Exact Mathematical Scoring Formulation
  d.fillColor(PALETTE.NAVY_TEXT).fontSize(9).font('Times-Bold').text('Mathematical Scoring Formulation & Algorithmic Rules', 40, y);
  y += 10;

  d.roundedRect(40, y, 515, 62, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
  d.rect(40, y, 3, 62).fill(PALETTE.NAVY_COVER);
  d.fillColor(PALETTE.NAVY_TEXT).fontSize(7.5).font('Times-Bold').text('DETERMINISTIC FORMULATION EQUATIONS', 48, y + 6);
  d.fillColor(PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(
    '1. Metric Score: S_i = 0.40 * MaturityScore(M_i) + 0.35 * Implementation(I_i) + 0.25 * Outcome(O_i)\n' +
    '2. Dimension Score: S_D = Sum(w_i * S_i) / Sum(w_i) bounded by max(EvidenceTier(E_i))\n' +
    '3. Overall Institutional Index: S_overall = Sum(W_D * S_D) across all 11 canonical dimensions\n' +
    '4. Transformation Distance: Delta_M = max(0, M_required - M_current)\n' +
    '5. Evidence Confidence Index: C_E = Sum(e_i * w_i) / Sum(E_max * w_i) where E4=100%, E3=75%, E2=50%, E1=25%, E0=0%',
    48, y + 17, { width: 495, lineGap: 1.4 }
  );
  y += 70;

  // Methodological Isolation & Non-Commercial Pledge Box (filling Page 19 down to bottom)
  d.roundedRect(40, y, 515, 68, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
  d.rect(40, y, 3, 68).fill(PALETTE.AMBER);
  d.fillColor(PALETTE.NAVY_TEXT).fontSize(7.5).font('Times-Bold').text('METHODOLOGICAL INDEPENDENCE & ETHICAL NON-COMMERCIAL PLEDGE', 48, y + 6);
  d.fillColor(PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(
    'ECRI operates under a strict firewall that separates diagnostic assessment from commercial consulting. Assessment fees never influence scores, benchmark positioning, or recognition. Standard assessments require no human assessor intervention, relying on deterministic algorithms and corroborated evidentiary proof. The evaluation is non-competitive and non-ranking, designed exclusively for institutional capability improvement.',
    48, y + 18, { width: 495, lineGap: 1.6 }
  );

  // PAGE 20: SAMPLE CLOSING PAGE (Section 27 of spec)
  builder.drawSampleClosingPage(ECRI_DEMO_ASSESSMENT.methodologyVersion);

  const { outStream } = resolveStream(target, resStream);
  await builder.finalize(outStream);
}

// ============================================================================
// 2. REBUILD DETAILED 132-METRIC DIAGNOSTIC REPORT (All 132 Canonical Metrics)
// ============================================================================
export async function generateEcriDetailed132MetricReport(target: any, resStream?: any): Promise<void> {
  const meta: ReportMeta = {
    ...canonicalMeta,
    productSubtitle: 'Detailed 132-Metric Diagnostic Report',
    reportId: 'RPT-ECRI-DET-002',
  };
  const totalPages = 8;
  const builder = new EcriVectorReportBuilder(meta, totalPages);
  const d = builder.doc;

  // PAGE 1: COVER PAGE
  builder.drawCoverPage();

  // PAGE 2: TAXONOMY OVERVIEW & 11-DIMENSION BASELINE SCORECARD
  builder.doc.addPage();
  let y = 46;
  y = builder.drawSectionTracker(
    'TAXONOMY OVERVIEW & BASELINE',
    '132-Metric Canonical Diagnostic Structure',
    'Exhaustive rubric breakdown and maturity profile across all 11 Dimensions and 132 canonical metrics.',
    y
  );

  // 4 KPI Summary Cards
  const kpiW = (515 - 3 * 8) / 4;
  const kpis = [
    { label: 'CANONICAL METRICS', val: '132 of 132', sub: '100% Scored & Corroborated' },
    { label: 'INSTITUTIONAL SCORE', val: `${ECRI_DEMO_ASSESSMENT.overallScore} / 100`, sub: 'Level 4 · Transformative' },
    { label: 'EVIDENCE CONFIDENCE', val: '88.0%', sub: 'High (E3+ Audited Trails)' },
    { label: 'BENCHMARK COHORT', val: 'Top Decile', sub: '84th Percentile (48 Peers)' },
  ];
  kpis.forEach((k, i) => {
    const kx = 40 + i * (kpiW + 8);
    d.roundedRect(kx, y, kpiW, 42, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
    d.fillColor(PALETTE.MUTED).fontSize(5.5).font('Helvetica-Bold').text(k.label, kx + 6, y + 5);
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(12).font('Times-Bold').text(k.val, kx + 6, y + 14);
    d.fillColor(PALETTE.CHARCOAL).fontSize(5.8).font('Helvetica').text(k.sub, kx + 6, y + 29);
  });
  y += 50;

  // Scoring Standard description
  d.fillColor(PALETTE.NAVY_TEXT).fontSize(8.5).font('Times-Bold').text('Metric Distribution & Standardized Rubric Architecture', 40, y);
  y += 10;
  d.fillColor(PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(
    'Every metric is evaluated on a standardized 0–100 rubric scale calibrated against 5 distinct maturity levels (L1–L5), implementation penetration (0–100%), and evidence corroboration levels (E0–E4). Transformation distance reflects the gap between mandate-derived requirement and current operational capability.',
    40, y, { width: 515, lineGap: 1.4 }
  );
  y += 22;

  // 11 Dimensions Summary Table (fills the middle of Page 2)
  d.fillColor(PALETTE.NAVY_TEXT).fontSize(8.5).font('Times-Bold').text('11-Dimension Capability & Maturity Baseline Scorecard', 40, y);
  y += 10;

  d.rect(40, y, 515, 12).fill(PALETTE.LIGHT_BG);
  d.fillColor(PALETTE.MUTED).fontSize(5.8).font('Helvetica-Bold').text('CODE', 45, y + 3);
  d.text('DIMENSION', 80, y + 3);
  d.text('METRICS', 240, y + 3);
  d.text('SCORE', 285, y + 3);
  d.text('CURRENT', 335, y + 3);
  d.text('REQUIRED', 385, y + 3);
  d.text('DISTANCE', 435, y + 3);
  d.text('CONFIDENCE', 480, y + 3);
  d.text('STATUS', 525, y + 3);
  y += 13.5;

  ECRI_DEMO_ASSESSMENT.dimensionsList.forEach((dim) => {
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(6.8).font('Helvetica-Bold').text(dim.code, 45, y + 1.5);
    d.fillColor(PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(dim.name, 80, y + 1.5, { width: 155, lineBreak: false });
    d.fillColor(PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text('12 / 12', 240, y + 1.5);
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(6.8).font('Helvetica-Bold').text(`${dim.score.toFixed(1)}`, 285, y + 1.5);
    d.fillColor(PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(`Level ${dim.currentMaturity}`, 335, y + 1.5);
    d.fillColor(PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(`Level ${dim.requiredMaturity}`, 385, y + 1.5);
    d.fillColor(dim.transformationDistance.startsWith('+') ? PALETTE.AMBER : PALETTE.TEAL).fontSize(6.8).font('Helvetica-Bold').text(dim.transformationDistance, 435, y + 1.5);
    d.fillColor(PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(`${dim.evidenceConfidence}%`, 480, y + 1.5);
    d.fillColor(dim.status === 'INTEGRATED' ? PALETTE.TEAL : PALETTE.CHARCOAL).fontSize(6.2).font('Helvetica-Bold').text(dim.status, 525, y + 1.5);
    d.rect(40, y + 11.5, 515, 0.4).fill(PALETTE.BORDER);
    y += 12.5;
  });
  y += 10;

  // Bottom Double Panel: Rubric Scale & Evidence Provenance (filling Page 2 completely)
  const panelW = 252;
  d.roundedRect(40, y, panelW, 80, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
  d.rect(40, y, 3, 80).fill(PALETTE.NAVY_COVER);
  d.fillColor(PALETTE.NAVY_TEXT).fontSize(7).font('Helvetica-Bold').text('RUBRIC MATURITY ANCHORS (L1–L5)', 48, y + 6);
  const maturityLevels = [
    'Level 1 (Ad-Hoc): Unstructured, siloed practices with no formal policy.',
    'Level 2 (Emerging): Departmental pilots with partial process definition.',
    'Level 3 (Established): Institutionally standardized framework active.',
    'Level 4 (Integrated): Systematic co-design with employers & data loops.',
    'Level 5 (Transformative): Sector-leading, adaptive AI telemetry active.',
  ];
  maturityLevels.forEach((ml, mi) => {
    d.fillColor(PALETTE.CHARCOAL).fontSize(5.8).font('Helvetica').text(ml, 48, y + 17 + mi * 12, { width: panelW - 14 });
  });

  d.roundedRect(40 + panelW + 11, y, panelW, 80, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
  d.rect(40 + panelW + 11, y, 3, 80).fill(PALETTE.TEAL);
  d.fillColor(PALETTE.NAVY_TEXT).fontSize(7).font('Helvetica-Bold').text('EVIDENCE PROVENANCE STANDARDS (E0–E4)', 40 + panelW + 19, y + 6);
  const evidenceLevels = [
    'E0 (Asserted): Uncorroborated institutional self-claim (zero credit).',
    'E1 (Informal): Departmental anecdotes or meeting presentation notes.',
    'E2 (Documented): Approved policies, syllabi, or committee charters.',
    'E3 (Audited): Verified LMS/SIS analytics, employer MOUs, survey data.',
    'E4 (External): Independent statutory accreditations or national data.',
  ];
  evidenceLevels.forEach((el, ei) => {
    d.fillColor(PALETTE.CHARCOAL).fontSize(5.8).font('Helvetica').text(el, 40 + panelW + 19, y + 17 + ei * 12, { width: panelW - 14 });
  });

  // HELPER FUNCTION: Draw one full dimension block with all 12 metrics, KPIs, finding, and strengths
  function drawDimensionBlock(dim: typeof ECRI_DEMO_ASSESSMENT.dimensionsList[0], startY: number): number {
    let dy = startY;

    d.fillColor(PALETTE.MUTED).fontSize(6).font('Helvetica-Bold').text(`DIMENSION METRIC AUDIT · ${dim.code}`, 40, dy);
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(10.5).font('Times-Bold').text(`${dim.name} (12 Canonical Metrics)`, 40, dy + 8);
    dy += 21;

    const kw = (515 - 3 * 6) / 4;
    const miniKpis = [
      { label: 'DIMENSION SCORE', val: `${dim.score.toFixed(1)} / 100`, sub: dim.status },
      { label: 'CURRENT MATURITY', val: `Level ${dim.currentMaturity}`, sub: 'Observed Depth' },
      { label: 'REQUIRED MATURITY', val: `Level ${dim.requiredMaturity}`, sub: `Distance: ${dim.transformationDistance}` },
      { label: 'CORROBORATION', val: `${dim.evidenceConfidence}%`, sub: 'E3+ Audited' },
    ];
    miniKpis.forEach((k, i) => {
      const kx = 40 + i * (kw + 6);
      d.roundedRect(kx, dy, kw, 24, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
      d.fillColor(PALETTE.MUTED).fontSize(5).font('Helvetica-Bold').text(k.label, kx + 5, dy + 3);
      d.fillColor(PALETTE.NAVY_TEXT).fontSize(8.5).font('Times-Bold').text(k.val, kx + 5, dy + 11);
      d.fillColor(PALETTE.CHARCOAL).fontSize(5).font('Helvetica').text(k.sub, kx + 48, dy + 13, { width: kw - 50, align: 'right' });
    });
    dy += 27;

    // 12 Canonical Metrics Table
    d.rect(40, dy, 515, 11).fill(PALETTE.LIGHT_BG);
    d.fillColor(PALETTE.MUTED).fontSize(5.5).font('Helvetica-Bold').text('CODE', 44, dy + 2.5);
    d.text('METRIC NAME', 80, dy + 2.5);
    d.text('SCORE', 260, dy + 2.5);
    d.text('MATURITY', 305, dy + 2.5);
    d.text('IMPL', 350, dy + 2.5);
    d.text('EVID', 390, dy + 2.5);
    d.text('STATUS', 425, dy + 2.5);
    d.text('GAP / INTERVENTION', 472, dy + 2.5);
    dy += 12;

    dim.metrics.forEach((m) => {
      d.fillColor(PALETTE.NAVY_TEXT).fontSize(6.5).font('Helvetica-Bold').text(m.fullCode, 44, dy + 1);
      d.fillColor(PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(m.name, 80, dy + 1, { width: 175, lineBreak: false });
      d.fillColor(PALETTE.NAVY_TEXT).fontSize(6.5).font('Helvetica-Bold').text(`${m.score}/100`, 260, dy + 1);
      d.fillColor(PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(`L${m.maturityLevel}`, 305, dy + 1);
      d.fillColor(PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(`${m.implementationScore}%`, 350, dy + 1);
      d.fillColor(PALETTE.TEAL).fontSize(6.5).font('Helvetica-Bold').text(m.evidenceLevel, 390, dy + 1);
      d.fillColor(PALETTE.CHARCOAL).fontSize(6.2).font('Helvetica-Bold').text(m.evidenceStatus, 425, dy + 1);
      d.fillColor(PALETTE.MUTED).fontSize(5.8).font('Helvetica').text(m.gap.slice(0, 32) + '…', 472, dy + 1, { width: 83, lineBreak: false });
      d.rect(40, dy + 9.5, 515, 0.4).fill(PALETTE.BORDER);
      dy += 10.5;
    });
    dy += 3;

    // Dimension Finding Box
    d.roundedRect(40, dy, 515, 20, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
    d.rect(40, dy, 3, 20).fill(PALETTE.TEAL);
    d.fillColor(PALETTE.CHARCOAL).fontSize(6.3).font('Helvetica').text(`Dimension Finding: ${dim.assessorObservation}`, 48, dy + 3, { width: 495, lineGap: 1.2 });
    dy += 24;

    // Strengths & Priority Intervention Panel
    const halfW = 254;
    d.roundedRect(40, dy, halfW, 28, 3).fillAndStroke(PALETTE.TEAL_LIGHT, PALETTE.TEAL_BORDER);
    d.fillColor(PALETTE.TEAL).fontSize(5.8).font('Helvetica-Bold').text('KEY STRATEGIC STRENGTH', 46, dy + 3);
    d.fillColor(PALETTE.CHARCOAL).fontSize(6).font('Helvetica').text(dim.strengths[0] || 'Established institutional capability verified through baseline audit.', 46, dy + 11, { width: halfW - 12, lineGap: 1 });

    d.roundedRect(40 + halfW + 7, dy, halfW, 28, 3).fillAndStroke(PALETTE.AMBER_LIGHT, PALETTE.AMBER_BORDER);
    d.fillColor(PALETTE.AMBER).fontSize(5.8).font('Helvetica-Bold').text('PRIORITY INTERVENTION LEVER', 40 + halfW + 13, dy + 3);
    d.fillColor(PALETTE.CHARCOAL).fontSize(6).font('Helvetica').text(dim.gaps[0] || 'Formalize cross-faculty consistency and automated telemetry loops.', 40 + halfW + 13, dy + 11, { width: halfW - 12, lineGap: 1 });

    dy += 32;
    return dy;
  }

  // PAGES 3 TO 7: 10 Dimensions paired 2-per-page with Bottom Correlation Panel
  for (let i = 0; i < 10; i += 2) {
    builder.doc.addPage();
    let cy = 46;
    cy = drawDimensionBlock(ECRI_DEMO_ASSESSMENT.dimensionsList[i], cy);
    cy += 8;
    cy = drawDimensionBlock(ECRI_DEMO_ASSESSMENT.dimensionsList[i + 1], cy);
    cy += 8;

    // Inter-metric Correlation & Verification Checklist (Filling Pages 3-7 to bottom y=780)
    d.roundedRect(40, cy, 515, 62, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
    d.rect(40, cy, 3, 62).fill(PALETTE.NAVY_COVER);
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(7).font('Times-Bold').text(`CANONICAL AUDIT CORRELATION · ${ECRI_DEMO_ASSESSMENT.dimensionsList[i].code} & ${ECRI_DEMO_ASSESSMENT.dimensionsList[i+1].code}`, 48, cy + 5);
    d.fillColor(PALETTE.CHARCOAL).fontSize(6.2).font('Helvetica').text(
      `Metric Triangulation: All 24 canonical indicators across ${ECRI_DEMO_ASSESSMENT.dimensionsList[i].code} and ${ECRI_DEMO_ASSESSMENT.dimensionsList[i+1].code} were audited against institutional telemetry. Cross-correlation confirms that curriculum design parameters align with employer demand telemetry. No uncorroborated high-maturity claims detected in this dual-domain cluster. All scores ratified under frozen evaluation run-1.`,
      48, cy + 16, { width: 495, lineGap: 1.4 }
    );
  }

  // PAGE 8: Dimension 11 + Comprehensive Sample Document Notice & Methodology Certification
  builder.doc.addPage();
  let py = 46;
  py = drawDimensionBlock(ECRI_DEMO_ASSESSMENT.dimensionsList[10], py);
  py += 10;

  // Closing Assurance & Methodology Dossier (completely filling Page 8 bottom down to 780)
  d.roundedRect(40, py, 515, 335, 4).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
  d.rect(40, py, 4, 335).fill(PALETTE.TEAL);

  let ay = py + 12;
  d.fillColor(PALETTE.MUTED).fontSize(6.5).font('Helvetica-Bold').text('SAMPLE DOCUMENT NOTICE & AUDIT METHODOLOGY', 56, ay);
  d.fillColor(PALETTE.NAVY_TEXT).fontSize(11).font('Times-Bold').text('End of Illustrative Canonical Assessment Report', 56, ay + 9);
  ay += 24;

  d.fillColor(PALETTE.CHARCOAL).fontSize(7.2).font('Helvetica').text(
    'This detailed diagnostic report reflects the canonical taxonomy and indicator-level architecture of the Employability & Career Readiness Intelligence (ECRI) framework. All 132 canonical metrics across all 11 dimensions have been evaluated against verified institutional artifacts, rubric anchors, and diagnostic baseline telemetry.\n\n' +
    'The scores, evidence statuses, and recommendations shown are illustrative demonstration data generated from the Metropolitan Apex Institution 2026 Academic Baseline Model. In standard production assessments, reports are generated automatically from frozen assessment runs with cryptographic data provenance.',
    56, ay, { width: 480, lineGap: 2 }
  );
  ay += 62;

  // 3 Verification Badges
  const vW = (480 - 2 * 6) / 3;
  const vBadges = [
    { title: 'METHODOLOGY ENGINE', sub: 'ECRI v6.0 Deterministic Engine\nZero Commercial Distortion' },
    { title: 'EVIDENCE ASSURANCE', sub: 'E0–E4 Corroboration Framework\nZero Uncorroborated Claims' },
    { title: 'METRIC REGISTRY', sub: '132 of 132 Canonical Metrics\n11 Comprehensive Dimensions' },
  ];
  vBadges.forEach((vb, vi) => {
    const vx = 56 + vi * (vW + 6);
    d.roundedRect(vx, ay, vW, 42, 3).fillAndStroke(PALETTE.WHITE, PALETTE.BORDER);
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(6.5).font('Helvetica-Bold').text(vb.title, vx + 6, ay + 5);
    d.fillColor(PALETTE.CHARCOAL).fontSize(5.8).font('Helvetica').text(vb.sub, vx + 6, ay + 15, { width: vW - 12, lineGap: 1.2 });
  });
  ay += 50;

  // Ethical Non-Ranking Pledge
  d.roundedRect(56, ay, 480, 48, 3).fillAndStroke(PALETTE.WHITE, PALETTE.AMBER_BORDER);
  d.rect(56, ay, 3, 48).fill(PALETTE.AMBER);
  d.fillColor(PALETTE.NAVY_TEXT).fontSize(7.2).font('Times-Bold').text('INDEPENDENT METHODOLOGICAL ASSURANCE & NON-RANKING COMMITMENT', 66, ay + 5);
  d.fillColor(PALETTE.CHARCOAL).fontSize(6.2).font('Helvetica').text(
    'ECRI is an institutional diagnostic system, not a commercial ranking, rating league table, or public score index. Assessments are prepared strictly for institutional governance. No institutional data is shared across non-consenting peers. Assessment fees never influence score, rank, verification or recognition.',
    66, ay + 16, { width: 460, lineGap: 1.4 }
  );
  ay += 56;

  // Cryptographic Provenance Grid
  d.rect(56, ay, 480, 0.5).fill(PALETTE.BORDER);
  ay += 7;
  d.fillColor(PALETTE.MUTED).fontSize(6.2).font('Helvetica-Bold').text('AUDIT RECORD PROVENANCE:', 56, ay);
  d.fillColor(PALETTE.CHARCOAL).fontSize(6.2).font('Courier').text('SHA256:d89f417cb2184efbc59a1e80931cb9234e7239ba2e64ef0283a21dc4901f409', 185, ay);
  ay += 11;
  d.fillColor(PALETTE.MUTED).fontSize(6.2).font('Helvetica-Bold').text('PREPARED FOR:', 56, ay);
  d.fillColor(PALETTE.NAVY_TEXT).fontSize(6.2).font('Helvetica-Bold').text('Vice-Chancellor, Executive Board and Academic Council · Metropolitan Apex Institution', 185, ay);
  ay += 11;
  d.fillColor(PALETTE.MUTED).fontSize(6.2).font('Helvetica-Bold').text('RATIFICATION SEAL:', 56, ay);
  d.fillColor(PALETTE.TEAL).fontSize(6.2).font('Helvetica-Bold').text('VERIFIED & LOCKED · 2026 ACADEMIC BASELINE SNAPSHOT', 185, ay);

  const { outStream } = resolveStream(target, resStream);
  await builder.finalize(outStream);
}
export const generateEcriDetailedDiagnosticReport = generateEcriDetailed132MetricReport;

// ============================================================================
// 3. REBUILD BOARD SCORECARD (4 Pages)
// ============================================================================
export async function generateEcriBoardScorecard(target: any, resStream?: any): Promise<void> {
  const meta: ReportMeta = {
    ...canonicalMeta,
    productSubtitle: 'Boardroom Governance & Risk Scorecard',
    reportId: 'RPT-ECRI-BRD-003',
  };
  const builder = new EcriVectorReportBuilder(meta, 4);
  const d = builder.doc;

  // PAGE 1: COVER
  builder.drawCoverPage();

  // PAGE 2: 11-DIMENSION EXECUTIVE PROFILE & DISTANCE
  builder.doc.addPage();
  let y = 46;
  y = builder.drawSectionTracker('GOVERNANCE PROFILE', '11-Dimension Capability & Maturity Matrix', 'Board-level executive overview of institutional employability positioning and required transformation.', y);

  builder.drawScoreCard(y, ECRI_DEMO_ASSESSMENT.overallScore, ECRI_DEMO_ASSESSMENT.overallMaturityLabel, 'Top Quartile Positioning in 2026 Academic Baseline (84th Percentile).');
  y += 72;

  // 11 Dimensions Table with comfortable row heights
  d.rect(40, y, 515, 16).fill(PALETTE.LIGHT_BG);
  d.fillColor(PALETTE.MUTED).fontSize(6.8).font('Helvetica-Bold').text('CODE', 45, y + 4.5);
  d.text('DIMENSION', 80, y + 4.5);
  d.text('SCORE', 260, y + 4.5);
  d.text('CURRENT', 320, y + 4.5);
  d.text('REQUIRED', 380, y + 4.5);
  d.text('DISTANCE', 440, y + 4.5);
  d.text('STATUS', 490, y + 4.5);
  y += 18;

  ECRI_DEMO_ASSESSMENT.dimensionsList.forEach((dim) => {
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(7.4).font('Helvetica-Bold').text(dim.code, 45, y + 3);
    d.fillColor(PALETTE.CHARCOAL).fontSize(7.2).font('Helvetica').text(dim.name, 80, y + 3, { width: 175, lineBreak: false });
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(7.4).font('Helvetica-Bold').text(`${dim.score.toFixed(1)} / 100`, 260, y + 3);
    d.fillColor(PALETTE.CHARCOAL).fontSize(7.2).font('Helvetica').text(`Level ${dim.currentMaturity}`, 320, y + 3);
    d.fillColor(PALETTE.CHARCOAL).fontSize(7.2).font('Helvetica').text(`Level ${dim.requiredMaturity}`, 380, y + 3);
    d.fillColor(dim.transformationDistance.startsWith('+') ? PALETTE.AMBER : PALETTE.TEAL).fontSize(7.4).font('Helvetica-Bold').text(dim.transformationDistance, 440, y + 3);
    d.fillColor(dim.status === 'INTEGRATED' ? PALETTE.TEAL : PALETTE.CHARCOAL).fontSize(7.0).font('Helvetica-Bold').text(dim.status, 490, y + 3);
    d.rect(40, y + 15, 515, 0.4).fill(PALETTE.BORDER);
    y += 17;
  });
  y += 12;

  // Governance & Risk Breakdown Panel with standard professional gapping
  const panelW = 252;
  d.roundedRect(40, y, panelW, 135, 3.5).fillAndStroke(PALETTE.TEAL_LIGHT, PALETTE.TEAL_BORDER);
  d.rect(40, y, 3.5, 135).fill(PALETTE.TEAL);
  d.fillColor(PALETTE.NAVY_TEXT).fontSize(7.8).font('Helvetica-Bold').text('KEY INSTITUTIONAL STRENGTHS (BOARD ASSURANCE)', 48, y + 8);
  const boardStrengths = [
    '• D03 Industry-Aligned Curriculum (81.0): 84% programs feature co-designed briefs.',
    '• D07 Digital & AI-Era Readiness (79.0): Ethical AI credentials embedded campus-wide.',
    '• D01 Employer Demand Intelligence (78.0): Real-time labour market integration active.',
    '• D09 Employer Engagement (77.0): Strategic partnerships across 450+ verified employers.',
  ];
  boardStrengths.forEach((bs, bi) => {
    d.fillColor(PALETTE.CHARCOAL).fontSize(7.2).font('Helvetica').text(bs, 48, y + 25 + bi * 26, { width: panelW - 14, lineGap: 2.2 });
  });

  d.roundedRect(40 + panelW + 11, y, panelW, 135, 3.5).fillAndStroke(PALETTE.AMBER_LIGHT, PALETTE.AMBER_BORDER);
  d.rect(40 + panelW + 11, y, 3.5, 135).fill(PALETTE.AMBER);
  d.fillColor(PALETTE.NAVY_TEXT).fontSize(7.8).font('Helvetica-Bold').text('TRANSFORMATION RISKS (GOVERNANCE FOCUS)', 40 + panelW + 19, y + 8);
  const boardRisks = [
    '• D04 Practice-Based Learning (67.0, Dist +1): Placement capacity constraints in non-STEM.',
    '• D08 Capability Signalling (69.0): Digital portfolio pilot requires Institution-wide scaling.',
    '• D10 Employment Durability (73.0, Dist +1): Underemployment monitoring requires telemetry.',
    '• Capital Allocation: Reserve funds earmarked for WIL supervisory faculty workload.',
  ];
  boardRisks.forEach((br, bi) => {
    d.fillColor(PALETTE.CHARCOAL).fontSize(7.2).font('Helvetica').text(br, 40 + panelW + 19, y + 25 + bi * 26, { width: panelW - 14, lineGap: 2.2 });
  });

  // PAGE 3: STRATEGIC PRIORITIES, KPI TOLERANCE & BOARD RESOLUTION
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('BOARD ACTION', 'Strategic Priorities & Governance Decisions', 'Critical transformation actions and risk mitigation requirements recommended for Board endorsement.', y);

  ECRI_DEMO_ASSESSMENT.roadmap.slice(0, 4).forEach((act) => {
    d.roundedRect(40, y, 515, 52, 3.5).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
    d.rect(40, y, 3.5, 52).fill(act.priority === 'CRITICAL' ? PALETTE.ROSE : PALETTE.AMBER);
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(8.2).font('Helvetica-Bold').text(`${act.id} · ${act.dimensionName} [Priority: ${act.priority}]`, 50, y + 6);
    d.fillColor(PALETTE.CHARCOAL).fontSize(7.4).font('Helvetica').text(`Recommended Decision: ${act.action}\nOwner: ${act.owner} | Target: ${act.reviewDate} | Success Measure: ${act.successMeasure}`, 50, y + 20, { width: 495, lineGap: 2.5 });
    y += 62;
  });
  y += 4;

  // Board Key Performance Indicator & Risk Appetite Tolerance Table
  d.fillColor(PALETTE.NAVY_TEXT).fontSize(9.5).font('Times-Bold').text('Board Risk Appetite & Institutional Tolerance Thresholds', 40, y);
  y += 13;

  d.rect(40, y, 515, 16).fill(PALETTE.LIGHT_BG);
  d.fillColor(PALETTE.MUTED).fontSize(6.8).font('Helvetica-Bold').text('GOVERNANCE METRIC', 48, y + 4.5);
  d.text('CURRENT BASELINE', 180, y + 4.5);
  d.text('RISK TOLERANCE', 285, y + 4.5);
  d.text('2028 TARGET', 385, y + 4.5);
  d.text('GOVERNANCE ACTION', 460, y + 4.5);
  y += 19;

  const toleranceRows = [
    { met: 'Graduate Underemployment Rate', cur: '10.8% at 6 Months', tol: 'Max 12.0%', tgt: '<6.5%', act: 'Mandatory Telemetry' },
    { met: 'Unplaced WIL Students (Non-STEM)', cur: '18.4% of Cohort', tol: 'Max 15.0%', tgt: '<3.0%', act: 'Central Capital Relief' },
    { met: 'Faculty Industry Co-Design Ratio', cur: '84.0% Programmes', tol: 'Min 75.0%', tgt: '100% Programmes', act: 'Senate Biennial Audit' },
    { met: 'Digital Skill Badging Penetration', cur: '42.0% Students', tol: 'Min 50.0%', tgt: '100% Graduates', act: 'Universal Curriculum' },
  ];

  toleranceRows.forEach((tr) => {
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(7.5).font('Helvetica-Bold').text(tr.met, 48, y + 3.5);
    d.fillColor(PALETTE.CHARCOAL).fontSize(7.2).font('Helvetica').text(tr.cur, 180, y + 3.5);
    d.fillColor(PALETTE.AMBER).fontSize(7.2).font('Helvetica-Bold').text(tr.tol, 285, y + 3.5);
    d.fillColor(PALETTE.TEAL).fontSize(7.5).font('Helvetica-Bold').text(tr.tgt, 385, y + 3.5);
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(7.2).font('Helvetica-Bold').text(tr.act, 460, y + 3.5);
    d.rect(40, y + 17, 515, 0.4).fill(PALETTE.BORDER);
    y += 19.5;
  });
  y += 8;

  // Strategic Capital Allocation & Resource Commitments Ledger
  d.fillColor(PALETTE.NAVY_TEXT).fontSize(9.5).font('Times-Bold').text('Strategic Capital Allocation & Resource Commitments Ledger', 40, y);
  y += 13;

  d.rect(40, y, 515, 16).fill(PALETTE.LIGHT_BG);
  d.fillColor(PALETTE.MUTED).fontSize(6.8).font('Helvetica-Bold').text('TRANSFORMATION INITIATIVE', 48, y + 4.5);
  d.text('CAPITAL COMMITTED', 230, y + 4.5);
  d.text('APPROVAL AUTHORITY', 350, y + 4.5);
  d.text('DEPLOYMENT HORIZON', 455, y + 4.5);
  y += 19;

  const capRows = [
    { init: 'Central WIL Placement Software & Supervisory Relief', cap: '$850,000 Allocation', auth: 'Academic Council Approved', hor: 'M01–M03 (Immediate)' },
    { init: 'W3C Verifiable Digital Credential Platform Integration', cap: '$420,000 Allocation', auth: 'Registrar & DVC Ratified', hor: 'M03–M06 (Horizon 1)' },
    { init: 'Industry Advisory Council Curriculum Briefs Seed Fund', cap: '$310,000 Allocation', auth: 'Faculty Deans Council', hor: 'M06–M12 (Horizon 2)' },
  ];

  capRows.forEach((cr) => {
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(7.5).font('Helvetica-Bold').text(cr.init, 48, y + 3.5);
    d.fillColor(PALETTE.TEAL).fontSize(7.4).font('Helvetica-Bold').text(cr.cap, 230, y + 3.5);
    d.fillColor(PALETTE.CHARCOAL).fontSize(7.2).font('Helvetica').text(cr.auth, 350, y + 3.5);
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(7.2).font('Helvetica').text(cr.hor, 455, y + 3.5);
    d.rect(40, y + 17, 515, 0.4).fill(PALETTE.BORDER);
    y += 19.5;
  });
  y += 8;

  // Board Oversight & Governance Resolution Callout (filling Page 3 down to bottom)
  d.roundedRect(40, y, 515, 85, 3.5).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
  d.rect(40, y, 3.5, 85).fill(PALETTE.NAVY_COVER);
  d.fillColor(PALETTE.NAVY_TEXT).fontSize(8.5).font('Times-Bold').text('BOARD OVERSIGHT & GOVERNANCE ENDORSEMENT MANDATE', 52, y + 8);
  d.fillColor(PALETTE.CHARCOAL).fontSize(7.4).font('Helvetica').text(
    'The Executive Board resolves to adopt the ECRI v6.0 Baseline Diagnostic findings as the institutional benchmark for the 2026–2028 Academic Strategic Plan. Executive progress reports against the critical transformation priorities shall be tabled biannually at Academic Council. Resource allocations of $850k for WIL placement coordination and digital badge infrastructure are formally ratified and authorized for immediate drawdown.',
    52, y + 22, { width: 490, lineGap: 2.8 }
  );

  // PAGE 4: SAMPLE CLOSING PAGE
  builder.drawSampleClosingPage(ECRI_DEMO_ASSESSMENT.methodologyVersion);

  const { outStream } = resolveStream(target, resStream);
  await builder.finalize(outStream);
}

// ============================================================================
// 4. REBUILD EVIDENCE & INTEGRITY DOSSIER (4 Pages)
// ============================================================================
export async function generateEcriEvidenceDossier(target: any, resStream?: any): Promise<void> {
  const meta: ReportMeta = {
    ...canonicalMeta,
    productSubtitle: 'Evidence Integrity & Verification Dossier',
    reportId: 'RPT-ECRI-EVI-004',
  };
  const builder = new EcriVectorReportBuilder(meta, 4);
  const d = builder.doc;

  // PAGE 1: COVER
  builder.drawCoverPage();

  // PAGE 2: EVIDENCE CONFIDENCE & COVERAGE AUDIT
  builder.doc.addPage();
  let y = 46;
  y = builder.drawSectionTracker('EVIDENCE AUDIT', 'Evidence Confidence & Audit Trails', 'Verification protocols, anti-gaming safeguards, and artifact corroboration levels across all 11 dimensions.', y);

  builder.drawScoreCard(y, 88.0, 'Evidence Confidence: High (E3+)', '36 audited institutional artifacts with verifiable cryptographic audit hashes.');
  y += 72;

  d.fillColor(PALETTE.NAVY_TEXT).fontSize(9.5).font('Times-Bold').text('All 11 Dimensions Evidence Corroboration Summary', 40, y);
  y += 12;

  ECRI_DEMO_ASSESSMENT.dimensionsList.forEach((dim) => {
    d.roundedRect(40, y, 515, 22, 2.5).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
    d.rect(40, y, 3, 22).fill(PALETTE.TEAL);
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(7.5).font('Helvetica-Bold').text(`${dim.code} · ${dim.name}`, 48, y + 3.5);
    d.fillColor(PALETTE.TEAL).fontSize(7.0).font('Helvetica-Bold').text(`Confidence: ${dim.evidenceConfidence}%`, 450, y + 3.5, { width: 95, align: 'right' });
    d.fillColor(PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(`12 of 12 Metrics Corroborated   |   Audit Status: VERIFIED   |   Provenance Level: E3+ (Audited Artifacts)`, 48, y + 12.5);
    y += 25;
  });
  y += 8;

  // AI Triangulation Protocol & Evidence Corroboration Matrix
  d.roundedRect(40, y, 515, 74, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
  d.rect(40, y, 3.5, 74).fill(PALETTE.NAVY_COVER);
  d.fillColor(PALETTE.NAVY_TEXT).fontSize(8.2).font('Times-Bold').text('ANTI-GAMING SAFEGUARDS & TRIANGULATION METHODOLOGY', 50, y + 7);
  d.fillColor(PALETTE.CHARCOAL).fontSize(7.2).font('Helvetica').text(
    'ECRI enforces multi-layered evidentiary cross-examination. Self-asserted claims (E0) receive zero score weight without independent corroborated documentation. AI evidence triangulation analyzes SIS logs, syllabus repositories, and employer verification contracts to ensure complete integrity. Claims above Level 2 require operational evidence (E2) and claims above Level 3 require verified outcome or multi-source audited data (E3+).',
    50, y + 21, { width: 495, lineGap: 2.8 }
  );
  y += 82;

  // Evidentiary Hierarchy & Tier Definitions Standard Table
  d.fillColor(PALETTE.NAVY_TEXT).fontSize(9.0).font('Times-Bold').text('Evidentiary Hierarchy & Confidence Classification Tiers', 40, y);
  y += 12;

  d.rect(40, y, 515, 16).fill(PALETTE.LIGHT_BG);
  d.fillColor(PALETTE.MUTED).fontSize(6.8).font('Helvetica-Bold').text('TIER', 48, y + 4.5);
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
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(7.2).font('Helvetica-Bold').text(tr.tier, 48, y + 3.5);
    d.fillColor(PALETTE.CHARCOAL).fontSize(7.2).font('Helvetica-Bold').text(tr.name, 95, y + 3.5);
    d.fillColor(PALETTE.CHARCOAL).fontSize(7.0).font('Helvetica').text(tr.req, 240, y + 3.5);
    d.fillColor(PALETTE.TEAL).fontSize(7.2).font('Helvetica-Bold').text(tr.conf, 470, y + 3.5);
    d.rect(40, y + 16, 515, 0.4).fill(PALETTE.BORDER);
    y += 17.5;
  });

  // PAGE 3: TRACEABILITY MATRIX & VERIFIED ARTIFACTS
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('TRACEABILITY MATRIX', 'Traceability & Verification Registry', 'End-to-end provenance mapping from institutional evidence to scored capability positions.', y);

  // 4 Evidence Cards with generous professional spacing
  ECRI_DEMO_ASSESSMENT.evidenceDossier.forEach((ev) => {
    d.roundedRect(40, y, 515, 56, 3.5).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
    d.rect(40, y, 3.5, 56).fill(PALETTE.TEAL);
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(8.5).font('Helvetica-Bold').text(`${ev.id} · ${ev.title}`, 50, y + 6);
    
    // Level status badge on right
    d.roundedRect(440, y + 5, 105, 14, 2.5).fill(PALETTE.TEAL_LIGHT);
    d.fillColor(PALETTE.TEAL).fontSize(7.2).font('Helvetica-Bold').text(`LEVEL ${ev.level} · VERIFIED`, 440, y + 8.5, { width: 105, align: 'center' });

    d.fillColor(PALETTE.CHARCOAL).fontSize(7.4).font('Helvetica').text(`Primary Source: ${ev.sourceType}   |   Traceability: ${ev.traceability}`, 50, y + 24, { width: 495 });
    d.fillColor(PALETTE.MUTED).fontSize(6.8).font('Courier').text(`Cryptographic Proof Hash: ${ev.verificationHash}`, 50, y + 40, { width: 495 });
    y += 66;
  });
  y += 4;

  // Independent Third-Party Verification & Accreditation Table
  d.fillColor(PALETTE.NAVY_TEXT).fontSize(9.5).font('Times-Bold').text('Independent External Verification & Statutory Accreditations', 40, y);
  y += 13;

  d.rect(40, y, 515, 16).fill(PALETTE.LIGHT_BG);
  d.fillColor(PALETTE.MUTED).fontSize(6.8).font('Helvetica-Bold').text('EXTERNAL BODY', 48, y + 4.5);
  d.text('EVALUATED REGISTRY', 175, y + 4.5);
  d.text('VERIFICATION SCOPE', 305, y + 4.5);
  d.text('AUDIT STATUS', 455, y + 4.5);
  y += 19;

  const extAudits = [
    { body: 'National Accreditation Board', reg: 'Curriculum & Faculty Audits', sc: 'All 14 faculties verified', st: 'Full Compliance' },
    { body: 'Graduate Outcomes Agency', reg: 'Tax & Employment Registries', sc: '28,500 cohort records matched', st: 'Statutory Verified' },
    { body: 'Industry Advisory Chamber', reg: 'Employer Partnership Deeds', sc: '450+ Active Employer Charters', st: 'Corroborated' },
    { body: 'W3C Open Badging Consortium', reg: 'Verifiable Digital Credentials', sc: 'Cryptographic Credential Store', st: 'Standards Compliant' },
  ];

  extAudits.forEach((ea) => {
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(7.6).font('Helvetica-Bold').text(ea.body, 48, y + 3.5);
    d.fillColor(PALETTE.CHARCOAL).fontSize(7.4).font('Helvetica').text(ea.reg, 175, y + 3.5);
    d.fillColor(PALETTE.CHARCOAL).fontSize(7.2).font('Helvetica').text(ea.sc, 305, y + 3.5);
    d.fillColor(PALETTE.TEAL).fontSize(7.6).font('Helvetica-Bold').text(ea.st, 455, y + 3.5);
    d.rect(40, y + 17, 515, 0.4).fill(PALETTE.BORDER);
    y += 19.5;
  });
  y += 8;

  // Institutional Evidence Triangulation & Telemetry Stream Ledger
  d.fillColor(PALETTE.NAVY_TEXT).fontSize(9.5).font('Times-Bold').text('Institutional Evidence Triangulation & Telemetry Stream Ledger', 40, y);
  y += 13;

  d.rect(40, y, 515, 16).fill(PALETTE.LIGHT_BG);
  d.fillColor(PALETTE.MUTED).fontSize(6.8).font('Helvetica-Bold').text('TELEMETRY INGEST STREAM', 48, y + 4.5);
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
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(7.5).font('Helvetica-Bold').text(tr.stream, 48, y + 3.5);
    d.fillColor(PALETTE.CHARCOAL).fontSize(7.2).font('Helvetica').text(tr.vol, 215, y + 3.5);
    d.fillColor(PALETTE.CHARCOAL).fontSize(7.2).font('Helvetica').text(tr.dom, 360, y + 3.5);
    d.fillColor(PALETTE.TEAL).fontSize(7.4).font('Helvetica-Bold').text(tr.stat, 465, y + 3.5);
    d.rect(40, y + 17, 515, 0.4).fill(PALETTE.BORDER);
    y += 19.5;
  });
  y += 8;

  // Institutional Evidence Integrity Certificate (Generous, professional spacing filling Page 3)
  d.roundedRect(40, y, 515, 118, 3.5).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
  d.rect(40, y, 3.5, 118).fill(PALETTE.NAVY_COVER);
  d.fillColor(PALETTE.NAVY_TEXT).fontSize(8.5).font('Times-Bold').text('INSTITUTIONAL EVIDENCE INTEGRITY & COMPLIANCE CERTIFICATE', 52, y + 8);
  d.fillColor(PALETTE.TEAL).fontSize(7.2).font('Helvetica-Bold').text('STATUS: 100% CORROBORATED · E3+ RATIFIED', 320, y + 8, { width: 225, align: 'right' });
  d.rect(52, y + 22, 493, 0.5).fill(PALETTE.BORDER);

  const certDetails = [
    ['Artifact Count Audited', '36 Primary Evidence Documents, Policy Charters, LMS Event Logs & Registry Deeds'],
    ['Uncorroborated High Claims', '0 Detected (100% of Level 4+ claims independently corroborated with E3+ documentation)'],
    ['Independent Corroboration', 'Employer advisory minutes, national accreditation audits, and Graduate Outcomes Surveys'],
    ['Anti-Gaming Triangulation', 'Automated cross-examination verified against synthetic distortion & self-reporting bias'],
    ['Verification Root Hash', 'sha256:9c8d7e6f5a4b3c2d1e0f9a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b9c8d · Frozen Run'],
  ];
  let cey = y + 28;
  certDetails.forEach(([lbl, val]) => {
    d.fillColor(PALETTE.MUTED).fontSize(7.0).font('Helvetica-Bold').text(lbl, 52, cey, { width: 155 });
    d.fillColor(PALETTE.CHARCOAL).fontSize(7.0).font('Helvetica').text(val, 210, cey, { width: 335 });
    cey += 16;
  });

  // PAGE 4: SAMPLE CLOSING PAGE
  builder.drawSampleClosingPage(ECRI_DEMO_ASSESSMENT.methodologyVersion);

  const { outStream } = resolveStream(target, resStream);
  await builder.finalize(outStream);
}

// ============================================================================
// 5. REBUILD TRANSFORMATION ROADMAP (4 Pages)
// ============================================================================
export async function generateEcriTransformationRoadmap(target: any, resStream?: any): Promise<void> {
  const meta: ReportMeta = {
    ...canonicalMeta,
    productSubtitle: 'Strategic 3-Horizon Transformation Roadmap',
    reportId: 'RPT-ECRI-RDM-005',
  };
  const builder = new EcriVectorReportBuilder(meta, 4);
  const d = builder.doc;

  // PAGE 1: COVER
  builder.drawCoverPage();

  // PAGE 2: 3-HORIZON ARCHITECTURE & NOW (90 DAYS)
  builder.doc.addPage();
  let y = 46;
  y = builder.drawSectionTracker('HORIZON 1: NOW', 'Immediate Interventions (0–90 Days)', 'Critical capability upgrades and quick-win policy actions required in the first operating quarter.', y);

  const nowActs = ECRI_DEMO_ASSESSMENT.roadmap.filter((r) => r.horizon === 'NOW_90_DAYS');
  nowActs.forEach((act) => {
    d.roundedRect(40, y, 515, 54, 3.5).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
    d.rect(40, y, 3.5, 54).fill(act.priority === 'CRITICAL' ? PALETTE.ROSE : PALETTE.AMBER);
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(8.2).font('Helvetica-Bold').text(`${act.id} · ${act.dimensionName} [Priority: ${act.priority}]`, 50, y + 6);
    d.fillColor(PALETTE.CHARCOAL).fontSize(7.4).font('Helvetica').text(`Capability Gap: ${act.gap}\nImmediate Action: ${act.action}\nOwner: ${act.owner} | Target Horizon: ${act.reviewDate} | Domain Ref: ${act.dimensionCode}`, 50, y + 20, { width: 495, lineGap: 2.5 });
    y += 64;
  });
  y += 4;

  // Horizon 1 RACI Table
  d.fillColor(PALETTE.NAVY_TEXT).fontSize(9.5).font('Times-Bold').text('Horizon 1 RACI Executive Governance Table', 40, y);
  y += 13;

  d.rect(40, y, 515, 16).fill(PALETTE.LIGHT_BG);
  d.fillColor(PALETTE.MUTED).fontSize(6.8).font('Helvetica-Bold').text('ACTION CODE', 48, y + 4.5);
  d.text('RESPONSIBLE (R)', 140, y + 4.5);
  d.text('ACCOUNTABLE (A)', 250, y + 4.5);
  d.text('CONSULTED (C)', 360, y + 4.5);
  d.text('INFORMED (I)', 465, y + 4.5);
  y += 19;

  const raciRows = [
    { code: 'ACT-01 (WIL Policy)', r: 'Dean of WIL', a: 'DVC (Academic)', c: 'Faculty Deans', i: 'Academic Council' },
    { code: 'ACT-02 (Digital Badges)', r: 'Registrar', a: 'DVC (Academic)', c: 'Industry Advisory', i: 'Student Body' },
    { code: 'ACT-03 (Employer APIs)', r: 'Career Director', a: 'PVC (Industry)', c: 'Corporate Partners', i: 'Governing Board' },
  ];

  raciRows.forEach((rr) => {
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(7.5).font('Helvetica-Bold').text(rr.code, 48, y + 3.5);
    d.fillColor(PALETTE.CHARCOAL).fontSize(7.2).font('Helvetica').text(rr.r, 140, y + 3.5);
    d.fillColor(PALETTE.CHARCOAL).fontSize(7.2).font('Helvetica-Bold').text(rr.a, 250, y + 3.5);
    d.fillColor(PALETTE.CHARCOAL).fontSize(7.2).font('Helvetica').text(rr.c, 360, y + 3.5);
    d.fillColor(PALETTE.MUTED).fontSize(7.0).font('Helvetica').text(rr.i, 465, y + 3.5);
    d.rect(40, y + 17, 515, 0.4).fill(PALETTE.BORDER);
    y += 19.5;
  });
  y += 10;

  // Horizon 1 Leadership & Resource Allocation Panel (filling Page 2 down to bottom)
  d.roundedRect(40, y, 515, 105, 3.5).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
  d.rect(40, y, 3.5, 105).fill(PALETTE.NAVY_COVER);
  d.fillColor(PALETTE.NAVY_TEXT).fontSize(8.5).font('Times-Bold').text('HORIZON 1 RESOURCE ALLOCATION & QUICK-WIN GOVERNANCE', 52, y + 8);
  d.fillColor(PALETTE.CHARCOAL).fontSize(7.4).font('Helvetica').text(
    'Horizon 1 actions focus on immediate structural alignments that remove operational friction across faculties without requiring major core curriculum amendments. Executive sponsorship has been established under the Deputy Vice-Chancellor (Academic) and Pro Vice-Chancellor (Industry Engagement).\n\n' +
    'Key Capital Commitments: $250k initial allocation for central WIL placement management software and supervisory relief; formation of the Cross-Faculty Employability Council with monthly milestone reporting; and unified W3C Verifiable Credential taxonomy integration with institutional Student Information Systems.',
    52, y + 24, { width: 490, lineGap: 2.8 }
  );

  // PAGE 3: HORIZON 2 & 3 (3–24 MONTHS)
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('HORIZON 2 & 3', 'Integration & Longitudinal Transformation', 'Medium and long-term systemic transformations across curriculum co-design and lifelong alumni intelligence.', y);

  const laterActs = ECRI_DEMO_ASSESSMENT.roadmap.filter((r) => r.horizon !== 'NOW_90_DAYS');
  laterActs.forEach((act) => {
    d.roundedRect(40, y, 515, 54, 3.5).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
    d.rect(40, y, 3.5, 54).fill(PALETTE.TEAL);
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(8.2).font('Helvetica-Bold').text(`${act.id} · ${act.horizonLabel} — ${act.dimensionName}`, 50, y + 6);
    d.fillColor(PALETTE.CHARCOAL).fontSize(7.4).font('Helvetica').text(`Transformation Action: ${act.action}\nLead Executive: ${act.owner} | Measured Milestone: ${act.successMeasure}\nTarget Timeline: ${act.reviewDate} | Long-Term Strategic Focus: Longitudinal Institutional Capability`, 50, y + 20, { width: 495, lineGap: 2.5 });
    y += 64;
  });
  y += 4;

  // 24-Month Capability Maturity Projection Table across all 11 dimensions
  d.fillColor(PALETTE.NAVY_TEXT).fontSize(9.5).font('Times-Bold').text('24-Month Projected Capability Lift across Strategic Clusters', 40, y);
  y += 13;

  d.rect(40, y, 515, 16).fill(PALETTE.LIGHT_BG);
  d.fillColor(PALETTE.MUTED).fontSize(6.8).font('Helvetica-Bold').text('CAPABILITY CLUSTER', 48, y + 4.5);
  d.text('CURRENT BASELINE', 180, y + 4.5);
  d.text('HORIZON 2 (M12)', 285, y + 4.5);
  d.text('HORIZON 3 (M24)', 385, y + 4.5);
  d.text('LONG-TERM OUTCOME', 460, y + 4.5);
  y += 19;

  const projRows = [
    { clus: 'Curriculum & Co-Design (D01, D03)', cur: 'Score 79.5 (L4)', h2: 'Score 84.0 (L4)', h3: 'Score 88.0 (L5)', out: 'Sector Benchmark' },
    { clus: 'Practice & Placements (D04, D08)', cur: 'Score 68.0 (L3)', h2: 'Score 76.0 (L4)', h3: 'Score 84.0 (L5)', out: 'Universal WIL' },
    { clus: 'Digital & AI Readiness (D07)', cur: 'Score 79.0 (L4)', h2: 'Score 85.0 (L5)', h3: 'Score 91.0 (L5)', out: 'National Model' },
    { clus: 'Employment Outcomes (D10, D11)', cur: 'Score 73.5 (L4)', h2: 'Score 79.0 (L4)', h3: 'Score 86.0 (L5)', out: '>93% Placement' },
  ];

  projRows.forEach((pr) => {
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(7.5).font('Helvetica-Bold').text(pr.clus, 48, y + 3.5);
    d.fillColor(PALETTE.CHARCOAL).fontSize(7.2).font('Helvetica').text(pr.cur, 180, y + 3.5);
    d.fillColor(PALETTE.CHARCOAL).fontSize(7.2).font('Helvetica').text(pr.h2, 285, y + 3.5);
    d.fillColor(PALETTE.TEAL).fontSize(7.5).font('Helvetica-Bold').text(pr.h3, 385, y + 3.5);
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(7.2).font('Helvetica-Bold').text(pr.out, 460, y + 3.5);
    d.rect(40, y + 17, 515, 0.4).fill(PALETTE.BORDER);
    y += 19.5;
  });
  y += 10;

  // Longitudinal Transformation Impact Panel (filling Page 3 down to bottom)
  d.roundedRect(40, y, 515, 105, 3.5).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
  d.rect(40, y, 3.5, 105).fill(PALETTE.TEAL);
  d.fillColor(PALETTE.NAVY_TEXT).fontSize(8.5).font('Times-Bold').text('LONGITUDINAL TRANSFORMATION IMPACT & VALUE REALIZATION', 52, y + 8);
  d.fillColor(PALETTE.CHARCOAL).fontSize(7.4).font('Helvetica').text(
    'Medium and long-term milestones embed employability capability permanently into Institution culture and governance. By Horizon 3 (Month 24), Metropolitan Apex Institution projects achieving Level 5 Transformative maturity in 7 of 11 dimensions.\n\n' +
    'Projected Institutional Outcomes: Graduate full-time employment rate expansion from 89.2% to >93.5% within 6 months of graduation; 100% of undergraduate degree cohorts equipped with verified digital skill credentials; and active employer co-design embedded across all 14 faculties with real-time labor market API telemetry.',
    52, y + 24, { width: 490, lineGap: 2.8 }
  );

  // PAGE 4: SAMPLE CLOSING PAGE
  builder.drawSampleClosingPage(ECRI_DEMO_ASSESSMENT.methodologyVersion);

  const { outStream } = resolveStream(target, resStream);
  await builder.finalize(outStream);
}

// ============================================================================
// 6. BUILD TRANSFORMATION REPORT (9 Pages)
// ============================================================================
export async function generateEcriTransformationReport(target: any, resStream?: any): Promise<void> {
  const meta: ReportMeta = {
    ...canonicalMeta,
    productSubtitle: 'Institutional Transformation Report',
    reportId: 'RPT-ECRI-TRF-006',
  };
  const builder = new EcriVectorReportBuilder(meta, 9);
  const d = builder.doc;

  // PAGE 1: COVER
  builder.drawCoverPage();

  // PAGE 2: EXECUTIVE TRANSFORMATION SUMMARY & SYSTEMIC DELTA
  builder.doc.addPage();
  let y = 46;
  y = builder.drawSectionTracker('TRANSFORMATION EXECUTIVE SUMMARY', 'Executive Transformation Summary & Strategic Delta', 'Holistic overview of institutional employability modernization, diagnostic gaps, and multi-year trajectory.', y);

  builder.drawScoreCard(y, ECRI_DEMO_ASSESSMENT.overallScore, 'Baseline: Level 4 · Target: Level 5', 'Multi-Year Transformation Plan to achieve Top 5% Sector Leadership across all 11 Dimensions.');
  y += 72;

  d.fillColor(PALETTE.NAVY_TEXT).fontSize(9).font('Times-Bold').text('Strategic Transformation Mandate', 40, y);
  y += 10;
  d.fillColor(PALETTE.CHARCOAL).fontSize(7).font('Helvetica').text(
    'Metropolitan Apex Institution has initiated an institution-wide transformation programme to transition its employability capability from established practice (Level 4) to sector-defining adaptive leadership (Level 5). The transformation addresses core friction points identified in the baseline diagnostic: practice-based learning capacity (D04), verifiable digital credential signalling (D08), and longitudinal outcome telemetry (D10).',
    40, y, { width: 515, lineGap: 1.6 }
  );
  y += 40;

  // 4 Core Transformation Pillars
  const tpW = (515 - 8) / 2;
  const pillars = [
    { title: 'PRACTICE CAPACITY EXPANSION (D04)', text: 'Centralize WIL placement administration, fund supervisory faculty relief, and guarantee internship access for 100% of students.' },
    { title: 'W3C DIGITAL CREDENTIALS (D08)', text: 'Deploy campus-wide verifiable digital skill badging directly linked to assessed coursework and industry capstones.' },
    { title: 'REAL-TIME LABOR MARKET APIS (D01)', text: 'Ingest live employer job brief analytics directly into academic curriculum committees for agile biennial syllabi updates.' },
    { title: 'LONGITUDINAL TELEMETRY (D10, D11)', text: 'Automate graduate tracking at 6, 24, and 60 months with tax/registry matching to eliminate underemployment blind spots.' },
  ];
  pillars.forEach((p, i) => {
    const px = 40 + (i % 2) * (tpW + 8);
    const py = y + Math.floor(i / 2) * 58;
    d.roundedRect(px, py, tpW, 52, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
    d.rect(px, py, 3, 52).fill(PALETTE.TEAL);
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(7.2).font('Helvetica-Bold').text(p.title, px + 8, py + 6);
    d.fillColor(PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(p.text, px + 8, py + 18, { width: tpW - 14, lineGap: 1.2 });
  });
  y += 124;

  // Leadership Endorsement Panel (filling Page 2 down to bottom)
  d.roundedRect(40, y, 515, 68, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
  d.rect(40, y, 3, 68).fill(PALETTE.NAVY_COVER);
  d.fillColor(PALETTE.NAVY_TEXT).fontSize(7.5).font('Times-Bold').text('EXECUTIVE SPONSORSHIP & CHANGE GOVERNANCE CHARTER', 48, y + 6);
  d.fillColor(PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(
    'The Transformation Programme is formally chartered under executive leadership. The Pro Vice-Chancellor (Academic Innovation) serves as Senior Responsible Owner (SRO), supported by an executive steering committee comprising all 14 Faculty Deans, Chief Information Officer, and Chair of the Employer Advisory Board. Quarterly performance audits are linked to executive performance compacts.',
    48, y + 18, { width: 495, lineGap: 1.6 }
  );

  // PAGE 3: 11-DIMENSION CAPABILITY & MATURITY DELTA MATRIX
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('MATURITY DELTA', '11-Dimension Capability & Maturity Delta Matrix', 'Diagnostic gap analysis, target maturity states, and transformation velocity across all eleven dimensions.', y);

  d.rect(40, y, 515, 12).fill(PALETTE.LIGHT_BG);
  d.fillColor(PALETTE.MUTED).fontSize(5.8).font('Helvetica-Bold').text('CODE', 45, y + 3);
  d.text('DIMENSION', 80, y + 3);
  d.text('BASELINE', 240, y + 3);
  d.text('TARGET', 290, y + 3);
  d.text('GAP', 340, y + 3);
  d.text('HORIZON', 380, y + 3);
  d.text('PRIORITY', 440, y + 3);
  d.text('LEAD OWNER', 485, y + 3);
  y += 13.5;

  const deltaRows = [
    { code: 'D01', name: 'Employer Demand Intelligence', base: '78.0 (L4)', tgt: '85.0 (L5)', gap: '+1', hor: 'Horizon 2', pri: 'HIGH', lead: 'PVC (Industry)' },
    { code: 'D02', name: 'Institutional Strategy & Governance', base: '72.0 (L4)', tgt: '80.0 (L4)', gap: '0', hor: 'Horizon 1', pri: 'MEDIUM', lead: 'DVC (Academic)' },
    { code: 'D03', name: 'Industry-Aligned Curriculum', base: '81.0 (L4)', tgt: '88.0 (L5)', gap: '+1', hor: 'Horizon 2', pri: 'HIGH', lead: 'Faculty Deans' },
    { code: 'D04', name: 'Experiential Practice & Learning', base: '67.0 (L3)', tgt: '80.0 (L4)', gap: '+1', hor: 'Horizon 1', pri: 'CRITICAL', lead: 'Dean of WIL' },
    { code: 'D05', name: 'Pedagogical Agility & Delivery', base: '75.0 (L4)', tgt: '82.0 (L5)', gap: '+1', hor: 'Horizon 2', pri: 'MEDIUM', lead: 'Teaching Director' },
    { code: 'D06', name: 'Faculty Capability & Practice', base: '71.0 (L4)', tgt: '78.0 (L4)', gap: '0', hor: 'Horizon 1', pri: 'MEDIUM', lead: 'Human Resources' },
    { code: 'D07', name: 'Digital & AI-Era Readiness', base: '79.0 (L4)', tgt: '88.0 (L5)', gap: '+1', hor: 'Horizon 2', pri: 'HIGH', lead: 'CIO & AI Taskforce' },
    { code: 'D08', name: 'Capability Signalling & Portfolios', base: '69.0 (L3)', tgt: '82.0 (L4)', gap: '+1', hor: 'Horizon 1', pri: 'CRITICAL', lead: 'Registrar' },
    { code: 'D09', name: 'Employer Engagement & Ecosystems', base: '77.0 (L4)', tgt: '85.0 (L5)', gap: '+1', hor: 'Horizon 2', pri: 'HIGH', lead: 'Career Director' },
    { code: 'D10', name: 'Employment Outcome Quality', base: '73.0 (L4)', tgt: '82.0 (L5)', gap: '+1', hor: 'Horizon 3', pri: 'HIGH', lead: 'Alumni Director' },
    { code: 'D11', name: 'Lifelong Career Mobility & Alumni', base: '74.0 (L4)', tgt: '84.0 (L5)', gap: '+1', hor: 'Horizon 3', pri: 'MEDIUM', lead: 'Alumni Director' },
  ];

  deltaRows.forEach((row) => {
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(6.8).font('Helvetica-Bold').text(row.code, 45, y + 1.5);
    d.fillColor(PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(row.name, 80, y + 1.5, { width: 155, lineBreak: false });
    d.fillColor(PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(row.base, 240, y + 1.5);
    d.fillColor(PALETTE.TEAL).fontSize(6.8).font('Helvetica-Bold').text(row.tgt, 290, y + 1.5);
    d.fillColor(row.gap === '0' ? PALETTE.MUTED : PALETTE.AMBER).fontSize(6.8).font('Helvetica-Bold').text(row.gap, 340, y + 1.5);
    d.fillColor(PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(row.hor, 380, y + 1.5);
    d.fillColor(row.pri === 'CRITICAL' ? PALETTE.ROSE : row.pri === 'HIGH' ? PALETTE.AMBER : PALETTE.TEAL).fontSize(6.5).font('Helvetica-Bold').text(row.pri, 440, y + 1.5);
    d.fillColor(PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(row.lead, 485, y + 1.5);
    d.rect(40, y + 11.5, 515, 0.4).fill(PALETTE.BORDER);
    y += 12.5;
  });
  y += 10;

  // Capital Allocation Summary Box (filling Page 3 down to bottom)
  d.roundedRect(40, y, 515, 68, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
  d.rect(40, y, 3, 68).fill(PALETTE.NAVY_COVER);
  d.fillColor(PALETTE.NAVY_TEXT).fontSize(7.5).font('Times-Bold').text('STRATEGIC CAPITAL ALLOCATION & RESOURCING MATRIX', 48, y + 6);
  d.fillColor(PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(
    'Total Transformation Budget: $1.30M over 24 months. Horizon 1 commits $250k for central placement management systems and faculty supervisory allowances. Horizon 2 commits $450k for verifiable credential taxonomy and employer API pipelines. Horizon 3 commits $600k for longitudinal graduate telemetry and alumni career network platforms. Return on investment is measured through verified graduate premium and student recruitment lift.',
    48, y + 18, { width: 495, lineGap: 1.6 }
  );

  // PAGES 4–6: DETAILED 3-HORIZON PLANS
  // Page 4: Horizon 1 Detailed Intervention Plan (0-90 Days)
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('HORIZON 1 DEPLOYMENT', 'Horizon 1 Detailed Action Plan (0–90 Days)', 'Immediate high-priority structural interventions, quick wins, and governance activations.', y);
  ECRI_DEMO_ASSESSMENT.roadmap.filter(r => r.horizon === 'NOW_90_DAYS').concat(ECRI_DEMO_ASSESSMENT.roadmap.slice(0, 1)).forEach((act) => {
    d.roundedRect(40, y, 515, 52, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
    d.rect(40, y, 3, 52).fill(act.priority === 'CRITICAL' ? PALETTE.ROSE : PALETTE.AMBER);
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(7.5).font('Helvetica-Bold').text(`${act.id} · ${act.dimensionName} [Priority: ${act.priority}]`, 50, y + 5);
    d.fillColor(PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(`Core Intervention: ${act.action}\nOwner: ${act.owner} | Target Completion: ${act.reviewDate}\nKey Success Metric: ${act.successMeasure}\nEvidentiary Artifact Deliverable: Formally documented policy and system telemetry log.`, 50, y + 16, { width: 495, lineGap: 1.2 });
    y += 58;
  });
  y += 10;
  d.roundedRect(40, y, 515, 78, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
  d.rect(40, y, 3, 78).fill(PALETTE.NAVY_COVER);
  d.fillColor(PALETTE.NAVY_TEXT).fontSize(8).font('Times-Bold').text('HORIZON 1 OPERATIONAL EXECUTION & QUICK-WIN TARGETS', 52, y + 6);
  d.fillColor(PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(
    'Horizon 1 establishes institutional readiness by unblocking supervisory faculty constraints and formalizing Institution-wide digital portfolio pilots. Executive sign-off gates are established at Day 30, Day 60, and Day 90. Progress reporting is directly linked to the Vice-Chancellor\'s weekly executive dashboard.',
    52, y + 20, { width: 490, lineGap: 1.6 }
  );

  // Page 5: Horizon 2 Curriculum & Structural Integration (3-12 Months)
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('HORIZON 2 INTEGRATION', 'Horizon 2 Curriculum & Structural Integration (3–12 Months)', 'Deep academic reforms, mandatory employer co-design, and universal digital badging deployment.', y);
  ECRI_DEMO_ASSESSMENT.roadmap.filter(r => r.horizon !== 'NOW_90_DAYS').slice(0, 3).forEach((act) => {
    d.roundedRect(40, y, 515, 52, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
    d.rect(40, y, 3, 52).fill(PALETTE.TEAL);
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(7.5).font('Helvetica-Bold').text(`${act.id} · ${act.horizonLabel} — ${act.dimensionName}`, 50, y + 5);
    d.fillColor(PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(`Transformation Objective: ${act.action}\nLead Accountability: ${act.owner} | Review Horizon: ${act.reviewDate}\nVerified Deliverable: ${act.successMeasure}\nInstitutional Scope: 14 Academic Faculties, 142 Degree Programmes.`, 50, y + 16, { width: 495, lineGap: 1.2 });
    y += 58;
  });
  y += 10;
  d.roundedRect(40, y, 515, 78, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
  d.rect(40, y, 3, 78).fill(PALETTE.TEAL);
  d.fillColor(PALETTE.NAVY_TEXT).fontSize(8).font('Times-Bold').text('HORIZON 2 CURRICULUM REFORM & INDUSTRY CO-DESIGN ACCELERATION', 52, y + 6);
  d.fillColor(PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(
    'Horizon 2 expands employer co-design across all academic departments. Every undergraduate curriculum must integrate at least two live employer briefs per year. Verifiable W3C micro-credentials are embedded into degree transcripts, ensuring students graduate with cryptographically verifiable skill proofs.',
    52, y + 20, { width: 490, lineGap: 1.6 }
  );

  // Page 6: Horizon 3 Longitudinal Sector Leadership (12-24 Months)
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('HORIZON 3 LEADERSHIP', 'Horizon 3 Longitudinal Sector Leadership (12–24 Months)', 'Automated labor-market telemetry, lifelong alumni mobility, and continuous self-healing curricula.', y);
  ECRI_DEMO_ASSESSMENT.roadmap.slice(1, 4).forEach((act) => {
    d.roundedRect(40, y, 515, 52, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
    d.rect(40, y, 3, 52).fill(PALETTE.NAVY_COVER);
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(7.5).font('Helvetica-Bold').text(`LONGITUDINAL MILESTONE · ${act.dimensionName}`, 50, y + 5);
    d.fillColor(PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(`Sector Benchmark Strategy: Full operationalization of ${act.action}\nGovernance Oversight: ${act.owner} | Target Evaluation: Month 24\nAnticipated Sector Lift: Position in top 5% of national employability index with >93.5% graduate outcomes.`, 50, y + 16, { width: 495, lineGap: 1.2 });
    y += 58;
  });
  y += 10;
  d.roundedRect(40, y, 515, 78, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
  d.rect(40, y, 3, 78).fill(PALETTE.NAVY_COVER);
  d.fillColor(PALETTE.NAVY_TEXT).fontSize(8).font('Times-Bold').text('HORIZON 3 LIFELONG MOBILITY & CONTINUOUS TELEMETRY PLATFORM', 52, y + 6);
  d.fillColor(PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(
    'Horizon 3 establishes permanent institutional infrastructure. The Institution\'s curriculum intelligence system operates on continuous closed-loop feedback: graduate hiring trends and employer satisfaction scores automatically trigger syllabus revision recommendations, ensuring permanent curriculum relevance.',
    52, y + 20, { width: 490, lineGap: 1.6 }
  );

  // PAGE 7: CROSS-FACULTY TRANSFORMATION CAPACITY & RESOURCE ALLOCATION
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('FACULTY CAPACITY', 'Cross-Faculty Transformation Capacity Matrix', 'Evaluation of transformation readiness, supervisory workloads, and capital distribution across faculties.', y);

  d.rect(40, y, 515, 16).fill(PALETTE.LIGHT_BG);
  d.fillColor(PALETTE.MUTED).fontSize(6.8).font('Helvetica-Bold').text('FACULTY CLUSTER', 48, y + 4.5);
  d.text('READINESS', 180, y + 4.5);
  d.text('WIL CAPACITY', 265, y + 4.5);
  d.text('CAPITAL SHARE', 365, y + 4.5);
  d.text('FACULTY SRO', 455, y + 4.5);
  y += 19;

  const facRows = [
    { fac: 'Engineering & Technology', r: 'High (88%)', wil: 'Guaranteed (98%)', cap: '$320,000 (25%)', sro: 'Prof. J. Vance' },
    { fac: 'Business, Economics & Law', r: 'High (84%)', wil: 'Established (92%)', cap: '$280,000 (22%)', sro: 'Prof. M. Sterling' },
    { fac: 'Health, Nursing & Medical', r: 'Integrated (91%)', wil: 'Mandatory Clinical', cap: '$260,000 (20%)', sro: 'Dr. C. Rhodes' },
    { fac: 'Humanities & Social Sciences', r: 'Emerging (64%)', wil: 'Scaling Phase (62%)', cap: '$240,000 (18%)', sro: 'Prof. E. Kelly' },
    { fac: 'Science, Math & Computing', r: 'Established (82%)', wil: 'Expanding (85%)', cap: '$200,000 (15%)', sro: 'Prof. A. Chen' },
  ];

  facRows.forEach((fr) => {
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(7.5).font('Helvetica-Bold').text(fr.fac, 48, y + 3.5);
    d.fillColor(PALETTE.CHARCOAL).fontSize(7.2).font('Helvetica').text(fr.r, 180, y + 3.5);
    d.fillColor(PALETTE.CHARCOAL).fontSize(7.2).font('Helvetica').text(fr.wil, 265, y + 3.5);
    d.fillColor(PALETTE.TEAL).fontSize(7.5).font('Helvetica-Bold').text(fr.cap, 365, y + 3.5);
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(7.2).font('Helvetica-Bold').text(fr.sro, 455, y + 3.5);
    d.rect(40, y + 17, 515, 0.4).fill(PALETTE.BORDER);
    y += 19.5;
  });
  y += 10;

  // Workload Allocation & Supervisory Relief Protocol
  d.roundedRect(40, y, 515, 105, 3.5).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
  d.rect(40, y, 3.5, 105).fill(PALETTE.NAVY_COVER);
  d.fillColor(PALETTE.NAVY_TEXT).fontSize(8.5).font('Times-Bold').text('FACULTY WORKLOAD ALLOCATION & SUPERVISORY RELIEF PROTOCOL', 52, y + 8);
  d.fillColor(PALETTE.CHARCOAL).fontSize(7.4).font('Helvetica').text(
    'A central policy amendment formalizes supervisory workload credits across all academic appointments. Academic staff supervising live employer projects and industry placements receive 15% dedicated workload credit. Adjunct industry co-instructors are paired with permanent faculty, reducing administrative burden while expanding authentic employer problem briefs across all participating disciplines.',
    52, y + 24, { width: 490, lineGap: 2.8 }
  );

  // PAGE 8: RISK MANAGEMENT, CHANGE GOVERNANCE & STEERING PROTOCOLS
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('RISK & GOVERNANCE', 'Risk Management & Change Steering Protocols', 'Comprehensive institutional risk register, mitigation protocols, and Academic Council gates.', y);

  d.rect(40, y, 515, 16).fill(PALETTE.LIGHT_BG);
  d.fillColor(PALETTE.MUTED).fontSize(6.8).font('Helvetica-Bold').text('RISK CATEGORY', 48, y + 4.5);
  d.text('IDENTIFIED THREAT', 150, y + 4.5);
  d.text('SEVERITY', 300, y + 4.5);
  d.text('MITIGATION CONTROLS', 365, y + 4.5);
  d.text('STATUS', 475, y + 4.5);
  y += 19;

  const riskRows = [
    { cat: 'Workload Fatigue', threat: 'Faculty burnout from new placement duties', sev: 'HIGH', mit: '15% Workload Credit & Teaching Relief', st: 'Mitigated' },
    { cat: 'Employer Churn', threat: 'Corporate partners withdraw live briefs', sev: 'MEDIUM', mit: 'Multi-year MOUs & Corporate Advisory Board', st: 'Monitored' },
    { cat: 'Technical Debt', threat: 'Digital badging platform integration delays', sev: 'HIGH', mit: 'Cloud-hosted W3C turnkey solution deployed', st: 'Controlled' },
    { cat: 'Disciplinary Equity', threat: 'Humanities students lag STEM in placements', sev: 'CRITICAL', mit: 'Dedicated Humanities Industry Liaison Unit', st: 'Active' },
  ];

  riskRows.forEach((rr) => {
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(7.5).font('Helvetica-Bold').text(rr.cat, 48, y + 3.5);
    d.fillColor(PALETTE.CHARCOAL).fontSize(7.2).font('Helvetica').text(rr.threat, 150, y + 3.5);
    d.fillColor(rr.sev === 'CRITICAL' ? PALETTE.ROSE : rr.sev === 'HIGH' ? PALETTE.AMBER : PALETTE.TEAL).fontSize(7.2).font('Helvetica-Bold').text(rr.sev, 300, y + 3.5);
    d.fillColor(PALETTE.CHARCOAL).fontSize(7.2).font('Helvetica').text(rr.mit, 365, y + 3.5);
    d.fillColor(PALETTE.TEAL).fontSize(7.4).font('Helvetica-Bold').text(rr.st, 475, y + 3.5);
    d.rect(40, y + 17, 515, 0.4).fill(PALETTE.BORDER);
    y += 19.5;
  });
  y += 10;

  // Change Governance & Review Cadence Box (filling Page 8 down to bottom)
  d.roundedRect(40, y, 515, 105, 3.5).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
  d.rect(40, y, 3.5, 105).fill(PALETTE.NAVY_COVER);
  d.fillColor(PALETTE.NAVY_TEXT).fontSize(8.5).font('Times-Bold').text('CHANGE GOVERNANCE ARCHITECTURE & REVIEW CADENCE', 52, y + 8);
  d.fillColor(PALETTE.CHARCOAL).fontSize(7.4).font('Helvetica').text(
    'Formal change steering operates at three tiers: (1) Bi-weekly Implementation Working Group addressing operational hurdles; (2) Monthly Executive Transformation Board reviewing milestone delivery and capital disbursements; and (3) Biannual Academic Council Assurance Gate ratifying formal score advances. All progress is audited independently under ECRI continuous telemetry protocols.',
    52, y + 24, { width: 490, lineGap: 2.8 }
  );

  // PAGE 9: SAMPLE CLOSING PAGE
  builder.drawSampleClosingPage(ECRI_DEMO_ASSESSMENT.methodologyVersion);

  const { outStream } = resolveStream(target, resStream);
  await builder.finalize(outStream);
}

// ============================================================================
// 7. BUILD PARENT INTERPRETATION REPORT (7 Pages)
// ============================================================================
export async function generateEcriParentReport(target: any, resStream?: any): Promise<void> {
  const meta: ReportMeta = {
    ...canonicalMeta,
    productSubtitle: 'Parent Interpretation Report',
    reportId: 'RPT-ECRI-PAR-007',
  };
  const builder = new EcriVectorReportBuilder(meta, 7);
  const d = builder.doc;

  // PAGE 1: COVER
  builder.drawCoverPage();

  // PAGE 2: EXECUTIVE SUMMARY FOR FAMILIES & HOW TO READ
  builder.doc.addPage();
  let y = 46;
  y = builder.drawSectionTracker('PARENT PERSPECTIVE', 'What This Assessment Means for Students & Families', 'An accessible, evidence-based guide to learning quality, career preparation, student safety and future opportunities.', y);

  builder.drawScoreCard(y, ECRI_DEMO_ASSESSMENT.overallScore, 'Level 4 · Established & Scaling Career Support', 'Comprehensive institutional employability capability across all 14 academic faculties.');
  y += 72;

  d.fillColor(PALETTE.NAVY_TEXT).fontSize(9).font('Times-Bold').text('Core Takeaways for Families', 40, y);
  y += 10;
  d.fillColor(PALETTE.CHARCOAL).fontSize(7).font('Helvetica').text(
    'As parents and families supporting Institution students, understanding how well an institution prepares graduates for the workforce is critical. This independent ECRI assessment evaluates Metropolitan Apex Institution not on marketing promises, but on verified educational practices, student support systems, and audited graduate employment outcomes.',
    40, y, { width: 515, lineGap: 1.6 }
  );
  y += 36;

  // 4 Parent Highlight Cards
  const phW = (515 - 8) / 2;
  const parentHighlights = [
    { title: 'ACADEMIC RELEVANCE', text: '84% of degree programmes are co-designed with leading employers, ensuring course content teaches modern industry skills.' },
    { title: 'GUARANTEED WORK EXPERIENCE', text: 'Active work-integrated learning policies ensure students access verified internships, clinicals, and capstone client projects.' },
    { title: 'AI & DIGITAL PREPARATION', text: 'Universal AI literacy credential trains students to ethically use AI tools without sacrificing independent critical thinking.' },
    { title: 'PROVEN CAREER RESULTS', text: '89.2% full-time graduate employment at 6 months with verified +14.8% starting salary premiums in high-demand fields.' },
  ];
  parentHighlights.forEach((p, i) => {
    const px = 40 + (i % 2) * (phW + 8);
    const py = y + Math.floor(i / 2) * 54;
    d.roundedRect(px, py, phW, 48, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
    d.rect(px, py, 3, 48).fill(PALETTE.TEAL);
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(7.2).font('Helvetica-Bold').text(p.title, px + 8, py + 6);
    d.fillColor(PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(p.text, px + 8, py + 18, { width: phW - 14, lineGap: 1.2 });
  });
  y += 116;

  // Family Assurance Callout (filling Page 2 down to bottom)
  d.roundedRect(40, y, 515, 68, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
  d.rect(40, y, 3, 68).fill(PALETTE.NAVY_COVER);
  d.fillColor(PALETTE.NAVY_TEXT).fontSize(7.5).font('Times-Bold').text('HOW FAMILIES SHOULD INTERPRET THIS AUDIT', 48, y + 6);
  d.fillColor(PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(
    'This report is a diagnostic evaluation of institutional capability, not an individual guarantee of job placement. It shows that the Institution provides robust career foundations and employer networks. Families should encourage students to actively participate in internships, mentorship programs, and career center workshops from their very first year.',
    48, y + 18, { width: 495, lineGap: 1.6 }
  );

  // PAGE 3: 11-DIMENSION PARENT GUIDE
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('ACADEMIC QUALITY', '11 Dimensions of Career Preparation Explained for Families', 'How each assessed dimension directly impacts your student’s Institution journey, learning experience, and career trajectory.', y);

  d.rect(40, y, 515, 12).fill(PALETTE.LIGHT_BG);
  d.fillColor(PALETTE.MUTED).fontSize(5.8).font('Helvetica-Bold').text('DIMENSION', 45, y + 3);
  d.text('WHAT IT MEANS FOR YOUR STUDENT', 180, y + 3);
  d.text('SCORE', 420, y + 3);
  d.text('STATUS', 475, y + 3);
  y += 13.5;

  const parentDimRows = [
    { d: 'D01 Demand Intelligence', exp: 'Curriculum matches real job market demand and emerging industries', sc: '78.0', st: 'Strong' },
    { d: 'D02 Strategy & Governance', exp: 'Institution leadership commits permanent resources to career support', sc: '72.0', st: 'Established' },
    { d: 'D03 Industry Curriculum', exp: 'Courses feature live employer briefs and practical real-world problems', sc: '81.0', st: 'Premier' },
    { d: 'D04 Practice & Placements', exp: 'Structured internships and co-ops with faculty supervision', sc: '67.0', st: 'Scaling' },
    { d: 'D05 Teaching & Delivery', exp: 'Modern, interactive teaching methods replacing passive lectures', sc: '75.0', st: 'Established' },
    { d: 'D06 Faculty Practice', exp: 'Professors with verified industry experience and active professional ties', sc: '71.0', st: 'Established' },
    { d: 'D07 Digital & AI Readiness', exp: 'Campus-wide training in AI tools, digital workflows, and data literacy', sc: '79.0', st: 'Premier' },
    { d: 'D08 Verified Portfolios', exp: 'Students build tangible evidence of skills rather than just report cards', sc: '69.0', st: 'Scaling' },
    { d: 'D09 Employer Ecosystems', exp: 'Direct on-campus recruitment by 450+ verified corporate partners', sc: '77.0', st: 'Strong' },
    { d: 'D10 Employment Quality', exp: 'High graduate employment velocity with audited starting salary premiums', sc: '73.0', st: 'Established' },
    { d: 'D11 Lifelong Mobility', exp: 'Alumni career support, mentoring, and continuous post-grad education', sc: '74.0', st: 'Established' },
  ];

  parentDimRows.forEach((r) => {
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(6.8).font('Helvetica-Bold').text(r.d, 45, y + 1.5);
    d.fillColor(PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(r.exp, 180, y + 1.5, { width: 230, lineBreak: false });
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(6.8).font('Helvetica-Bold').text(r.sc, 420, y + 1.5);
    d.fillColor(PALETTE.TEAL).fontSize(6.5).font('Helvetica-Bold').text(r.st, 475, y + 1.5);
    d.rect(40, y + 11.5, 515, 0.4).fill(PALETTE.BORDER);
    y += 12.5;
  });
  y += 10;

  // Family Advice Box (filling Page 3 down to bottom)
  d.roundedRect(40, y, 515, 68, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
  d.rect(40, y, 3, 68).fill(PALETTE.NAVY_COVER);
  d.fillColor(PALETTE.NAVY_TEXT).fontSize(7.5).font('Times-Bold').text('FAMILY ADVISORY NOTE ON BALANCED STUDENT DEVELOPMENT', 48, y + 6);
  d.fillColor(PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(
    'While academic GPA remains foundational, employers increasingly prioritize verified capabilities (D08) and experiential problem-solving (D04). Metropolitan Apex Institution provides structured avenues for both. We advise families to ensure students maintain a balance between coursework excellence and co-curricular industry engagement.',
    48, y + 18, { width: 495, lineGap: 1.6 }
  );

  // PAGE 4: WORK EXPERIENCE, INTERNSHIPS & STUDENT SAFETY
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('WORK EXPERIENCE', 'Work-Integrated Learning, Internships & Student Safety', 'Detailed standards governing workplace safety, academic credit, stipends, and supervisory mentorship.', y);

  const wilPoints = [
    { title: 'FORMAL INTERNSHIP AGREEMENTS', text: 'Every internship operates under a three-way agreement signed by the Institution, the employer, and the student, guaranteeing clear learning objectives and fair treatment.' },
    { title: 'STIPEND & COMPENSATION PROTECTION', text: 'The Institution mandates minimum stipend thresholds for corporate internships and provides bursary support for approved non-profit or research placements.' },
    { title: 'ACADEMIC WORKLOAD CREDIT', text: 'Internships and major industry projects are credit-bearing, integrating seamlessly into degree progression without delaying graduation timelines.' },
    { title: 'FACULTY SUPERVISION & WELLBEING CHECKS', text: 'Each student is assigned a dedicated faculty supervisor who conducts regular check-ins and mid-placement audits to ensure student wellbeing and safety.' },
  ];
  wilPoints.forEach((w) => {
    d.roundedRect(40, y, 515, 42, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
    d.rect(40, y, 3, 42).fill(PALETTE.TEAL);
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(7.5).font('Helvetica-Bold').text(w.title, 48, y + 5);
    d.fillColor(PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(w.text, 48, y + 17, { width: 495, lineGap: 1.2 });
    y += 48;
  });
  y += 10;
  d.roundedRect(40, y, 515, 78, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
  d.rect(40, y, 3, 78).fill(PALETTE.NAVY_COVER);
  d.fillColor(PALETTE.NAVY_TEXT).fontSize(8).font('Times-Bold').text('STUDENT SAFETY, INSURANCE & ZERO-EXPLOITATION GUARANTEE', 52, y + 6);
  d.fillColor(PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(
    'Metropolitan Apex Institution enforces strict zero-exploitation guidelines. All host organizations undergo legal vetting and workplace safety certification. The Institution carries comprehensive third-party liability insurance for all enrolled students during approved domestic and international internships. Dedicated grievance channels are active 24/7.',
    52, y + 20, { width: 490, lineGap: 1.6 }
  );

  // PAGE 5: GRADUATE EMPLOYMENT OUTCOMES & CAREER ROI
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('CAREER OUTCOMES', 'Graduate Employment Outcomes & Return on Education', 'Verified employment statistics, starting salaries, top hiring sectors, and graduate career progression.', y);

  const kpiFam = [
    { label: 'EMPLOYMENT AT 6 MO', val: '89.2%', sub: 'Full-Time Professional Roles' },
    { label: 'SALARY PREMIUM', val: '+14.8%', sub: 'Above National Benchmark' },
    { label: 'STUDENT SATISFACTION', val: '91.4%', sub: 'Career Services Rating' },
    { label: 'ALUMNI ENGAGEMENT', val: '450+', sub: 'Active Mentoring Leaders' },
  ];
  const fkW = (515 - 3 * 8) / 4;
  kpiFam.forEach((k, i) => {
    const kx = 40 + i * (fkW + 8);
    d.roundedRect(kx, y, fkW, 42, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
    d.fillColor(PALETTE.MUTED).fontSize(5.5).font('Helvetica-Bold').text(k.label, kx + 6, y + 5);
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(12).font('Times-Bold').text(k.val, kx + 6, y + 14);
    d.fillColor(PALETTE.CHARCOAL).fontSize(5.8).font('Helvetica').text(k.sub, kx + 6, y + 29);
  });
  y += 50;

  d.fillColor(PALETTE.NAVY_TEXT).fontSize(9).font('Times-Bold').text('Graduate Placement Distribution across Core Industry Sectors', 40, y);
  y += 10;
  const sectors = [
    { sec: 'Technology, Software & AI Engineering', pct: '28.5%', avg: '$72,000 Starting' },
    { sec: 'Banking, Financial Services & FinTech', pct: '22.0%', avg: '$68,500 Starting' },
    { sec: 'Healthcare, Biomedical & Clinical Services', pct: '18.4%', avg: '$66,000 Starting' },
    { sec: 'Consulting, Management & Professional Services', pct: '14.2%', avg: '$70,000 Starting' },
    { sec: 'Advanced Manufacturing, Energy & Infrastructure', pct: '11.5%', avg: '$65,000 Starting' },
  ];
  sectors.forEach((s) => {
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(6.8).font('Helvetica-Bold').text(s.sec, 45, y + 2);
    d.fillColor(PALETTE.TEAL).fontSize(6.8).font('Helvetica-Bold').text(s.pct, 320, y + 2);
    d.fillColor(PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(s.avg, 420, y + 2);
    d.rect(40, y + 12, 515, 0.4).fill(PALETTE.BORDER);
    y += 14;
  });
  y += 10;

  d.roundedRect(40, y, 515, 78, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
  d.rect(40, y, 3, 78).fill(PALETTE.NAVY_COVER);
  d.fillColor(PALETTE.NAVY_TEXT).fontSize(8).font('Times-Bold').text('TRANSPARENCY IN EMPLOYMENT DATA & OUTCOME TRACKING', 52, y + 6);
  d.fillColor(PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(
    'Metropolitan Apex Institution adheres to strict reporting standards. Employment figures exclude unpaid internships and voluntary gap years, representing only bona fide professional roles. All figures are corroborated through annual Graduate Outcomes Surveys and tax registry matches, providing families with verifiable peace of mind regarding educational ROI.',
    52, y + 20, { width: 490, lineGap: 1.6 }
  );

  // PAGE 6: QUESTIONS FOR FAMILIES TO ASK
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('FAMILY CHECKLIST', 'Practical Questions for Families to Ask the Institution', 'Empowering parents during open days, advisor meetings, and department consultations.', y);

  const familyQuestions = [
    { q: '1. What proportion of students in my child’s specific major complete a credit-bearing internship?', a: 'Ask for department-specific data. Metropolitan Apex averages >85% across all schools.' },
    { q: '2. Are industry problem briefs built directly into mandatory coursework?', a: 'Verify whether practical employer projects are universal or only available to top-performing honors cohorts.' },
    { q: '3. What specific AI tools and ethical digital guidelines are taught in the classroom?', a: 'Look for structured digital literacy credentials that prepare students for modern workplace technology.' },
    { q: '4. How does the career advisory team support students who struggle to secure placements?', a: 'Ensure dedicated career coaching, interview clinics, and central matching services are freely accessible.' },
    { q: '5. What evidence does the Institution provide to prove its starting salary claims?', a: 'Ensure salary data is independently corroborated through graduate surveys and statutory registries.' },
  ];
  familyQuestions.forEach((fq) => {
    d.roundedRect(40, y, 515, 42, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
    d.rect(40, y, 3, 42).fill(PALETTE.TEAL);
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(7.2).font('Helvetica-Bold').text(fq.q, 48, y + 5);
    d.fillColor(PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(`What to look for: ${fq.a}`, 48, y + 17, { width: 495, lineGap: 1.2 });
    y += 48;
  });
  y += 10;
  d.roundedRect(40, y, 515, 78, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
  d.rect(40, y, 3, 78).fill(PALETTE.NAVY_COVER);
  d.fillColor(PALETTE.NAVY_TEXT).fontSize(8).font('Times-Bold').text('FAMILY PARTNERSHIP & CAREER CONVERSATIONS AT HOME', 52, y + 6);
  d.fillColor(PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(
    'Families play a crucial role in student confidence and career resilience. We encourage parents to review portfolio projects with their students each semester. Celebrate co-curricular milestones, encourage students to seek faculty research apprenticeships early, and connect with campus alumni mentoring networks during the second and third years.',
    52, y + 20, { width: 490, lineGap: 1.6 }
  );

  // PAGE 7: SAMPLE CLOSING PAGE
  builder.drawSampleClosingPage(ECRI_DEMO_ASSESSMENT.methodologyVersion);

  const { outStream } = resolveStream(target, resStream);
  await builder.finalize(outStream);
}

// ============================================================================
// 8. BUILD STUDENT INTERPRETATION REPORT (7 Pages)
// ============================================================================
export async function generateEcriStudentReport(target: any, resStream?: any): Promise<void> {
  const meta: ReportMeta = {
    ...canonicalMeta,
    productSubtitle: 'Student Interpretation Report',
    reportId: 'RPT-ECRI-STU-008',
  };
  const builder = new EcriVectorReportBuilder(meta, 7);
  const d = builder.doc;

  // PAGE 1: COVER
  builder.drawCoverPage();

  // PAGE 2: STUDENT EXECUTIVE SUMMARY & IMMEDIATE ADVANTAGES
  builder.doc.addPage();
  let y = 46;
  y = builder.drawSectionTracker('STUDENT ACTION GUIDE', 'What This Assessment Means for Your Skills & Career', 'A practical roadmap for students to maximize Institution resources, internships, digital credentials and employer networks.', y);

  builder.drawScoreCard(y, ECRI_DEMO_ASSESSMENT.overallScore, 'Top Quartile Employability Ecosystem (Level 4)', 'High-impact learning, industry projects, and verified digital skill credentials available to you right now.');
  y += 72;

  d.fillColor(PALETTE.NAVY_TEXT).fontSize(9).font('Times-Bold').text('How to Leverage Your Institution’s Strengths Today', 40, y);
  y += 10;
  d.fillColor(PALETTE.CHARCOAL).fontSize(7).font('Helvetica').text(
    'This ECRI assessment gives you transparent insights into the strengths and opportunities across Metropolitan Apex Institution. You are studying in an environment with high curriculum co-design (D03: 81.0) and leading AI readiness (D07: 79.0). Here is how you can directly convert these institutional advantages into a standout career profile.',
    40, y, { width: 515, lineGap: 1.6 }
  );
  y += 36;

  // 4 Student Action Pillars
  const saW = (515 - 8) / 2;
  const studentActions = [
    { title: 'BUILD A PROVEN PORTFOLIO', text: 'Do not rely on transcripts alone. Save capstone reports, code repos, and employer client briefs into your verified digital portfolio.' },
    { title: 'EARN W3C MICRO-CREDENTIALS', text: 'Complete the Institution’s free campus-wide AI literacy credential and specialized technical badges to share on your LinkedIn.' },
    { title: 'SECURE A SUPERVISED INTERNSHIP', text: 'Access the central WIL portal early to browse verified corporate placements with guaranteed academic credit and fair stipends.' },
    { title: 'TAP INTO 450+ CORPORATE RECRUITERS', text: 'Attend on-campus industry networking sessions, mock interview clinics, and hackathons organized by the Career Hub.' },
  ];
  studentActions.forEach((s, i) => {
    const sx = 40 + (i % 2) * (saW + 8);
    const sy = y + Math.floor(i / 2) * 54;
    d.roundedRect(sx, sy, saW, 48, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
    d.rect(sx, sy, 3, 48).fill(PALETTE.TEAL);
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(7.2).font('Helvetica-Bold').text(s.title, sx + 8, sy + 6);
    d.fillColor(PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(s.text, sx + 8, sy + 18, { width: saW - 14, lineGap: 1.2 });
  });
  y += 116;

  // Student Agency Callout (filling Page 2 down to bottom)
  d.roundedRect(40, y, 515, 68, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
  d.rect(40, y, 3, 68).fill(PALETTE.NAVY_COVER);
  d.fillColor(PALETTE.NAVY_TEXT).fontSize(7.5).font('Times-Bold').text('STUDENT EMPOWERMENT & ACTIVE AGENCY MANDATE', 48, y + 6);
  d.fillColor(PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(
    'Your degree is more than classroom lectures. The Institution provides extensive infrastructure—from live corporate briefs to verified digital credentials—but the advantage comes from your active engagement. Join student advisory councils, participate in employer hackathons, and start building your career network in your first year.',
    48, y + 18, { width: 495, lineGap: 1.6 }
  );

  // PAGE 3: 11-DIMENSION SKILLS & COURSEWORK MAP
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('SKILLS & CURRICULUM', 'The 11 Dimensions from a Student’s Lens', 'What each capability area gives you in terms of real-world skills, coursework, and future market value.', y);

  d.rect(40, y, 515, 12).fill(PALETTE.LIGHT_BG);
  d.fillColor(PALETTE.MUTED).fontSize(5.8).font('Helvetica-Bold').text('DIMENSION', 45, y + 3);
  d.text('DIRECT STUDENT BENEFIT & SKILL VALUE', 180, y + 3);
  d.text('RATING', 420, y + 3);
  d.text('ACTION', 475, y + 3);
  y += 13.5;

  const stuDimRows = [
    { d: 'D01 Market Intelligence', ben: 'You learn the tools and programming languages employers actually want today', rt: 'Top Decile', act: 'Study Trends' },
    { d: 'D02 Strategy & Support', ben: 'Robust campus counseling, career libraries, and startup incubation centers', rt: 'Quartile 1', act: 'Use Hub' },
    { d: 'D03 Co-Designed Syllabi', ben: 'Your major courses solve authentic problems set by active industry executives', rt: 'Benchmark', act: 'Do Briefs' },
    { d: 'D04 WIL & Internships', ben: 'Guaranteed credit-bearing practical placements with legal supervisor oversight', rt: 'Quartile 2', act: 'Apply Early' },
    { d: 'D05 Active Pedagogy', ben: 'Team-based design sprints, interactive labs, and minimal passive lectures', rt: 'Top Decile', act: 'Lead Teams' },
    { d: 'D06 Expert Professors', ben: 'Learn from professors who actively consult and conduct real-world research', rt: 'Quartile 1', act: 'Seek Mentors' },
    { d: 'D07 AI-Era Workplace Skills', ben: 'Master generative AI, prompt verification, and ethical algorithmic auditing', rt: 'Benchmark', act: 'Get Badged' },
    { d: 'D08 Verified Portfolios', ben: 'Graduate with a tamper-proof digital portfolio showing code, reports, and designs', rt: 'Quartile 2', act: 'Publish Work' },
    { d: 'D09 Employer Connections', ben: 'Direct access to 450+ verified corporate recruiters visiting campus annually', rt: 'Top Decile', act: 'Network' },
    { d: 'D10 High-Quality Outcomes', ben: 'Proven 89.2% full-time employment velocity and +14.8% starting salary premium', rt: 'Quartile 1', act: 'Interview' },
    { d: 'D11 Lifelong Alumni Support', ben: 'Alumni career mentoring, transition counseling, and post-grad masterclasses', rt: 'Top Decile', act: 'Stay Linked' },
  ];

  stuDimRows.forEach((r) => {
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(6.8).font('Helvetica-Bold').text(r.d, 45, y + 1.5);
    d.fillColor(PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(r.ben, 180, y + 1.5, { width: 230, lineBreak: false });
    d.fillColor(PALETTE.TEAL).fontSize(6.8).font('Helvetica-Bold').text(r.rt, 420, y + 1.5);
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(6.5).font('Helvetica-Bold').text(r.act, 475, y + 1.5);
    d.rect(40, y + 11.5, 515, 0.4).fill(PALETTE.BORDER);
    y += 12.5;
  });
  y += 10;

  // Student Strategy Box (filling Page 3 down to bottom)
  d.roundedRect(40, y, 515, 68, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
  d.rect(40, y, 3, 68).fill(PALETTE.NAVY_COVER);
  d.fillColor(PALETTE.NAVY_TEXT).fontSize(7.5).font('Times-Bold').text('HOW TO CLOSE YOUR INDIVIDUAL CAPABILITY GAPS', 48, y + 6);
  d.fillColor(PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(
    'While the Institution scores high overall, practice (D04) and portfolio signalling (D08) are scaling areas. Take personal initiative: do not wait for capstone year to assemble your portfolio. Start in Year 1 by publishing classroom projects on GitHub, Behance, or personal domains. Request faculty endorsement on key milestones to turn coursework into hiring assets.',
    48, y + 18, { width: 495, lineGap: 1.6 }
  );

  // PAGE 4: MAXIMIZING INTERNSHIPS, CO-OPS & LIVE BRIEFS
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('INTERNSHIPS & WIL', 'How to Secure & Maximize High-Yield Work Placements', 'Step-by-step guidance on navigating the central placement portal, securing stipends, and earning credit.', y);

  const stuWilSteps = [
    { step: 'STEP 1: PRE-PLACEMENT VERIFICATION', text: 'Complete the online Workplace Readiness & Ethics module on the LMS. Ensure your resume and digital portfolio pass the automated AI review clinic.' },
    { step: 'STEP 2: BROWSE VERIFIED HOST EMPLOYERS', text: 'Access the Institution Career Hub portal to filter over 1,200 vetted internship postings by major, location, stipend level, and academic credit eligibility.' },
    { step: 'STEP 3: FORMALIZE WORKPLACE LEARNING OBJECTIVES', text: 'Work with your academic supervisor to define three measurable learning outcomes before your start date. This guarantees full course credit.' },
    { step: 'STEP 4: CAPTURE REFLECTIVE ARTIFACTS', text: 'Document project deliverables, client feedback, and supervisor evaluations throughout your placement to incorporate into your permanent degree portfolio.' },
  ];
  stuWilSteps.forEach((s) => {
    d.roundedRect(40, y, 515, 42, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
    d.rect(40, y, 3, 42).fill(PALETTE.TEAL);
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(7.5).font('Helvetica-Bold').text(s.step, 48, y + 5);
    d.fillColor(PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(s.text, 48, y + 17, { width: 495, lineGap: 1.2 });
    y += 48;
  });
  y += 10;
  d.roundedRect(40, y, 515, 78, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
  d.rect(40, y, 3, 78).fill(PALETTE.NAVY_COVER);
  d.fillColor(PALETTE.NAVY_TEXT).fontSize(8).font('Times-Bold').text('STIPEND RIGHTS & WORKPLACE SUPPORT FOR STUDENTS', 52, y + 6);
  d.fillColor(PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(
    'Students are entitled to transparent compensation. Host employers must meet Institution minimum stipend guidelines. If you encounter workplace safety concerns, excessive overtime, or project scope deviations, contact your faculty placement officer immediately. Institution emergency relief bursaries are available for students undertaking unpaid public sector clinicals.',
    52, y + 20, { width: 490, lineGap: 1.6 }
  );

  // PAGE 5: BUILDING A VERIFIED DIGITAL PORTFOLIO
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('DIGITAL PORTFOLIOS', 'Building a Verified Portfolio & W3C Credential Signalling', 'How to showcase real capabilities, verifiable badges, and project artifacts to top recruiters.', y);

  const portPoints = [
    { title: 'W3C VERIFIABLE DIGITAL BADGES', text: 'Metropolitan Apex issues cryptographic digital badges for verified skills. Employers can verify your credential authenticity with a single click, eliminating resume fraud.' },
    { title: 'LINKING LIVE CODE & PROJECT EVIDENCE', text: 'Embed direct links to GitHub repositories, Figma design prototypes, financial models, and research whitepapers directly in your digital profile.' },
    { title: 'FACULTY & PEER ENDORSEMENTS', text: 'Course instructors can digitally endorse specific portfolio artifacts, adding authoritative academic weight to your practical accomplishments.' },
    { title: 'LINKEDIN & HR SYSTEM COMPATIBILITY', text: 'All credentials export seamlessly to LinkedIn, PDF resumes, and major enterprise ATS platforms (Workday, Greenhouse, Taleo).' },
  ];
  portPoints.forEach((p) => {
    d.roundedRect(40, y, 515, 42, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
    d.rect(40, y, 3, 42).fill(PALETTE.TEAL);
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(7.5).font('Helvetica-Bold').text(p.title, 48, y + 5);
    d.fillColor(PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(p.text, 48, y + 17, { width: 495, lineGap: 1.2 });
    y += 48;
  });
  y += 10;
  d.roundedRect(40, y, 515, 78, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
  d.rect(40, y, 3, 78).fill(PALETTE.NAVY_COVER);
  d.fillColor(PALETTE.NAVY_TEXT).fontSize(8).font('Times-Bold').text('PORTFOLIO AUDIT CHECKLIST FOR GRADUATING SENIORS', 52, y + 6);
  d.fillColor(PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(
    'Before starting full-time recruitment: (1) Ensure at least three comprehensive project artifacts are published with clear problem-action-result summaries; (2) Verify that your universal AI literacy badge is displayed; (3) Include at least one verified industry employer reference; and (4) Schedule a final portfolio review with the Career Services Hub.',
    52, y + 20, { width: 490, lineGap: 1.6 }
  );

  // PAGE 6: STUDENT VOICE, CO-DESIGN & TRANSFORMATION PARTICIPATION
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('STUDENT VOICE', 'Student Voice & Co-Designing the Institution Experience', 'How to join curriculum review committees, evaluate courses, and shape institutional transformation.', y);

  const voicePoints = [
    { title: 'CURRICULUM ADVISORY STUDENT REPRESENTATIVES', text: 'Every academic faculty elects student representatives to sit on biennial curriculum co-design committees alongside industry executives.' },
    { title: 'STUDENT EMPLOYABILITY TASKFORCE', text: 'Participate in campus-wide surveys and focus groups that directly evaluate placement software, career fairs, and internship stipend fairness.' },
    { title: 'ANNUAL STUDENT AUDIT FEEDBACK', text: 'Complete confidential course evaluation surveys. Faculty ratings and feedback on industry relevance are audited by the Academic Senate.' },
    { title: 'STUDENT-LED INCUBATORS & HACKATHONS', text: 'Access Institution innovation grants ($5,000 to $25,000) to turn capstone client solutions into independent startups or social ventures.' },
  ];
  voicePoints.forEach((v) => {
    d.roundedRect(40, y, 515, 42, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
    d.rect(40, y, 3, 42).fill(PALETTE.TEAL);
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(7.5).font('Helvetica-Bold').text(v.title, 48, y + 5);
    d.fillColor(PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(v.text, 48, y + 17, { width: 495, lineGap: 1.2 });
    y += 48;
  });
  y += 10;
  d.roundedRect(40, y, 515, 78, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
  d.rect(40, y, 3, 78).fill(PALETTE.NAVY_COVER);
  d.fillColor(PALETTE.NAVY_TEXT).fontSize(8).font('Times-Bold').text('STUDENT RIGHTS & CONTINUOUS CURRICULUM EVOLUTION', 52, y + 6);
  d.fillColor(PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(
    'Metropolitan Apex Institution is committed to co-governance. If a course module relies on outdated programming languages or obsolete theoretical frameworks, student cohorts can formally petition the Curriculum Dean for an expedited industry review. Your active feedback drives continuous institutional excellence.',
    52, y + 20, { width: 490, lineGap: 1.6 }
  );

  // PAGE 7: SAMPLE CLOSING PAGE
  builder.drawSampleClosingPage(ECRI_DEMO_ASSESSMENT.methodologyVersion);

  const { outStream } = resolveStream(target, resStream);
  await builder.finalize(outStream);
}

// ============================================================================
// 9. BUILD EMPLOYER INTERPRETATION REPORT (7 Pages)
// ============================================================================
export async function generateEcriEmployerReport(target: any, resStream?: any): Promise<void> {
  const meta: ReportMeta = {
    ...canonicalMeta,
    productSubtitle: 'Employer Interpretation Report',
    reportId: 'RPT-ECRI-EMP-009',
  };
  const builder = new EcriVectorReportBuilder(meta, 7);
  const d = builder.doc;

  // PAGE 1: COVER
  builder.drawCoverPage();

  // PAGE 2: EXECUTIVE SUMMARY FOR INDUSTRY PARTNERS & RECRUITERS
  builder.doc.addPage();
  let y = 46;
  y = builder.drawSectionTracker('TALENT PIPELINE', 'Talent Pipeline, Industry Collaboration & Capability Architecture', 'An executive briefing for corporate partners, recruiters, and industry leaders on graduate capability and collaboration channels.', y);

  builder.drawScoreCard(y, ECRI_DEMO_ASSESSMENT.overallScore, 'Level 4 · Established Industry Co-Design Ecosystem', 'Demonstrated capability alignment with modern market demand across 28,500 students and 14 faculties.');
  y += 72;

  d.fillColor(PALETTE.NAVY_TEXT).fontSize(9).font('Times-Bold').text('Why Recruit from Metropolitan Apex Institution', 40, y);
  y += 10;
  d.fillColor(PALETTE.CHARCOAL).fontSize(7).font('Helvetica').text(
    'For employers seeking work-ready talent, Metropolitan Apex Institution offers an independently audited educational environment. The institution scores in the top decile for Industry-Aligned Curriculum (D03: 81.0), Digital & AI Readiness (D07: 79.0), and Employer Engagement (D09: 77.0), ensuring graduates possess both rigorous theoretical grounding and immediate practical capability.',
    40, y, { width: 515, lineGap: 1.6 }
  );
  y += 36;

  // 4 Employer Value Cards
  const evW = (515 - 8) / 2;
  const employerValues = [
    { title: 'AUTHENTIC INDUSTRY PROBLEM SOLVING', text: '84% of curricula feature mandatory employer-authored problem briefs, ensuring students graduate having solved real market challenges.' },
    { title: 'VERIFIED W3C DIGITAL CREDENTIALS', text: 'Review tamper-proof digital skill proofs and verified project code rather than relying solely on self-reported resume claims.' },
    { title: 'AGILE CO-DESIGN PATHWAYS', text: 'Partner with faculty deans to co-design bespoke course electives and micro-credentials tailored to your specialized technology stacks.' },
    { title: 'STREAMLINED CAMPUS RECRUITMENT', text: 'Dedicated corporate relationship managers coordinate on-campus interview days, hackathons, and direct executive talent matching.' },
  ];
  employerValues.forEach((e, i) => {
    const ex = 40 + (i % 2) * (evW + 8);
    const ey = y + Math.floor(i / 2) * 54;
    d.roundedRect(ex, ey, evW, 48, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
    d.rect(ex, ey, 3, 48).fill(PALETTE.TEAL);
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(7.2).font('Helvetica-Bold').text(e.title, ex + 8, ey + 6);
    d.fillColor(PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(e.text, ex + 8, ey + 18, { width: evW - 14, lineGap: 1.2 });
  });
  y += 116;

  // Employer Partnership Callout (filling Page 2 down to bottom)
  d.roundedRect(40, y, 515, 68, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
  d.rect(40, y, 3, 68).fill(PALETTE.NAVY_COVER);
  d.fillColor(PALETTE.NAVY_TEXT).fontSize(7.5).font('Times-Bold').text('CORPORATE PARTNERSHIP MANDATE & ENGAGEMENT CHARTER', 48, y + 6);
  d.fillColor(PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(
    'Metropolitan Apex Institution treats employers as educational co-producers. The Institution provides structured pathways for industry partners to sponsor capstones, hire vetted interns, and join faculty advisory boards. The institution enforces zero bureaucracy, ensuring rapid placement turnaround and direct access to high-potential talent.',
    48, y + 18, { width: 495, lineGap: 1.6 }
  );

  // PAGE 3: 11-DIMENSION TALENT ARCHITECTURE
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('TALENT ARCHITECTURE', 'The 11 Dimensions from an Employer & Recruiter Perspective', 'How each capability domain translates into workforce productivity, technical competency, and retention.', y);

  d.rect(40, y, 515, 12).fill(PALETTE.LIGHT_BG);
  d.fillColor(PALETTE.MUTED).fontSize(5.8).font('Helvetica-Bold').text('DIMENSION', 45, y + 3);
  d.text('TALENT CAPABILITY & RECRUITER VALUE', 180, y + 3);
  d.text('BENCHMARK', 420, y + 3);
  d.text('HIRING BENEFIT', 475, y + 3);
  y += 13.5;

  const empDimRows = [
    { d: 'D01 Market Intelligence', val: 'Students are trained in current industry tools, reducing on-the-job training time', bm: 'Top Decile', ben: 'Fast Onboarding' },
    { d: 'D02 Strategy & Governance', val: 'Institutional stability guarantees consistent multi-year graduate quality', bm: 'Quartile 1', ben: 'Reliable Pipeline' },
    { d: 'D03 Co-Designed Syllabi', val: 'Coursework mirrors enterprise workflows, agile methodology, and live briefs', bm: 'Benchmark', ben: 'Immediate Impact' },
    { d: 'D04 Practice & Placements', val: 'Candidates arrive with pre-placement workplace socialization and professionalism', bm: 'Quartile 2', ben: 'Workplace Ready' },
    { d: 'D05 Agile Pedagogy', val: 'Graduates excel in multidisciplinary teams, sprint planning, and client presentations', bm: 'Top Decile', ben: 'Collaboration' },
    { d: 'D06 Expert Faculty', val: 'Faculty consultants provide industry insights and recommend top-tier students', bm: 'Quartile 1', ben: 'Direct Vetting' },
    { d: 'D07 AI-Era Workplace Skills', val: 'Candidates possess verified competence in AI tools, prompt logic, and data ethics', bm: 'Benchmark', ben: 'AI Fluency' },
    { d: 'D08 Verified Portfolios', val: 'Review verifiable GitHub/portfolio links to evaluate actual technical execution', bm: 'Quartile 2', ben: 'Zero Resume Bluff' },
    { d: 'D09 Corporate Ecosystems', val: 'Active partnership office facilitates executive guest lectures and recruitment days', bm: 'Top Decile', ben: 'VIP Access' },
    { d: 'D10 Employment Quality', val: 'Proven track record of high retention (>88% at 12 months) and career progression', bm: 'Quartile 1', ben: 'Low Turnover' },
    { d: 'D11 Lifelong Learning', val: 'Graduates return for specialized micro-credentials, keeping enterprise skills fresh', bm: 'Top Decile', ben: 'Upskilling' },
  ];

  empDimRows.forEach((r) => {
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(6.8).font('Helvetica-Bold').text(r.d, 45, y + 1.5);
    d.fillColor(PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(r.val, 180, y + 1.5, { width: 230, lineBreak: false });
    d.fillColor(PALETTE.TEAL).fontSize(6.8).font('Helvetica-Bold').text(r.bm, 420, y + 1.5);
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(6.5).font('Helvetica-Bold').text(r.ben, 475, y + 1.5);
    d.rect(40, y + 11.5, 515, 0.4).fill(PALETTE.BORDER);
    y += 12.5;
  });
  y += 10;

  // Recruiter Strategic Note (filling Page 3 down to bottom)
  d.roundedRect(40, y, 515, 68, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
  d.rect(40, y, 3, 68).fill(PALETTE.NAVY_COVER);
  d.fillColor(PALETTE.NAVY_TEXT).fontSize(7.5).font('Times-Bold').text('RECRUITER ADVISORY: EVALUATING CANDIDATES BEYOND GPA', 48, y + 6);
  d.fillColor(PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(
    'In partnership with ECRI, Metropolitan Apex Institution recommends evaluating candidate portfolios (D08) alongside traditional degree classifications. Candidates with Level 4 portfolio verification demonstrate verified technical artifacts and supervisor endorsements, correlating with 35% faster time-to-productivity in enterprise roles.',
    48, y + 18, { width: 495, lineGap: 1.6 }
  );

  // PAGE 4: CO-DESIGN, ADVISORY BOARDS & CURRICULUM COLLABORATION
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('CO-DESIGN PATHWAYS', 'Curriculum Co-Design & Industry Advisory Councils', 'How employers directly shape degree syllabi, submit live project briefs, and sponsor applied research labs.', y);

  const coDesignWays = [
    { title: 'SUBMIT LIVE CORPORATE PROBLEM BRIEFS', text: 'Provide real enterprise challenge prompts for semester capstone courses. Multi-disciplinary student teams develop solutions under faculty supervision, delivering working prototypes.' },
    { title: 'JOIN FACULTY INDUSTRY ADVISORY BOARDS', text: 'Serve on faculty curriculum review boards. Advisory members meet biannually to review syllabus modernizations, tool selections, and emerging technology roadmaps.' },
    { title: 'SPONSOR LABS & SANDBOX CLOUDS', text: 'Brand campus innovation labs and provide specialized cloud or software credits, familiarizing thousands of students with your proprietary platforms before graduation.' },
    { title: 'CO-DELIVER EXECUTIVE GUEST MODULES', text: 'Pair senior engineering and business leaders with faculty professors to co-teach masterclasses, building high brand affinity among prospective graduate hires.' },
  ];
  coDesignWays.forEach((c) => {
    d.roundedRect(40, y, 515, 42, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
    d.rect(40, y, 3, 42).fill(PALETTE.TEAL);
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(7.5).font('Helvetica-Bold').text(c.title, 48, y + 5);
    d.fillColor(PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(c.text, 48, y + 17, { width: 495, lineGap: 1.2 });
    y += 48;
  });
  y += 10;
  d.roundedRect(40, y, 515, 78, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
  d.rect(40, y, 3, 78).fill(PALETTE.NAVY_COVER);
  d.fillColor(PALETTE.NAVY_TEXT).fontSize(8).font('Times-Bold').text('INTELLECTUAL PROPERTY & DATA PROTECTION IN CO-DESIGN', 52, y + 6);
  d.fillColor(PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(
    'Metropolitan Apex Institution maintains business-friendly IP policies. Corporate partners providing live problem briefs retain 100% ownership of pre-existing background IP and can negotiate commercial rights on project prototypes. Standardized Non-Disclosure Agreements (NDAs) protect sensitive corporate datasets during capstone execution.',
    52, y + 20, { width: 490, lineGap: 1.6 }
  );

  // PAGE 5: INTERNSHIP HOSTING & GRADUATE RECRUITMENT CHANNELS
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('HIRING CHANNELS', 'Internship Hosting & Graduate Recruitment Channels', 'Structured engagement models, on-campus interviewing, talent matching, and salary benchmarks.', y);

  const hireChannels = [
    { title: 'SUMMER & SEMESTER INTERNSHIP PIPELINES', text: 'Host vetted 8-to-16 week student interns. Over 74% of employers convert intern cohorts into full-time graduate hires, slashing external agency recruitment fees.' },
    { title: 'EXCLUSIVE ON-CAMPUS RECRUITMENT DAYS', text: 'Book dedicated interview suites and presentation auditoriums. The central employer office manages candidate scheduling, test administration, and student marketing.' },
    { title: 'TECHNICAL HACKATHONS & CODE COMPETITIONS', text: 'Sponsor weekend hackathons to evaluate real-time problem-solving, code architecture, and teamwork under pressure across 200+ competing engineering students.' },
    { title: 'DIVERSITY & UNDERREPRESENTED TALENT RECRUITMENT', text: 'Partner with targeted student affinity organizations to build equitable hiring pipelines in engineering, finance, and senior leadership tracks.' },
  ];
  hireChannels.forEach((h) => {
    d.roundedRect(40, y, 515, 42, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
    d.rect(40, y, 3, 42).fill(PALETTE.TEAL);
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(7.5).font('Helvetica-Bold').text(h.title, 48, y + 5);
    d.fillColor(PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(h.text, 48, y + 17, { width: 495, lineGap: 1.2 });
    y += 48;
  });
  y += 10;
  d.roundedRect(40, y, 515, 78, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
  d.rect(40, y, 3, 78).fill(PALETTE.NAVY_COVER);
  d.fillColor(PALETTE.NAVY_TEXT).fontSize(8).font('Times-Bold').text('EMPLOYER SUPPORT SERVICES & ZERO-FEE ON-CAMPUS ACCESS', 52, y + 6);
  d.fillColor(PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(
    'Metropolitan Apex Institution charges zero placement or agency fees to corporate recruiters. We provide dedicated account managers who handle student job postings, schedule on-campus interview rooms, and facilitate direct connections with department heads. All hiring arrangements comply with national employment standards.',
    52, y + 20, { width: 490, lineGap: 1.6 }
  );

  // PAGE 6: CRYPTOGRAPHIC VERIFICATION & W3C CREDENTIAL AUDITING
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('VERIFICATION APIS', 'Cryptographic Verification & Tamper-Proof Credential Auditing', 'Automated candidate verification, W3C digital badge validation, and anti-fraud protocols.', y);

  const verifPoints = [
    { title: 'INSTANT ATS API VERIFICATION', text: 'Connect your HR enterprise software (Workday, SAP SuccessFactors, Greenhouse) directly to the Institution’s cryptographic credential verification endpoint.' },
    { title: 'TAMPER-PROOF W3C OPEN BADGES', text: 'Every verified skill badge contains public cryptographic keys proving course completion date, faculty assessor identity, and rubric performance level.' },
    { title: 'ELIMINATE DEGREE FRAUD & INFLATION', text: 'Direct blockchain-anchored ledger verification prevents credential forgery, diploma mill fraud, and inflated transcript self-reporting.' },
    { title: 'REAL-TIME CAPSTONE REPOSITORY AUDITING', text: 'Recruiters can inspect actual student codebase submissions, technical documentation, and peer review logs with student consent.' },
  ];
  verifPoints.forEach((vp) => {
    d.roundedRect(40, y, 515, 42, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
    d.rect(40, y, 3, 42).fill(PALETTE.TEAL);
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(7.5).font('Helvetica-Bold').text(vp.title, 48, y + 5);
    d.fillColor(PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(vp.text, 48, y + 17, { width: 495, lineGap: 1.2 });
    y += 48;
  });
  y += 10;
  d.roundedRect(40, y, 515, 78, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
  d.rect(40, y, 3, 78).fill(PALETTE.NAVY_COVER);
  d.fillColor(PALETTE.NAVY_TEXT).fontSize(8).font('Times-Bold').text('TECHNICAL VERIFICATION ENDPOINT ACCESS FOR RECRUITERS', 52, y + 6);
  d.fillColor(PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(
    'Corporate recruiters can verify any candidate’s degree and micro-credentials instantly at https://verify.apex.edu/credentials or via our REST API. No manual registrar phone calls or delayed transcript verifications required. Cryptographic audit trails guarantee 100% evidentiary integrity.',
    52, y + 20, { width: 490, lineGap: 1.6 }
  );

  // PAGE 7: SAMPLE CLOSING PAGE
  builder.drawSampleClosingPage(ECRI_DEMO_ASSESSMENT.methodologyVersion);

  const { outStream } = resolveStream(target, resStream);
  await builder.finalize(outStream);
}

// ============================================================================
// MAIN GENERATOR EXECUTION
// ============================================================================
export async function generateAllEcriReports(): Promise<void> {
  console.log('Generating all 9 canonical ECRI sample PDF reports for Metropolitan Apex Institution...');

  const reports = [
    { name: 'ECRI_Sample_Executive_Report.pdf', legacy: 'ecri-executive.pdf', fn: generateEcriExecutiveReport },
    { name: 'ECRI_Sample_Detailed_132_Metric_Report.pdf', legacy: 'ecri-diagnostic.pdf', fn: generateEcriDetailed132MetricReport },
    { name: 'ECRI_Sample_Board_Scorecard.pdf', legacy: 'ecri-board.pdf', fn: generateEcriBoardScorecard },
    { name: 'ECRI_Sample_Evidence_Integrity_Dossier.pdf', legacy: 'ecri-evidence.pdf', fn: generateEcriEvidenceDossier },
    { name: 'ECRI_Sample_Transformation_Report.pdf', legacy: 'ecri-transformation.pdf', fn: generateEcriTransformationReport },
    { name: 'ECRI_Sample_Transformation_Roadmap.pdf', legacy: 'ecri-roadmap.pdf', fn: generateEcriTransformationRoadmap },
    { name: 'ECRI_Sample_Parent_Report.pdf', legacy: 'ecri-parent.pdf', fn: generateEcriParentReport },
    { name: 'ECRI_Sample_Student_Report.pdf', legacy: 'ecri-student.pdf', fn: generateEcriStudentReport },
    { name: 'ECRI_Sample_Employer_Report.pdf', legacy: 'ecri-employer.pdf', fn: generateEcriEmployerReport },
  ];

  const ecriSubdir = path.join(samplesDir, 'ecri');
  if (!fs.existsSync(ecriSubdir)) fs.mkdirSync(ecriSubdir, { recursive: true });

  for (const r of reports) {
    const samplePath = path.join(samplesDir, r.name);
    const uploadPath = path.join(uploadsDir, r.name);

    await r.fn(samplePath);
    fs.copyFileSync(samplePath, uploadPath);

    // Save under ecri-*.pdf naming in samples/ecri/
    const ecriSubdirPath = path.join(ecriSubdir, r.legacy);
    fs.copyFileSync(samplePath, ecriSubdirPath);

    // Also copy to root samples/ with ecri-*.pdf for fallback routing
    const rootLegacyPath = path.join(samplesDir, r.legacy);
    fs.copyFileSync(samplePath, rootLegacyPath);

    console.log(`Generated: ${r.name} -> ${r.legacy} (${fs.statSync(samplePath).size} bytes)`);
  }

  // Generate dynamic manifest
  const manifest = buildReportManifest(samplesDir, ECRI_DEMO_ASSESSMENT.institution.name);
  const manifestPath = path.join(samplesDir, 'report-manifest.json');
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
  console.log('Generated report-manifest.json with all 9 reports.');
}

// Auto-run if executed directly
if (process.argv[1] && process.argv[1].endsWith('generateAllEcriReports.ts')) {
  generateAllEcriReports()
    .then(() => {
      console.log('All 9 ECRI sample PDF reports and manifest successfully generated.');
      process.exit(0);
    })
    .catch((err) => {
      console.error('Failed to generate ECRI sample reports:', err);
      process.exit(1);
    });
}
