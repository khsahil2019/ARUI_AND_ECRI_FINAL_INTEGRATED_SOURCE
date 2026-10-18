import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { EcriVectorReportBuilder, PALETTE, ReportMeta } from './ecriReportBuilder.js';
import { ECRI_DEMO_ASSESSMENT } from '../methodology/ecriDemoAssessment.js';
import { buildReportManifest } from './manifest.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const rootDir = path.resolve(__dirname, '../../../..');
const samplesDir = path.join(rootDir, 'university-insights-main/public/samples');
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

// ============================================================================
// 1. REBUILD 20-PAGE ECRI EXECUTIVE INSTITUTIONAL ASSESSMENT REPORT
// ============================================================================
export async function generateEcriExecutiveReport(outputPath: string): Promise<void> {
  const meta: ReportMeta = {
    ...canonicalMeta,
    productSubtitle: 'Executive Institutional Assessment Report',
    reportId: 'RPT-ECRI-EXEC-001',
  };
  const builder = new EcriVectorReportBuilder(meta, 20);
  const d = builder.doc;

  // PAGE 1: COVER PAGE
  builder.drawCoverPage();

  // PAGE 2: REPORT INFORMATION & CONTENTS
  builder.doc.addPage();
  let y = 46;
  y = builder.drawSectionTracker('REPORT INFORMATION', 'About this report', 'This report presents the ECRI Institutional Assessment for Metropolitan Apex University across all eleven dimensions in the comprehensive scope.', y);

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
    d.fillColor(PALETTE.CHARCOAL).fontSize(7.5).font('Helvetica').text(label, 45, y + 2, { width: 140 });
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(7.5).font(label === 'Institution' ? 'Helvetica-Bold' : 'Helvetica').text(val, 195, y + 2, { width: 355 });
    d.rect(40, y + (val.includes('\n') ? 22 : 14), 515, 0.4).fill(PALETTE.BORDER);
    y += (val.includes('\n') ? 25 : 16);
  });
  y += 8;

  d.fillColor(PALETTE.NAVY_TEXT).fontSize(9.5).font('Times-Bold').text('How to read this report', 40, y);
  y += 13;
  d.fillColor(PALETTE.CHARCOAL).fontSize(7.5).font('Helvetica').text(
    'Current maturity is the level the institution demonstrates today on a 0–5 scale, evaluated against domain-specific anchors and corroborated with evidence. Required maturity is derived from mandate, employer exposure, and disciplinary consequence. Transformation distance is required minus current (diagnostic gap). Evidence confidence describes corroboration quality.',
    40, y, { width: 515, lineGap: 2 }
  );
  y += 36;

  builder.drawCallout(y, '', 'Assessment coverage: 11 of 11 dimensions. Comprehensive institutional evaluation across all 132 canonical metrics. Synthetic illustrative demonstration data.', 'teal');
  y += 42;

  d.fillColor(PALETTE.NAVY_TEXT).fontSize(9.5).font('Times-Bold').text('Contents', 40, y);
  y += 12;
  const tocItems = [
    '1. Executive summary', '2. Institutional context and profile', '3. Assessment scope and coverage',
    '4. Overall ECRI position', '5. Dimension results — D01 through D11', '6. Cross-domain dependencies & pathways',
    '7. Evidence integrity & confidence', '8. Evidence-supported observations & strengths', '9. Priority transformation actions',
    '10. 3-Horizon implementation roadmap', '11. Methodology & limitations', '12. Continuous assessment & closing'
  ];
  tocItems.forEach((item) => {
    d.fillColor(PALETTE.CHARCOAL).fontSize(7.5).font('Helvetica').text(item, 45, y + 1);
    d.rect(40, y + 11, 515, 0.4).fill(PALETTE.BORDER);
    y += 12;
  });

  // PAGE 3: EXECUTIVE SUMMARY
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('EXECUTIVE SUMMARY', 'Executive summary', 'High-level synthesis of institutional employability capability, strengths, gaps and transformation priorities.', y);

  builder.drawScoreCard(y, ECRI_DEMO_ASSESSMENT.overallScore, ECRI_DEMO_ASSESSMENT.overallMaturityLabel, 'Comprehensive 11-dimension evaluation across 132 canonical metrics (84th Percentile).');
  y += 75;

  d.fillColor(PALETTE.NAVY_TEXT).fontSize(9.5).font('Times-Bold').text('Summary Assessment', 40, y);
  y += 13;
  d.fillColor(PALETTE.CHARCOAL).fontSize(7.5).font('Helvetica').text(
    'Metropolitan Apex University demonstrates an established and scaling employability profile (Overall Score: 74.8 / 100, Level 4). The institution exhibits exceptional performance in Industry-Aligned Curriculum (D03: 81.0), Digital & AI-Era Work Readiness (D07: 79.0), Employer Demand Intelligence (D01: 78.0), and Employer Engagement (D09: 77.0).\n\n' +
    'The primary strategic opportunities lie in Experiential & Practice-Based Learning (D04: 67.0, Distance +1) and Portfolio & Capability Signalling (D08: 69.0), where scaling structured WIL placement equity and W3C digital badging represent immediate high-yield levers.',
    40, y, { width: 515, lineGap: 2.5 }
  );
  y += 62;

  d.fillColor(PALETTE.NAVY_TEXT).fontSize(9.5).font('Times-Bold').text('Key Institutional Strengths & Focus Areas', 40, y);
  y += 12;
  const strengthCards = [
    { title: 'Industry-Aligned Curriculum (D03: 81.0)', text: '84% of degree programmes feature mandatory biennial industry co-design reviews with live employer problem briefs.' },
    { title: 'Digital & AI-Era Readiness (D07: 79.0)', text: 'Campus-wide AI literacy credential embedded with 92% student completion rate and ethical AI usage guidelines.' },
    { title: 'Employment Outcome Quality (D10: 73.0)', text: '89.2% full-time employment at 6 months with +14.8% starting salary premium in STEM and Business clusters.' },
  ];
  strengthCards.forEach((c) => {
    d.roundedRect(40, y, 515, 30, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
    d.rect(40, y, 3, 30).fill(PALETTE.TEAL);
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(7.5).font('Helvetica-Bold').text(c.title, 48, y + 4);
    d.fillColor(PALETTE.CHARCOAL).fontSize(7).font('Helvetica').text(c.text, 48, y + 15, { width: 495 });
    y += 34;
  });

  // PAGE 4: INSTITUTIONAL CONTEXT & OVERALL ECRI POSITION
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('INSTITUTIONAL POSITION', 'Overall ECRI Position & Benchmark', 'Detailed profile of institutional capability balance, transformation distance and benchmark cohort.', y);

  builder.drawScoreCard(y, ECRI_DEMO_ASSESSMENT.overallScore, 'Level 4 · Transformative & Scaling', 'Positioned in the Top Decile (Tier 1 Benchmark Cohort) among 48 evaluated institutions.');
  y += 75;

  d.fillColor(PALETTE.NAVY_TEXT).fontSize(9.5).font('Times-Bold').text('11-Dimension Capability & Maturity Profile', 40, y);
  y += 12;

  // Table header
  d.rect(40, y, 515, 14).fill(PALETTE.LIGHT_BG);
  d.fillColor(PALETTE.MUTED).fontSize(6.5).font('Helvetica-Bold').text('CODE', 45, y + 4);
  d.text('DIMENSION', 80, y + 4);
  d.text('SCORE', 260, y + 4);
  d.text('CURRENT', 320, y + 4);
  d.text('REQUIRED', 380, y + 4);
  d.text('DISTANCE', 440, y + 4);
  d.text('STATUS', 490, y + 4);
  y += 16;

  ECRI_DEMO_ASSESSMENT.dimensionsList.forEach((dim) => {
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(7.5).font('Helvetica-Bold').text(dim.code, 45, y + 2);
    d.fillColor(PALETTE.CHARCOAL).fontSize(7.5).font('Helvetica').text(dim.name, 80, y + 2, { width: 175, lineBreak: false });
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(7.5).font('Helvetica-Bold').text(`${dim.score.toFixed(1)} / 100`, 260, y + 2);
    d.fillColor(PALETTE.CHARCOAL).fontSize(7.5).font('Helvetica').text(`Level ${dim.currentMaturity}`, 320, y + 2);
    d.fillColor(PALETTE.CHARCOAL).fontSize(7.5).font('Helvetica').text(`Level ${dim.requiredMaturity}`, 380, y + 2);
    d.fillColor(dim.transformationDistance.startsWith('+') ? PALETTE.AMBER : PALETTE.TEAL).fontSize(7.5).font('Helvetica-Bold').text(dim.transformationDistance, 440, y + 2);
    d.fillColor(dim.status === 'INTEGRATED' ? PALETTE.TEAL : PALETTE.CHARCOAL).fontSize(7).font('Helvetica-Bold').text(dim.status, 490, y + 2);
    d.rect(40, y + 14, 515, 0.4).fill(PALETTE.BORDER);
    y += 15;
  });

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
      metricsSummary: '12 of 12 metrics evaluated and corroborated',
      capabilities: dim.metrics.slice(0, 4).map((m) => ({
        name: m.name,
        score: m.score,
        status: 'ASSESSED',
        evidence: m.evidenceLevel,
      })),
      strengths: dim.strengths.map((s) => ({
        finding: s,
        text: 'Established operational capability verified through institutional documentation.',
        domain: dim.code,
        evidence: 'E3',
      })),
      gaps: dim.gaps.map((g) => ({
        finding: g,
        text: 'Opportunity for enhanced institutional integration and automated monitoring.',
        domain: dim.code,
        evidence: 'E2',
      })),
      claimsAwaiting: [],
      institutionalData: [
        { ref: `${dim.code}-POL`, item: 'Formally Approved Institutional Governance Policy', value: 'Yes (Active)', state: 'VERIFIED' },
        { ref: `${dim.code}-AUD`, item: 'Annual Curriculum & Stakeholder Audit Cycle', value: '14 Faculties', state: 'VERIFIED' },
        { ref: `${dim.code}-MET`, item: '12 Canonical Metrics Scored & Corroborated', value: '12 of 12 (100%)', state: 'CORROBORATED' },
      ],
      assessorObservation: dim.assessorObservation,
    });
  });

  // PAGE 16: CROSS-DOMAIN INTELLIGENCE & PATHWAY COHERENCE
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('CROSS-DOMAIN INTELLIGENCE', 'Cross-Domain Diagnostic & Coherence', 'Analysis of systemic alignment across the complete graduate employability lifecycle.', y);

  builder.drawCallout(y, 'Primary Pathway Analysis', ECRI_DEMO_ASSESSMENT.crossDomainIntelligence.pathway, 'teal');
  y += 50;

  d.fillColor(PALETTE.NAVY_TEXT).fontSize(9.5).font('Times-Bold').text('Systemic Coherence Findings', 40, y);
  y += 12;
  ECRI_DEMO_ASSESSMENT.crossDomainIntelligence.observations.forEach((obs) => {
    d.roundedRect(40, y, 515, 32, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
    d.rect(40, y, 3, 32).fill(PALETTE.TEAL);
    d.fillColor(PALETTE.CHARCOAL).fontSize(7.5).font('Helvetica').text(obs, 50, y + 6, { width: 495, lineGap: 2 });
    y += 36;
  });
  y += 8;

  d.fillColor(PALETTE.NAVY_TEXT).fontSize(9.5).font('Times-Bold').text('Diagnostic Breaking Points & Friction Levers', 40, y);
  y += 12;
  ECRI_DEMO_ASSESSMENT.crossDomainIntelligence.breakingPoints.forEach((bp) => {
    d.roundedRect(40, y, 515, 32, 3).fillAndStroke(PALETTE.ROSE_LIGHT, PALETTE.BORDER);
    d.rect(40, y, 3, 32).fill(PALETTE.ROSE);
    d.fillColor(PALETTE.CHARCOAL).fontSize(7.5).font('Helvetica').text(bp, 50, y + 6, { width: 495, lineGap: 2 });
    y += 36;
  });

  // PAGE 17: EVIDENCE INTEGRITY & CONFIDENCE
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('EVIDENCE INTEGRITY', 'Evidence Dossier & Corroboration Audit', 'Audit trails, artifact verification hashes, and evidence confidence scoring across all 11 dimensions.', y);

  builder.drawScoreCard(y, 88.0, 'Evidence Confidence: High (E3+)', '36 corroborating institutional artifacts audited with zero uncorroborated high-maturity claims.');
  y += 75;

  d.fillColor(PALETTE.NAVY_TEXT).fontSize(9.5).font('Times-Bold').text('Key Corroborated Institutional Evidence Artifacts', 40, y);
  y += 12;
  ECRI_DEMO_ASSESSMENT.evidenceDossier.forEach((ev) => {
    d.roundedRect(40, y, 515, 36, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
    d.rect(40, y, 3, 36).fill(PALETTE.TEAL);
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(7.5).font('Helvetica-Bold').text(`${ev.id} · ${ev.title} [Level: ${ev.level}]`, 50, y + 5);
    d.fillColor(PALETTE.CHARCOAL).fontSize(7).font('Helvetica').text(`${ev.description}\nTraceability: ${ev.traceability}`, 50, y + 16, { width: 495 });
    y += 40;
  });

  // PAGE 18: TRANSFORMATION ACTIONS & 3-HORIZON ROADMAP
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('TRANSFORMATION ROADMAP', 'Strategic 3-Horizon Action Matrix', 'Prescribed institutional interventions phased across immediate (90-day), medium-term (12-month) and longitudinal horizons.', y);

  ECRI_DEMO_ASSESSMENT.roadmap.forEach((act) => {
    d.roundedRect(40, y, 515, 46, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
    d.rect(40, y, 3, 46).fill(act.priority === 'CRITICAL' ? PALETTE.ROSE : act.priority === 'HIGH' ? PALETTE.AMBER : PALETTE.TEAL);
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(7.5).font('Helvetica-Bold').text(`${act.id} · ${act.horizonLabel} — ${act.dimensionName} (Priority: ${act.priority})`, 50, y + 5);
    d.fillColor(PALETTE.CHARCOAL).fontSize(7).font('Helvetica').text(`Action: ${act.action}\nOwner: ${act.owner} | Success Measure: ${act.successMeasure}`, 50, y + 17, { width: 495, lineGap: 1.5 });
    y += 50;
  });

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
    d.roundedRect(40, y, 515, 34, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
    d.rect(40, y, 3, 34).fill(PALETTE.TEAL);
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(7.5).font('Helvetica-Bold').text(mn.title, 50, y + 5);
    d.fillColor(PALETTE.CHARCOAL).fontSize(7).font('Helvetica').text(mn.text, 50, y + 16, { width: 495 });
    y += 38;
  });

  // PAGE 20: SAMPLE CLOSING PAGE (Section 27 of spec)
  builder.drawSampleClosingPage(ECRI_DEMO_ASSESSMENT.methodologyVersion);

  const outStream = fs.createWriteStream(outputPath);
  await builder.finalize(outStream);
}

// ============================================================================
// 2. REBUILD DETAILED 132-METRIC DIAGNOSTIC REPORT (All 132 Canonical Metrics)
// ============================================================================
// ============================================================================
// 2. REBUILD DETAILED 132-METRIC DIAGNOSTIC REPORT (All 132 Canonical Metrics)
// ============================================================================
export async function generateEcriDetailed132MetricReport(outputPath: string): Promise<void> {
  const meta: ReportMeta = {
    ...canonicalMeta,
    productSubtitle: 'Detailed 132-Metric Diagnostic Report',
    reportId: 'RPT-ECRI-DET-002',
  };
  // 8 Complete, densely packed pages: Cover + Taxonomy/Baseline + 5 Pages (2 Dims/Page) + Page 8 (D11 + Closing Assurance)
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
    d.roundedRect(kx, y, kpiW, 46, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
    d.fillColor(PALETTE.MUTED).fontSize(5.5).font('Helvetica-Bold').text(k.label, kx + 6, y + 6);
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(13).font('Times-Bold').text(k.val, kx + 6, y + 16);
    d.fillColor(PALETTE.CHARCOAL).fontSize(6).font('Helvetica').text(k.sub, kx + 6, y + 32);
  });
  y += 54;

  // Scoring Standard description
  d.fillColor(PALETTE.NAVY_TEXT).fontSize(9).font('Times-Bold').text('Metric Distribution & Standardized Rubric Architecture', 40, y);
  y += 11;
  d.fillColor(PALETTE.CHARCOAL).fontSize(7).font('Helvetica').text(
    'Every metric is evaluated on a standardized 0–100 rubric scale calibrated against 5 distinct maturity levels (L1–L5), implementation penetration (0–100%), and evidence corroboration levels (E0–E4). Transformation distance reflects the gap between mandate-derived requirement and current operational capability.',
    40, y, { width: 515, lineGap: 1.5 }
  );
  y += 24;

  // 11 Dimensions Summary Table (fills the middle of Page 2)
  d.fillColor(PALETTE.NAVY_TEXT).fontSize(9).font('Times-Bold').text('11-Dimension Capability & Maturity Baseline Scorecard', 40, y);
  y += 11;

  d.rect(40, y, 515, 14).fill(PALETTE.LIGHT_BG);
  d.fillColor(PALETTE.MUTED).fontSize(6).font('Helvetica-Bold').text('CODE', 45, y + 4);
  d.text('DIMENSION', 80, y + 4);
  d.text('METRICS', 240, y + 4);
  d.text('SCORE', 285, y + 4);
  d.text('CURRENT', 335, y + 4);
  d.text('REQUIRED', 385, y + 4);
  d.text('DISTANCE', 435, y + 4);
  d.text('CONFIDENCE', 480, y + 4);
  d.text('STATUS', 525, y + 4);
  y += 15;

  ECRI_DEMO_ASSESSMENT.dimensionsList.forEach((dim) => {
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(7).font('Helvetica-Bold').text(dim.code, 45, y + 2);
    d.fillColor(PALETTE.CHARCOAL).fontSize(7).font('Helvetica').text(dim.name, 80, y + 2, { width: 155, lineBreak: false });
    d.fillColor(PALETTE.CHARCOAL).fontSize(7).font('Helvetica').text('12 / 12', 240, y + 2);
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(7).font('Helvetica-Bold').text(`${dim.score.toFixed(1)}`, 285, y + 2);
    d.fillColor(PALETTE.CHARCOAL).fontSize(7).font('Helvetica').text(`Level ${dim.currentMaturity}`, 335, y + 2);
    d.fillColor(PALETTE.CHARCOAL).fontSize(7).font('Helvetica').text(`Level ${dim.requiredMaturity}`, 385, y + 2);
    d.fillColor(dim.transformationDistance.startsWith('+') ? PALETTE.AMBER : PALETTE.TEAL).fontSize(7).font('Helvetica-Bold').text(dim.transformationDistance, 435, y + 2);
    d.fillColor(PALETTE.CHARCOAL).fontSize(7).font('Helvetica').text(`${dim.evidenceConfidence}%`, 480, y + 2);
    d.fillColor(dim.status === 'INTEGRATED' ? PALETTE.TEAL : PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica-Bold').text(dim.status, 525, y + 2);
    d.rect(40, y + 12, 515, 0.4).fill(PALETTE.BORDER);
    y += 13.5;
  });
  y += 12;

  // Bottom Double Panel: Rubric Scale & Evidence Provenance (filling Page 2 completely)
  const panelW = 252;
  // Left: Rubric Maturity Anchors
  d.roundedRect(40, y, panelW, 85, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
  d.rect(40, y, 3, 85).fill(PALETTE.NAVY_COVER);
  d.fillColor(PALETTE.NAVY_TEXT).fontSize(7.5).font('Helvetica-Bold').text('RUBRIC MATURITY ANCHORS (L1–L5)', 48, y + 6);
  const maturityLevels = [
    'Level 1 (Ad-Hoc): Unstructured, siloed practices with no formal institutional policy.',
    'Level 2 (Emerging): Initial departmental pilots with partial process definition.',
    'Level 3 (Established): Institutionally standardized framework operational across schools.',
    'Level 4 (Integrated): Systematic co-design with external employers & data feedback loops.',
    'Level 5 (Transformative): Sector-leading, adaptive AI telemetry with continuous review.',
  ];
  maturityLevels.forEach((ml, mi) => {
    d.fillColor(PALETTE.CHARCOAL).fontSize(5.8).font('Helvetica').text(ml, 48, y + 18 + mi * 13, { width: panelW - 14 });
  });

  // Right: Evidence Assurance Standard
  d.roundedRect(40 + panelW + 11, y, panelW, 85, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
  d.rect(40 + panelW + 11, y, 3, 85).fill(PALETTE.TEAL);
  d.fillColor(PALETTE.NAVY_TEXT).fontSize(7.5).font('Helvetica-Bold').text('EVIDENCE PROVENANCE STANDARDS (E0–E4)', 40 + panelW + 19, y + 6);
  const evidenceLevels = [
    'E0 (Asserted): Uncorroborated institutional self-claim (zero score credit).',
    'E1 (Informal): Departmental anecdotes, meeting presentations, or draft notes.',
    'E2 (Documented): Formally approved institutional policies, syllabi, or charters.',
    'E3 (Audited): Verified LMS/SIS analytics, employer MOUs, and graduate survey trails.',
    'E4 (External): Independent statutory accreditations, tax data, or national registries.',
  ];
  evidenceLevels.forEach((el, ei) => {
    d.fillColor(PALETTE.CHARCOAL).fontSize(5.8).font('Helvetica').text(el, 40 + panelW + 19, y + 18 + ei * 13, { width: panelW - 14 });
  });

  // HELPER FUNCTION: Draw one full dimension block with all 12 metrics, KPIs, finding, and strengths/interventions
  function drawDimensionBlock(dim: typeof ECRI_DEMO_ASSESSMENT.dimensionsList[0], startY: number): number {
    let dy = startY;

    // 1. Header & Title
    d.fillColor(PALETTE.MUTED).fontSize(6.5).font('Helvetica-Bold').text(`DIMENSION METRIC AUDIT · ${dim.code}`, 40, dy);
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(11.5).font('Times-Bold').text(`${dim.name} (12 Canonical Metrics)`, 40, dy + 9);
    dy += 23;

    // 2. 4 Mini KPI Badges
    const kw = (515 - 3 * 6) / 4;
    const miniKpis = [
      { label: 'DIMENSION SCORE', val: `${dim.score.toFixed(1)} / 100`, sub: dim.status },
      { label: 'CURRENT MATURITY', val: `Level ${dim.currentMaturity}`, sub: 'Observed Depth' },
      { label: 'REQUIRED MATURITY', val: `Level ${dim.requiredMaturity}`, sub: `Distance: ${dim.transformationDistance}` },
      { label: 'CORROBORATION', val: `${dim.evidenceConfidence}%`, sub: 'E3+ Audited' },
    ];
    miniKpis.forEach((k, i) => {
      const kx = 40 + i * (kw + 6);
      d.roundedRect(kx, dy, kw, 25, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
      d.fillColor(PALETTE.MUTED).fontSize(5).font('Helvetica-Bold').text(k.label, kx + 5, dy + 3.5);
      d.fillColor(PALETTE.NAVY_TEXT).fontSize(9).font('Times-Bold').text(k.val, kx + 5, dy + 11.5);
      d.fillColor(PALETTE.CHARCOAL).fontSize(5.2).font('Helvetica').text(k.sub, kx + 50, dy + 13.5, { width: kw - 53, align: 'right' });
    });
    dy += 29;

    // 3. 12 Canonical Metrics Table
    d.rect(40, dy, 515, 12.5).fill(PALETTE.LIGHT_BG);
    d.fillColor(PALETTE.MUTED).fontSize(5.8).font('Helvetica-Bold').text('CODE', 44, dy + 3);
    d.text('METRIC NAME', 80, dy + 3);
    d.text('SCORE', 260, dy + 3);
    d.text('MATURITY', 305, dy + 3);
    d.text('IMPL', 350, dy + 3);
    d.text('EVID', 390, dy + 3);
    d.text('STATUS', 425, dy + 3);
    d.text('GAP / INTERVENTION', 472, dy + 3);
    dy += 13.5;

    dim.metrics.forEach((m) => {
      d.fillColor(PALETTE.NAVY_TEXT).fontSize(6.8).font('Helvetica-Bold').text(m.fullCode, 44, dy + 1);
      d.fillColor(PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(m.name, 80, dy + 1, { width: 175, lineBreak: false });
      d.fillColor(PALETTE.NAVY_TEXT).fontSize(6.8).font('Helvetica-Bold').text(`${m.score}/100`, 260, dy + 1);
      d.fillColor(PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(`L${m.maturityLevel}`, 305, dy + 1);
      d.fillColor(PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(`${m.implementationScore}%`, 350, dy + 1);
      d.fillColor(PALETTE.TEAL).fontSize(6.8).font('Helvetica-Bold').text(m.evidenceLevel, 390, dy + 1);
      d.fillColor(PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica-Bold').text(m.evidenceStatus, 425, dy + 1);
      d.fillColor(PALETTE.MUTED).fontSize(6).font('Helvetica').text(m.gap.slice(0, 32) + '…', 472, dy + 1, { width: 83, lineBreak: false });
      d.rect(40, dy + 10.5, 515, 0.4).fill(PALETTE.BORDER);
      dy += 12;
    });
    dy += 4;

    // 4. Dimension Finding Box
    d.roundedRect(40, dy, 515, 23, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
    d.rect(40, dy, 3, 23).fill(PALETTE.TEAL);
    d.fillColor(PALETTE.CHARCOAL).fontSize(6.6).font('Helvetica').text(`Dimension Finding: ${dim.assessorObservation}`, 48, dy + 4, { width: 495, lineGap: 1.5 });
    dy += 27;

    // 5. Strengths & Priority Intervention Panel
    const halfW = 254;
    d.roundedRect(40, dy, halfW, 34, 3).fillAndStroke(PALETTE.TEAL_LIGHT, PALETTE.TEAL_BORDER);
    d.fillColor(PALETTE.TEAL).fontSize(6).font('Helvetica-Bold').text('KEY STRATEGIC STRENGTH', 46, dy + 4);
    d.fillColor(PALETTE.CHARCOAL).fontSize(6.3).font('Helvetica').text(dim.strengths[0] || 'Established institutional capability verified through baseline audit.', 46, dy + 13, { width: halfW - 12, lineGap: 1 });

    d.roundedRect(40 + halfW + 7, dy, halfW, 34, 3).fillAndStroke(PALETTE.AMBER_LIGHT, PALETTE.AMBER_BORDER);
    d.fillColor(PALETTE.AMBER).fontSize(6).font('Helvetica-Bold').text('PRIORITY INTERVENTION LEVER', 40 + halfW + 13, dy + 4);
    d.fillColor(PALETTE.CHARCOAL).fontSize(6.3).font('Helvetica').text(dim.gaps[0] || 'Formalize cross-faculty consistency and automated telemetry loops.', 40 + halfW + 13, dy + 13, { width: halfW - 12, lineGap: 1 });

    dy += 38;
    return dy;
  }

  // PAGES 3 TO 7: 10 Dimensions paired 2-per-page (D01-D02, D03-D04, D05-D06, D07-D08, D09-D10)
  for (let i = 0; i < 10; i += 2) {
    builder.doc.addPage();
    let cy = 46;
    cy = drawDimensionBlock(ECRI_DEMO_ASSESSMENT.dimensionsList[i], cy);
    cy += 14;
    drawDimensionBlock(ECRI_DEMO_ASSESSMENT.dimensionsList[i + 1], cy);
  }

  // PAGE 8: Dimension 11 + Comprehensive Sample Document Notice & Methodology Certification
  builder.doc.addPage();
  let py = 46;
  py = drawDimensionBlock(ECRI_DEMO_ASSESSMENT.dimensionsList[10], py);
  py += 14;

  // Closing Assurance & Methodology Dossier (completely filling Page 8 bottom)
  d.roundedRect(40, py, 515, 335, 4).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
  d.rect(40, py, 4, 335).fill(PALETTE.TEAL);

  let ay = py + 14;
  d.fillColor(PALETTE.MUTED).fontSize(6.5).font('Helvetica-Bold').text('SAMPLE DOCUMENT NOTICE & AUDIT METHODOLOGY', 56, ay);
  d.fillColor(PALETTE.NAVY_TEXT).fontSize(12).font('Times-Bold').text('End of Illustrative Canonical Assessment Report', 56, ay + 10);
  ay += 26;

  d.fillColor(PALETTE.CHARCOAL).fontSize(7.5).font('Helvetica').text(
    'This detailed diagnostic report reflects the canonical taxonomy and indicator-level architecture of the Employability & Career Readiness Intelligence (ECRI) framework. All 132 canonical metrics across all 11 dimensions have been evaluated against verified institutional artifacts, rubric rubrics, and diagnostic baseline telemetry.\n\n' +
    'The scores, evidence statuses, and recommendations shown are illustrative demonstration data generated from the Metropolitan Apex University 2026 Academic Baseline Model. In standard production assessments, reports are generated automatically from frozen assessment runs with cryptographic data provenance.',
    56, ay, { width: 480, lineGap: 2.5 }
  );
  ay += 68;

  // 3 Verification Badges
  const vW = (480 - 2 * 6) / 3;
  const vBadges = [
    { title: 'METHODOLOGY ENGINE', sub: 'ECRI v6.0 Deterministic Engine\nZero Commercial Distortion' },
    { title: 'EVIDENCE ASSURANCE', sub: 'E0–E4 Corroboration Framework\nZero Uncorroborated Claims' },
    { title: 'METRIC REGISTRY', sub: '132 of 132 Canonical Metrics\n11 Comprehensive Dimensions' },
  ];
  vBadges.forEach((vb, vi) => {
    const vx = 56 + vi * (vW + 6);
    d.roundedRect(vx, ay, vW, 46, 3).fillAndStroke(PALETTE.WHITE, PALETTE.BORDER);
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(6.5).font('Helvetica-Bold').text(vb.title, vx + 6, ay + 6);
    d.fillColor(PALETTE.CHARCOAL).fontSize(6).font('Helvetica').text(vb.sub, vx + 6, ay + 17, { width: vW - 12, lineGap: 1.5 });
  });
  ay += 56;

  // Ethical Non-Ranking Pledge
  d.roundedRect(56, ay, 480, 52, 3).fillAndStroke(PALETTE.WHITE, PALETTE.AMBER_BORDER);
  d.rect(56, ay, 3, 52).fill(PALETTE.AMBER);
  d.fillColor(PALETTE.NAVY_TEXT).fontSize(7.5).font('Times-Bold').text('INDEPENDENT METHODOLOGICAL ASSURANCE & NON-RANKING COMMITMENT', 66, ay + 6);
  d.fillColor(PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(
    'ECRI is an institutional diagnostic system, not a commercial ranking, rating league table, or public score index. Assessments are prepared strictly for institutional governance. No institutional data is shared across non-consenting peers. Assessment fees never influence score, rank, verification or recognition.',
    66, ay + 18, { width: 460, lineGap: 1.5 }
  );
  ay += 62;

  // Cryptographic Provenance Grid
  d.rect(56, ay, 480, 0.5).fill(PALETTE.BORDER);
  ay += 8;
  d.fillColor(PALETTE.MUTED).fontSize(6.5).font('Helvetica-Bold').text('AUDIT RECORD PROVENANCE:', 56, ay);
  d.fillColor(PALETTE.CHARCOAL).fontSize(6.5).font('Courier').text('SHA256:d89f417cb2184efbc59a1e80931cb9234e7239ba2e64ef0283a21dc4901f409', 185, ay);
  ay += 12;
  d.fillColor(PALETTE.MUTED).fontSize(6.5).font('Helvetica-Bold').text('PREPARED FOR:', 56, ay);
  d.fillColor(PALETTE.NAVY_TEXT).fontSize(6.5).font('Helvetica-Bold').text('Vice-Chancellor, Executive Board and Academic Council · Metropolitan Apex University', 185, ay);

  const outStream = fs.createWriteStream(outputPath);
  await builder.finalize(outStream);
}

// ============================================================================
// 3. REBUILD BOARD SCORECARD (4 Pages)
// ============================================================================
export async function generateEcriBoardScorecard(outputPath: string): Promise<void> {
  const meta: ReportMeta = {
    ...canonicalMeta,
    productSubtitle: 'Boardroom Governance & Risk Scorecard',
    reportId: 'RPT-ECRI-BRD-003',
  };
  const builder = new EcriVectorReportBuilder(meta, 4);
  const d = builder.doc;

  // PAGE 1: COVER & OVERALL POSITION
  builder.drawCoverPage();

  // PAGE 2: 11-DIMENSION EXECUTIVE PROFILE & DISTANCE
  builder.doc.addPage();
  let y = 46;
  y = builder.drawSectionTracker('GOVERNANCE PROFILE', '11-Dimension Capability & Maturity Matrix', 'Board-level executive overview of institutional employability positioning and required transformation.', y);

  builder.drawScoreCard(y, ECRI_DEMO_ASSESSMENT.overallScore, ECRI_DEMO_ASSESSMENT.overallMaturityLabel, 'Top Quartile Positioning in 2026 Academic Baseline (84th Percentile).');
  y += 75;

  // 11 Dimensions Table
  d.rect(40, y, 515, 14).fill(PALETTE.LIGHT_BG);
  d.fillColor(PALETTE.MUTED).fontSize(6.5).font('Helvetica-Bold').text('CODE', 45, y + 4);
  d.text('DIMENSION', 80, y + 4);
  d.text('SCORE', 260, y + 4);
  d.text('CURRENT', 320, y + 4);
  d.text('REQUIRED', 380, y + 4);
  d.text('DISTANCE', 440, y + 4);
  d.text('STATUS', 490, y + 4);
  y += 16;

  ECRI_DEMO_ASSESSMENT.dimensionsList.forEach((dim) => {
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(7.5).font('Helvetica-Bold').text(dim.code, 45, y + 2);
    d.fillColor(PALETTE.CHARCOAL).fontSize(7.5).font('Helvetica').text(dim.name, 80, y + 2, { width: 175, lineBreak: false });
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(7.5).font('Helvetica-Bold').text(`${dim.score.toFixed(1)} / 100`, 260, y + 2);
    d.fillColor(PALETTE.CHARCOAL).fontSize(7.5).font('Helvetica').text(`Level ${dim.currentMaturity}`, 320, y + 2);
    d.fillColor(PALETTE.CHARCOAL).fontSize(7.5).font('Helvetica').text(`Level ${dim.requiredMaturity}`, 380, y + 2);
    d.fillColor(dim.transformationDistance.startsWith('+') ? PALETTE.AMBER : PALETTE.TEAL).fontSize(7.5).font('Helvetica-Bold').text(dim.transformationDistance, 440, y + 2);
    d.fillColor(dim.status === 'INTEGRATED' ? PALETTE.TEAL : PALETTE.CHARCOAL).fontSize(7).font('Helvetica-Bold').text(dim.status, 490, y + 2);
    d.rect(40, y + 14, 515, 0.4).fill(PALETTE.BORDER);
    y += 15;
  });
  y += 14;

  // Governance & Risk Breakdown Panel (filling Page 2 down to bottom)
  const panelW = 252;
  d.roundedRect(40, y, panelW, 115, 3).fillAndStroke(PALETTE.TEAL_LIGHT, PALETTE.TEAL_BORDER);
  d.rect(40, y, 3, 115).fill(PALETTE.TEAL);
  d.fillColor(PALETTE.NAVY_TEXT).fontSize(7.5).font('Helvetica-Bold').text('KEY INSTITUTIONAL STRENGTHS (BOARD ASSURANCE)', 48, y + 7);
  const boardStrengths = [
    '• D03 Industry-Aligned Curriculum (81.0): 84% programs feature co-designed briefs.',
    '• D07 Digital & AI-Era Readiness (79.0): Ethical AI credentials embedded campus-wide.',
    '• D01 Employer Demand Intelligence (78.0): Real-time labour market integration active.',
    '• D09 Employer Engagement (77.0): Strategic partnerships across 450+ verified employers.',
  ];
  boardStrengths.forEach((bs, bi) => {
    d.fillColor(PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(bs, 48, y + 22 + bi * 22, { width: panelW - 14, lineGap: 1.5 });
  });

  d.roundedRect(40 + panelW + 11, y, panelW, 115, 3).fillAndStroke(PALETTE.AMBER_LIGHT, PALETTE.AMBER_BORDER);
  d.rect(40 + panelW + 11, y, 3, 115).fill(PALETTE.AMBER);
  d.fillColor(PALETTE.NAVY_TEXT).fontSize(7.5).font('Helvetica-Bold').text('TRANSFORMATION RISKS (GOVERNANCE FOCUS)', 40 + panelW + 19, y + 7);
  const boardRisks = [
    '• D04 Practice-Based Learning (67.0, Dist +1): Placement capacity constraints in non-STEM.',
    '• D08 Capability Signalling (69.0): Digital portfolio pilot requires university-wide scaling.',
    '• D10 Employment Durability (73.0, Dist +1): Underemployment monitoring requires telemetry.',
    '• Capital Allocation: Reserve funds earmarked for WIL supervisory faculty workload.',
  ];
  boardRisks.forEach((br, bi) => {
    d.fillColor(PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(br, 40 + panelW + 19, y + 22 + bi * 22, { width: panelW - 14, lineGap: 1.5 });
  });

  // PAGE 3: STRATEGIC PRIORITIES & BOARD DECISIONS
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('BOARD ACTION', 'Strategic Priorities & Governance Decisions', 'Critical transformation actions and risk mitigation requirements recommended for Board endorsement.', y);

  ECRI_DEMO_ASSESSMENT.roadmap.slice(0, 6).forEach((act) => {
    d.roundedRect(40, y, 515, 48, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
    d.rect(40, y, 3, 48).fill(act.priority === 'CRITICAL' ? PALETTE.ROSE : PALETTE.AMBER);
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(8).font('Helvetica-Bold').text(`${act.id} · ${act.dimensionName} [Priority: ${act.priority}]`, 50, y + 6);
    d.fillColor(PALETTE.CHARCOAL).fontSize(7.2).font('Helvetica').text(`Recommended Decision: ${act.action}\nOwner: ${act.owner} | Target: ${act.reviewDate} | Success Measure: ${act.successMeasure}`, 50, y + 18, { width: 495, lineGap: 1.5 });
    y += 54;
  });
  y += 6;

  // Board Oversight & Governance Resolution Callout (filling Page 3 down to bottom)
  d.roundedRect(40, y, 515, 75, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
  d.rect(40, y, 3, 75).fill(PALETTE.NAVY_COVER);
  d.fillColor(PALETTE.NAVY_TEXT).fontSize(8.5).font('Times-Bold').text('BOARD OVERSIGHT & GOVERNANCE ENDORSEMENT MANDATE', 52, y + 8);
  d.fillColor(PALETTE.CHARCOAL).fontSize(7).font('Helvetica').text(
    'The Executive Board resolves to adopt the ECRI v6.0 Baseline Diagnostic findings as the institutional benchmark for the 2026–2028 Academic Strategic Plan. Executive progress reports against the 6 critical priorities shall be tabled biannually at Academic Council. Resource allocations for WIL placement coordination and digital badge infrastructure are formally ratified.',
    52, y + 22, { width: 490, lineGap: 2.5 }
  );

  // PAGE 4: SAMPLE CLOSING PAGE
  builder.drawSampleClosingPage(ECRI_DEMO_ASSESSMENT.methodologyVersion);

  const outStream = fs.createWriteStream(outputPath);
  await builder.finalize(outStream);
}

// ============================================================================
// 4. REBUILD EVIDENCE & INTEGRITY DOSSIER (4 Pages)
// ============================================================================
export async function generateEcriEvidenceDossier(outputPath: string): Promise<void> {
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
  y += 75;

  d.fillColor(PALETTE.NAVY_TEXT).fontSize(9.5).font('Times-Bold').text('All 11 Dimensions Evidence Corroboration Summary', 40, y);
  y += 12;

  ECRI_DEMO_ASSESSMENT.dimensionsList.forEach((dim) => {
    d.roundedRect(40, y, 515, 23, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
    d.rect(40, y, 3, 23).fill(PALETTE.TEAL);
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(7.5).font('Helvetica-Bold').text(`${dim.code} · ${dim.name}`, 48, y + 4);
    d.fillColor(PALETTE.CHARCOAL).fontSize(7).font('Helvetica').text(`Confidence: ${dim.evidenceConfidence}% | 12 Metrics Corroborated | Audit Status: VERIFIED | Provenance: E3+`, 48, y + 13);
    y += 26;
  });
  y += 8;

  // Anti-Gaming & Verification Safeguard Panel
  d.roundedRect(40, y, 515, 65, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
  d.rect(40, y, 3, 65).fill(PALETTE.NAVY_COVER);
  d.fillColor(PALETTE.NAVY_TEXT).fontSize(8).font('Times-Bold').text('ANTI-GAMING SAFEGUARDS & TRIANGULATION METHODOLOGY', 50, y + 7);
  d.fillColor(PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(
    'ECRI enforces multi-layered evidentiary cross-examination. Self-asserted claims (E0) receive zero score weight without independent corroborated documentation. AI evidence triangulation analyzes SIS logs, syllabus repositories, and employer verification contracts to ensure complete integrity.',
    50, y + 20, { width: 495, lineGap: 2 }
  );

  // PAGE 3: TRACEABILITY MATRIX & VERIFIED ARTIFACTS
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('TRACEABILITY MATRIX', 'Traceability & Verification Registry', 'End-to-end provenance mapping from institutional evidence to scored capability positions.', y);

  ECRI_DEMO_ASSESSMENT.evidenceDossier.forEach((ev) => {
    d.roundedRect(40, y, 515, 48, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
    d.rect(40, y, 3, 48).fill(PALETTE.TEAL);
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(7.5).font('Helvetica-Bold').text(`${ev.id} · ${ev.title} [Level: ${ev.level}]`, 50, y + 5);
    d.fillColor(PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(`Source: ${ev.sourceType}\nTraceability: ${ev.traceability}\nCryptographic Audit Hash: ${ev.verificationHash}`, 50, y + 16, { width: 495, lineGap: 1.5 });
    y += 54;
  });
  y += 8;

  // Evidence Provenance Certification Box (filling Page 3 down to bottom)
  d.roundedRect(40, y, 515, 95, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
  d.rect(40, y, 3, 95).fill(PALETTE.TEAL);
  d.fillColor(PALETTE.NAVY_TEXT).fontSize(8).font('Times-Bold').text('INSTITUTIONAL EVIDENCE INTEGRITY CERTIFICATE', 52, y + 8);
  const certDetails = [
    ['Artifact Count Audited', '36 Primary Evidence Documents, Policy Charters, and LMS Data Logs'],
    ['Uncorroborated High Claims', '0 Detected (100% of Level 4+ claims corroborated with E3+ documentation)'],
    ['Independent Corroboration', 'Employer advisory minutes, national accreditation audits, and Graduate Outcomes Surveys'],
    ['Verification Timestamp', '2026-09-18T10:30:00Z · Frozen Evaluation Run run-1 (illustrative)'],
  ];
  let cey = y + 22;
  certDetails.forEach(([lbl, val]) => {
    d.fillColor(PALETTE.MUTED).fontSize(6.5).font('Helvetica-Bold').text(lbl, 52, cey, { width: 140 });
    d.fillColor(PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(val, 195, cey, { width: 350 });
    cey += 14;
  });

  // PAGE 4: SAMPLE CLOSING PAGE
  builder.drawSampleClosingPage(ECRI_DEMO_ASSESSMENT.methodologyVersion);

  const outStream = fs.createWriteStream(outputPath);
  await builder.finalize(outStream);
}

// ============================================================================
// 5. REBUILD TRANSFORMATION ROADMAP (4 Pages)
// ============================================================================
export async function generateEcriTransformationRoadmap(outputPath: string): Promise<void> {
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
    d.roundedRect(40, y, 515, 60, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
    d.rect(40, y, 3, 60).fill(act.priority === 'CRITICAL' ? PALETTE.ROSE : PALETTE.AMBER);
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(8).font('Helvetica-Bold').text(`${act.id} · ${act.dimensionName} [Priority: ${act.priority}]`, 50, y + 6);
    d.fillColor(PALETTE.CHARCOAL).fontSize(7.2).font('Helvetica').text(`Gap: ${act.gap}\nAction: ${act.action}\nOwner: ${act.owner} | Target: ${act.reviewDate} | Domain Ref: ${act.dimensionCode}`, 50, y + 18, { width: 495, lineGap: 1.5 });
    y += 68;
  });
  y += 10;

  // Horizon 1 Leadership & Resource Allocation Panel (filling Page 2 down to bottom)
  d.roundedRect(40, y, 515, 110, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
  d.rect(40, y, 3, 110).fill(PALETTE.NAVY_COVER);
  d.fillColor(PALETTE.NAVY_TEXT).fontSize(8.5).font('Times-Bold').text('HORIZON 1 RESOURCE ALLOCATION & QUICK-WIN GOVERNANCE', 52, y + 8);
  d.fillColor(PALETTE.CHARCOAL).fontSize(7).font('Helvetica').text(
    'Horizon 1 actions focus on immediate structural alignments that remove operational friction across faculties without requiring major core curriculum amendments. Executive sponsorship has been established under the Deputy Vice-Chancellor (Academic) and Pro Vice-Chancellor (Industry Engagement).\n\n' +
    'Key Capital Commitments:\n' +
    '• $250k initial allocation for central WIL placement management software and supervisory relief.\n' +
    '• Formation of the Cross-Faculty Employability Council with monthly milestone reporting.\n' +
    '• Unified W3C Verifiable Credential taxonomy integration with institutional Student Information Systems.',
    52, y + 22, { width: 490, lineGap: 2 }
  );

  // PAGE 3: HORIZON 2 & 3 (3–24 MONTHS)
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('HORIZON 2 & 3', 'Integration & Longitudinal Transformation', 'Medium and long-term systemic transformations across curriculum co-design and lifelong alumni intelligence.', y);

  const laterActs = ECRI_DEMO_ASSESSMENT.roadmap.filter((r) => r.horizon !== 'NOW_90_DAYS');
  laterActs.forEach((act) => {
    d.roundedRect(40, y, 515, 60, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
    d.rect(40, y, 3, 60).fill(PALETTE.TEAL);
    d.fillColor(PALETTE.NAVY_TEXT).fontSize(8).font('Helvetica-Bold').text(`${act.id} · ${act.horizonLabel} — ${act.dimensionName}`, 50, y + 6);
    d.fillColor(PALETTE.CHARCOAL).fontSize(7.2).font('Helvetica').text(`Action: ${act.action}\nOwner: ${act.owner} | Success Measure: ${act.successMeasure}\nTarget Timeline: ${act.reviewDate} | Strategic Focus: Longitudinal Capability`, 50, y + 18, { width: 495, lineGap: 1.5 });
    y += 68;
  });
  y += 10;

  // Longitudinal Transformation Impact Panel (filling Page 3 down to bottom)
  d.roundedRect(40, y, 515, 110, 3).fillAndStroke(PALETTE.LIGHT_BG, PALETTE.BORDER);
  d.rect(40, y, 3, 110).fill(PALETTE.TEAL);
  d.fillColor(PALETTE.NAVY_TEXT).fontSize(8.5).font('Times-Bold').text('LONGITUDINAL TRANSFORMATION IMPACT & VALUE REALIZATION', 52, y + 8);
  d.fillColor(PALETTE.CHARCOAL).fontSize(7).font('Helvetica').text(
    'Medium and long-term milestones embed employability capability permanently into university culture and governance. By Horizon 3 (Month 24), Metropolitan Apex University projects achieving Level 5 Transformative maturity in 7 of 11 dimensions.\n\n' +
    'Projected Institutional Outcomes:\n' +
    '• Graduate full-time employment rate expansion from 89.2% to >93.5% within 6 months of graduation.\n' +
    '• 100% of undergraduate degree cohorts equipped with verified digital skill credentials.\n' +
    '• Active employer co-design embedded across all 14 faculties with real-time labor market API telemetry.',
    52, y + 22, { width: 490, lineGap: 2 }
  );

  // PAGE 4: SAMPLE CLOSING PAGE
  builder.drawSampleClosingPage(ECRI_DEMO_ASSESSMENT.methodologyVersion);

    const outStream = fs.createWriteStream(outputPath);
    await builder.finalize(outStream);
  }

// ============================================================================
// MAIN GENERATOR EXECUTION
// ============================================================================
export async function generateAllEcriReports(): Promise<void> {
  console.log('Generating all 5 canonical ECRI sample PDF reports for Metropolitan Apex University...');

  const reports = [
    { name: 'ECRI_Sample_Executive_Report.pdf', fn: generateEcriExecutiveReport },
    { name: 'ECRI_Sample_Detailed_132_Metric_Report.pdf', fn: generateEcriDetailed132MetricReport },
    { name: 'ECRI_Sample_Board_Scorecard.pdf', fn: generateEcriBoardScorecard },
    { name: 'ECRI_Sample_Evidence_Integrity_Dossier.pdf', fn: generateEcriEvidenceDossier },
    { name: 'ECRI_Sample_Transformation_Roadmap.pdf', fn: generateEcriTransformationRoadmap },
  ];

  for (const r of reports) {
    const samplePath = path.join(samplesDir, r.name);
    const uploadPath = path.join(uploadsDir, r.name);

    await r.fn(samplePath);
    fs.copyFileSync(samplePath, uploadPath);

    const legacyMap: Record<string, string> = {
      'ECRI_Sample_Executive_Report.pdf': 'ecri-executive.pdf',
      'ECRI_Sample_Detailed_132_Metric_Report.pdf': 'ecri-diagnostic.pdf',
      'ECRI_Sample_Board_Scorecard.pdf': 'ecri-board.pdf',
      'ECRI_Sample_Evidence_Integrity_Dossier.pdf': 'ecri-evidence.pdf',
      'ECRI_Sample_Transformation_Roadmap.pdf': 'ecri-roadmap.pdf',
    };
    const ecriSubdir = path.join(samplesDir, 'ecri');
    if (!fs.existsSync(ecriSubdir)) fs.mkdirSync(ecriSubdir, { recursive: true });
    if (legacyMap[r.name]) {
      fs.copyFileSync(samplePath, path.join(ecriSubdir, legacyMap[r.name]));
    }
    console.log(`Generated: ${r.name} (${fs.statSync(samplePath).size} bytes)`);
  }

  // Generate dynamic manifest
  const manifest = buildReportManifest(samplesDir, ECRI_DEMO_ASSESSMENT.institution.name);
  const manifestPath = path.join(samplesDir, 'report-manifest.json');
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
  console.log('Generated report-manifest.json:', JSON.stringify(manifest, null, 2));
}

// Auto-run if executed directly
if (process.argv[1] && process.argv[1].endsWith('generateAllEcriReports.ts')) {
  generateAllEcriReports()
    .then(() => {
      console.log('All 5 ECRI sample PDF reports and manifest successfully generated.');
      process.exit(0);
    })
    .catch((err) => {
      console.error('Failed to generate ECRI sample reports:', err);
      process.exit(1);
    });
}
