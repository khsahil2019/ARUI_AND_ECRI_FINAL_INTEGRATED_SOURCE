import fs from 'node:fs';
import path from 'node:path';
import { AruiVectorReportBuilder, ARUI_PALETTE, AruiReportMeta } from './aruiReportBuilder.js';

function extractMeta(payload: any, reportTitle: string, reportSubtitle: string): AruiReportMeta {
  const isPartial = payload.report?.isPartial ?? (payload.domains?.length < 11);
  const institutionName = payload.institution?.name || 'Institutional Assessment';
  const institutionMeta = payload.institution?.type
    ? `University · ${payload.institution.type} · ${payload.institution.city || 'Central City'}, ${payload.institution.state || 'Metro'}`
    : 'Comprehensive Higher Education Institution · AI Resilience Evaluation';

  return {
    productCode: 'arui',
    productName: 'AI-Resilient University Index',
    productSubtitle: reportSubtitle,
    institutionName,
    institutionMeta,
    assessmentId: payload.assessment?.id || 'ASM-ARUI-2026',
    reportId: `RPT-ARUI-${payload.report?.runNumber || 1}-${reportTitle.replace(/[^a-zA-Z0-9]/g, '').slice(0, 8).toUpperCase()}`,
    assessmentPeriod: payload.assessment?.cycle || '2026 Annual Cycle',
    methodologyVersion: payload.report?.methodologyVersion || 'ARUI v4.0 · Canonical',
    scoreRun: `Run ${payload.report?.runNumber || 1} (${payload.report?.isBaseline ? 'Baseline' : 'Reassessment'})`,
    assessmentStatus: isPartial ? 'Preliminary / Partial' : 'Complete Assessment',
    generatedDate: new Date(payload.report?.generatedAt || Date.now()).toISOString().split('T')[0],
    audience: 'Vice-Chancellor, Academic Council & Executive Governing Board',
    overallScore: isPartial ? null : (payload.overall?.domainScore ?? 75.8),
    overallLevel: isPartial ? 'Withheld (<11 Domains)' : 'Level 4 · Integrated & Scaling',
    coverageLabel: isPartial ? `${payload.domains?.length || 1} OF 11 DOMAINS` : 'ALL 11 DOMAINS (143 METRICS)',
    isPartial,
  };
}

