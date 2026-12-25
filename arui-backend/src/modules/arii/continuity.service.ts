import { query } from '../../db/index.js';
import { loadAriiRegistryJson } from './registryLoader.js';

export type ContinuityState =
  | 'REAFFIRMED'
  | 'REASSESSED'
  | 'RECALIBRATED'
  | 'NOT_COMPARABLE'
  | 'DEFERRED_NOT_OBSERVABLE'
  | 'NOT_APPLICABLE'
  | 'FULL_REBASELINE';

export const EXCLUDED_CONTINUITY_STATES = new Set<ContinuityState>([
  'NOT_COMPARABLE',
  'DEFERRED_NOT_OBSERVABLE',
  'NOT_APPLICABLE',
]);

export interface MetricPlateauInput {
  metricCode: string;
  comparableScores: Array<{
    cycleNumber: number;
    cycleType: string;
    score: number;
    evidenceConfidence?: string;
    hasExpiredEvidence?: boolean;
  }>;
  continuityState?: ContinuityState | null;
  contextChanged?: boolean;
  externalConstraint?: boolean;
  agreedActionsCount?: number;
  completedActionsCount?: number;
  strongCurrentEvidence?: boolean;
}

export interface PlateauEvaluation {
  metricCode: string;
  ruleId: 'P1' | 'P2' | 'P3' | 'P4' | 'P5' | 'P6' | 'P7' | 'P8' | null;
  classification: string | null;
  requiredDecision: string | null;
  ceilingValidated: boolean;
  triggered: boolean;
}

export function evaluateMetricPlateau(input: MetricPlateauInput): PlateauEvaluation {
  const plateauRules = loadAriiRegistryJson<any[]>('arii_p10_plateau_rules.json');
  const ruleMap = new Map<string, any>();
  for (const r of plateauRules) ruleMap.set(String(r['Rule ID']), r);

  const pick = (ruleId: 'P1' | 'P2' | 'P3' | 'P4' | 'P5' | 'P6' | 'P7' | 'P8', ceilingValidated = false): PlateauEvaluation => {
    const r = ruleMap.get(ruleId);
    return {
      metricCode: input.metricCode,
      ruleId,
      classification: r?.Classification ?? ruleId,
      requiredDecision: r?.['Required diagnostic / decision'] ?? null,
      ceilingValidated,
      triggered: true,
    };
  };

  if (input.continuityState === 'NOT_COMPARABLE' || input.contextChanged) {
    return pick('P5');
  }

  const ordered = [...input.comparableScores].sort((a, b) => a.cycleNumber - b.cycleNumber);
  if (ordered.length === 0) {
    return { metricCode: input.metricCode, ruleId: null, classification: null, requiredDecision: null, ceilingValidated: false, triggered: false };
  }

  const latest = ordered[ordered.length - 1];
  const prev = ordered.length >= 2 ? ordered[ordered.length - 2] : null;

  // P6: Score stable/at ceiling (>= 99.5)
  if (latest.score >= 99.5) {
    return pick('P6', Boolean(input.strongCurrentEvidence && !latest.hasExpiredEvidence));
  }

  // P7: Significant deterioration after leadership/operating shift
  if (prev && latest.score - prev.score <= -5) {
    return pick('P7');
  }

  if (ordered.length >= 2) {
    const lastTwoSpread = Math.abs(latest.score - prev!.score);
    const hasStagnation2 = lastTwoSpread <= 2.5;

    // P4: Evidence degradation while score stays flat
    if (hasStagnation2 && (latest.hasExpiredEvidence || latest.evidenceConfidence === 'low' || latest.evidenceConfidence === 'limited')) {
      return pick('P4');
    }

    // P2: Agreed actions exist across cycles without movement
    if (hasStagnation2 && ((input.agreedActionsCount ?? 0) > 0 || (input.completedActionsCount ?? 0) > 0)) {
      return pick('P2');
    }

    // P8: External constraint is binding
    if (hasStagnation2 && input.externalConstraint) {
      return pick('P8');
    }

    // P3: Stable high maturity with strong current evidence
    if (hasStagnation2 && latest.score >= 75 && input.strongCurrentEvidence) {
      return pick('P3', false);
    }

    // P1: Watch only across 3+ consecutive comparable cycles
    if (ordered.length >= 3) {
      const lastThree = ordered.slice(-3).map((x) => x.score);
      const spread3 = Math.max(...lastThree) - Math.min(...lastThree);
      if (spread3 <= 2.5) {
        return pick('P1');
      }
    }
  }

  return { metricCode: input.metricCode, ruleId: null, classification: null, requiredDecision: null, ceilingValidated: false, triggered: false };
}

