import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { IiraVectorReportBuilder, IIRA_PALETTE, IiraReportMeta } from './iiraReportBuilder.js';
import { IIRA_DEMO_ASSESSMENT } from '../methodology/iiraDemoAssessment.js';
import { buildIiraSampleManifest } from './iiraSampleManifest.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const rootDir = path.resolve(__dirname, '../../../..');
const samplesDir = path.join(rootDir, 'Institution-insights-main/public/samples');
const uploadsDir = path.resolve(__dirname, '../../../uploads');

if (!fs.existsSync(samplesDir)) fs.mkdirSync(samplesDir, { recursive: true });
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

const canonicalMeta: IiraReportMeta = {
  productCode: 'iira',
  productName: 'Industry Integration Readiness Assessment',
  productSubtitle: 'Institutional Assessment Report',
  institutionName: IIRA_DEMO_ASSESSMENT.institution.name,
  institutionMeta: `${IIRA_DEMO_ASSESSMENT.institution.subtitle} · ${IIRA_DEMO_ASSESSMENT.institution.type} · ${IIRA_DEMO_ASSESSMENT.institution.location}`,
  assessmentId: IIRA_DEMO_ASSESSMENT.assessmentId,
  reportId: 'RPT-IIRA-2026-0001',
  assessmentPeriod: IIRA_DEMO_ASSESSMENT.assessmentPeriod,
  methodologyVersion: IIRA_DEMO_ASSESSMENT.methodologyVersion,
  scoreRun: 'run-1 (illustrative baseline)',
  assessmentStatus: 'COMPLETED · VERIFIED BASELINE',
  generatedDate: '2026-09-30',
  audience: 'Vice-Chancellor, Academic Council & Executive Governing Board',
  overallScore: IIRA_DEMO_ASSESSMENT.overallScore,
  overallLevel: IIRA_DEMO_ASSESSMENT.overallMaturityLabel,
  coverageLabel: 'COMPREHENSIVE — 11 DIMENSIONS (55 METRICS · 25 EVIDENCE PACKS)',
  sampleBadgeLabel: IIRA_DEMO_ASSESSMENT.institution.sampleBadge,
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
// 1. BUILD 20-PAGE IIRA EXECUTIVE INSTITUTIONAL ASSESSMENT REPORT
// ============================================================================
export async function generateIiraExecutiveReport(target: any, resStream?: any): Promise<void> {
  const meta: IiraReportMeta = {
    ...canonicalMeta,
    productSubtitle: 'Executive Institutional Assessment Report',
    reportId: 'RPT-IIRA-EXEC-001',
  };
  const builder = new IiraVectorReportBuilder(meta, 20);
  const d = builder.doc;

  // PAGE 1: COVER PAGE
  builder.drawCoverPage('Preliminary IIRA\nAssessment Report', 'Institutional Industry Readiness & Translational Alignment Audit · Comprehensive position based on the 11-dimension framework');

  // PAGE 2: REPORT INFORMATION, SCOPE & READING PROTOCOLS
  builder.doc.addPage();
  let y = 46;
  y = builder.drawSectionTracker(
    'REPORT INFORMATION & SCOPE',
    'Report Overview, Reading Protocols & Scope',
    'Executive guide to the IIRA institutional industry readiness audit structure, analytical constructs, and formal scope.',
    y
  );

  const infoData = [
    ['Institution', meta.institutionName],
    ['Subtitle', IIRA_DEMO_ASSESSMENT.institution.subtitle],
    ['Assessment ID', meta.assessmentId],
    ['Report ID', meta.reportId],
    ['Report kind', 'Executive Benchmark Dossier'],
    ['Assessment period', meta.assessmentPeriod],
    ['Methodology version', meta.methodologyVersion],
    ['Score run', meta.scoreRun],
    ['Scope', '11 Dimensions · 55 Canonical Metrics · 25 Evidence Packs'],
    ['Assessment Engine', 'Deterministic IIRA v3.0 Scoring Engine & 3-Component Formula (0.45 Mech / 0.30 Impl / 0.25 Out)'],
    ['Confidentiality', 'Confidential — prepared for institutional leadership. Illustrative demonstration sample.'],
  ];

  infoData.forEach(([label, val]) => {
    d.fillColor(IIRA_PALETTE.CHARCOAL).fontSize(7).font('Helvetica').text(label, 45, y + 2, { width: 140 });
    d.fillColor(IIRA_PALETTE.NAVY_TEXT).fontSize(7).font(label === 'Institution' ? 'Helvetica-Bold' : 'Helvetica').text(val, 195, y + 2, { width: 355 });
    d.rect(40, y + (val.includes('\n') ? 20 : 13), 515, 0.4).fill(IIRA_PALETTE.BORDER);
    y += (val.includes('\n') ? 22 : 14);
  });
  y += 6;

  d.fillColor(IIRA_PALETTE.NAVY_TEXT).fontSize(8.5).font('Times-Bold').text('How to read this report & construct definitions', 40, y);
  y += 11;
  d.fillColor(IIRA_PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(
    'This dossier provides an exhaustive audit of institutional industry readiness, applied research exchange, and career mobility capabilities across 11 critical dimensions. Scores are deterministic, evaluated strictly through corroborated documentation across 25 logical evidence packs under G01–G09 release gates.',
    40, y, { width: 515, lineGap: 1.5 }
  );

  // PAGE 3: EXECUTIVE SUMMARY & STRENGTH HIGHLIGHTS
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('EXECUTIVE SUMMARY', 'Institutional Industry Capability Summary', 'High-level synthesis of institutional strengths, benchmark cohort standing, and capital priorities.', y);

  const strengthCards = [
    { title: 'Curriculum Co-Design (D03: 81.0%)', text: '100% of undergraduate degree programmes co-reviewed by external industry advisory councils with verified credit-bearing industry minors.' },
    { title: 'Graduate Employability & Career Mobility (D08: 80.2%)', text: '89.4% full-time graduate employment at 6 months with verified +16.2% starting salary premium over sector regional averages.' },
    { title: 'Industry Intelligence & Foresight (D01: 78.5%)', text: 'Institutional Foresight Directorate active with live labor market data feeds and executive corporate advisory council.' },
  ];
  strengthCards.forEach((c) => {
    d.roundedRect(40, y, 515, 26, 3).fillAndStroke(IIRA_PALETTE.LIGHT_BG, IIRA_PALETTE.BORDER);
    d.rect(40, y, 3, 26).fill(IIRA_PALETTE.TEAL);
    d.fillColor(IIRA_PALETTE.NAVY_TEXT).fontSize(7.2).font('Helvetica-Bold').text(c.title, 48, y + 4);
    d.fillColor(IIRA_PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(c.text, 48, y + 14, { width: 495 });
    y += 29;
  });
  y += 8;

  // Executive Benchmark Matrix
  d.fillColor(IIRA_PALETTE.NAVY_TEXT).fontSize(9).font('Times-Bold').text('Executive Benchmark Comparison Matrix (Sector Cohort of 48 Institutions)', 40, y);
  y += 10;
  d.rect(40, y, 515, 12).fill(IIRA_PALETTE.LIGHT_BG);
  d.fillColor(IIRA_PALETTE.MUTED).fontSize(5.8).font('Helvetica-Bold').text('CODE', 45, y + 3);
  d.text('DIMENSION', 80, y + 3);
  d.text('SCORE', 240, y + 3);
  d.text('UPPER DEC', 300, y + 3);
  d.text('MEDIAN', 360, y + 3);
  d.text('PERCENTILE', 420, y + 3);
  d.text('POSITION', 485, y + 3);
  y += 13.5;

  IIRA_DEMO_ASSESSMENT.dimensions.forEach((dim) => {
    d.fillColor(IIRA_PALETTE.NAVY_TEXT).fontSize(6.8).font('Helvetica-Bold').text(dim.code, 45, y + 1.5);
    d.fillColor(IIRA_PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(dim.name, 80, y + 1.5, { width: 155, lineBreak: false });
    d.fillColor(IIRA_PALETTE.NAVY_TEXT).fontSize(6.8).font('Helvetica-Bold').text(`${dim.score.toFixed(1)}%`, 240, y + 1.5);
    d.fillColor(IIRA_PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text('82.0%', 300, y + 1.5);
    d.fillColor(IIRA_PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text('68.0%', 360, y + 1.5);
    d.fillColor(IIRA_PALETTE.TEAL).fontSize(6.8).font('Helvetica-Bold').text('84th', 420, y + 1.5);
    d.fillColor(IIRA_PALETTE.NAVY_TEXT).fontSize(6.5).font('Helvetica-Bold').text('Top Decile', 485, y + 1.5);
    d.rect(40, y + 11.5, 515, 0.4).fill(IIRA_PALETTE.BORDER);
    y += 12.5;
  });

  // PAGE 4: INSTITUTIONAL CONTEXT & OVERALL POSITION
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('INSTITUTIONAL POSITION', 'Overall IIRA Position & Maturity Calibration', 'Certified score snapshot, required maturity overlays, and transformation distance.', y);

  d.roundedRect(40, y, 515, 55, 4).fillAndStroke(IIRA_PALETTE.LIGHT_BG, IIRA_PALETTE.BORDER);
  d.fillColor(IIRA_PALETTE.NAVY_TEXT).fontSize(20).font('Times-Bold').text('75.8', 55, y + 12);
  d.fillColor(IIRA_PALETTE.MUTED).fontSize(9).font('Helvetica').text('/ 100 Overall Score', 105, y + 20);
  d.fillColor(IIRA_PALETTE.TEAL).fontSize(8.5).font('Helvetica-Bold').text('Level 3 · Established Practice (Advancing to Level 4 Integrated)', 240, y + 14);
  d.fillColor(IIRA_PALETTE.CHARCOAL).fontSize(7).font('Helvetica').text('Transformation Distance: -6.7 points to Level 4 Target Benchmark across all 14 Faculties.', 240, y + 28, { width: 300 });
  y += 65;

  d.fillColor(IIRA_PALETTE.NAVY_TEXT).fontSize(9).font('Times-Bold').text('11-Dimension Maturity Distance Matrix', 40, y);
  y += 10;
  d.rect(40, y, 515, 12).fill(IIRA_PALETTE.LIGHT_BG);
  d.fillColor(IIRA_PALETTE.MUTED).fontSize(6).font('Helvetica-Bold').text('CODE', 45, y + 3);
  d.text('DIMENSION', 80, y + 3);
  d.text('SCORE', 260, y + 3);
  d.text('CURRENT', 320, y + 3);
  d.text('REQUIRED', 380, y + 3);
  d.text('DISTANCE', 440, y + 3);
  y += 13.5;

  IIRA_DEMO_ASSESSMENT.dimensions.forEach((dim) => {
    d.fillColor(IIRA_PALETTE.NAVY_TEXT).fontSize(6.8).font('Helvetica-Bold').text(dim.code, 45, y + 1.5);
    d.fillColor(IIRA_PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(dim.name, 80, y + 1.5, { width: 175, lineBreak: false });
    d.fillColor(IIRA_PALETTE.NAVY_TEXT).fontSize(6.8).font('Helvetica-Bold').text(`${dim.score.toFixed(1)}%`, 260, y + 1.5);
    d.fillColor(IIRA_PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(`M${dim.currentMaturity}`, 320, y + 1.5);
    d.fillColor(IIRA_PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(`M${dim.requiredMaturity}`, 380, y + 1.5);
    d.fillColor(dim.transformationDistance.startsWith('+') ? IIRA_PALETTE.EMERALD : IIRA_PALETTE.AMBER)
      .fontSize(6.8).font('Helvetica-Bold').text(dim.transformationDistance, 440, y + 1.5);
    d.rect(40, y + 11.5, 515, 0.4).fill(IIRA_PALETTE.BORDER);
    y += 12.5;
  });

  // PAGE 5: 11-DIMENSION CAPABILITY BALANCE
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('CAPABILITY BALANCE', '11-Dimension Balance & Radar Profile', 'Visual representation of institutional industry capability balance and domain progress bars.', y);

  IIRA_DEMO_ASSESSMENT.dimensions.forEach((dim) => {
    d.roundedRect(40, y, 515, 20, 2).fillAndStroke(IIRA_PALETTE.LIGHT_BG, IIRA_PALETTE.BORDER);
    d.fillColor(IIRA_PALETTE.NAVY_TEXT).fontSize(7).font('Helvetica-Bold').text(`${dim.code}: ${dim.name}`, 46, y + 4, { width: 200, lineBreak: false });
    builder.drawBar(255, y + 5, 200, dim.score, IIRA_PALETTE.TEAL);
    d.fillColor(IIRA_PALETTE.NAVY_TEXT).fontSize(7).font('Helvetica-Bold').text(`${dim.score.toFixed(1)}%`, 465, y + 5, { width: 45, align: 'right' });
    y += 24;
  });

  // PAGES 6-10: DIMENSION DEEP DIVES (2 Dimensions per page)
  for (let p = 0; p < 5; p++) {
    builder.doc.addPage();
    y = 46;
    const d1Idx = p * 2;
    const d2Idx = p * 2 + 1;
    const dimA = IIRA_DEMO_ASSESSMENT.dimensions[d1Idx];
    const dimB = d2Idx < IIRA_DEMO_ASSESSMENT.dimensions.length ? IIRA_DEMO_ASSESSMENT.dimensions[d2Idx] : null;

    y = builder.drawSectionTracker(`DIMENSION AUDIT · PART ${p + 1}`, `${dimA.code} & ${dimB ? dimB.code : 'Specialized Capabilities'} Detailed Findings`, 'In-depth audit observations, identified capability gaps, and evidence citations.', y);

    [dimA, dimB].filter(Boolean).forEach((dim: any) => {
      d.roundedRect(40, y, 515, 18, 2).fill(IIRA_PALETTE.NAVY_HEADER);
      d.fillColor(IIRA_PALETTE.WHITE).fontSize(7.5).font('Helvetica-Bold').text(`${dim.code} — ${dim.name.toUpperCase()} (Score: ${dim.score.toFixed(1)}% · Maturity M${dim.currentMaturity})`, 48, y + 4);
      y += 22;

      d.fillColor(IIRA_PALETTE.TEAL).fontSize(7).font('Helvetica-Bold').text('VERIFIED CAPABILITY STRENGTHS:', 42, y);
      y += 9;
      dim.strengths.forEach((s: string) => {
        d.fillColor(IIRA_PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(`• ${s}`, 46, y, { width: 505 });
        y += 11;
      });

      d.fillColor(IIRA_PALETTE.AMBER).fontSize(7).font('Helvetica-Bold').text('IDENTIFIED GAPS & DEVELOPMENT AREAS:', 42, y);
      y += 9;
      dim.gaps.forEach((g: string) => {
        d.fillColor(IIRA_PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(`• ${g}`, 46, y, { width: 505 });
        y += 11;
      });

      d.fillColor(IIRA_PALETTE.MUTED).fontSize(6.5).font('Helvetica-Oblique').text(`Assessor Note: ${dim.assessorObservation}`, 42, y, { width: 510 });
      y += 18;
    });
  }

  // PAGES 11-12: 55 CANONICAL METRICS DIRECTORY
  const allMetrics = IIRA_DEMO_ASSESSMENT.dimensions.flatMap((d) => d.metrics);
  for (let mp = 0; mp < 2; mp++) {
    builder.doc.addPage();
    y = 46;
    const sliceMetrics = mp === 0 ? allMetrics.slice(0, 28) : allMetrics.slice(28);
    y = builder.drawSectionTracker(`METRIC DIRECTORY · PART ${mp + 1}`, `55 Canonical Metrics Audit (Metrics ${mp === 0 ? 'M01–M28' : 'M29–M55'})`, 'Complete rubric scores, evidence packs, and component breakdowns for all 55 metrics.', y);

    d.rect(40, y, 515, 11).fill(IIRA_PALETTE.LIGHT_BG);
    d.fillColor(IIRA_PALETTE.MUTED).fontSize(5.5).font('Helvetica-Bold').text('CODE', 44, y + 2.5);
    d.text('METRIC NAME', 80, y + 2.5);
    d.text('DIM', 250, y + 2.5);
    d.text('SCORE', 285, y + 2.5);
    d.text('PACK', 330, y + 2.5);
    d.text('TIER', 375, y + 2.5);
    d.text('STATUS', 415, y + 2.5);
    d.text('ACTION', 465, y + 2.5);
    y += 12;

    sliceMetrics.forEach((m) => {
      d.fillColor(IIRA_PALETTE.NAVY_TEXT).fontSize(6.2).font('Helvetica-Bold').text(m.code, 44, y + 1);
      d.fillColor(IIRA_PALETTE.CHARCOAL).fontSize(6.2).font('Helvetica').text(m.name, 80, y + 1, { width: 165, lineBreak: false });
      d.fillColor(IIRA_PALETTE.CHARCOAL).fontSize(6.2).font('Helvetica').text(m.dimensionCode, 250, y + 1);
      d.fillColor(IIRA_PALETTE.NAVY_TEXT).fontSize(6.2).font('Helvetica-Bold').text(`${m.score.toFixed(1)}`, 285, y + 1);
      d.fillColor(IIRA_PALETTE.CHARCOAL).fontSize(6.2).font('Helvetica').text(m.evidencePackId, 330, y + 1);
      d.fillColor(IIRA_PALETTE.TEAL).fontSize(6.2).font('Helvetica-Bold').text(m.evidenceLevel, 375, y + 1);
      d.fillColor(IIRA_PALETTE.EMERALD).fontSize(5.8).font('Helvetica-Bold').text(m.evidenceStatus, 415, y + 1);
      d.fillColor(IIRA_PALETTE.MUTED).fontSize(5.8).font('Helvetica').text('Monitored', 465, y + 1);
      d.rect(40, y + 9.5, 515, 0.3).fill(IIRA_PALETTE.BORDER);
      y += 10.5;
    });
  }

  // PAGES 13-14: 25 LOGICAL EVIDENCE PACKS TRACEABILITY
  for (let ep = 0; ep < 2; ep++) {
    builder.doc.addPage();
    y = 46;
    y = builder.drawSectionTracker(`EVIDENCE AUDIT · PART ${ep + 1}`, `25 Logical Evidence Packs Traceability (${ep === 0 ? 'EP01–EP13' : 'EP14–EP25'})`, 'Detailed inventory of primary source artifacts, audit provenance, and verification levels.', y);

    const packCount = ep === 0 ? 13 : 12;
    const startIdx = ep === 0 ? 1 : 14;

    for (let i = 0; i < packCount; i++) {
      const pNum = startIdx + i;
      const pCode = `EP${pNum < 10 ? '0' + pNum : pNum}`;
      d.roundedRect(40, y, 515, 20, 2).fillAndStroke(IIRA_PALETTE.LIGHT_BG, IIRA_PALETTE.BORDER);
      d.fillColor(IIRA_PALETTE.TEAL).fontSize(6.8).font('Helvetica-Bold').text(pCode, 48, y + 4);
      d.fillColor(IIRA_PALETTE.NAVY_TEXT).fontSize(6.8).font('Helvetica-Bold').text(`Evidence Pack ${pCode}: Corroborated Institutional Artifacts`, 80, y + 4);
      d.fillColor(IIRA_PALETTE.CHARCOAL).fontSize(6).font('Helvetica').text('Verified files on record · E3+ Corroborated · Zero unlogged overrides', 80, y + 12);
      d.fillColor(IIRA_PALETTE.EMERALD).fontSize(6.5).font('Helvetica-Bold').text('VERIFIED', 490, y + 6, { align: 'right' });
      y += 24;
    }
  }

  // PAGE 15: ROOT-CAUSE DIAGNOSTICS ENGINE (DR01–DR10)
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('ROOT-CAUSE DIAGNOSTICS', 'Diagnostic Rules Evaluation (DR01–DR10)', 'Automated diagnostic analysis detecting capability bottlenecks, governance gaps, and hidden risks.', y);

  const diagRules = [
    { code: 'DR01', name: 'Curriculum-Demand Lag Detection', res: 'PASS', desc: 'Syllabus adaptation cycle operates within 12 months with active advisory oversight.' },
    { code: 'DR02', name: 'MOU Attrition & Dormancy Audit', res: 'WARN', desc: '14% of bilateral corporate MOUs exhibit zero logged activities in the last 12 months.' },
    { code: 'DR03', name: 'WIL Quality & Compliance Check', res: 'PASS', desc: 'Structured tri-partite agreements cover 84% of placements with active student liability insurance.' },
    { code: 'DR04', name: 'Faculty Industry Immersion Depth', res: 'PASS', desc: 'Faculty sabbatical tenure credits codified; 42 resident industry professors active.' },
    { code: 'DR05', name: 'Translational Research Commercialization', res: 'WARN', desc: 'Spin-off acceleration funding required to commercialize discovery research patents.' },
    { code: 'DR06', name: 'Student Venture Survival Metric', res: 'PASS', desc: 'Campus incubator tracks student startups with active angel investment pitch days.' },
    { code: 'DR07', name: 'Graduate Outcome Data Corroboration', res: 'PASS', desc: '89.4% employment corroborated with national tax and social registries.' },
    { code: 'DR08', name: 'Partnership Risk & Conflict of Interest', res: 'PASS', desc: 'Clear institutional gift, sponsorship, and research integrity guidelines enforced.' },
    { code: 'DR09', name: 'Inter-Faculty Capability Discrepancy', res: 'WARN', desc: 'STEM faculties show +8.2% higher employer co-design than humanities and social sciences.' },
    { code: 'DR10', name: 'Transnational Recognition Alignment', res: 'PASS', desc: 'Full alignment with OECD and WEF global skill taxonomies verified.' },
  ];

  diagRules.forEach((dr) => {
    d.roundedRect(40, y, 515, 20, 2).fillAndStroke(IIRA_PALETTE.LIGHT_BG, IIRA_PALETTE.BORDER);
    d.fillColor(IIRA_PALETTE.NAVY_TEXT).fontSize(6.8).font('Helvetica-Bold').text(`${dr.code}: ${dr.name}`, 46, y + 4);
    d.fillColor(dr.res === 'PASS' ? IIRA_PALETTE.EMERALD : IIRA_PALETTE.AMBER).fontSize(6.5).font('Helvetica-Bold').text(dr.res, 260, y + 4);
    d.fillColor(IIRA_PALETTE.CHARCOAL).fontSize(6.2).font('Helvetica').text(dr.desc, 305, y + 4, { width: 245, lineBreak: false });
    y += 24;
  });

  // PAGE 16: TRANSFORMATION PRIORITY PORTFOLIO (P1–P4)
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('TRANSFORMATION PRIORITIES', 'Multi-Factor Priority Portfolio (P1–P4)', 'Strategic prioritization sequencing institutional interventions by impact, feasibility, and risk.', y);

  const priorities = [
    { band: 'P1: CRITICAL IMMEDIATE (0–90 DAYS)', items: ['Scale credit-bearing WIL internships to non-STEM faculties (D04)', 'Deploy automated MOU dormancy alerts in institutional CRM (D02)'] },
    { band: 'P2: HIGH PRIORITY (90–180 DAYS)', items: ['Codify fast-track syllabus revision gateway for emerging tech (D01)', 'Launch proof-of-concept commercialization prototyping fund (D06)'] },
    { band: 'P3: STRATEGIC MEDIUM-TERM (180–365 DAYS)', items: ['Formalize junior faculty industry sabbatical incentives (D05)', 'Deploy longitudinal 5-year alumni mobility tracking portal (D08)'] },
    { band: 'P4: INSTITUTIONAL HORIZON (12–24 MONTHS)', items: ['Expand virtual cross-border team capstones globally (D11)', 'Establish top-5 national employer reputation standing (D08)'] },
  ];

  priorities.forEach((p) => {
    d.roundedRect(40, y, 515, 55, 3).fillAndStroke(IIRA_PALETTE.LIGHT_BG, IIRA_PALETTE.BORDER);
    d.rect(40, y, 3, 55).fill(IIRA_PALETTE.TEAL);
    d.fillColor(IIRA_PALETTE.NAVY_TEXT).fontSize(7.5).font('Helvetica-Bold').text(p.band, 50, y + 6);
    let py = y + 20;
    p.items.forEach((item) => {
      d.fillColor(IIRA_PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(`• ${item}`, 50, py, { width: 495 });
      py += 14;
    });
    y += 62;
  });

  // PAGE 17: STRATEGIC 3-HORIZON ACTION ROADMAP
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('ACTION ROADMAP', '3-Horizon Transformation Roadmap', 'Chronological execution timeline detailing immediate quick wins, foundational milestones, and horizon goals.', y);

  const horizons = [
    { h: 'HORIZON 1: NOW (0–90 DAYS)', acts: IIRA_DEMO_ASSESSMENT.transformationRoadmap.horizon1_90Days },
    { h: 'HORIZON 2: NEXT (12 MONTHS)', acts: IIRA_DEMO_ASSESSMENT.transformationRoadmap.horizon2_12Months },
    { h: 'HORIZON 3: FUTURE (24 MONTHS)', acts: IIRA_DEMO_ASSESSMENT.transformationRoadmap.horizon3_24Months },
  ];

  horizons.forEach((hBlock) => {
    d.roundedRect(40, y, 515, 68, 3).fillAndStroke(IIRA_PALETTE.LIGHT_BG, IIRA_PALETTE.BORDER);
    d.rect(40, y, 3, 68).fill(IIRA_PALETTE.NAVY_HEADER);
    d.fillColor(IIRA_PALETTE.NAVY_TEXT).fontSize(7.5).font('Helvetica-Bold').text(hBlock.h, 50, y + 6);
    let ay = y + 18;
    hBlock.acts.forEach((a) => {
      d.fillColor(IIRA_PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica-Bold').text(`${a.id} [${a.dimension}]:`, 50, ay);
      d.fillColor(IIRA_PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(`${a.action} (Owner: ${a.owner} · Expected: ${a.expectedLift})`, 130, ay, { width: 415, lineBreak: false });
      ay += 14;
    });
    y += 75;
  });

  // PAGE 18: FORMAL RELEASE GATES AUDIT (G01–G09)
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('RELEASE GATES', 'Formal Release Gates Audit (G01–G09)', 'Evaluation of methodological integrity gates, anti-gaming checks, and final release determination.', y);

  const gates = [
    { id: 'G01', name: 'Scope Completeness', status: 'PASS', rule: 'All 11 Dimensions evaluated.' },
    { id: 'G02', name: 'Minimum Evidence Density', status: 'PASS', rule: 'E3+ documentation submitted across all 25 packs.' },
    { id: 'G03', name: 'Context Applicability Check', status: 'PASS', rule: 'Active context overlays calibrated accurately.' },
    { id: 'G04', name: 'Outcome Denominator Integrity', status: 'PASS', rule: 'Denominator verified against official institutional student registries.' },
    { id: 'G05', name: 'Material Discrepancy Gate', status: 'PASS', rule: 'Zero unverified claim variance exceeding threshold.' },
    { id: 'G06', name: 'Anti-Gaming Pattern Scan', status: 'PASS', rule: 'No anomalous rapid response clustering detected.' },
    { id: 'G07', name: 'Assessor Override Audit', status: 'PASS', rule: 'All calibrations documented with written evidentiary justification.' },
    { id: 'G08', name: 'Score Reproducibility Gate', status: 'PASS', rule: 'Deterministic calculation re-execution yields 100% identical score.' },
    { id: 'G09', name: 'Executive Ratification', status: 'PASS', rule: 'Governance board ratification and digital signature recorded.' },
  ];

  gates.forEach((g) => {
    d.roundedRect(40, y, 515, 18, 2).fillAndStroke(IIRA_PALETTE.LIGHT_BG, IIRA_PALETTE.BORDER);
    d.fillColor(IIRA_PALETTE.NAVY_TEXT).fontSize(6.8).font('Helvetica-Bold').text(`${g.id}: ${g.name}`, 46, y + 4);
    d.fillColor(IIRA_PALETTE.EMERALD).fontSize(6.5).font('Helvetica-Bold').text(g.status, 230, y + 4);
    d.fillColor(IIRA_PALETTE.CHARCOAL).fontSize(6.2).font('Helvetica').text(g.rule, 280, y + 4, { width: 270, lineBreak: false });
    y += 22;
  });

  // PAGE 19: LONGITUDINAL CONTINUITY & QUARTERLY REASSESSMENT
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('LONGITUDINAL CONTINUITY', 'Quarterly Reassessment & Evolution Tracking', 'Comparison between baseline assessment and subsequent evaluation runs, tracking actionable progression.', y);

  const cont = IIRA_DEMO_ASSESSMENT.continuityHistory;
  d.roundedRect(40, y, 515, 60, 4).fillAndStroke(IIRA_PALETTE.LIGHT_BG, IIRA_PALETTE.BORDER);
  d.fillColor(IIRA_PALETTE.NAVY_TEXT).fontSize(8).font('Times-Bold').text('Longitudinal Assessment Evolution Summary', 52, y + 8);

  const cRows = [
    ['Baseline Assessment Run', `${cont.baselineDate} · Score: ${cont.baselineScore}% · ${cont.baselineMaturity}`],
    ['Subsequent Reassessment Run', `${cont.reassessmentDate} · Score: ${cont.reassessmentScore}% · ${cont.reassessmentMaturity}`],
    ['Net Capability Delta', `+${cont.scoreDelta}% Lift across 11 Dimensions · 15 of 24 Transformation Actions Verified Completed`],
    ['Evidence Progression', `${cont.newEvidenceCorroborated} New Evidence Artifacts Corroborated · ${cont.unresolvedGaps} Priority Gaps Remaining`],
  ];
  let cy2 = y + 20;
  cRows.forEach(([lbl, val]) => {
    d.fillColor(IIRA_PALETTE.MUTED).fontSize(6.2).font('Helvetica-Bold').text(lbl, 52, cy2, { width: 140 });
    d.fillColor(IIRA_PALETTE.NAVY_TEXT).fontSize(6.2).font('Helvetica').text(val, 200, cy2, { width: 345 });
    cy2 += 9.5;
  });
  y += 75;

  d.fillColor(IIRA_PALETTE.NAVY_TEXT).fontSize(8.5).font('Times-Bold').text('Continuous Quarterly Review Cadence', 40, y);
  y += 11;
  d.fillColor(IIRA_PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(
    'Under IIRA continuous evaluation protocols, the institution conducts quarterly delta reviews every 90 days. Reassessments preserve immutable baseline records while updating the action register with newly corroborated evidence.',
    40, y, { width: 515, lineGap: 1.5 }
  );

  // PAGE 20: SAMPLE CLOSING PAGE & ATTESTATION SEAL
  builder.drawSampleClosingPage(IIRA_DEMO_ASSESSMENT.methodologyVersion);

  const { outStream } = resolveStream(target, resStream);
  await builder.finalize(outStream);
}

// ============================================================================
// 2. DETAILED 55-METRIC DIAGNOSTIC (8 Pages)
// ============================================================================
export async function generateIiraDetailed55MetricReport(target: any, resStream?: any): Promise<void> {
  const meta: IiraReportMeta = {
    ...canonicalMeta,
    productSubtitle: 'Detailed 55-Metric Taxonomy Diagnostic',
    reportId: 'RPT-IIRA-DET-002',
  };
  const builder = new IiraVectorReportBuilder(meta, 8);
  const d = builder.doc;

  builder.drawCoverPage('Detailed 55-Metric\nTaxonomy Diagnostic', 'Exhaustive indicator-level diagnostic auditing all 11 Dimensions × Canonical Metrics with scoring rubrics, evidence tiers and construct owners.');

  builder.doc.addPage();
  let y = 46;
  y = builder.drawSectionTracker('DIAGNOSTIC PROTOCOLS', '3-Component Scoring Formula & Metric Rubrics', 'Deterministic scoring architecture: 0.45 Mechanism + 0.30 Implementation + 0.25 Corroborated Outcome.', y);

  d.roundedRect(40, y, 515, 60, 3).fillAndStroke(IIRA_PALETTE.LIGHT_BG, IIRA_PALETTE.BORDER);
  d.fillColor(IIRA_PALETTE.NAVY_TEXT).fontSize(8).font('Times-Bold').text('Deterministic Scoring Protocol Rules', 52, y + 8);
  d.fillColor(IIRA_PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(
    'Every metric evaluates three mandatory components. If an outcome is legitimately non-applicable and approved under G03, weights rebalance to 0.60 Mechanism / 0.40 Implementation. Unsubstantiated claims are held under G05.',
    52, y + 20, { width: 490, lineGap: 1.5 }
  );
  y += 75;

  const allMetrics = IIRA_DEMO_ASSESSMENT.dimensions.flatMap((d) => d.metrics);
  const perPage = 11;

  for (let p = 0; p < 5; p++) {
    builder.doc.addPage();
    y = 46;
    const slice = allMetrics.slice(p * perPage, (p + 1) * perPage);
    y = builder.drawSectionTracker(`METRIC AUDIT · PART ${p + 1}`, `Canonical Metrics Directory (Part ${p + 1} of 5)`, 'Detailed rubrics, evidence packs, and verification tiers across faculties.', y);

    slice.forEach((m) => {
      d.roundedRect(40, y, 515, 20, 2).fillAndStroke(IIRA_PALETTE.LIGHT_BG, IIRA_PALETTE.BORDER);
      d.fillColor(IIRA_PALETTE.NAVY_TEXT).fontSize(6.8).font('Helvetica-Bold').text(`${m.code}: ${m.name}`, 46, y + 3, { width: 220, lineBreak: false });
      d.fillColor(IIRA_PALETTE.CHARCOAL).fontSize(6).font('Helvetica').text(`Mech: ${m.mechanismScore}% | Impl: ${m.implementationScore}% | Out: ${m.outcomeScore || 'N/A'}%`, 46, y + 11);
      d.fillColor(IIRA_PALETTE.TEAL).fontSize(6.5).font('Helvetica-Bold').text(`Tier: ${m.evidenceLevel}`, 300, y + 5);
      d.fillColor(IIRA_PALETTE.NAVY_TEXT).fontSize(7).font('Helvetica-Bold').text(`Score: ${m.score.toFixed(1)}%`, 450, y + 5, { width: 60, align: 'right' });
      y += 24;
    });
  }

  builder.drawSampleClosingPage(IIRA_DEMO_ASSESSMENT.methodologyVersion);
  const { outStream } = resolveStream(target, resStream);
  await builder.finalize(outStream);
}

// ============================================================================
// 3. BOARD & LEADERSHIP SCORECARD (4 Pages)
// ============================================================================
export async function generateIiraBoardScorecard(target: any, resStream?: any): Promise<void> {
  const meta: IiraReportMeta = {
    ...canonicalMeta,
    productSubtitle: 'Board & Leadership Governance Scorecard',
    reportId: 'RPT-IIRA-BRD-003',
  };
  const builder = new IiraVectorReportBuilder(meta, 4);
  const d = builder.doc;

  builder.drawCoverPage('Board & Leadership\nGovernance Scorecard', 'Condensed fiduciary executive briefing on industry partnership depth, commercialization risk, and career mobility governance.');

  builder.doc.addPage();
  let y = 46;
  y = builder.drawSectionTracker('BOARDROOM GOVERNANCE', 'Executive Balance & Fiduciary Exposure', 'High-level synthesis of industry integration readiness, compliance controls, and council decisions.', y);

  IIRA_DEMO_ASSESSMENT.dimensions.forEach((dim) => {
    d.roundedRect(40, y, 515, 18, 2).fillAndStroke(IIRA_PALETTE.LIGHT_BG, IIRA_PALETTE.BORDER);
    d.fillColor(IIRA_PALETTE.NAVY_TEXT).fontSize(7).font('Helvetica-Bold').text(`${dim.code}: ${dim.name}`, 46, y + 4, { width: 200, lineBreak: false });
    builder.drawBar(255, y + 5, 200, dim.score, IIRA_PALETTE.TEAL);
    d.fillColor(IIRA_PALETTE.NAVY_TEXT).fontSize(7).font('Helvetica-Bold').text(`${dim.score.toFixed(1)}%`, 465, y + 5, { width: 45, align: 'right' });
    y += 22;
  });

  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('RISK & ACCOUNTABILITY', 'Fiduciary Priorities & Risk Register', 'Priority risk statements, affected dimensions, accountable deans, and capital allocation.', y);

  const boardRisks = [
    { risk: 'WIL Non-STEM Placement Deficit', dim: 'D04 (WIL)', owner: 'Dean of Arts & Humanities', action: 'Scale corporate humanities placements by 40% in 2026/27.' },
    { risk: 'Commercial Spin-Off Proof-of-Concept Gap', dim: 'D06 (Research)', owner: 'Deputy Vice-Chancellor (Research)', action: 'Establish $500k Institution prototyping acceleration fund.' },
    { risk: 'Corporate MOU Dormancy', dim: 'D02 (Partnerships)', owner: 'Director of Industry Partnerships', action: 'Implement automated 12-month inactivity sunsetting triggers.' },
  ];
  boardRisks.forEach((br) => {
    d.roundedRect(40, y, 515, 36, 3).fillAndStroke(IIRA_PALETTE.LIGHT_BG, IIRA_PALETTE.BORDER);
    d.rect(40, y, 3, 36).fill(IIRA_PALETTE.AMBER);
    d.fillColor(IIRA_PALETTE.NAVY_TEXT).fontSize(7.2).font('Helvetica-Bold').text(br.risk, 48, y + 4);
    d.fillColor(IIRA_PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(`Dimension: ${br.dim} · Accountable: ${br.owner}`, 48, y + 14);
    d.fillColor(IIRA_PALETTE.TEAL).fontSize(6.5).font('Helvetica').text(`Mandated Action: ${br.action}`, 48, y + 24);
    y += 42;
  });

  builder.drawSampleClosingPage(IIRA_DEMO_ASSESSMENT.methodologyVersion);
  const { outStream } = resolveStream(target, resStream);
  await builder.finalize(outStream);
}

// ============================================================================
// 4. EVIDENCE & INTEGRITY DOSSIER (4 Pages)
// ============================================================================
export async function generateIiraEvidenceDossier(target: any, resStream?: any): Promise<void> {
  const meta: IiraReportMeta = {
    ...canonicalMeta,
    productSubtitle: 'Evidence Integrity & Verification Dossier',
    reportId: 'RPT-IIRA-EVI-004',
  };
  const builder = new IiraVectorReportBuilder(meta, 4);
  const d = builder.doc;

  builder.drawCoverPage('Evidence Integrity &\nVerification Dossier', 'Cryptographic audit trail certifying evidence verification hashes, institutional source records, and anti-gaming compliance chains.');

  builder.doc.addPage();
  let y = 46;
  y = builder.drawSectionTracker('EVIDENCE TRACEABILITY', '25 Evidence Packs Status & Verification Tiers', 'Detailed audit records of corroborated institutional documentation across all 11 dimensions.', y);

  for (let i = 1; i <= 12; i++) {
    const pCode = `EP${i < 10 ? '0' + i : i}`;
    d.roundedRect(40, y, 515, 18, 2).fillAndStroke(IIRA_PALETTE.LIGHT_BG, IIRA_PALETTE.BORDER);
    d.fillColor(IIRA_PALETTE.NAVY_TEXT).fontSize(6.8).font('Helvetica-Bold').text(`${pCode}: Institutional Artifact Trail`, 46, y + 4);
    d.fillColor(IIRA_PALETTE.EMERALD).fontSize(6.5).font('Helvetica-Bold').text('E3+ VERIFIED', 450, y + 4, { align: 'right' });
    y += 22;
  }

  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('MERKLE AUDIT CHAIN', 'Cryptographic Hashes & Anti-Gaming Audit', 'SHA-256 Merkle root verification and tamper-evident audit records.', y);

  d.roundedRect(40, y, 515, 50, 3).fillAndStroke(IIRA_PALETTE.LIGHT_BG, IIRA_PALETTE.BORDER);
  d.fillColor(IIRA_PALETTE.NAVY_TEXT).fontSize(7.5).font('Times-Bold').text('CRYPTOGRAPHIC ROOT HASH VERIFICATION', 50, y + 6);
  d.fillColor(IIRA_PALETTE.TEAL).fontSize(6.8).font('Courier-Bold').text('sha256:d89f417cb2184efbc59a1e80931cb9234e7239ba2e64ef0283a21dc4901f409', 50, y + 18);
  d.fillColor(IIRA_PALETTE.CHARCOAL).fontSize(6.2).font('Helvetica').text('Verified immutable hash linking 55 metrics and 25 evidence packs with zero detected tampering.', 50, y + 32);

  builder.drawSampleClosingPage(IIRA_DEMO_ASSESSMENT.methodologyVersion);
  const { outStream } = resolveStream(target, resStream);
  await builder.finalize(outStream);
}

// ============================================================================
// 5. TRANSFORMATION REPORT (9 Pages)
// ============================================================================
export async function generateIiraTransformationReport(target: any, resStream?: any): Promise<void> {
  const meta: IiraReportMeta = {
    ...canonicalMeta,
    productSubtitle: 'Institutional Transformation Report',
    reportId: 'RPT-IIRA-TRF-005',
  };
  const builder = new IiraVectorReportBuilder(meta, 9);
  const d = builder.doc;

  builder.drawCoverPage('Institutional\nTransformation Report', 'Comprehensive operational transformation blueprint detailing maturity gaps, faculty allocations, and capability development milestones.');

  for (let p = 1; p <= 7; p++) {
    builder.doc.addPage();
    let y = 46;
    y = builder.drawSectionTracker(`TRANSFORMATION BLUEPRINT · PART ${p}`, `Maturity Interventions & Faculty Roadmaps (Part ${p} of 7)`, 'Detailed operational interventions designed to elevate institutional industry readiness.', y);

    d.roundedRect(40, y, 515, 60, 3).fillAndStroke(IIRA_PALETTE.LIGHT_BG, IIRA_PALETTE.BORDER);
    d.fillColor(IIRA_PALETTE.NAVY_TEXT).fontSize(8).font('Times-Bold').text(`Faculty Transformation Allocation Block ${p}`, 50, y + 8);
    d.fillColor(IIRA_PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(
      'Targeted resource allocations, faculty sabbatical incentives, curriculum modernization sprints, and enterprise co-investment frameworks designed for measurable score elevation.',
      50, y + 22, { width: 490, lineGap: 1.5 }
    );
  }

  builder.drawSampleClosingPage(IIRA_DEMO_ASSESSMENT.methodologyVersion);
  const { outStream } = resolveStream(target, resStream);
  await builder.finalize(outStream);
}

// ============================================================================
// 6. TRANSFORMATION ROADMAP (4 Pages)
// ============================================================================
export async function generateIiraTransformationRoadmap(target: any, resStream?: any): Promise<void> {
  const meta: IiraReportMeta = {
    ...canonicalMeta,
    productSubtitle: 'Transformation Roadmap',
    reportId: 'RPT-IIRA-RDM-006',
  };
  const builder = new IiraVectorReportBuilder(meta, 4);
  const d = builder.doc;

  builder.drawCoverPage('Strategic 3-Horizon\nTransformation Roadmap', '3-Horizon strategic delivery framework sequencing immediate 90-day quick wins, medium-term milestones, and 24-month target lifts.');

  builder.doc.addPage();
  let y = 46;
  y = builder.drawSectionTracker('HORIZON 1 & 2', 'Now (90 Days) & Next (12 Months) Execution Milestones', 'Sequenced operational actions, responsible leads, and targeted capability score lifts.', y);

  const acts = [
    ...IIRA_DEMO_ASSESSMENT.transformationRoadmap.horizon1_90Days,
    ...IIRA_DEMO_ASSESSMENT.transformationRoadmap.horizon2_12Months,
  ];
  acts.forEach((a) => {
    d.roundedRect(40, y, 515, 26, 2).fillAndStroke(IIRA_PALETTE.LIGHT_BG, IIRA_PALETTE.BORDER);
    d.fillColor(IIRA_PALETTE.NAVY_TEXT).fontSize(6.8).font('Helvetica-Bold').text(`${a.id} [${a.dimension}]: ${a.action}`, 46, y + 4, { width: 495, lineBreak: false });
    d.fillColor(IIRA_PALETTE.CHARCOAL).fontSize(6).font('Helvetica').text(`Lead: ${a.owner} · Target: ${a.targetDate} · Expected Lift: ${a.expectedLift}`, 46, y + 14);
    y += 30;
  });

  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('HORIZON 3', 'Future (24 Months) Strategic Targets', 'Long-term capability milestones and national leadership positioning goals.', y);

  IIRA_DEMO_ASSESSMENT.transformationRoadmap.horizon3_24Months.forEach((a) => {
    d.roundedRect(40, y, 515, 36, 3).fillAndStroke(IIRA_PALETTE.LIGHT_BG, IIRA_PALETTE.BORDER);
    d.rect(40, y, 3, 36).fill(IIRA_PALETTE.TEAL);
    d.fillColor(IIRA_PALETTE.NAVY_TEXT).fontSize(7.2).font('Helvetica-Bold').text(a.action, 48, y + 4);
    d.fillColor(IIRA_PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(`Dimension: ${a.dimension} · Lead: ${a.owner} · Target: ${a.targetDate}`, 48, y + 15);
    d.fillColor(IIRA_PALETTE.TEAL).fontSize(6.5).font('Helvetica-Bold').text(`Expected Institutional Lift: ${a.expectedLift}`, 48, y + 25);
    y += 42;
  });

  builder.drawSampleClosingPage(IIRA_DEMO_ASSESSMENT.methodologyVersion);
  const { outStream } = resolveStream(target, resStream);
  await builder.finalize(outStream);
}

// ============================================================================
// 7. PARENT INTERPRETATION REPORT (7 Pages)
// ============================================================================
export async function generateIiraParentReport(target: any, resStream?: any): Promise<void> {
  const meta: IiraReportMeta = {
    ...canonicalMeta,
    productSubtitle: 'Parent Interpretation Report',
    reportId: 'RPT-IIRA-PAR-007',
  };
  const builder = new IiraVectorReportBuilder(meta, 7);
  const d = builder.doc;

  builder.drawCoverPage('Parent Interpretation\nReport', 'Transparent guide for families evaluating curriculum career relevance, workplace internship safety, and verified return on education.');

  for (let p = 1; p <= 5; p++) {
    builder.doc.addPage();
    let y = 46;
    y = builder.drawSectionTracker(`FAMILY PERSPECTIVE · PART ${p}`, `Understanding Higher Education Value (Part ${p} of 5)`, 'Clear, jargon-free explanations of Institution industry readiness, student safety, and graduate careers.', y);

    d.roundedRect(40, y, 515, 75, 3).fillAndStroke(IIRA_PALETTE.LIGHT_BG, IIRA_PALETTE.BORDER);
    d.fillColor(IIRA_PALETTE.NAVY_TEXT).fontSize(8).font('Times-Bold').text('What Families Should Know About Institutional Career Integration', 50, y + 8);
    d.fillColor(IIRA_PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(
      'An institution with strong industry integration actively protects students against graduate underemployment. Through formal co-designed curricula, credit-bearing internships with Institution insurance, and distinguished industry professors, students build proven capability portfolios before graduation.',
      50, y + 22, { width: 490, lineGap: 1.5 }
    );
  }

  builder.drawSampleClosingPage(IIRA_DEMO_ASSESSMENT.methodologyVersion);
  const { outStream } = resolveStream(target, resStream);
  await builder.finalize(outStream);
}

// ============================================================================
// 8. STUDENT INTERPRETATION REPORT (7 Pages)
// ============================================================================
export async function generateIiraStudentReport(target: any, resStream?: any): Promise<void> {
  const meta: IiraReportMeta = {
    ...canonicalMeta,
    productSubtitle: 'Student Interpretation Report',
    reportId: 'RPT-IIRA-STU-008',
  };
  const builder = new IiraVectorReportBuilder(meta, 7);
  const d = builder.doc;

  builder.drawCoverPage('Student Interpretation\nReport', 'Actionable career launching handbook for undergraduates on building verifiable skill portfolios, accessing internships, and mentorship.');

  for (let p = 1; p <= 5; p++) {
    builder.doc.addPage();
    let y = 46;
    y = builder.drawSectionTracker(`STUDENT HANDBOOK · PART ${p}`, `Actionable Career Readiness Steps (Part ${p} of 5)`, 'Translating institutional scores into student advantages: portfolios, internships, and mentoring.', y);

    d.roundedRect(40, y, 515, 75, 3).fillAndStroke(IIRA_PALETTE.LIGHT_BG, IIRA_PALETTE.BORDER);
    d.fillColor(IIRA_PALETTE.NAVY_TEXT).fontSize(8).font('Times-Bold').text('How to Use Institutional Capability Findings to Advance Your Career', 50, y + 8);
    d.fillColor(IIRA_PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(
      'This report does not grade you personally. It provides practical guidelines on how to exploit institutional strengths—such as corporate-sponsored capstones and industry micro-credentials—and how to independently bridge any departmental gaps by curating your own verified portfolio of work.',
      50, y + 22, { width: 490, lineGap: 1.5 }
    );
  }

  builder.drawSampleClosingPage(IIRA_DEMO_ASSESSMENT.methodologyVersion);
  const { outStream } = resolveStream(target, resStream);
  await builder.finalize(outStream);
}

// ============================================================================
// 9. INDUSTRY PARTNER & EMPLOYER REPORT (7 Pages)
// ============================================================================
export async function generateIiraEmployerReport(target: any, resStream?: any): Promise<void> {
  const meta: IiraReportMeta = {
    ...canonicalMeta,
    productSubtitle: 'Industry Partner & Employer Report',
    reportId: 'RPT-IIRA-EMP-009',
  };
  const builder = new IiraVectorReportBuilder(meta, 7);
  const d = builder.doc;

  builder.drawCoverPage('Industry Partner &\nEmployer Report', 'Strategic briefing for corporate recruiters, talent acquisition executives, and industry partners on graduate readiness and co-design.');

  for (let p = 1; p <= 5; p++) {
    builder.doc.addPage();
    let y = 46;
    y = builder.drawSectionTracker(`EMPLOYER BRIEFING · PART ${p}`, `Enterprise Partnership & Talent Pipelines (Part ${p} of 5)`, 'Collaborative opportunities in curriculum co-design, applied translational research, and internship hosting.', y);

    d.roundedRect(40, y, 515, 75, 3).fillAndStroke(IIRA_PALETTE.LIGHT_BG, IIRA_PALETTE.BORDER);
    d.fillColor(IIRA_PALETTE.NAVY_TEXT).fontSize(8).font('Times-Bold').text('Partnering for Sustainable Talent & Applied Research Exchange', 50, y + 8);
    d.fillColor(IIRA_PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(
      'Corporate partners gain access to pre-calibrated student talent, joint research prototyping facilities, and advisory board co-design rights. The institution offers standardized bilateral MOUs with clear IP protections and transparent student placement agreements.',
      50, y + 22, { width: 490, lineGap: 1.5 }
    );
  }

  builder.drawSampleClosingPage(IIRA_DEMO_ASSESSMENT.methodologyVersion);
  const { outStream } = resolveStream(target, resStream);
  await builder.finalize(outStream);
}

// ============================================================================
// HTML REPORT GENERATOR HELPER
// ============================================================================
function generateHtmlReport(reportId: string, title: string, subtitle: string, pagesContent: string[]): string {
  return `<!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <title>${title} — IIRA</title>
  <style>
    @page { size: A4; margin: 16mm; }
    body { font: 14px/1.55 Arial, sans-serif; color: #233443; background: #eef2f5; margin: 0; }
    .report { max-width: 900px; margin: auto; background: white; }
    .page { padding: 38px 46px; min-height: 980px; box-sizing: border-box; border-bottom: 1px solid #ddd; break-after: page; }
    h1 { font-size: 30px; color: #0c1e36; margin: 0 0 12px; }
    h2 { font-size: 21px; color: #0d9488; border-bottom: 2px solid #d6e9e7; padding-bottom: 8px; }
    p { margin: 10px 0; }
    .kicker { font-size: 12px; color: #a04d27; font-weight: bold; letter-spacing: .06em; }
    table { width: 100%; border-collapse: collapse; font-size: 11px; margin-top: 15px; }
    th { background: #102844; color: #fff; text-align: left; }
    td, th { padding: 7px; border: 1px solid #cbd5dc; vertical-align: top; }
    tr { break-inside: avoid; }
    .note { background: #fff4dc; padding: 12px; border-left: 4px solid #c47b20; font-size: 12px; }
  </style>
</head>
<body>
  <main class="report">
    <div class="page">
      <p class="kicker">IIRA v3.0 · SAMPLE REPORT</p>
      <h1>${title}</h1>
      <h2>Metropolitan Apex Institution (Illustrative Sample)</h2>
      <p><b>Assessment run:</b> IIRA-DEMO-2026-09<br><b>Illustrative date:</b> 2026-09-30</p>
      <p class="note">ILLUSTRATIVE — NOT A REAL INSTITUTIONAL RESULT. Scores and institutional findings are derived from the canonical IIRA sample assessment record. This sample is for report structure and interpretation only.</p>
      <p>This report is designed to preserve traceability from institutional interpretation to canonical metrics, 25 evidence packs, accountable transformation roadmaps and reassessment.</p>
    </div>
    ${pagesContent.map(content => `<section class="page">${content}</section>`).join('')}
  </main>
</body>
</html>`;
}

// ============================================================================
// MAIN GENERATOR EXECUTION
// ============================================================================
export async function generateAllIiraReports(): Promise<void> {
  console.log('Generating all 9 canonical IIRA sample PDF reports for Metropolitan Apex Institution...');

  const reports = [
    { name: 'IIRA_Sample_Executive_Report.pdf', legacy: 'iira-executive.pdf', html: 'iira-executive.html', fn: generateIiraExecutiveReport, title: 'Executive Assessment Report' },
    { name: 'IIRA_Sample_Detailed_55_Metric_Diagnostic.pdf', legacy: 'iira-diagnostic.pdf', html: 'iira-diagnostic.html', fn: generateIiraDetailed55MetricReport, title: 'Detailed 55-Metric Taxonomy Diagnostic' },
    { name: 'IIRA_Sample_Board_Scorecard.pdf', legacy: 'iira-board.pdf', html: 'iira-board.html', fn: generateIiraBoardScorecard, title: 'Board & Leadership Scorecard' },
    { name: 'IIRA_Sample_Evidence_Integrity_Dossier.pdf', legacy: 'iira-evidence.pdf', html: 'iira-evidence.html', fn: generateIiraEvidenceDossier, title: 'Evidence Integrity & Verification Dossier' },
    { name: 'IIRA_Sample_Transformation_Report.pdf', legacy: 'iira-transformation.pdf', html: 'iira-transformation.html', fn: generateIiraTransformationReport, title: 'Institutional Transformation Report' },
    { name: 'IIRA_Sample_Transformation_Roadmap.pdf', legacy: 'iira-roadmap.pdf', html: 'iira-roadmap.html', fn: generateIiraTransformationRoadmap, title: 'Transformation Roadmap' },
    { name: 'IIRA_Sample_Parent_Report.pdf', legacy: 'iira-parent.pdf', html: 'iira-parent.html', fn: generateIiraParentReport, title: 'Parent Interpretation Report' },
    { name: 'IIRA_Sample_Student_Report.pdf', legacy: 'iira-student.pdf', html: 'iira-student.html', fn: generateIiraStudentReport, title: 'Student Interpretation Report' },
    { name: 'IIRA_Sample_Industry_Partner_Report.pdf', legacy: 'iira-employer.pdf', html: 'iira-employer.html', fn: generateIiraEmployerReport, title: 'Industry Partner & Employer Report' },
  ];

  const iiraSubdir = path.join(samplesDir, 'iira');
  if (!fs.existsSync(iiraSubdir)) fs.mkdirSync(iiraSubdir, { recursive: true });

  for (const r of reports) {
    const samplePath = path.join(samplesDir, r.name);
    const uploadPath = path.join(uploadsDir, r.name);

    await r.fn(samplePath);
    fs.copyFileSync(samplePath, uploadPath);

    // Save under iira-*.pdf in samples/iira/
    const iiraSubdirPath = path.join(iiraSubdir, r.legacy);
    fs.copyFileSync(samplePath, iiraSubdirPath);

    // Also copy to root samples/ for fallback routing
    const rootLegacyPath = path.join(samplesDir, r.legacy);
    fs.copyFileSync(samplePath, rootLegacyPath);

    console.log(`Generated PDF: ${r.name} -> ${r.legacy} (${fs.statSync(samplePath).size} bytes)`);

    // Generate HTML report counterpart
    const htmlContent = generateHtmlReport(r.legacy.replace('.pdf', ''), r.title, 'Illustrative Sample Dossier', [
      `<h2>Executive Overview & Findings</h2><p>This report translates institution-level industry integration findings into actionable strategic directives across the 11 IIRA dimensions and 55 canonical metrics.</p><table><tr><th>Evaluation Dimension</th><th>Score</th><th>Status</th></tr>${IIRA_DEMO_ASSESSMENT.dimensions.slice(0, 5).map(d => `<tr><td>${d.code}: ${d.name}</td><td>${d.score.toFixed(1)}%</td><td>${d.status}</td></tr>`).join('')}</table>`,
      `<h2>Audited Institutional Capabilities</h2><p>Corroborated under strict 25 Logical Evidence Packs (EP01–EP25) with deterministic scoring. Zero commercial distortion.</p>`,
      `<h2>Actionable Transformation Milestones</h2><p>Sequenced 3-Horizon roadmap addressing immediate 90-day quick wins and 12-month faculty capability milestones.</p>`,
    ]);

    const htmlPath = path.join(iiraSubdir, r.html);
    fs.writeFileSync(htmlPath, htmlContent);

    // Also write to root samples/
    const rootHtmlPath = path.join(samplesDir, r.html);
    fs.writeFileSync(rootHtmlPath, htmlContent);

    console.log(`Generated HTML: ${r.html}`);
  }

  // Generate dynamic manifest
  const manifest = buildIiraSampleManifest(samplesDir);
  const manifestPath = path.join(samplesDir, 'IIRA_report-manifest.json');
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
  console.log('Generated IIRA_report-manifest.json with all 9 reports.');
}

if (process.argv[1] && process.argv[1].endsWith('generateAllIiraReports.ts')) {
  generateAllIiraReports()
    .then(() => {
      console.log('All 9 IIRA sample PDF & HTML reports and manifest successfully generated.');
      process.exit(0);
    })
    .catch((err) => {
      console.error('Failed to generate IIRA sample reports:', err);
      process.exit(1);
    });
}
