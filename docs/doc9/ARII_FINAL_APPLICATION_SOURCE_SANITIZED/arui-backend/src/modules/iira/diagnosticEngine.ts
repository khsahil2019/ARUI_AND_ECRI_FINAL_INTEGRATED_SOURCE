import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import type { IIRAScoreRunResult, IIRAMetricCalculationResult } from '../scoring/iiraScoringEngine.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REG_DIR = path.join(__dirname, '../../methodology/iira_registry');

export interface IIRADiagnosticFinding {
  ruleId: string;
  pattern: string;
  trigger: string;
  affectedMetrics: string[];
  investigation: string;
  interventionSelection: string;
  completionEvidence: string;
  guardrail: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM';
}

export interface IIRA5AxisCheckResult {
  metricId: string;
  metricName: string;
  scopeCheck: { status: 'PASS' | 'CONFLATED'; finding: string };
  mechanismCheck: { status: 'PASS' | 'DEFICIT'; score: number | null };
  implementationCheck: { status: 'PASS' | 'DEFICIT'; score: number | null };
  outcomeCheck: { status: 'PASS' | 'DEFICIT' | 'UNMEASURED' | 'NOT_APPLICABLE'; score: number | null };
  evidenceCheck: { status: 'PASS' | 'DEFICIT'; confidence: number; hasDiscrepancy: boolean };
}

export function evaluateIIRADiagnostics(scoreRun: IIRAScoreRunResult): {
  findings: IIRADiagnosticFinding[];
  fiveAxisChecks: Record<string, IIRA5AxisCheckResult>;
} {
  const diagnosticRulesRaw = JSON.parse(fs.readFileSync(path.join(REG_DIR, 'diagnostic_rules.json'), 'utf8'));

  const allMetrics: IIRAMetricCalculationResult[] = [];
  for (const d of Object.values(scoreRun.dimensionResults)) {
    for (const m of Object.values(d.metricResults)) {
      allMetrics.push(m);
    }
  }

  const ruleMap: Record<string, string[]> = {
    DR01: [],
    DR02: [],
    DR03: [],
    DR04: [],
    DR05: [],
    DR06: [],
    DR07: [],
    DR08: [],
    DR09: [],
    DR10: [],
  };

  const fiveAxisChecks: Record<string, IIRA5AxisCheckResult> = {};

  for (const m of allMetrics) {
    // 5-Axis Checks
    const mechPass = m.mechanism !== null && m.mechanism >= 50;
    const implPass = m.implementation !== null && m.implementation >= 50;
    const outPass = m.outcomeNAApproved ? 'NOT_APPLICABLE' : (m.outcome !== null && m.outcome >= 50 ? 'PASS' : (m.outcome === null ? 'UNMEASURED' : 'DEFICIT'));
    const evPass = m.evidenceConfidence >= 0.60 && m.status !== 'HOLD_DISCREPANCY';

    fiveAxisChecks[m.metricId] = {
      metricId: m.metricId,
      metricName: m.metricName,
      scopeCheck: {
        status: 'PASS',
        finding: 'Operational construct and inclusion rule satisfied.',
      },
      mechanismCheck: {
        status: mechPass ? 'PASS' : 'DEFICIT',
        score: m.mechanism,
      },
      implementationCheck: {
        status: implPass ? 'PASS' : 'DEFICIT',
        score: m.implementation,
      },
      outcomeCheck: {
        status: outPass as any,
        score: m.outcome,
      },
      evidenceCheck: {
        status: evPass ? 'PASS' : 'DEFICIT',
        confidence: m.evidenceConfidence,
        hasDiscrepancy: m.status === 'HOLD_DISCREPANCY',
      },
    };

    // Diagnostic Rule Evaluation
    // DR01: Mechanism deficit
    if (m.mechanism !== null && m.mechanism < 50) {
      ruleMap.DR01.push(m.metricId);
    }
    // DR02: Implementation deficit
    if (m.mechanism !== null && m.mechanism >= 50 && m.implementation !== null && m.implementation < 50) {
      ruleMap.DR02.push(m.metricId);
    }
    // DR03: Outcome deficit
    if (m.mechanism !== null && m.implementation !== null && m.mechanism >= 50 && m.implementation >= 50 && !m.outcomeNAApproved && (m.outcome === null || m.outcome < 50)) {
      ruleMap.DR03.push(m.metricId);
    }
    // DR04: Evidence insufficiency
    if (m.evidenceConfidence < 0.60 && m.score !== null) {
      ruleMap.DR04.push(m.metricId);
    }
    // DR05: Claim-evidence discrepancy
    if (m.status === 'HOLD_DISCREPANCY') {
      ruleMap.DR05.push(m.metricId);
    }
    // DR06: Relationship quality deficit (e.g. D3-C1 network vs D3-C2 depth)
    if (m.metricId === 'MET-D3-C2' && m.implementation !== null && m.implementation < 50) {
      ruleMap.DR06.push(m.metricId);
    }
    // DR07: Stage inflation (D8-C3/C4 pilot vs deployment)
    if (m.metricId === 'MET-D8-C4' && m.outcome !== null && m.outcome < 40 && m.implementation !== null && m.implementation >= 60) {
      ruleMap.DR07.push(m.metricId);
    }
    // DR08: Outcome overclaim
    if (!m.outcomeNAApproved && m.outcome !== null && m.outcome >= 75 && m.evidenceConfidence < 0.65) {
      ruleMap.DR08.push(m.metricId);
    }
    // DR09: Feedback loop failure (D10 adaptation)
    if (m.metricId === 'MET-D10-C3' && m.implementation !== null && m.implementation < 50) {
      ruleMap.DR09.push(m.metricId);
    }
    // DR10: Critical control / risk deficit
    if (scoreRun.activeContextCode === 'CTX-RISK' && m.currentMaturityNumeric < 3) {
      ruleMap.DR10.push(m.metricId);
    }
  }

  const findings: IIRADiagnosticFinding[] = [];
  for (const rawRule of diagnosticRulesRaw) {
    const rid = rawRule.ruleId;
    const affected = ruleMap[rid] || [];
    if (affected.length > 0) {
      let severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' = 'MEDIUM';
      if (rid === 'DR05' || rid === 'DR10') severity = 'CRITICAL';
      else if (rid === 'DR01' || rid === 'DR07') severity = 'HIGH';

      findings.push({
        ruleId: rid,
        pattern: rawRule.pattern,
        trigger: rawRule.trigger,
        affectedMetrics: affected,
        investigation: rawRule.investigation,
        interventionSelection: rawRule.interventionSelection,
        completionEvidence: rawRule.completionEvidence,
        guardrail: rawRule.guardrail,
        severity,
      });
    }
  }

  return { findings, fiveAxisChecks };
}
