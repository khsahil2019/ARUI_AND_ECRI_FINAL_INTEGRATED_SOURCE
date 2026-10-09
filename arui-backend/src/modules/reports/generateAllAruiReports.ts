import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { AruiVectorReportBuilder, ARUI_PALETTE, AruiReportMeta } from './aruiReportBuilder.js';
import { ARUI_DEMO_ASSESSMENT } from '../methodology/aruiDemoAssessment.js';
import { buildAruiSampleManifest } from './aruiSampleManifest.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const rootDir = path.resolve(__dirname, '../../../..');
const samplesDir = path.join(rootDir, 'university-insights-main/public/samples');
const uploadsDir = path.resolve(__dirname, '../../../uploads');

if (!fs.existsSync(samplesDir)) fs.mkdirSync(samplesDir, { recursive: true });
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

const canonicalMeta: AruiReportMeta = {
  productCode: 'arui',
  productName: 'AI-Resilient University Index',
  productSubtitle: 'Institutional Assessment Report',
  institutionName: ARUI_DEMO_ASSESSMENT.institution.name,
  institutionMeta: `${ARUI_DEMO_ASSESSMENT.institution.subtitle} · ${ARUI_DEMO_ASSESSMENT.institution.type} · ${ARUI_DEMO_ASSESSMENT.institution.location}`,
  assessmentId: ARUI_DEMO_ASSESSMENT.assessmentId,
  reportId: 'RPT-ARUI-2026-0001',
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
// 1. REBUILD 20-PAGE ARUI EXECUTIVE INSTITUTIONAL ASSESSMENT REPORT
// ============================================================================
export async function generateAruiExecutiveReport(target: any, resStream?: any): Promise<void> {
  const meta: AruiReportMeta = {
    ...canonicalMeta,
    productSubtitle: 'Executive Institutional Assessment Report',
    reportId: 'RPT-ARUI-EXEC-001',
  };
  const builder = new AruiVectorReportBuilder(meta, 20);
  const d = builder.doc;

  // PAGE 1: COVER PAGE
  builder.drawCoverPage('Preliminary ARUI\nAssessment Report', 'Institutional AI Resilience & Future-Readiness Assessment · Comprehensive position based on the 11-domain framework');

  // PAGE 2: REPORT INFORMATION & CONTENTS
  builder.doc.addPage();
  let y = 46;
  y = builder.drawSectionTracker('REPORT INFORMATION', 'About this report', 'This report presents the ARUI Institutional Assessment for Metropolitan Apex University across all eleven domains in the comprehensive scope.', y);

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
    ['Assessment Engine', 'Deterministic ARUI v4.0 Scoring Engine & AI Evidence Intelligence Service'],
    ['Confidentiality', 'Confidential — prepared for institutional leadership. Illustrative demonstration sample.'],
  ];

  infoData.forEach(([label, val]) => {
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(7.5).font('Helvetica').text(label, 45, y + 2, { width: 140 });
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7.5).font(label === 'Institution' ? 'Helvetica-Bold' : 'Helvetica').text(val, 195, y + 2, { width: 355 });
    d.rect(40, y + (val.includes('\n') ? 22 : 14), 515, 0.4).fill(ARUI_PALETTE.BORDER);
    y += (val.includes('\n') ? 25 : 16);
  });
  y += 8;

  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(9.5).font('Times-Bold').text('How to read this report', 40, y);
  y += 13;
  d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(7.5).font('Helvetica').text(
    'Current maturity is the level the institution demonstrates today on a 0–5 scale, evaluated against domain-specific anchors and corroborated with evidence. Required maturity is derived from mandate, digital exposure, and disciplinary consequence. Transformation distance is required minus current (diagnostic gap). Evidence confidence describes corroboration quality.',
    40, y, { width: 515, lineGap: 2 }
  );
  y += 36;

  builder.drawCallout(y, '', 'Assessment coverage: 11 of 11 domains. Comprehensive institutional evaluation across all 143 canonical metrics. Synthetic illustrative demonstration data.', 'teal');
  y += 42;

  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(9.5).font('Times-Bold').text('Contents', 40, y);
  y += 12;
  const tocItems = [
    '1. Executive summary', '2. Institutional context and profile', '3. Assessment scope and coverage',
    '4. Overall ARUI position', '5. Domain results — D01 through D11', '6. Cross-domain dependencies & pathways',
    '7. Evidence integrity & confidence', '8. Evidence-supported observations & strengths', '9. Priority transformation actions',
    '10. 3-Horizon implementation roadmap', '11. Methodology & limitations', '12. Continuous assessment & closing'
  ];
  tocItems.forEach((item) => {
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(7.5).font('Helvetica').text(item, 45, y + 1);
    d.rect(40, y + 11, 515, 0.4).fill(ARUI_PALETTE.BORDER);
    y += 12;
  });

  // PAGE 3: EXECUTIVE SUMMARY
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('EXECUTIVE SUMMARY', 'Executive summary', 'High-level synthesis of institutional AI resilience, human agency, strengths, gaps and transformation priorities.', y);

  builder.drawScoreCard(y, ARUI_DEMO_ASSESSMENT.overallScore, ARUI_DEMO_ASSESSMENT.overallMaturityLabel, 'Comprehensive 11-domain evaluation across 143 canonical metrics (86th Percentile).');
  y += 75;

  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(9.5).font('Times-Bold').text('Summary Assessment', 40, y);
  y += 13;
  d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(7.5).font('Helvetica').text(
    'Metropolitan Apex University demonstrates an established and scaling AI resilience profile (Overall Score: 75.8 / 100, Level 4). The institution exhibits exceptional performance in Learning & Assessment of Capability (D07: 80.3), Human Capability & Cognitive Readiness (D03: 79.6), and Institutional Adaptability (D11: 78.2).\n\n' +
    'The primary strategic opportunities lie in Digital, Data & Institutional Intelligence (D08: 68.9, Distance +1) and Curriculum & Programme Future Resilience (D04: 71.2), where expanding dedicated GPU compute clusters and scaling agile modular micro-credentials represent immediate high-yield levers.',
    40, y, { width: 515, lineGap: 2.5 }
  );
  y += 62;

  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(9.5).font('Times-Bold').text('Key Institutional Strengths & Focus Areas', 40, y);
  y += 12;
  const strengthCards = [
    { title: 'Learning & Assessment of Capability (D07: 80.3)', text: '100% of gateway disciplinary courses feature invigilated oral viva voce defenses and process-tracking rubrics to ensure authentic student capability.' },
    { title: 'Human Capability & Cognitive Readiness (D03: 79.6)', text: 'Universal foundational AI literacy credential mandatory across all 14 schools, focusing on critical prompt skepticism and hallucination defense.' },
    { title: 'Employability & Industry Relevance (D09: 74.6)', text: '91.4% graduate placement within 6 months with 42 corporate partners actively collaborating on curriculum foresight.' },
  ];
  strengthCards.forEach((c) => {
    d.roundedRect(40, y, 515, 30, 3).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
    d.rect(40, y, 3, 30).fill(ARUI_PALETTE.TEAL);
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7.5).font('Helvetica-Bold').text(c.title, 48, y + 4);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(7).font('Helvetica').text(c.text, 48, y + 15, { width: 495 });
    y += 34;
  });

  // PAGE 4: INSTITUTIONAL CONTEXT & OVERALL ARUI POSITION
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('INSTITUTIONAL POSITION', 'Overall ARUI Position & Benchmark', 'Detailed profile of institutional AI resilience, transformation distance and benchmark cohort.', y);

  builder.drawScoreCard(y, ARUI_DEMO_ASSESSMENT.overallScore, 'Level 4 · Integrated & Scaling', 'Positioned in the Top Decile (Tier 1 Benchmark Cohort) among 54 evaluated multi-faculty universities.');
  y += 75;

  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(9.5).font('Times-Bold').text('11-Domain Capability & Maturity Profile', 40, y);
  y += 12;

  // Table header
  d.rect(40, y, 515, 14).fill(ARUI_PALETTE.LIGHT_BG);
  d.fillColor(ARUI_PALETTE.MUTED).fontSize(6.5).font('Helvetica-Bold').text('CODE', 45, y + 4);
  d.text('DOMAIN', 80, y + 4);
  d.text('SCORE', 260, y + 4);
  d.text('CURRENT', 320, y + 4);
  d.text('REQUIRED', 380, y + 4);
  d.text('DISTANCE', 440, y + 4);
  d.text('STATUS', 490, y + 4);
  y += 16;

  ARUI_DEMO_ASSESSMENT.dimensionsList.forEach((dim) => {
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7.5).font('Helvetica-Bold').text(dim.code, 45, y + 2);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(7.5).font('Helvetica').text(dim.name, 80, y + 2, { width: 175, lineBreak: false });
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7.5).font('Helvetica-Bold').text(`${dim.score.toFixed(1)} / 100`, 260, y + 2);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(7.5).font('Helvetica').text(`Level ${dim.currentMaturity}`, 320, y + 2);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(7.5).font('Helvetica').text(`Level ${dim.requiredMaturity}`, 380, y + 2);
    d.fillColor(dim.transformationDistance.startsWith('+') ? ARUI_PALETTE.AMBER : ARUI_PALETTE.TEAL).fontSize(7.5).font('Helvetica-Bold').text(dim.transformationDistance, 440, y + 2);
    d.fillColor(dim.status === 'INTEGRATED' ? ARUI_PALETTE.TEAL : ARUI_PALETTE.CHARCOAL).fontSize(7).font('Helvetica-Bold').text(dim.status, 490, y + 2);
    d.rect(40, y + 14, 515, 0.4).fill(ARUI_PALETTE.BORDER);
    y += 15;
  });

  // PAGES 5–15: 11 DOMAIN DEEP DIVES (D01 through D11)
  ARUI_DEMO_ASSESSMENT.dimensionsList.forEach((dim, idx) => {
    const dNum = idx + 1;
    const padDNum = dNum < 10 ? `0${dNum}` : `${dNum}`;

    builder.drawDimensionResultPage(idx + 5, {
      sectionNum: `5.${padDNum}`,
      code: dim.code,
      name: dim.name,
      currentMaturity: dim.currentMaturity,
      currentLabel: `Level ${dim.currentMaturity} · ${dim.currentMaturity >= 4 ? 'Integrated' : 'Established'}`,
      requiredMaturity: dim.requiredMaturity,
      requiredLabel: `Level ${dim.requiredMaturity} · Target`,
      distance: Number(dim.transformationDistance.replace('+', '')) || 0,
      score: dim.score,
      scoreStatus: dim.status,
      evidenceConfidence: dim.evidenceConfidence,
      evidenceCoverage: '100%',
      metricsSummary: `${dim.metrics.length} canonical metrics evaluated and corroborated`,
      capabilities: dim.metrics.slice(0, 4).map((m) => ({
        name: m.name,
        score: m.score,
        status: 'ASSESSED',
        evidence: m.evidenceLevel,
      })),
      strengths: dim.strengths.map((s) => ({
        finding: s,
        text: 'Established institutional capability verified through documentation.',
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
      institutionalData: dim.institutionalData,
      assessorObservation: dim.assessorObservation,
    });
  });

  // PAGE 16: CROSS-DOMAIN INTELLIGENCE & PATHWAYS
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('CROSS-DOMAIN INTELLIGENCE', 'Cross-Domain Diagnostic & Coherence', 'Analysis of systemic alignment across the complete institutional AI resilience lifecycle.', y);

  builder.drawCallout(y, 'Primary Pathway Analysis', ARUI_DEMO_ASSESSMENT.crossDomainIntelligence.pathway, 'teal');
  y += 50;

  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(9.5).font('Times-Bold').text('Systemic Coherence Findings', 40, y);
  y += 12;
  ARUI_DEMO_ASSESSMENT.crossDomainIntelligence.observations.forEach((obs) => {
    d.roundedRect(40, y, 515, 32, 3).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
    d.rect(40, y, 3, 32).fill(ARUI_PALETTE.TEAL);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(7.5).font('Helvetica').text(obs, 50, y + 6, { width: 495, lineGap: 2 });
    y += 36;
  });
  y += 8;

  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(9.5).font('Times-Bold').text('Diagnostic Breaking Points & Friction Levers', 40, y);
  y += 12;
  ARUI_DEMO_ASSESSMENT.crossDomainIntelligence.breakingPoints.forEach((bp) => {
    d.roundedRect(40, y, 515, 32, 3).fillAndStroke(ARUI_PALETTE.ROSE_LIGHT, ARUI_PALETTE.BORDER);
    d.rect(40, y, 3, 32).fill(ARUI_PALETTE.ROSE);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(7.5).font('Helvetica').text(bp, 50, y + 6, { width: 495, lineGap: 2 });
    y += 36;
  });

  // PAGE 17: EVIDENCE INTEGRITY & CONFIDENCE
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('EVIDENCE INTEGRITY', 'Evidence Dossier & Corroboration Audit', 'Audit trails, artifact verification hashes, and evidence confidence scoring across all 11 domains.', y);

  builder.drawScoreCard(y, 90.0, 'Evidence Confidence: High (E3+)', '36 corroborating institutional artifacts audited with zero uncorroborated high-maturity claims.');
  y += 75;

  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(9.5).font('Times-Bold').text('Key Corroborated Institutional Evidence Artifacts', 40, y);
  y += 12;
  ARUI_DEMO_ASSESSMENT.evidenceDossier.forEach((ev) => {
    d.roundedRect(40, y, 515, 36, 3).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
    d.rect(40, y, 3, 36).fill(ARUI_PALETTE.TEAL);
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7.5).font('Helvetica-Bold').text(`${ev.id} · ${ev.title} [Level: ${ev.level}]`, 50, y + 5);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(7).font('Helvetica').text(`${ev.description}\nTraceability: ${ev.traceability}`, 50, y + 16, { width: 495 });
    y += 40;
  });

  // PAGE 18: TRANSFORMATION ROADMAP
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('TRANSFORMATION ROADMAP', 'Strategic 3-Horizon Action Matrix', 'Prescribed institutional interventions phased across immediate (90-day), medium-term (12-month) and longitudinal horizons.', y);

  ARUI_DEMO_ASSESSMENT.roadmap.forEach((act) => {
    d.roundedRect(40, y, 515, 46, 3).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
    d.rect(40, y, 3, 46).fill(act.priority === 'CRITICAL' ? ARUI_PALETTE.ROSE : act.priority === 'HIGH' ? ARUI_PALETTE.AMBER : ARUI_PALETTE.TEAL);
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7.5).font('Helvetica-Bold').text(`${act.id} · ${act.horizonLabel} — ${act.dimensionName} (Priority: ${act.priority})`, 50, y + 5);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(7).font('Helvetica').text(`Action: ${act.action}\nOwner: ${act.owner} | Success Measure: ${act.successMeasure}`, 50, y + 17, { width: 495, lineGap: 1.5 });
    y += 50;
  });

  // PAGE 19: METHODOLOGY & LIMITATIONS
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('METHODOLOGY & GOVERNANCE', 'Methodology, Calibration & Limitations', 'Technical notes on the ARUI v4.0 mathematical engine, scoring isolation, and institutional governance principles.', y);

  const methodNotes = [
    { title: 'Methodology Framework', text: 'ARUI evaluates institutional AI resilience across 11 canonical domains and 143 standardized metrics. Scoring combines Maturity Anchors (M0–M5), Implementation Depth (I0–I5), and Outcome Quality (O0–O5).' },
    { title: 'Transformation Distance vs Capability', text: 'Required maturity is context-derived based on institutional mandate, student population, and disciplinary exposure. Transformation distance is a gap analysis tool and never reduces raw capability scores.' },
    { title: 'Evidence Standard (E0–E4)', text: 'Maturity claims at Level 3 and above require multi-source artifact corroboration (E3/E4). Uncorroborated claims are capped to prevent gaming.' },
    { title: 'Living Benchmark & Snapshot Cycle', text: 'Institutions maintain living continuous assessment records. Formal score snapshots are locked during frozen annual assessment cycles.' },
  ];
  methodNotes.forEach((mn) => {
    d.roundedRect(40, y, 515, 34, 3).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
    d.rect(40, y, 3, 34).fill(ARUI_PALETTE.TEAL);
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7.5).font('Helvetica-Bold').text(mn.title, 50, y + 5);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(7).font('Helvetica').text(mn.text, 50, y + 16, { width: 495 });
    y += 38;
  });

  // PAGE 20: SAMPLE CLOSING PAGE
  builder.drawSampleClosingPage(ARUI_DEMO_ASSESSMENT.methodologyVersion);

  const { outStream } = resolveStream(target, resStream);
  await builder.finalize(outStream);
}

