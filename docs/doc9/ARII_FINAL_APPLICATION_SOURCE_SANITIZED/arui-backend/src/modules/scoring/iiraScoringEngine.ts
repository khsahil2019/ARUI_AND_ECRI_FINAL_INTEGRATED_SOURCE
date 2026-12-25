import { query } from '../../db/index.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REG_DIR = path.join(__dirname, '../../methodology/iira_registry');

export type IIRAMaturityLevel = 'M0' | 'M1' | 'M2' | 'M3' | 'M4';
export type IIRAPriorityBand = 'P1_CRITICAL' | 'P2_HIGH' | 'P3_MEDIUM' | 'P4_MAINTAIN';

export interface IIRAMetricCalculationResult {
  metricId: string;
  capabilityId: string;
  dimensionId: string;
  metricName: string;
  mechanism: number | null;
  implementation: number | null;
  outcome: number | null;
  outcomeNAApproved: boolean;
  score: number | null;
  status: 'SCOREABLE' | 'HOLD_DISCREPANCY' | 'NOT_SCOREABLE_MISSING_COMPONENT' | 'NOT_SCOREABLE_MISSING_OUTCOME' | 'PROVISIONAL' | 'VERIFIED_ABSENCE';
  currentMaturity: IIRAMaturityLevel;
  currentMaturityNumeric: number;
  requiredMaturity: IIRAMaturityLevel;
  requiredMaturityNumeric: number;
  maturityGap: number;
  evidenceConfidence: number;
  activeDiagnosticRules: string[];
  rationale?: string;
  discrepancyDetails?: {
    claimed: number | string;
    verified: number | string;
    variance: number;
  };
}

export interface IIRADimensionResult {
  dimensionId: string;
  dimensionName: string;
  weight: number;
  score: number | null;
  currentMaturity: number | null;
  currentMaturityLabel: IIRAMaturityLevel;
  requiredMaturity: number;
  requiredMaturityLabel: IIRAMaturityLevel;
  transformationDistance: number | null;
  assessedMetricsCount: number;
  totalMetricsCount: number;
  heldMetricsCount: number;
  confidence: 'unverified' | 'preliminary' | 'corroborated';
  metricResults: Record<string, IIRAMetricCalculationResult>;
}

export interface IIRAScoreRunResult {
  assessmentId: string;
  methodologyVersion: string;
  overallScore: number | null;
  overallMaturity: IIRAMaturityLevel;
  overallMaturityNumeric: number | null;
  overallRequiredMaturity: number;
  overallRequiredMaturityLabel: IIRAMaturityLevel;
  overallTransformationDistance: number | null;
  isProvisional: boolean;
  isPartial: boolean;
  activeContextCode: string;
  contextName: string;
  assessedDimensionsCount: number;
  totalDimensionsCount: number;
  dimensionResults: Record<string, IIRADimensionResult>;
  heldMetrics: string[];
  triggeredDiagnosticRules: string[];
  evidenceCutoffAt: string;
}

export function scoreToMaturityLevel(score: number | null): { level: IIRAMaturityLevel; numeric: number } {
  if (score === null) return { level: 'M0', numeric: 0 };
  if (score < 12.5) return { level: 'M0', numeric: 0 };
  if (score < 37.5) return { level: 'M1', numeric: 1 };
  if (score < 62.5) return { level: 'M2', numeric: 2 };
  if (score < 87.5) return { level: 'M3', numeric: 3 };
  return { level: 'M4', numeric: 4 };
}

export function numericToMaturityLevel(num: number): IIRAMaturityLevel {
  const rounded = Math.round(num);
  if (rounded <= 0) return 'M0';
  if (rounded === 1) return 'M1';
  if (rounded === 2) return 'M2';
  if (rounded === 3) return 'M3';
  return 'M4';
}

