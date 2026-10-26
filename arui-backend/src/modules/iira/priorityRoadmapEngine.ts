import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import type { IIRAScoreRunResult, IIRAPriorityBand } from '../scoring/iiraScoringEngine.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REG_DIR = path.join(__dirname, '../../methodology/iira_registry');

export interface IIRAPriorityItem {
  metricId: string;
  metricName: string;
  dimensionId: string;
  currentMaturity: number;
  requiredMaturity: number;
  maturityGap: number;
  strategicImpact: number;  // 1-5
  urgency: number;          // 1-5
  riskSeverity: number;     // 1-5
  feasibility: number;      // 0, 25, 50, 75, 100
  priorityScore: number;    // 0-100
  priorityBand: IIRAPriorityBand;
  overrideApplied?: 'CRITICAL_RISK_OVERRIDE' | 'EVIDENCE_REMEDIATION_OVERRIDE';
  actionDisposition: string;
}

export interface IIRARoadmapPhase {
  phaseId: string;
  phaseName: string;
  timeframe: string;
  coreRule: string;
  exitGate: string;
  actions: {
    metricId: string;
    metricName: string;
    actionTitle: string;
    owner: string;
    deliverable: string;
    priorityBand: IIRAPriorityBand;
  }[];
}

export interface IIRATransformationRoadmapResult {
  portfolio: IIRAPriorityItem[];
  criticalActionsCount: number;
  highPriorityActionsCount: number;
  roadmap90Day: IIRARoadmapPhase[];
  roadmap12Month: IIRARoadmapPhase[];
}