// ============================================================================
// 2. REBUILD DETAILED 143-METRIC DIAGNOSTIC REPORT (All 143 Canonical Metrics)
// ============================================================================
export async function generateAruiDetailed143MetricReport(target: any, resStream?: any): Promise<void> {
  const meta: AruiReportMeta = {
    ...canonicalMeta,
    productSubtitle: 'Detailed 143-Metric Diagnostic Report',
    reportId: 'RPT-ARUI-DET-002',
  };
  const totalPages = 14; // Cover + Overview + 11 Dimension Pages + Sample Closing Page
  const builder = new AruiVectorReportBuilder(meta, totalPages);
  const d = builder.doc;

  // PAGE 1: COVER PAGE
  builder.drawCoverPage('Detailed 143-Metric\nDiagnostic Report', 'Rubric-Level Indicator Audit & Evidence Reconciliation · Exhaustive breakdown across all 11 domains');

  // PAGE 2: TAXONOMY OVERVIEW
  builder.doc.addPage();
  let y = 46;
  y = builder.drawSectionTracker('TAXONOMY OVERVIEW', '143-Metric Canonical Diagnostic Structure', 'Exhaustive rubric breakdown of all 11 Domains and 143 canonical metrics.', y);

  builder.drawScoreCard(y, ARUI_DEMO_ASSESSMENT.overallScore, '143 of 143 Metrics Scored', 'Complete diagnostic dataset populated across 11 domains (10–17 metrics per domain).');
  y += 75;

  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(9.5).font('Times-Bold').text('Metric Distribution & Scoring Standard', 40, y);
  y += 12;
  d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(7.5).font('Helvetica').text(
    'Every metric is scored on a 0–100 standardized scale derived from rubric maturity level (1–5), implementation depth, and outcome achievement. Evidence level (E0–E4) validates the provenance of each capability claim.',
    40, y, { width: 515, lineGap: 2 }
  );
  y += 32;

  // 11 Domain Deep Dives (Pages 3 to 13)
  ARUI_DEMO_ASSESSMENT.dimensionsList.forEach((dim) => {
    builder.doc.addPage();
    let dy = 46;
    dy = builder.drawSectionTracker(
      `DOMAIN METRIC AUDIT · ${dim.code}`,
      `${dim.name} (${dim.metrics.length} Canonical Metrics)`,
      `Score: ${dim.score.toFixed(1)} / 100 | Maturity: Level ${dim.currentMaturity} | Required: Level ${dim.requiredMaturity} | Distance: ${dim.transformationDistance}`,
      dy
    );

    // Table Header
    d.rect(40, dy, 515, 13).fill(ARUI_PALETTE.LIGHT_BG);
    d.fillColor(ARUI_PALETTE.MUTED).fontSize(6).font('Helvetica-Bold').text('CODE', 44, dy + 3.5);
    d.text('METRIC NAME', 80, dy + 3.5);
    d.text('SCORE', 260, dy + 3.5);
    d.text('MATURITY', 305, dy + 3.5);
    d.text('IMPL', 355, dy + 3.5);
    d.text('EVID', 395, dy + 3.5);
    d.text('STATUS', 430, dy + 3.5);
    d.text('GAP / INTERVENTION', 475, dy + 3.5);
    dy += 15;

    dim.metrics.forEach((m) => {
      d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7).font('Helvetica-Bold').text(m.fullCode, 44, dy + 1);
      d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(7).font('Helvetica').text(m.name, 80, dy + 1, { width: 175, lineBreak: false });
      d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7).font('Helvetica-Bold').text(`${m.score}/100`, 260, dy + 1);
      d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(7).font('Helvetica').text(`L${m.maturityLevel}`, 305, dy + 1);
      d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(7).font('Helvetica').text(`${m.implementationScore}%`, 355, dy + 1);
      d.fillColor(ARUI_PALETTE.TEAL).fontSize(7).font('Helvetica-Bold').text(m.evidenceLevel, 395, dy + 1);
      d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica-Bold').text(m.evidenceStatus, 430, dy + 1);
      d.fillColor(ARUI_PALETTE.MUTED).fontSize(6).font('Helvetica').text(m.gap.slice(0, 32) + '…', 475, dy + 1, { width: 80, lineBreak: false });
      d.rect(40, dy + 11, 515, 0.4).fill(ARUI_PALETTE.BORDER);
      dy += 12.5;
    });

    dy += 8;
    d.roundedRect(40, dy, 515, 24, 3).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
    d.rect(40, dy, 3, 24).fill(ARUI_PALETTE.TEAL);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.8).font('Helvetica').text(`Domain Finding: ${dim.assessorObservation}`, 48, dy + 4, { width: 495, lineGap: 1.5 });
  });

  // PAGE 14: SAMPLE CLOSING PAGE
  builder.drawSampleClosingPage(ARUI_DEMO_ASSESSMENT.methodologyVersion);

  const { outStream } = resolveStream(target, resStream);
  await builder.finalize(outStream);
}