export async function recordMetricContinuityState(input: {
  cycleId: string;
  institutionId: string;
  metricCode: string;
  continuityState: ContinuityState;
  priorScore?: number | null;
  currentScore?: number | null;
  rationale?: string | null;
  evidenceRefs?: string[];
  contextChanged?: boolean;
  externalConstraint?: boolean;
  ceilingValidated?: boolean;
  durabilityVerified?: boolean;
  overrideComparability?: boolean;
  triggerCodes?: string[];
  reviewedBy?: string | null;
}) {
  const cycleRes = await query(
    `SELECT id, institution_id, assessment_id, cycle_number, cycle_type, previous_cycle_id
     FROM arii_assessment_cycles WHERE id = $1 AND institution_id = $2`,
    [input.cycleId, input.institutionId]
  );
  if (!cycleRes.rowCount) {
    throw new Error('Cycle not found for this institution');
  }
  const cycle = cycleRes.rows[0];

  // Validate ceiling & denominator invariants:
  // Excluded states (NOT_COMPARABLE, DEFERRED_NOT_OBSERVABLE, NOT_APPLICABLE) never convert to score=0
  const isExcluded = EXCLUDED_CONTINUITY_STATES.has(input.continuityState);
  let effectiveScore = isExcluded ? null : (input.currentScore ?? null);
  if (effectiveScore !== null && effectiveScore > 100) {
    effectiveScore = 100;
  }

  const historyRes = await query(
    `SELECT c.cycle_number, c.cycle_type, COALESCE(cms.current_score, cms.prior_score) AS score, cms.continuity_state
     FROM arii_cycle_metric_states cms
     JOIN arii_assessment_cycles c ON c.id = cms.cycle_id
     WHERE c.institution_id = $1 AND cms.metric_code = $2 AND c.cycle_number < $3
     ORDER BY c.cycle_number ASC`,
    [input.institutionId, input.metricCode, cycle.cycle_number]
  );

  const comparableScores = historyRes.rows
    .filter((r: any) => !EXCLUDED_CONTINUITY_STATES.has(r.continuity_state) && r.score !== null)
    .map((r: any) => ({
      cycleNumber: Number(r.cycle_number),
      cycleType: r.cycle_type,
      score: Number(r.score),
    }));
  if (effectiveScore !== null && !isExcluded) {
    comparableScores.push({
      cycleNumber: Number(cycle.cycle_number),
      cycleType: cycle.cycle_type,
      score: Number(effectiveScore),
    });
  }

  let roadmapStats = { agreed: 0, completed: 0 };
  if (cycle.assessment_id) {
    const rRes = await query(
      `SELECT COUNT(*) AS agreed,
              COUNT(*) FILTER (WHERE action_status IN ('COMPLETED','VERIFIED_OUTCOME')) AS completed
       FROM arii_p09_roadmaps WHERE assessment_id = $1 AND metric_code = $2`,
      [cycle.assessment_id, input.metricCode]
    );
    roadmapStats = {
      agreed: Number(rRes.rows[0]?.agreed || 0),
      completed: Number(rRes.rows[0]?.completed || 0),
    };
  }

  const plateau = evaluateMetricPlateau({
    metricCode: input.metricCode,
    comparableScores,
    continuityState: input.continuityState,
    contextChanged: input.contextChanged,
    externalConstraint: input.externalConstraint,
    agreedActionsCount: roadmapStats.agreed,
    completedActionsCount: roadmapStats.completed,
    strongCurrentEvidence: Boolean((input.evidenceRefs?.length ?? 0) > 0 && input.durabilityVerified),
  });

  const delta =
    !isExcluded && effectiveScore !== null && input.priorScore !== undefined && input.priorScore !== null
      ? Math.round((Number(effectiveScore) - Number(input.priorScore)) * 100) / 100
      : null;

  const upsert = await query(
    `INSERT INTO arii_cycle_metric_states
       (cycle_id, prior_cycle_id, metric_code, continuity_state, prior_score, current_score, score_delta,
        rationale, evidence_refs, plateau_classification, ceiling_validated, durability_verified,
        trigger_codes, override_comparability, reviewed_by, reviewed_at)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9::jsonb,$10,$11,$12,$13::jsonb,$14,$15,NOW())
     ON CONFLICT (cycle_id, metric_code) DO UPDATE SET
       continuity_state = EXCLUDED.continuity_state,
       prior_score = EXCLUDED.prior_score,
       current_score = EXCLUDED.current_score,
       score_delta = EXCLUDED.score_delta,
       rationale = EXCLUDED.rationale,
       evidence_refs = EXCLUDED.evidence_refs,
       plateau_classification = EXCLUDED.plateau_classification,
       ceiling_validated = EXCLUDED.ceiling_validated,
       durability_verified = EXCLUDED.durability_verified,
       trigger_codes = EXCLUDED.trigger_codes,
       override_comparability = EXCLUDED.override_comparability,
       reviewed_by = EXCLUDED.reviewed_by,
       reviewed_at = NOW()
     RETURNING *`,
    [
      input.cycleId,
      cycle.previous_cycle_id ?? null,
      input.metricCode,
      input.continuityState,
      input.priorScore ?? null,
      effectiveScore,
      delta,
      input.rationale ?? null,
      JSON.stringify(input.evidenceRefs ?? []),
      plateau.ruleId ? `${plateau.ruleId}: ${plateau.classification}` : null,
      Boolean(input.ceilingValidated || plateau.ceilingValidated),
      Boolean(input.durabilityVerified),
      JSON.stringify(input.triggerCodes ?? (plateau.ruleId ? [plateau.ruleId] : [])),
      Boolean(input.overrideComparability),
      input.reviewedBy ?? null,
    ]
  );

  return { metricState: upsert.rows[0], plateau };
}