export function calculateIIRAPrioritiesAndRoadmaps(scoreRun: IIRAScoreRunResult): IIRATransformationRoadmapResult {
  const roadmapsConfig = JSON.parse(fs.readFileSync(path.join(REG_DIR, 'roadmaps.json'), 'utf8'));

  const portfolio: IIRAPriorityItem[] = [];

  for (const d of Object.values(scoreRun.dimensionResults)) {
    for (const m of Object.values(d.metricResults)) {
      const curMat = m.currentMaturityNumeric;
      const reqMat = m.requiredMaturityNumeric;
      const gapLevels = Math.max(0, reqMat - curMat);
      const gapScore = 25 * gapLevels;

      // Deterministic parameter derivation
      let impact = 3;
      if (['D03', 'D04', 'D05', 'D08', 'D09'].includes(m.dimensionId)) impact = 4;
      if (m.metricId === 'MET-D5-C1' || m.metricId === 'MET-D8-C1' || m.metricId === 'MET-D9-C1') impact = 5;

      let urgency = 3;
      if (gapLevels >= 2) urgency = 4;
      if (gapLevels >= 3) urgency = 5;

      let risk = 2;
      if (m.status === 'HOLD_DISCREPANCY') risk = 4;
      if (scoreRun.activeContextCode === 'CTX-RISK') risk = 5;

      let feasibility = 75; // standard resourced
      if (m.mechanism !== null && m.mechanism < 30) feasibility = 50;

      // Critical Risk Override Check
      if (risk === 5) {
        portfolio.push({
          metricId: m.metricId,
          metricName: m.metricName,
          dimensionId: m.dimensionId,
          currentMaturity: curMat,
          requiredMaturity: reqMat,
          maturityGap: gapLevels,
          strategicImpact: impact,
          urgency,
          riskSeverity: risk,
          feasibility,
          priorityScore: 100.0,
          priorityBand: 'P1_CRITICAL',
          overrideApplied: 'CRITICAL_RISK_OVERRIDE',
          actionDisposition: 'Immediate Risk Containment & Executive Escalation',
        });
        continue;
      }

      // Evidence Remediation Override Check
      if (m.evidenceConfidence < 0.60 && m.score !== null) {
        portfolio.push({
          metricId: m.metricId,
          metricName: m.metricName,
          dimensionId: m.dimensionId,
          currentMaturity: curMat,
          requiredMaturity: reqMat,
          maturityGap: gapLevels,
          strategicImpact: impact,
          urgency,
          riskSeverity: risk,
          feasibility,
          priorityScore: 0.0,
          priorityBand: 'P4_MAINTAIN',
          overrideApplied: 'EVIDENCE_REMEDIATION_OVERRIDE',
          actionDisposition: 'Route to Evidence Remediation Queue (Do not infer low performance)',
        });
        continue;
      }

      // Standard 5-Factor Formulation
      const impactNorm = (impact - 1) * 25;
      const urgencyNorm = (urgency - 1) * 25;
      const riskNorm = (risk - 1) * 25;
      const feasNorm = feasibility;

      const rawScore = 0.30 * gapScore + 0.25 * impactNorm + 0.20 * urgencyNorm + 0.15 * riskNorm + 0.10 * feasNorm;
      const priorityScore = Math.round(rawScore * 100) / 100;

      let priorityBand: IIRAPriorityBand = 'P4_MAINTAIN';
      let actionDisposition = 'Maintain & Monitor';

      if (priorityScore >= 80) {
        priorityBand = 'P1_CRITICAL';
        actionDisposition = 'First Wave / Immediate 90-Day Execution';
      } else if (priorityScore >= 65) {
        priorityBand = 'P2_HIGH';
        actionDisposition = 'First 90-Day Portfolio Workstream';
      } else if (priorityScore >= 40) {
        priorityBand = 'P3_MEDIUM';
        actionDisposition = 'Next Wave (Months 4–12)';
      }

      portfolio.push({
        metricId: m.metricId,
        metricName: m.metricName,
        dimensionId: m.dimensionId,
        currentMaturity: curMat,
        requiredMaturity: reqMat,
        maturityGap: gapLevels,
        strategicImpact: impact,
        urgency,
        riskSeverity: risk,
        feasibility,
        priorityScore,
        priorityBand,
        actionDisposition,
      });
    }
  }

  // Sort portfolio by Priority Score descending
  portfolio.sort((a, b) => b.priorityScore - a.priorityScore);

  const criticalItems = portfolio.filter((i) => i.priorityBand === 'P1_CRITICAL');
  const highItems = portfolio.filter((i) => i.priorityBand === 'P2_HIGH');

  // Build 90-Day Plan Phases
  const phase1Actions = portfolio.slice(0, 3).map((item) => ({
    metricId: item.metricId,
    metricName: item.metricName,
    actionTitle: `Immediate Containment, Master Register & Audit for ${item.metricName}`,
    owner: 'Dean / Directorate Lead',
    deliverable: 'Deduplicated canonical register & verified source records',
    priorityBand: item.priorityBand,
  }));

  const phase2Actions = portfolio.slice(3, 6).map((item) => ({
    metricId: item.metricId,
    metricName: item.metricName,
    actionTitle: `Mechanism Design & Committee Approval for ${item.metricName}`,
    owner: 'Academic Council / Industry Advisory Board',
    deliverable: 'Approved governance policy & operational SOP',
    priorityBand: item.priorityBand,
  }));

  const phase3Actions = portfolio.slice(6, 9).map((item) => ({
    metricId: item.metricId,
    metricName: item.metricName,
    actionTitle: `Pilot Deployment in 2 Priority Units for ${item.metricName}`,
    owner: 'Department Chairs & Industry Coordinator',
    deliverable: 'Baseline cohort evaluation & employer validation review',
    priorityBand: item.priorityBand,
  }));

  const roadmap90Day: IIRARoadmapPhase[] = [
    {
      phaseId: 'P90-1',
      phaseName: 'Phase 1: Immediate Containment & Register Audit',
      timeframe: 'Days 0–30',
      coreRule: 'Deduplicate all partner registers; freeze unverified claims; contain active risks.',
      exitGate: 'Gate: 100% distinct partner registry verified; zero critical risk uncontained.',
      actions: phase1Actions,
    },
    {
      phaseId: 'P90-2',
      phaseName: 'Phase 2: Formal Mechanisms & Role Assignment',
      timeframe: 'Days 31–60',
      coreRule: 'Codify standard operating procedures, committee charters, and metric owners.',
      exitGate: 'Gate: Institutional policy ratified; accountability matrix signed.',
      actions: phase2Actions,
    },
    {
      phaseId: 'P90-3',
      phaseName: 'Phase 3: Targeted Pilots & Baseline Measurement',
      timeframe: 'Days 61–90',
      coreRule: 'Deploy pilot operations in 2–3 flagship faculties; capture verified baseline outcomes.',
      exitGate: 'Gate: Pilot acceptance criteria fulfilled; post-pilot review published.',
      actions: phase3Actions,
    },
  ];

  const roadmap12Month: IIRARoadmapPhase[] = [
    {
      phaseId: 'P12-1',
      phaseName: 'Quarter 1: Foundation & Data Quality',
      timeframe: 'Months 1–3',
      coreRule: 'Satisfy 90-day plan; build institutional evidence infrastructure.',
      exitGate: 'Quarterly Audit: Phase 3 completion verified.',
      actions: phase1Actions,
    },
    {
      phaseId: 'P12-2',
      phaseName: 'Quarter 2: Multi-Programme Scaling',
      timeframe: 'Months 4–6',
      coreRule: 'Scale verified mechanisms across all degree programmes and campus units.',
      exitGate: 'Scaling Gate: At least 70% institutional student cohort coverage.',
      actions: phase2Actions,
    },
    {
      phaseId: 'P12-3',
      phaseName: 'Quarter 3: Outcome Realization & Partner Review',
      timeframe: 'Months 7–9',
      coreRule: 'Capture employer and commercial partner corroborated outcome records.',
      exitGate: 'Outcome Gate: External validation records collected across all priority partnerships.',
      actions: phase3Actions,
    },
    {
      phaseId: 'P12-4',
      phaseName: 'Quarter 4: Continuous Renewal & Reassessment',
      timeframe: 'Months 10–12',
      coreRule: 'Closed-loop adaptation: feed outcomes back into curriculum, research, and strategy.',
      exitGate: 'Annual Cycle Gate: Full IIRA reassessment run; score trajectory published.',
      actions: portfolio.slice(9, 12).map((item) => ({
        metricId: item.metricId,
        metricName: item.metricName,
        actionTitle: `Closed-Loop Institutional Adaptation for ${item.metricName}`,
        owner: 'Vice-Chancellor / Provost Steering Group',
        deliverable: 'Annual institutional adaptation audit & refreshed target baseline',
        priorityBand: item.priorityBand,
      })),
    },
  ];

  return {
    portfolio,
    criticalActionsCount: criticalItems.length,
    highPriorityActionsCount: highItems.length,
    roadmap90Day,
    roadmap12Month,
  };
}