// Alias for routes.ts compatibility
export const generateAruiDetailedDiagnosticReport = generateAruiDetailed143MetricReport;

// ============================================================================
// 3. REBUILD BOARD SCORECARD (4 Pages)
// ============================================================================
export async function generateAruiBoardScorecard(target: any, resStream?: any): Promise<void> {
  const meta: AruiReportMeta = {
    ...canonicalMeta,
    productSubtitle: 'Boardroom Governance & Risk Scorecard',
    reportId: 'RPT-ARUI-BRD-003',
  };
  const builder = new AruiVectorReportBuilder(meta, 4);
  const d = builder.doc;

  // PAGE 1: COVER & OVERALL POSITION
  builder.drawCoverPage('Boardroom Governance\n& Risk Scorecard', 'Executive AI Resilience Scorecard & Governance Dashboard · Strategic oversight for Council & Trustees');

  // PAGE 2: 11-DOMAIN EXECUTIVE PROFILE & DISTANCE
  builder.doc.addPage();
  let y = 46;
  y = builder.drawSectionTracker('GOVERNANCE PROFILE', '11-Domain Capability & Maturity Matrix', 'Board-level executive overview of institutional AI resilience positioning and required transformation.', y);

  builder.drawScoreCard(y, ARUI_DEMO_ASSESSMENT.overallScore, ARUI_DEMO_ASSESSMENT.overallMaturityLabel, 'Top Decile Positioning in 2026 Academic Baseline (86th Percentile).');
  y += 75;

  // 11 Domains Table
  d.rect(40, y, 515, 14).fill(ARUI_PALETTE.LIGHT_BG);
  d.fillColor(ARUI_PALETTE.MUTED).fontSize(6.5).font('Helvetica-Bold').text('CODE', 45, y + 4);
  d.text('DOMAIN', 80, y + 4);
  d.text('SCORE', 260, y + 4);
  d.text('CURRENT', 320, y + 4);
  d.text('REQUIRED', 380, y + 4);
  d.text('DISTANCE', 440, y + 4);
  d.text('STATUS', 490, y + 4);
  y += 16;

  ARUI_DEMO_ASSESSMENT.dimensionsList.forEach((dim) => {
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7.5).font('Helvetica-Bold').text(dim.code, 45, y + 2);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(7.5).font('Helvetica').text(dim.name, 80, y + 2, { width: 175, lineBreak: false });
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7.5).font('Helvetica-Bold').text(`${dim.score.toFixed(1)} / 100`, 260, y + 2);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(7.5).font('Helvetica').text(`Level ${dim.currentMaturity}`, 320, y + 2);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(7.5).font('Helvetica').text(`Level ${dim.requiredMaturity}`, 380, y + 2);
    d.fillColor(dim.transformationDistance.startsWith('+') ? ARUI_PALETTE.AMBER : ARUI_PALETTE.TEAL).fontSize(7.5).font('Helvetica-Bold').text(dim.transformationDistance, 440, y + 2);
    d.fillColor(dim.status === 'INTEGRATED' ? ARUI_PALETTE.TEAL : ARUI_PALETTE.CHARCOAL).fontSize(7).font('Helvetica-Bold').text(dim.status, 490, y + 2);
    d.rect(40, y + 14, 515, 0.4).fill(ARUI_PALETTE.BORDER);
    y += 15;
  });

  // PAGE 3: STRATEGIC PRIORITIES & BOARD DECISIONS
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('BOARD ACTION', 'Strategic Priorities & Governance Decisions', 'Critical transformation actions and risk mitigation requirements recommended for Board endorsement.', y);

  ARUI_DEMO_ASSESSMENT.roadmap.slice(0, 4).forEach((act) => {
    d.roundedRect(40, y, 515, 42, 3).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
    d.rect(40, y, 3, 42).fill(act.priority === 'CRITICAL' ? ARUI_PALETTE.ROSE : ARUI_PALETTE.AMBER);
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(8).font('Helvetica-Bold').text(`${act.id} · ${act.dimensionName} [Priority: ${act.priority}]`, 50, y + 5);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(7.5).font('Helvetica').text(`Recommended Decision: ${act.action}\nOwner: ${act.owner} | Target: ${act.reviewDate}`, 50, y + 17, { width: 495, lineGap: 1.5 });
    y += 48;
  });

  // PAGE 4: SAMPLE CLOSING PAGE
  builder.drawSampleClosingPage(ARUI_DEMO_ASSESSMENT.methodologyVersion);

  const { outStream } = resolveStream(target, resStream);
  await builder.finalize(outStream);
}