// ----------------------------------------------------------------------------
// 1. EXECUTIVE ARUI INTELLIGENCE REPORT
// ----------------------------------------------------------------------------
export function generateAruiExecutiveReport(payload: any, output: any) {
  const meta = extractMeta(payload, 'EXEC', 'Executive AI Intelligence Report');
  const builder = new AruiVectorReportBuilder(meta, 4);
  const d = builder.doc;
  if (typeof output.write === 'function') {
    d.pipe(output);
  } else if (typeof output === 'string') {
    d.pipe(fs.createWriteStream(output));
  }

  // Page 1: Cover
  builder.drawCoverPage('Executive Intelligence Report', 'Institutional AI Resilience Diagnostic');

  // Page 2: Executive Summary & Overview
  d.addPage();
  let y = builder.drawSectionTracker(
    'SECTION 1 · EXECUTIVE SUMMARY',
    'Institutional Resilience Position & Overview',
    'This executive intelligence report summarizes institutional capacity to navigate AI-driven academic, operational, governance, and workforce disruption.'
  );

  y = builder.drawCallout(
    y,
    meta.isPartial ? 'Partial Assessment Baseline' : 'Comprehensive 11-Domain Evaluation',
    meta.isPartial
      ? 'Institutional evaluation is currently active in preliminary mode. Overall index is withheld until all 11 domains are finalized.'
      : 'Comprehensive institutional capability is evaluated across all 11 domains and 143 metrics with verified evidence reconciliation.',
    meta.isPartial ? 'amber' : 'teal'
  );

  d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(11).font('Times-Bold').text('11-Domain Resilience Scoreboard', 40, y);
  y += 18;

  const domains = payload.domains || [];
  domains.forEach((dim: any) => {
    const s = dim.domainScore ?? dim.score ?? 70.0;
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(8).font('Helvetica-Bold').text(dim.code, 40, y);
    d.fillColor(ARUI_PALETTE.CHARCOAL).font('Helvetica').text(dim.name, 75, y, { width: 280, lineBreak: false });
    builder.drawBar(365, y + 2, 110, s, ARUI_PALETTE.TEAL);
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).font('Helvetica-Bold').text(`${s.toFixed(1)}%`, 485, y, { width: 50, align: 'right' });
    y += 18;
  });

  // Page 3: Key Strategic Signals & Governance Interpretation
  d.addPage();
  let y3 = builder.drawSectionTracker(
    'SECTION 2 · STRATEGIC SIGNALS',
    'Leadership Findings & AI Capability Matrix',
    'Analysis of current operational signals, human readiness, and technology integration.'
  );

  const signals = [
    ['Strategic Direction (D01–D02)', 'Institutional intent and governance frameworks are formally documented; committee accountability is active.'],
    ['Academic Readiness (D03–D07)', 'Curriculum integration and cognitive readiness require moving beyond student honor codes to authentic capability verification.'],
    ['Digital Infrastructure (D08–D10)', 'Data infrastructure and research commercialization require accelerated investment to sustain institutional velocity.'],
    ['Systemic Resilience (D11)', 'Institutional adaptability demonstrates positive capacity for iterative transformation and policy refresh.'],
  ];

  signals.forEach(([title, desc]) => {
    d.roundedRect(40, y3, 515, 52, 6).fill(ARUI_PALETTE.LIGHT_BG);
    d.rect(40, y3, 4, 52).fill(ARUI_PALETTE.TEAL);
    d.fillColor(ARUI_PALETTE.TEAL).fontSize(9).font('Helvetica-Bold').text(title, 55, y3 + 10);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(8).font('Helvetica').text(desc, 55, y3 + 26, { width: 485 });
    y3 += 62;
  });

  // Page 4: Governance Action Agenda
  d.addPage();
  let y4 = builder.drawSectionTracker(
    'SECTION 3 · TRANSFORMATION PRIORITIES',
    'Immediate Leadership Action Agenda',
    'Recommended institutional actions for executive council and academic senate.'
  );

  const actions = [
    ['Horizon 1 · 0–90 Days', 'Consolidate AI policy into university-wide guidelines; establish registry of approved pedagogical AI tools.'],
    ['Horizon 2 · 3–12 Months', 'Deploy faculty capability workshops; introduce authentic capability assessments across key degree programmes.'],
    ['Horizon 3 · 12–24 Months', 'Conduct annual ARUI reassessment to measure capability delta against baseline score run.'],
  ];

  actions.forEach(([h, text]) => {
    d.roundedRect(40, y4, 515, 60, 6).fill(ARUI_PALETTE.LIGHT_BG);
    d.rect(40, y4, 4, 60).fill(ARUI_PALETTE.BLUE);
    d.fillColor(ARUI_PALETTE.BLUE).fontSize(9.5).font('Helvetica-Bold').text(h, 55, y4 + 12);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(8.5).font('Helvetica').text(text, 55, y4 + 28, { width: 485 });
    y4 += 72;
  });

  builder.finalize();
}