export async function buildContinuityReport(institutionId: string, assessmentId?: string | null) {
  const [cyclesRes, statesRes, roadmapRes, annualRules, quarterRules, triggers] = await Promise.all([
    query(
      `SELECT id, assessment_id, cycle_type, cycle_number, anchor_date, reminder_date,
              window_opens_at, window_closes_at, status, methodology_version, score_run_id, completed_at
       FROM arii_assessment_cycles
       WHERE institution_id = $1
       ORDER BY cycle_number ASC, created_at ASC`,
      [institutionId]
    ),
    query(
      `SELECT cms.*, c.cycle_type, c.cycle_number, c.completed_at
       FROM arii_cycle_metric_states cms
       JOIN arii_assessment_cycles c ON c.id = cms.cycle_id
       WHERE c.institution_id = $1
       ORDER BY c.cycle_number ASC, cms.metric_code ASC`,
      [institutionId]
    ),
    assessmentId
      ? query(`SELECT metric_code, action_status FROM arii_p09_roadmaps WHERE assessment_id = $1`, [assessmentId])
      : Promise.resolve({ rows: [] as any[] }),
    Promise.resolve(loadAriiRegistryJson<any[]>('arii_annual_renewal_rules.json')),
    Promise.resolve(loadAriiRegistryJson<any[]>('arii_quarter_rules.json')),
    Promise.resolve(loadAriiRegistryJson<any[]>('arii_continuity_triggers.json')),
  ]);

  const stateCounts: Record<ContinuityState, number> = {
    REAFFIRMED: 0,
    REASSESSED: 0,
    RECALIBRATED: 0,
    NOT_COMPARABLE: 0,
    DEFERRED_NOT_OBSERVABLE: 0,
    NOT_APPLICABLE: 0,
    FULL_REBASELINE: 0,
  };

  const plateauAlerts: Array<any> = [];
  const metricTimelines = new Map<string, any[]>();

  for (const row of statesRes.rows) {
    const st = row.continuity_state as ContinuityState;
    if (st in stateCounts) stateCounts[st]++;
    if (!metricTimelines.has(row.metric_code)) metricTimelines.set(row.metric_code, []);
    metricTimelines.get(row.metric_code)!.push(row);
    if (row.plateau_classification) {
      plateauAlerts.push({
        metricCode: row.metric_code,
        cycleId: row.cycle_id,
        cycleType: row.cycle_type,
        cycleNumber: row.cycle_number,
        classification: row.plateau_classification,
        ceilingValidated: row.ceiling_validated,
        rationale: row.rationale,
      });
    }
  }

  const latestCycle = cyclesRes.rows[cyclesRes.rows.length - 1] ?? null;
  const latestStates = latestCycle
    ? statesRes.rows.filter((r: any) => r.cycle_id === latestCycle.id)
    : [];

  const comparableMetrics = latestStates.filter((r: any) => !EXCLUDED_CONTINUITY_STATES.has(r.continuity_state));
  const avgPrior = comparableMetrics.filter((r: any) => r.prior_score !== null).length
    ? comparableMetrics.filter((r: any) => r.prior_score !== null).reduce((s: number, r: any) => s + Number(r.prior_score), 0) /
      comparableMetrics.filter((r: any) => r.prior_score !== null).length
    : null;
  const avgCurrent = comparableMetrics.filter((r: any) => r.current_score !== null).length
    ? comparableMetrics.filter((r: any) => r.current_score !== null).reduce((s: number, r: any) => s + Number(r.current_score), 0) /
      comparableMetrics.filter((r: any) => r.current_score !== null).length
    : null;

  return {
    generatedAt: new Date().toISOString(),
    institutionId,
    assessmentId: assessmentId ?? latestCycle?.assessment_id ?? null,
    cycles: cyclesRes.rows,
    latestCycle,
    stateCounts,
    comparableMetricCount: comparableMetrics.length,
    excludedFromDenominatorCount: latestStates.length - comparableMetrics.length,
    yearOverYearAverageDelta:
      avgPrior !== null && avgCurrent !== null ? Math.round((avgCurrent - avgPrior) * 100) / 100 : null,
    plateauAlerts,
    latestMetricStates: latestStates,
    roadmapActionSummary: {
      total: roadmapRes.rows.length,
      completed: roadmapRes.rows.filter((r: any) => ['COMPLETED', 'VERIFIED_OUTCOME'].includes(r.action_status)).length,
    },
    annualRenewalRulesCount: annualRules.length,
    quarterRulesCount: quarterRules.length,
    continuityTriggersCount: triggers.length,
  };
}