export function calculateIIRAMetricScore(params: {
  mechanism: number | null;
  implementation: number | null;
  outcome: number | null;
  outcomeNAApproved: boolean;
  hasDiscrepancy: boolean;
  isEvidencedAbsence?: boolean;
}): { score: number | null; status: IIRAMetricCalculationResult['status'] } {
  if (params.hasDiscrepancy) {
    return { score: null, status: 'HOLD_DISCREPANCY' };
  }
  if (params.isEvidencedAbsence) {
    return { score: 0.0, status: 'VERIFIED_ABSENCE' };
  }
  if (params.mechanism === null || params.implementation === null) {
    return { score: null, status: 'NOT_SCOREABLE_MISSING_COMPONENT' };
  }
  if (params.outcomeNAApproved) {
    const s = 0.60 * params.mechanism + 0.40 * params.implementation;
    return { score: Math.round(s * 100) / 100, status: 'SCOREABLE' };
  }
  if (params.outcome === null) {
    return { score: null, status: 'NOT_SCOREABLE_MISSING_OUTCOME' };
  }
  const s = 0.45 * params.mechanism + 0.30 * params.implementation + 0.25 * params.outcome;
  return { score: Math.round(s * 100) / 100, status: 'SCOREABLE' };
}

export async function calculateIIRAScoreRun(assessmentId: string, options: { contextCode?: string } = {}): Promise<IIRAScoreRunResult> {
  // 1. Resolve Assessment & Version
  const asmRes = await query(
    `SELECT a.id, a.methodology_version_id, a.product_code, mv.version
     FROM assessments a
     LEFT JOIN methodology_versions mv ON mv.id = a.methodology_version_id
     WHERE a.id = $1`,
    [assessmentId]
  );
  if (asmRes.rows.length === 0) {
    throw new Error(`Assessment ${assessmentId} not found`);
  }
  const asm = asmRes.rows[0];
  const versionId = asm.methodology_version_id;

  // 2. Load Registry Assets
  const dimensionsRaw = JSON.parse(fs.readFileSync(path.join(REG_DIR, 'dimensions.json'), 'utf8'));
  const metricsRaw = JSON.parse(fs.readFileSync(path.join(REG_DIR, 'metrics.json'), 'utf8'));
  const contextsRaw = JSON.parse(fs.readFileSync(path.join(REG_DIR, 'contexts.json'), 'utf8'));

  // 3. Resolve Institutional Context
  const profRes = await query(
    `SELECT values_json FROM institution_profiles WHERE assessment_id = $1 ORDER BY updated_at DESC LIMIT 1`,
    [assessmentId]
  );
  const profileValues = profRes.rows[0]?.values_json || {};
  const selectedContextCode = options.contextCode || profileValues.IIRA_CONTEXT || profileValues.contextCode || 'CTX-TEACH';
  const activeContext = contextsRaw.find((c: any) => c.contextCode === selectedContextCode) || contextsRaw[0];

  // Context calibration map for Required Maturity
  const contextTargetMap: Record<string, Record<string, number>> = {
    'CTX-TEACH': { D1: 2, D2: 2, D3: 3, D4: 3, D5: 3, D6: 2, D7: 2, D8: 2, D9: 3, D10: 3, D11: 2 },
    'CTX-RESEARCH': { D1: 3, D2: 3, D3: 3, D4: 2, D5: 2, D6: 3, D7: 4, D8: 4, D9: 3, D10: 3, D11: 3 },
    'CTX-INNOVATION': { D1: 3, D2: 3, D3: 3, D4: 3, D5: 3, D6: 3, D7: 3, D8: 4, D9: 4, D10: 3, D11: 3 },
    'CTX-REGIONAL': { D1: 2, D2: 3, D3: 3, D4: 3, D5: 3, D6: 2, D7: 2, D8: 2, D9: 3, D10: 3, D11: 2 },
    'CTX-GLOBAL': { D1: 3, D2: 3, D3: 3, D4: 3, D5: 3, D6: 3, D7: 3, D8: 3, D9: 3, D10: 3, D11: 4 },
    'CTX-SMALL': { D1: 2, D2: 2, D3: 2, D4: 2, D5: 2, D6: 2, D7: 2, D8: 2, D9: 2, D10: 2, D11: 2 },
    'CTX-MULTI': { D1: 3, D2: 3, D3: 3, D4: 3, D5: 3, D6: 3, D7: 3, D8: 3, D9: 3, D10: 3, D11: 3 },
    'CTX-RISK': { D1: 3, D2: 3, D3: 3, D4: 3, D5: 3, D6: 3, D7: 3, D8: 3, D9: 3, D10: 3, D11: 3 },
  };
  const activeTargetRules = contextTargetMap[selectedContextCode] || contextTargetMap['CTX-TEACH'];

  // 4. Fetch Metric Assessments and Evidence Reconciliation
  const metricAssessmentsRes = await query(
    `SELECT * FROM metric_assessments WHERE assessment_id = $1`,
    [assessmentId]
  );
  const metricAssessmentMap = new Map<string, any>(
    metricAssessmentsRes.rows.map((r: any) => [r.metric_full_code, r])
  );

  const reconRes = await query(
    `SELECT metric_code, reconciliation_status, detected_variance, institution_claim
     FROM reconciliation_records WHERE assessment_id = $1`,
    [assessmentId]
  );
  const discrepancyMap = new Map<string, any>();
  for (const r of reconRes.rows) {
    if (r.reconciliation_status === 'POTENTIAL_MISMATCH' || r.reconciliation_status === 'DISCREPANT') {
      discrepancyMap.set(r.metric_code, r);
    }
  }

  // 5. Evaluate Metrics
  const metricResults: Record<string, IIRAMetricCalculationResult> = {};
  const heldMetrics: string[] = [];
  const triggeredDiagnosticRulesSet = new Set<string>();

  for (const m of metricsRaw) {
    const mid = m.metricId;
    const cid = m.capabilityId;
    const did = m.dimensionId;
    const ma = metricAssessmentMap.get(mid);
    const disc = discrepancyMap.get(mid);

    const hasDiscrepancy = !!disc;
    if (hasDiscrepancy) {
      heldMetrics.push(mid);
      triggeredDiagnosticRulesSet.add('DR05');
    }

    const rawMech = ma?.maturity !== undefined && ma?.maturity !== null ? Number(ma.maturity) : null;
    const mechanism = rawMech !== null ? (rawMech <= 5 ? rawMech * 20.0 : rawMech) : null;

    const rawImpl = ma?.implementation !== undefined && ma?.implementation !== null ? Number(ma.implementation) : null;
    const implementation = rawImpl !== null ? (rawImpl <= 5 ? rawImpl * 20.0 : rawImpl) : null;

    const rawOut = ma?.outcomes !== undefined && ma?.outcomes !== null ? Number(ma.outcomes) : null;
    const outcome = rawOut !== null ? (rawOut <= 5 ? rawOut * 20.0 : rawOut) : null;

    const outcomeNAApproved = !!ma?.is_na;
    const isEvidencedAbsence = ma?.is_evidenced_absence === true || (mechanism === 0 && implementation === 0 && outcome === 0);

    const { score, status } = calculateIIRAMetricScore({
      mechanism,
      implementation,
      outcome,
      outcomeNAApproved,
      hasDiscrepancy,
      isEvidencedAbsence,
    });

    const maturity = scoreToMaturityLevel(score);
    const requiredNum = activeTargetRules[did] || 3;
    const requiredMaturity = numericToMaturityLevel(requiredNum);
    const maturityGap = Math.max(0, requiredNum - maturity.numeric);

    // Diagnostics checks per metric
    const activeRules: string[] = [];
    if (hasDiscrepancy) activeRules.push('DR05');
    if (mechanism !== null && mechanism < 50) activeRules.push('DR01');
    if (mechanism !== null && mechanism >= 50 && implementation !== null && implementation < 50) activeRules.push('DR02');
    if (mechanism !== null && implementation !== null && mechanism >= 50 && implementation >= 50 && (outcome === null || outcome < 50)) activeRules.push('DR03');

    for (const r of activeRules) triggeredDiagnosticRulesSet.add(r);

    metricResults[mid] = {
      metricId: mid,
      capabilityId: cid,
      dimensionId: did,
      metricName: m.metricName,
      mechanism,
      implementation,
      outcome,
      outcomeNAApproved,
      score,
      status,
      currentMaturity: maturity.level,
      currentMaturityNumeric: maturity.numeric,
      requiredMaturity,
      requiredMaturityNumeric: requiredNum,
      maturityGap,
      evidenceConfidence: ma?.evidence_confidence ? Number(ma.evidence_confidence) : (score !== null ? 0.75 : 0.0),
      activeDiagnosticRules: activeRules,
      rationale: ma?.rationale,
      discrepancyDetails: disc ? {
        claimed: disc.institution_claim || 'Declared',
        verified: 'Unverified / Discrepant',
        variance: Number(disc.detected_variance) || 0,
      } : undefined,
    };
  }

  // 6. Aggregate Dimension Results
  const dimensionResults: Record<string, IIRADimensionResult> = {};
  let totalScoreWeightedSum = 0;
  let totalWeightAssessed = 0;
  let totalMaturityWeightedSum = 0;
  let assessedDimensionsCount = 0;

  for (const d of dimensionsRaw) {
    const did = d.code;
    const dimMetrics = metricsRaw.filter((m: any) => m.dimensionId === did);
    const results = dimMetrics.map((m: any) => metricResults[m.metricId]).filter(Boolean);

    const scored: IIRAMetricCalculationResult[] = results.filter((r: IIRAMetricCalculationResult) => r.score !== null);
    const assessed = scored.length > 0;
    if (assessed) assessedDimensionsCount++;

    const dimScore = scored.length > 0
      ? Math.round((scored.reduce((sum: number, r: IIRAMetricCalculationResult) => sum + (r.score as number), 0) / scored.length) * 100) / 100
      : null;

    const dimMaturityNumeric = scored.length > 0
      ? scored.reduce((sum: number, r: IIRAMetricCalculationResult) => sum + r.currentMaturityNumeric, 0) / scored.length
      : null;

    const dimMaturityLabel = dimMaturityNumeric !== null ? numericToMaturityLevel(dimMaturityNumeric) : 'M0';
    const reqNum = activeTargetRules[did] || 3;
    const reqLabel = numericToMaturityLevel(reqNum);
    const transDistance = dimMaturityNumeric !== null ? Math.round((reqNum - dimMaturityNumeric) * 10) / 10 : null;

    const dimMetricMap: Record<string, IIRAMetricCalculationResult> = {};
    for (const r of results) {
      dimMetricMap[r.metricId] = r;
    }

    const weight = d.weightNormalized || 9.090909;
    if (dimScore !== null) {
      totalScoreWeightedSum += dimScore * (weight / 100);
      totalWeightAssessed += weight / 100;
      totalMaturityWeightedSum += (dimMaturityNumeric || 0) * (weight / 100);
    }

    dimensionResults[did] = {
      dimensionId: did,
      dimensionName: d.name,
      weight,
      score: dimScore,
      currentMaturity: dimMaturityNumeric !== null ? Math.round(dimMaturityNumeric * 10) / 10 : null,
      currentMaturityLabel: dimMaturityLabel,
      requiredMaturity: reqNum,
      requiredMaturityLabel: reqLabel,
      transformationDistance: transDistance,
      assessedMetricsCount: scored.length,
      totalMetricsCount: dimMetrics.length,
      heldMetricsCount: results.filter((r: IIRAMetricCalculationResult) => r.status === 'HOLD_DISCREPANCY').length,
      confidence: scored.length >= 3 ? 'corroborated' : (scored.length > 0 ? 'preliminary' : 'unverified'),
      metricResults: dimMetricMap,
    };
  }

  // 7. Overall Score & Maturity
  const overallScore = totalWeightAssessed > 0
    ? Math.round((totalScoreWeightedSum / totalWeightAssessed) * 100) / 100
    : null;

  const overallMaturityNumeric = totalWeightAssessed > 0
    ? Math.round((totalMaturityWeightedSum / totalWeightAssessed) * 10) / 10
    : null;

  const overallMaturity = overallMaturityNumeric !== null ? numericToMaturityLevel(overallMaturityNumeric) : 'M0';
  const overallRequiredMaturity = 3.0;
  const overallRequiredMaturityLabel = 'M3';
  const overallTransformationDistance = overallMaturityNumeric !== null
    ? Math.round((overallRequiredMaturity - overallMaturityNumeric) * 10) / 10
    : null;

  const isProvisional = heldMetrics.length > 0 || assessedDimensionsCount < 11;
  const isPartial = assessedDimensionsCount < 11;

  return {
    assessmentId,
    methodologyVersion: asm.version || 'iira-v3.0',
    overallScore,
    overallMaturity,
    overallMaturityNumeric,
    overallRequiredMaturity,
    overallRequiredMaturityLabel,
    overallTransformationDistance,
    isProvisional,
    isPartial,
    activeContextCode: selectedContextCode,
    contextName: activeContext.context,
    assessedDimensionsCount,
    totalDimensionsCount: dimensionsRaw.length,
    dimensionResults,
    heldMetrics,
    triggeredDiagnosticRules: Array.from(triggeredDiagnosticRulesSet).sort(),
    evidenceCutoffAt: new Date().toISOString(),
  };
}