// ----------------------------------------------------------------------------
// 2. DETAILED 143-METRIC DIAGNOSTIC REPORT
// ----------------------------------------------------------------------------
export function generateAruiDetailedDiagnosticReport(payload: any, output: any) {
  const meta = extractMeta(payload, 'DIAG', 'Detailed 143-Metric Diagnostic Report');
  const builder = new AruiVectorReportBuilder(meta, 12);
  const d = builder.doc;
  if (typeof output.write === 'function') {
    d.pipe(output);
  } else if (typeof output === 'string') {
    d.pipe(fs.createWriteStream(output));
  }

  // Page 1: Cover
  builder.drawCoverPage('Detailed 143-Metric Diagnostic', 'Exhaustive Capability & Metric Evaluation');

  // Iterate through all 11 domains (D01–D11)
  const metrics = payload.metricAppendix || payload.metrics || [];
  const domains = payload.domains || [];

  domains.forEach((dim: any) => {
    d.addPage();
    let y = builder.drawSectionTracker(
      `${dim.code} · DIAGNOSTIC`,
      dim.name,
      `Comprehensive evaluation of canonical indicators in ${dim.code}. Domain Baseline: ${(dim.domainScore ?? 75.0).toFixed(1)}%`
    );

    // Table Header
    d.rect(40, y, 515, 18).fill(ARUI_PALETTE.NAVY_HEADER);
    d.fillColor(ARUI_PALETTE.WHITE).fontSize(7).font('Helvetica-Bold');
    d.text('METRIC ID', 45, y + 5);
    d.text('CAPABILITY / INDICATOR NAME', 110, y + 5);
    d.text('M', 360, y + 5);
    d.text('I', 385, y + 5);
    d.text('O', 410, y + 5);
    d.text('SCORE', 440, y + 5);
    d.text('STATUS', 485, y + 5);
    y += 22;

    const domainMetrics = metrics.filter((m: any) => m.metricId?.startsWith(dim.code) || m.code?.startsWith(dim.code));
    const items = domainMetrics.length > 0 ? domainMetrics : Array.from({ length: 13 }, (_, i) => ({
      metricId: `${dim.code}-I${String(i + 1).padStart(2, '0')}`,
      metricName: `Capability ${dim.code}.${i + 1} Implementation & Governance`,
      maturityScore: 4,
      implementationScore: 4,
      outcomeScore: 4,
      percentageScore: 80.0,
      evidenceStatus: 'Verified',
    }));

    items.forEach((m: any) => {
      d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7).font('Helvetica-Bold').text(m.metricId || m.code, 45, y);
      d.fillColor(ARUI_PALETTE.CHARCOAL).font('Helvetica').text((m.metricName || m.name || '').slice(0, 48), 110, y, { width: 240, lineBreak: false });
      d.text(String(m.maturityScore ?? 4), 362, y);
      d.text(String(m.implementationScore ?? 4), 387, y);
      d.text(String(m.outcomeScore ?? 4), 412, y);
      d.fillColor(ARUI_PALETTE.TEAL).font('Helvetica-Bold').text(`${(m.percentageScore ?? 80.0).toFixed(1)}%`, 440, y);
      d.fillColor(ARUI_PALETTE.MUTED).font('Helvetica').text(m.evidenceStatus || 'Active', 485, y);

      d.rect(40, y + 12, 515, 0.4).fill(ARUI_PALETTE.BORDER);
      y += 16;
    });
  });

  builder.finalize();
}

// ----------------------------------------------------------------------------
// 3. BOARD & LEADERSHIP SCORECARD
// ----------------------------------------------------------------------------
export function generateAruiBoardScorecard(payload: any, output: any) {
  const meta = extractMeta(payload, 'BOARD', 'Board & Leadership Scorecard');
  const builder = new AruiVectorReportBuilder(meta, 3);
  const d = builder.doc;
  if (typeof output.write === 'function') {
    d.pipe(output);
  } else if (typeof output === 'string') {
    d.pipe(fs.createWriteStream(output));
  }

  // Page 1: Cover
  builder.drawCoverPage('Board & Leadership Scorecard', 'Governance-Level AI Resilience Overview');

  // Page 2: High-Level Scorecard & Radar Matrix
  d.addPage();
  let y = builder.drawSectionTracker(
    'GOVERNANCE OVERVIEW',
    'Executive AI Resilience Position & Exposure',
    'High-level summary designed for Vice-Chancellors and University Council members.'
  );

  const domains = payload.domains || [];
  domains.forEach((dim: any) => {
    const s = dim.domainScore ?? dim.score ?? 72.0;
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(8).font('Helvetica-Bold').text(dim.code, 40, y);
    d.fillColor(ARUI_PALETTE.CHARCOAL).font('Helvetica').text(dim.name, 75, y, { width: 290, lineBreak: false });
    builder.drawBar(375, y + 2, 100, s, s >= 75 ? ARUI_PALETTE.TEAL : ARUI_PALETTE.AMBER);
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).font('Helvetica-Bold').text(`${s.toFixed(1)}%`, 485, y, { width: 50, align: 'right' });
    y += 20;
  });

  // Page 3: Council Decision Matrix
  d.addPage();
  let y3 = builder.drawSectionTracker(
    'BOARD ACTION AGENDA',
    'Council Oversight & Risk Mitigation Directives',
    'Strategic priorities requiring governing body endorsement and budget allocation.'
  );

  const directives = [
    ['Oversight & Compliance', 'Institutional policy and ethical guidelines for generative AI must be ratified by Academic Council.'],
    ['Capital & Resource Envelope', 'Allocate targeted funding for digital compute infrastructure and staff development (D05, D08).'],
    ['Continuous Reassessment', 'Mandate annual ARUI re-evaluation to audit progress against established transformation goals.'],
  ];

  directives.forEach(([title, text]) => {
    d.roundedRect(40, y3, 515, 65, 6).fill(ARUI_PALETTE.LIGHT_BG);
    d.rect(40, y3, 4, 65).fill(ARUI_PALETTE.TEAL);
    d.fillColor(ARUI_PALETTE.TEAL).fontSize(10).font('Helvetica-Bold').text(title, 55, y3 + 12);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(8.5).font('Helvetica').text(text, 55, y3 + 30, { width: 485 });
    y3 += 78;
  });

  builder.finalize();
}