// ============================================================================
// 4. REBUILD EVIDENCE & INTEGRITY DOSSIER (4 Pages)
// ============================================================================
export async function generateAruiEvidenceDossier(target: any, resStream?: any): Promise<void> {
  const meta: AruiReportMeta = {
    ...canonicalMeta,
    productSubtitle: 'Evidence Integrity & Verification Dossier',
    reportId: 'RPT-ARUI-EVI-004',
  };
  const builder = new AruiVectorReportBuilder(meta, 4);
  const d = builder.doc;

  // PAGE 1: COVER
  builder.drawCoverPage('Evidence Integrity &\nVerification Dossier', 'Audit Trails, Cryptographic Provenance & Multi-Source Corroboration · Verification Dossier');

  // PAGE 2: EVIDENCE CONFIDENCE & COVERAGE AUDIT
  builder.doc.addPage();
  let y = 46;
  y = builder.drawSectionTracker('EVIDENCE AUDIT', 'Evidence Confidence & Audit Trails', 'Verification protocols, anti-gaming safeguards, and artifact corroboration levels across all 11 domains.', y);

  builder.drawScoreCard(y, 90.0, 'Evidence Confidence: High (E3+)', '36 audited institutional artifacts with verifiable cryptographic audit hashes.');
  y += 75;

  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(9.5).font('Times-Bold').text('Domain Evidence Corroboration Summary', 40, y);
  y += 12;

  ARUI_DEMO_ASSESSMENT.dimensionsList.slice(0, 6).forEach((dim) => {
    d.roundedRect(40, y, 515, 26, 3).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
    d.rect(40, y, 3, 26).fill(ARUI_PALETTE.TEAL);
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7.5).font('Helvetica-Bold').text(`${dim.code} · ${dim.name}`, 48, y + 4);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(7).font('Helvetica').text(`Confidence: ${dim.evidenceConfidence}% | ${dim.metrics.length} Metrics Corroborated | Audit Status: VERIFIED`, 48, y + 14);
    y += 30;
  });

  // PAGE 3: TRACEABILITY MATRIX & VERIFIED ARTIFACTS
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('TRACEABILITY MATRIX', 'Traceability & Verification Registry', 'End-to-end provenance mapping from institutional evidence to scored capability positions.', y);

  ARUI_DEMO_ASSESSMENT.evidenceDossier.forEach((ev) => {
    d.roundedRect(40, y, 515, 42, 3).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
    d.rect(40, y, 3, 42).fill(ARUI_PALETTE.TEAL);
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7.5).font('Helvetica-Bold').text(`${ev.id} · ${ev.title} [Level: ${ev.level}]`, 50, y + 5);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(7).font('Helvetica').text(`Source: ${ev.sourceType}\nTraceability: ${ev.traceability}\nHash: ${ev.verificationHash}`, 50, y + 15, { width: 495 });
    y += 48;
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
  const meta: AruiReportMeta = {
    ...canonicalMeta,
    productSubtitle: 'Strategic 3-Horizon Transformation Roadmap',
    reportId: 'RPT-ARUI-RDM-005',
  };
  const builder = new AruiVectorReportBuilder(meta, 4);
  const d = builder.doc;

  // PAGE 1: COVER
  builder.drawCoverPage('Strategic 3-Horizon\nTransformation Roadmap', 'Phased Management Action Blueprint · Sequenced capability upgrades across Now, Next, and Future horizons');

  // PAGE 2: 3-HORIZON ARCHITECTURE & NOW (90 DAYS)
  builder.doc.addPage();
  let y = 46;
  y = builder.drawSectionTracker('HORIZON 1: NOW', 'Immediate Interventions (0–90 Days)', 'Critical capability upgrades and quick-win policy actions required in the first operating quarter.', y);

  const nowActs = ARUI_DEMO_ASSESSMENT.roadmap.filter((r) => r.horizon === 'NOW_90_DAYS');
  nowActs.forEach((act) => {
    d.roundedRect(40, y, 515, 54, 3).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
    d.rect(40, y, 3, 54).fill(act.priority === 'CRITICAL' ? ARUI_PALETTE.ROSE : ARUI_PALETTE.AMBER);
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(8).font('Helvetica-Bold').text(`${act.id} · ${act.dimensionName} [Priority: ${act.priority}]`, 50, y + 6);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(7.5).font('Helvetica').text(`Gap: ${act.gap}\nAction: ${act.action}\nOwner: ${act.owner} | Target: ${act.reviewDate}`, 50, y + 18, { width: 495, lineGap: 1.5 });
    y += 60;
  });

  // PAGE 3: HORIZON 2 & 3 (3–24 MONTHS)
  builder.doc.addPage();
  y = 46;
  y = builder.drawSectionTracker('HORIZON 2 & 3', 'Integration & Longitudinal Transformation', 'Medium and long-term systemic transformations across curriculum agility, compute infrastructure, and reassessment.', y);

  const laterActs = ARUI_DEMO_ASSESSMENT.roadmap.filter((r) => r.horizon !== 'NOW_90_DAYS');
  laterActs.forEach((act) => {
    d.roundedRect(40, y, 515, 54, 3).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
    d.rect(40, y, 3, 54).fill(ARUI_PALETTE.TEAL);
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(8).font('Helvetica-Bold').text(`${act.id} · ${act.horizonLabel} — ${act.dimensionName}`, 50, y + 6);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(7.5).font('Helvetica').text(`Action: ${act.action}\nOwner: ${act.owner} | Success Measure: ${act.successMeasure}`, 50, y + 18, { width: 495, lineGap: 1.5 });
    y += 60;
  });

  // PAGE 4: SAMPLE CLOSING PAGE
  builder.drawSampleClosingPage(ARUI_DEMO_ASSESSMENT.methodologyVersion);

  const { outStream } = resolveStream(target, resStream);
  await builder.finalize(outStream);
}

