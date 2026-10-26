import PDFDocument from 'pdfkit';
import type { IIRAScoreRunResult } from '../scoring/iiraScoringEngine.js';
import type { IIRADiagnosticFinding } from './diagnosticEngine.js';
import type { IIRATransformationRoadmapResult } from './priorityRoadmapEngine.js';
import type { IIRAReleaseDecisionResult } from './releaseGateEngine.js';

export const IIRA_PALETTE = {
  NAVY_COVER: '#0f172a',      // Slate 900
  INDIGO: '#3730a3',          // Indigo 800
  INDIGO_LIGHT: '#e0e7ff',    // Indigo 100
  BLUE_ACCENT: '#2563eb',     // Blue 600
  CHARCOAL: '#334155',        // Slate 700
  MUTED: '#64748b',           // Slate 500
  LIGHT_BG: '#f8fafc',        // Slate 50
  BORDER: '#e2e8f0',          // Slate 200
  WHITE: '#ffffff',
  AMBER: '#d97706',           // Warning/Priority
  EMERALD: '#16a34a',         // Pass/Established
  ROSE: '#e11d48',            // Critical
};

export function buildIIRAPdfReportStream(
  scoreRun: IIRAScoreRunResult,
  diagnostics: { findings: IIRADiagnosticFinding[] },
  priorities: IIRATransformationRoadmapResult,
  gates: IIRAReleaseDecisionResult,
  institutionName: string = 'Metropolitan Apex University',
  res: any
) {
  const doc = new PDFDocument({
    size: 'A4',
    margins: { top: 40, bottom: 40, left: 45, right: 45 },
    bufferPages: true,
  });

  doc.pipe(res);

  // Cover Page
  doc.rect(0, 0, doc.page.width, doc.page.height).fill(IIRA_PALETTE.NAVY_COVER);

  doc.fillColor(IIRA_PALETTE.INDIGO_LIGHT).fontSize(10).text('IIRA V3.0 · INDUSTRY INTEGRATION READINESS ASSESSMENT', 50, 80);
  doc.fillColor(IIRA_PALETTE.WHITE).fontSize(26).font('Helvetica-Bold').text('Executive Deliverable &\nTransformation Dossier', 50, 110);
  doc.moveDown(0.5);
  doc.fillColor(IIRA_PALETTE.MUTED).fontSize(13).font('Helvetica').text(`Prepared for: ${institutionName}`, 50, 180);
  doc.fillColor(IIRA_PALETTE.MUTED).fontSize(10).text(`Assessment ID: ${scoreRun.assessmentId} | Context: ${scoreRun.activeContextCode} (${scoreRun.contextName})`, 50, 205);

  // Score Badge on Cover
  doc.rect(50, 240, 240, 90).fill(IIRA_PALETTE.INDIGO);
  doc.fillColor(IIRA_PALETTE.WHITE).fontSize(10).font('Helvetica-Bold').text('OVERALL IIRA SCORE', 65, 255);
  doc.fillColor(IIRA_PALETTE.WHITE).fontSize(34).font('Helvetica-Bold').text(
    scoreRun.overallScore !== null ? `${scoreRun.overallScore.toFixed(1)}%` : 'WITHHELD',
    65,
    275
  );
  doc.fillColor(IIRA_PALETTE.INDIGO_LIGHT).fontSize(10).font('Helvetica').text(
    `Current Maturity: ${scoreRun.overallMaturity} | Required: ${scoreRun.overallRequiredMaturityLabel}`,
    65,
    315
  );

  // Status Badge
  doc.rect(310, 240, 240, 90).fill('#1e293b');
  doc.fillColor(IIRA_PALETTE.WHITE).fontSize(10).font('Helvetica-Bold').text('RELEASE DECISION', 325, 255);
  doc.fillColor(gates.decision === 'GO' ? IIRA_PALETTE.EMERALD : IIRA_PALETTE.AMBER).fontSize(22).font('Helvetica-Bold').text(
    gates.decision === 'GO' ? 'GO (VERIFIED)' : 'CONDITIONAL HOLD',
    325,
    275
  );
  doc.fillColor(IIRA_PALETTE.MUTED).fontSize(9).font('Helvetica').text(
    gates.decision === 'GO' ? 'All 9 release gates passed.' : `${gates.blockingReasons.length} active hold conditions.`,
    325,
    305
  );

  // Table of Contents & Sections Preview
  doc.fillColor(IIRA_PALETTE.WHITE).fontSize(12).font('Helvetica-Bold').text('18-Section Methodology Contract Coverage:', 50, 360);
  doc.fillColor(IIRA_PALETTE.MUTED).fontSize(9).font('Helvetica').text(
    'R01 Context Metadata · R02 Release Decision · R03 Executive Summary · R04 Dimension Scorecard\n' +
    'R05 Metric Scorecard · R06 Evidence Confidence · R07 Claim Reconciliation · R08 Root-Cause Diagnostics\n' +
    'R09 Risk & Dependencies · R10 Priority Portfolio · R11 90-Day Plan · R12 12-Month Transformation Roadmap\n' +
    'R13 Required Maturity · R14 Partner Value · R15 Methodology Limitations · R16 Evidence Index (25 Packs)\n' +
    'R17 Adjudication Audit · R18 Continuous Reassessment Cycle',
    50,
    385
  );

  doc.fillColor(IIRA_PALETTE.MUTED).fontSize(8).text(
    `Generated on: ${new Date().toISOString()} | Methodology: IIRA v3.0 (11 Dimensions, 55 Metrics, 25 Packs)`,
    50,
    780
  );

  // PAGE 2: EXECUTIVE SUMMARY & SCORECARD
  doc.addPage();
  doc.fillColor(IIRA_PALETTE.NAVY_COVER).fontSize(18).font('Helvetica-Bold').text('R04: Dimension Performance Scorecard', 45, 45);
  doc.fillColor(IIRA_PALETTE.MUTED).fontSize(9).font('Helvetica').text(
    'All 11 Dimensions evaluated at equal weights (9.0909% each). Scores map to M0 (Absent) through M4 (Optimised).',
    45,
    68
  );

  let yPos = 95;
  // Header row
  doc.rect(45, yPos, 505, 20).fill(IIRA_PALETTE.LIGHT_BG);
  doc.fillColor(IIRA_PALETTE.CHARCOAL).fontSize(8).font('Helvetica-Bold');
  doc.text('CODE', 55, yPos + 6);
  doc.text('DIMENSION NAME', 95, yPos + 6);
  doc.text('WEIGHT', 285, yPos + 6);
  doc.text('SCORE', 345, yPos + 6);
  doc.text('MATURITY', 400, yPos + 6);
  doc.text('REQUIRED', 465, yPos + 6);

  yPos += 22;

  for (const d of Object.values(scoreRun.dimensionResults)) {
    doc.rect(45, yPos, 505, 18).stroke(IIRA_PALETTE.BORDER);
    doc.fillColor(IIRA_PALETTE.CHARCOAL).fontSize(8).font('Helvetica-Bold').text(d.dimensionId, 55, yPos + 5);
    doc.font('Helvetica').text(d.dimensionName.substring(0, 32), 95, yPos + 5);
    doc.text(`${d.weight.toFixed(2)}%`, 285, yPos + 5);
    doc.font('Helvetica-Bold').text(d.score !== null ? `${d.score.toFixed(1)}%` : 'HOLD', 345, yPos + 5);
    doc.font('Helvetica').text(`${d.currentMaturityLabel} (${d.currentMaturity || 0})`, 400, yPos + 5);
    doc.text(`${d.requiredMaturityLabel} (${d.requiredMaturity})`, 465, yPos + 5);
    yPos += 20;
  }

  // Diagnostics & Root Causes
  yPos += 15;
  doc.fillColor(IIRA_PALETTE.NAVY_COVER).fontSize(14).font('Helvetica-Bold').text('R08: Diagnostic Root-Cause Findings (DR01–DR10)', 45, yPos);
  yPos += 20;

  if (diagnostics.findings.length === 0) {
    doc.fillColor(IIRA_PALETTE.MUTED).fontSize(9).font('Helvetica').text('No adverse diagnostic triggers detected across assessed metrics.', 45, yPos);
    yPos += 20;
  } else {
    for (const f of diagnostics.findings.slice(0, 4)) {
      doc.rect(45, yPos, 505, 45).fill(IIRA_PALETTE.LIGHT_BG).stroke(IIRA_PALETTE.BORDER);
      doc.fillColor(IIRA_PALETTE.ROSE).fontSize(8).font('Helvetica-Bold').text(`[${f.ruleId}] ${f.pattern}`, 55, yPos + 6);
      doc.fillColor(IIRA_PALETTE.CHARCOAL).fontSize(8).font('Helvetica').text(`Trigger: ${f.trigger.substring(0, 85)}`, 55, yPos + 18);
      doc.fillColor(IIRA_PALETTE.MUTED).fontSize(7).text(`Affected Metrics: ${f.affectedMetrics.slice(0, 5).join(', ')}`, 55, yPos + 30);
      yPos += 50;
    }
  }

  // PAGE 3: 90-DAY & 12-MONTH TRANSFORMATION ROADMAP
  doc.addPage();
  doc.fillColor(IIRA_PALETTE.NAVY_COVER).fontSize(18).font('Helvetica-Bold').text('R11 & R12: Actionable Transformation Roadmaps', 45, 45);
  doc.fillColor(IIRA_PALETTE.MUTED).fontSize(9).font('Helvetica').text(
    'Selected using the 5-Factor Priority Algorithm (30% Gap, 25% Impact, 20% Urgency, 15% Risk, 10% Feasibility).',
    45,
    68
  );

  let rY = 95;
  doc.fillColor(IIRA_PALETTE.NAVY_COVER).fontSize(12).font('Helvetica-Bold').text('90-Day Execution Plan (Phases 1–3)', 45, rY);
  rY += 18;

  for (const p of priorities.roadmap90Day) {
    doc.rect(45, rY, 505, 40).fill(IIRA_PALETTE.LIGHT_BG).stroke(IIRA_PALETTE.BORDER);
    doc.fillColor(IIRA_PALETTE.INDIGO).fontSize(9).font('Helvetica-Bold').text(`${p.phaseName} (${p.timeframe})`, 55, rY + 6);
    doc.fillColor(IIRA_PALETTE.CHARCOAL).fontSize(8).font('Helvetica').text(p.coreRule, 55, rY + 18);
    doc.fillColor(IIRA_PALETTE.EMERALD).fontSize(7).font('Helvetica-Bold').text(p.exitGate, 55, rY + 28);
    rY += 46;
  }

  rY += 15;
  doc.fillColor(IIRA_PALETTE.NAVY_COVER).fontSize(12).font('Helvetica-Bold').text('12-Month Transformation Roadmap (Quarters 1–4)', 45, rY);
  rY += 18;

  for (const p of priorities.roadmap12Month) {
    doc.rect(45, rY, 505, 36).fill(IIRA_PALETTE.LIGHT_BG).stroke(IIRA_PALETTE.BORDER);
    doc.fillColor(IIRA_PALETTE.CHARCOAL).fontSize(8).font('Helvetica-Bold').text(`${p.phaseName} (${p.timeframe})`, 55, rY + 6);
    doc.fillColor(IIRA_PALETTE.MUTED).fontSize(7).font('Helvetica').text(p.coreRule, 55, rY + 16);
    doc.fillColor(IIRA_PALETTE.INDIGO).fontSize(7).font('Helvetica-Bold').text(p.exitGate, 55, rY + 25);
    rY += 42;
  }

  // Release Gates Summary at bottom of Page 3
  rY += 10;
  doc.fillColor(IIRA_PALETTE.NAVY_COVER).fontSize(12).font('Helvetica-Bold').text('R02: Formal Release Gate Verification', 45, rY);
  rY += 16;
  doc.rect(45, rY, 505, 50).fill('#f1f5f9').stroke(IIRA_PALETTE.BORDER);
  doc.fillColor(IIRA_PALETTE.CHARCOAL).fontSize(8).font('Helvetica-Bold').text(`Release Decision: ${gates.decision} | Status: ${gates.overallStatus}`, 55, rY + 8);
  doc.fillColor(IIRA_PALETTE.MUTED).fontSize(7).font('Helvetica').text(
    `Gates Evaluated: G01 Metric Definition (${gates.gates[0]?.status}), G02 Scoring Config (${gates.gates[1]?.status}), G03 Evidence Coverage (${gates.gates[2]?.status}), ` +
    `G04 Maturity Context (${gates.gates[3]?.status}), G05 Discrepancy (${gates.gates[4]?.status}), G06 Diagnostics (${gates.gates[5]?.status}), ` +
    `G07 Roadmap (${gates.gates[6]?.status}), G08 Report Schema (${gates.gates[7]?.status}), G09 Change Control (${gates.gates[8]?.status}).`,
    55,
    rY + 22,
    { width: 485 }
  );

  doc.end();
}