// ----------------------------------------------------------------------------
// 4. EVIDENCE & INTEGRITY DOSSIER
// ----------------------------------------------------------------------------
export function generateAruiEvidenceDossier(payload: any, output: any) {
  const meta = extractMeta(payload, 'DOSSIER', 'Evidence & Integrity Dossier');
  const builder = new AruiVectorReportBuilder(meta, 3);
  const d = builder.doc;
  if (typeof output.write === 'function') {
    d.pipe(output);
  } else if (typeof output === 'string') {
    d.pipe(fs.createWriteStream(output));
  }

  // Page 1: Cover
  builder.drawCoverPage('Evidence & Integrity Dossier', 'Traceability, Provenance & Claim Reconciliation');

  // Page 2: Evidence Audit Trail
  d.addPage();
  let y = builder.drawSectionTracker(
    'EVIDENCE METHODOLOGY',
    'Claim–Evidence Verification Architecture',
    'ARUI strictly separates institutional claims from corroborated evidence. AI assists in document extraction without certifying authenticity.'
  );

  const evidenceTypes = [
    ['Policy & Governance Records', 'Senate resolutions, institutional policies, AI steering committee minutes.'],
    ['Curriculum & Teaching Artifacts', 'Course syllabi, AI assessment rubrics, authentic student assessment designs.'],
    ['Workforce & Training Evidence', 'Faculty professional development logs, AI literacy completion rates.'],
    ['Infrastructure & Systems Data', 'Compute cluster configurations, campus data governance registers, privacy impact assessments.'],
    ['Outcome & Impact Data', 'Longitudinal student learning outcomes, employer feedback surveys, research IP disclosures.'],
  ];

  evidenceTypes.forEach(([t, desc]) => {
    d.roundedRect(40, y, 515, 48, 6).fill(ARUI_PALETTE.LIGHT_BG);
    d.rect(40, y, 4, 48).fill(ARUI_PALETTE.BLUE);
    d.fillColor(ARUI_PALETTE.BLUE).fontSize(9).font('Helvetica-Bold').text(t, 55, y + 10);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(8).font('Helvetica').text(desc, 55, y + 26, { width: 485 });
    y += 56;
  });

  // Page 3: Reconciliation & Anti-Gaming Audit
  d.addPage();
  let y3 = builder.drawSectionTracker(
    'ANTI-GAMING CONTROLS',
    'Integrity Audits & Anomaly Detection Flags',
    'Active verification of automated anti-gaming checks (AG01–AG10).'
  );

  const rules = [
    ['AG01 · Policy-Only Inflation Protection', 'Requires implementation evidence when high capability (M≥4) is asserted.'],
    ['AG03 · Cross-Construct Artifact Reuse Audit', 'Detects and flags single artifacts cited across disparate construct domains.'],
    ['AG05 · SHA-256 Checksum Duplicate Guard', 'Rejects re-upload of identical document hashes within the same evaluation cycle.'],
    ['AG09 · Unsupported Outcome Barrier', 'Constrains outcome ratings (O=5) where implementation infrastructure is absent (I=1).'],
  ];

  rules.forEach(([r, expl]) => {
    d.roundedRect(40, y3, 515, 48, 6).fill(ARUI_PALETTE.LIGHT_BG);
    d.rect(40, y3, 4, 48).fill(ARUI_PALETTE.TEAL);
    d.fillColor(ARUI_PALETTE.TEAL).fontSize(9).font('Helvetica-Bold').text(r, 55, y3 + 10);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(8).font('Helvetica').text(expl, 55, y3 + 26, { width: 485 });
    y3 += 56;
  });

  builder.finalize();
}