// ============================================================================
// MAIN GENERATOR EXECUTION
// ============================================================================
export async function generateAllAruiReports(): Promise<void> {
  console.log('Generating all 5 canonical ARUI sample PDF reports for Metropolitan Apex University...');

  const reports = [
    { name: 'ARUI_Sample_Executive_Intelligence_Report.pdf', fn: generateAruiExecutiveReport },
    { name: 'ARUI_Sample_Detailed_143_Metric_Diagnostic.pdf', fn: generateAruiDetailed143MetricReport },
    { name: 'ARUI_Sample_Board_Scorecard.pdf', fn: generateAruiBoardScorecard },
    { name: 'ARUI_Sample_Evidence_Integrity_Dossier.pdf', fn: generateAruiEvidenceDossier },
    { name: 'ARUI_Sample_Transformation_Roadmap.pdf', fn: generateAruiTransformationRoadmap },
  ];

  for (const r of reports) {
    const samplePath = path.join(samplesDir, r.name);
    const uploadPath = path.join(uploadsDir, r.name);

    await r.fn(samplePath);
    fs.copyFileSync(samplePath, uploadPath);
    console.log(`Generated: ${r.name} (${fs.statSync(samplePath).size} bytes)`);
  }

  // Generate dynamic manifest
  const manifest = buildAruiSampleManifest(samplesDir);
  const manifestPath = path.join(samplesDir, 'ARUI_report-manifest.json');
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
  console.log('Generated ARUI_report-manifest.json:', JSON.stringify(manifest, null, 2));
}

// Auto-run if executed directly
if (process.argv[1] && process.argv[1].endsWith('generateAllAruiReports.ts')) {
  generateAllAruiReports()
    .then(() => {
      console.log('All 5 ARUI sample PDF reports and manifest successfully generated.');
      process.exit(0);
    })
    .catch((err) => {
      console.error('Failed to generate ARUI sample reports:', err);
      process.exit(1);
    });
}