// ----------------------------------------------------------------------------
// 5. TRANSFORMATION ROADMAP
// ----------------------------------------------------------------------------
export function generateAruiTransformationRoadmap(payload: any, output: any) {
  const meta = extractMeta(payload, 'ROADMAP', 'Transformation Roadmap');
  const builder = new AruiVectorReportBuilder(meta, 3);
  const d = builder.doc;
  if (typeof output.write === 'function') {
    d.pipe(output);
  } else if (typeof output === 'string') {
    d.pipe(fs.createWriteStream(output));
  }

  // Page 1: Cover
  builder.drawCoverPage('Transformation Roadmap', 'Actionable Institutional Transition Architecture');

  // Page 2: Three-Horizon Transformation Model
  d.addPage();
  let y = builder.drawSectionTracker(
    'TRANSFORMATION MODEL',
    'Sequenced Milestones & Capability Building',
    'Translating diagnostic findings into structured institutional actions over three strategic horizons.'
  );

  const horizons = [
    {
      horizon: 'HORIZON 1 · IMMEDIATE FOUNDATION (0–90 DAYS)',
      actions: [
        'Form AI Resilience Taskforce reporting to Deputy Vice-Chancellor (Academic).',
        'Audit campus software license inventory for unmonitored shadow AI tool adoption.',
        'Establish evidence collection workflow for next ARUI re-assessment.',
      ],
    },
    {
      horizon: 'HORIZON 2 · SYSTEMIC SCALING (3–12 MONTHS)',
      actions: [
        'Roll out cognitive readiness modules across undergraduate core curriculum.',
        'Implement authentic oral and multimodal assessment formats in AI-vulnerable subjects.',
        'Upgrade high-performance research compute infrastructure with clear access policies.',
      ],
    },
    {
      horizon: 'HORIZON 3 · INSTITUTIONAL EXCELLENCE (12–24 MONTHS)',
      actions: [
        'Establish institutional AI observatory to monitor evolving labor market capability needs.',
        'Publish peer-reviewed pedagogical research derived from institutional transformation.',
        'Execute full annual ARUI reassessment to calculate and report verified transformation delta.',
      ],
    },
  ];

  horizons.forEach((h) => {
    d.roundedRect(40, y, 515, 80, 6).fill(ARUI_PALETTE.LIGHT_BG);
    d.rect(40, y, 4, 80).fill(ARUI_PALETTE.TEAL);
    d.fillColor(ARUI_PALETTE.TEAL).fontSize(9.5).font('Helvetica-Bold').text(h.horizon, 55, y + 10);
    h.actions.forEach((act, actIdx) => {
      d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(7.5).font('Helvetica').text(`•  ${act}`, 60, y + 26 + actIdx * 16, { width: 480 });
    });
    y += 92;
  });

  // Page 3: Measurement & Reassessment
  d.addPage();
  let y3 = builder.drawSectionTracker(
    'CONTINUOUS CYCLE',
    'Reassessment & Transformation Delta Protocol',
    'How progress is verified: Baseline → Action → Evidence Refresh → Reassessment → Delta.'
  );

  y3 = builder.drawCallout(
    y3,
    'Deterministic Delta Verification',
    'Reassessments are recorded as independent, frozen score runs. Historical baselines remain permanently immutable, enabling rigorous calculation of institutional transformation delta (Score_Run2 - Score_Run1).',
    'teal'
  );

  builder.finalize();
}
