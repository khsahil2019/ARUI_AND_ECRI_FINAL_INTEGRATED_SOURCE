import { query } from '../../db/index.js';
import { loadAriiRegistryJson } from './registryLoader.js';
import type { ScoreRunCalculationResult } from '../scoring/engine.js';

export type RoadmapHorizon = '90_DAY' | '12_MONTH' | '3_YEAR';

function confidenceFactorForLevel(level: string | undefined): number {
  switch (level) {
    case 'E4': return 0.95;
    case 'E3': return 0.80;
    case 'E2': return 0.65;
    case 'E1': return 0.35;
    default: return 0.20;
  }
}

function matchIntervention(domainCode: string, rootCauseClass: string, interventions: any[]): any {
  const exact = interventions.find(
    (item) =>
      String(item['Root-Cause Class']).toLowerCase() === rootCauseClass.toLowerCase() &&
      String(item['Primary Domains']).split(',').map((s) => s.trim()).includes(domainCode)
  );
  if (exact) return exact;

  const byRootCause = interventions.find(
    (item) => String(item['Root-Cause Class']).toLowerCase() === rootCauseClass.toLowerCase()
  );
  if (byRootCause) return byRootCause;

  const byDomain = interventions.find((item) =>
    String(item['Primary Domains']).split(',').map((s) => s.trim()).includes(domainCode)
  );
  return byDomain || interventions[0];
}

function assignHorizon(priorityBand: string, observedSignal: string, gapSignal: number): RoadmapHorizon {
  if (priorityBand === 'P1' || observedSignal === 'HELD' || observedSignal === 'CRITICAL_GAP' || gapSignal >= 2.2) {
    return '90_DAY';
  }
  if (priorityBand === 'P2' || gapSignal >= 1.0) {
    return '12_MONTH';
  }
  return '3_YEAR';
}

export async function generateAndPersistP09Snapshot(input: {
  assessmentId: string;
  scoreRunId?: string | null;
  cycleId?: string | null;
  calc: ScoreRunCalculationResult;
  actorId?: string | null;
}) {
  const rootCauses = loadAriiRegistryJson<any[]>('arii_p09_root_causes.json');
  const priorityRules = loadAriiRegistryJson<any[]>('arii_p09_priority_rules.json');
  const interventions = loadAriiRegistryJson<any[]>('arii_p09_interventions.json');

  const rcByCode = new Map<string, any>();
  for (const r of rootCauses) rcByCode.set(r.MetricCode, r);

  const peByCode = new Map<string, any>();
  for (const p of priorityRules) peByCode.set(p.MetricCode, p);

  // Cross-domain pressure count per metric from diagnostic contradictions/dependencies
  const pressureByMetric = new Map<string, number>();
  for (const f of input.calc.crossDomainFindings || []) {
    if (f.fromMetric) pressureByMetric.set(f.fromMetric, (pressureByMetric.get(f.fromMetric) || 0) + 1);
    if (f.toMetric) pressureByMetric.set(f.toMetric, (pressureByMetric.get(f.toMetric) || 0) + 1);
  }

  // Carry forward existing roadmap statuses by metric_code so verified/completed actions remain tracked
  const existingRoadmapRes = await query(
    `SELECT version_number, metric_code, action_status, outcome_verified, outcome_notes
     FROM arii_p09_roadmaps WHERE assessment_id = $1 ORDER BY version_number DESC`,
    [input.assessmentId]
  );
  const maxVersion = existingRoadmapRes.rows.reduce((m: number, r: any) => Math.max(m, Number(r.version_number || 0)), 0);
  const nextVersion = maxVersion + 1;
  const previousStatusByMetric = new Map<string, any>();
  for (const row of existingRoadmapRes.rows) {
    if (!previousStatusByMetric.has(row.metric_code)) {
      previousStatusByMetric.set(row.metric_code, row);
    }
  }

  const diagnoses: any[] = [];
  const roadmapItems: any[] = [];

  for (const [metricCode, mr] of Object.entries(input.calc.metricResults || {})) {
    const rc = rcByCode.get(metricCode);
    const pe = peByCode.get(metricCode);
    const dRes = input.calc.domainResults?.[mr.domainCode];
    const reqMat = Number(dRes?.requiredMaturity ?? 3);

    const isNa = Boolean(mr.isNa);
    const isHeld = Boolean(mr.isHeld);
    const currentMat = mr.maturity !== null && mr.maturity !== undefined ? Number(mr.maturity) : null;
    const rawGap = isNa ? 0 : currentMat !== null ? Math.max(0, reqMat - currentMat) : reqMat;
    const cdPressure = pressureByMetric.get(metricCode) || 0;
    const bestLevel = mr.evidenceGuard?.effectiveEvidenceLevel || 'E0';
    const conf = confidenceFactorForLevel(bestLevel);

    let observedSignal = String(rc?.['Observed Signal'] || 'NO SCORE');
    if (isNa) observedSignal = 'NOT_APPLICABLE';
    else if (isHeld) observedSignal = 'HELD';
    else if (currentMat === null) observedSignal = 'NOT_ASSESSED';
    else if (rawGap >= 2) observedSignal = 'CRITICAL_GAP';
    else if (rawGap > 0.5) observedSignal = 'TRANSFORMATION_GAP';
    else if (conf < 0.65) observedSignal = 'EVIDENCE_THIN';
    else observedSignal = 'ON_TARGET';

    const rawPriorityScore = isNa
      ? 0
      : Math.round(Math.min(100, Math.max(10, rawGap * 18 + cdPressure * 6 + (1 - conf) * 20)) * 100) / 100;

    let priorityBand = 'P3';
    if (!isNa) {
      if (isHeld || rawPriorityScore >= 60 || rawGap >= 2) priorityBand = 'P1';
      else if (rawPriorityScore >= 35 || rawGap > 0.5 || conf < 0.65) priorityBand = 'P2';
    }

    const rootCauseClass = String(rc?.['Likely Root-Cause Class'] || 'Governance / capability alignment');
    const matchedInt = matchIntervention(mr.domainCode, rootCauseClass, interventions);

    const diagRow = {
      metricCode,
      domainCode: mr.domainCode,
      metricName: mr.name,
      observedSignal,
      rootCauseClass,
      rootCauseTest: String(rc?.['Root-Cause Test'] || 'Test sustainability and transfer rather than adding activity.'),
      evidenceNeeded: String(rc?.['Evidence Needed'] || 'Direct artifact + operational evidence + outcome validation.'),
      ownerLevel: String(rc?.['Owner Level'] || matchedInt?.Owner || 'Domain leadership'),
      avoidedMisdiagnosis: String(rc?.['Avoided Misdiagnosis'] || matchedInt?.['Anti-Pattern'] || ''),
      gapSignal: Math.round(rawGap * 100) / 100,
      crossDomainPressure: cdPressure,
      evidenceConfidence: conf,
      priorityScore: rawPriorityScore,
      priorityBand,
      interventionId: String(matchedInt?.['Intervention ID'] || 'INT01'),
      interventionTitle: String(matchedInt?.Intervention || ''),
      whyItMatters: String(pe?.['Why It Matters'] || 'Large maturity gap and/or system dependency; sequence proportionately.'),
    };
    diagnoses.push(diagRow);

    if (input.scoreRunId) {
      await query(
        `INSERT INTO arii_p09_diagnoses
           (assessment_id, score_run_id, cycle_id, metric_code, domain_code, metric_name, observed_signal,
            root_cause_class, root_cause_test, evidence_needed, owner_level, avoided_misdiagnosis,
            gap_signal, cross_domain_pressure, evidence_confidence, priority_score, priority_band,
            intervention_id, intervention_title, why_it_matters)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20)
         ON CONFLICT (assessment_id, score_run_id, metric_code) DO UPDATE SET
           observed_signal = EXCLUDED.observed_signal,
           priority_score = EXCLUDED.priority_score,
           priority_band = EXCLUDED.priority_band,
           gap_signal = EXCLUDED.gap_signal,
           cross_domain_pressure = EXCLUDED.cross_domain_pressure`,
        [
          input.assessmentId,
          input.scoreRunId,
          input.cycleId ?? null,
          diagRow.metricCode,
          diagRow.domainCode,
          diagRow.metricName,
          diagRow.observedSignal,
          diagRow.rootCauseClass,
          diagRow.rootCauseTest,
          diagRow.evidenceNeeded,
          diagRow.ownerLevel,
          diagRow.avoidedMisdiagnosis,
          diagRow.gapSignal,
          diagRow.crossDomainPressure,
          diagRow.evidenceConfidence,
          diagRow.priorityScore,
          diagRow.priorityBand,
          diagRow.interventionId,
          diagRow.interventionTitle,
          diagRow.whyItMatters,
        ]
      );
    }

    if (!isNa && (rawGap > 0 || isHeld || conf < 0.65 || currentMat === null)) {
      const horizon = assignHorizon(priorityBand, observedSignal, rawGap);
      const prevAction = previousStatusByMetric.get(metricCode);
      const roadmapTitle = `${matchedInt?.['Intervention ID'] || 'INT01'}: ${matchedInt?.Intervention || diagRow.rootCauseClass} (${metricCode})`;
      const item = {
        horizon,
        metricCode,
        domainCode: mr.domainCode,
        interventionId: diagRow.interventionId,
        title: roadmapTitle,
        expectedMechanism: String(matchedInt?.['Expected Mechanism'] || ''),
        requiredEvidenceOfChange: String(matchedInt?.['Required Evidence of Change'] || diagRow.evidenceNeeded),
        ownerRole: String(matchedInt?.Owner || diagRow.ownerLevel),
        antiPattern: String(matchedInt?.['Anti-Pattern'] || diagRow.avoidedMisdiagnosis),
        priorityBand,
        priorityScore: rawPriorityScore,
        actionStatus: prevAction?.action_status || 'PLANNED',
        outcomeVerified: Boolean(prevAction?.outcome_verified),
        outcomeNotes: prevAction?.outcome_notes || null,
      };
      roadmapItems.push(item);

      if (input.scoreRunId) {
        await query(
          `INSERT INTO arii_p09_roadmaps
             (assessment_id, score_run_id, cycle_id, version_number, horizon, metric_code, domain_code,
              intervention_id, title, expected_mechanism, required_evidence_of_change, owner_role, anti_pattern,
              priority_band, priority_score, action_status, outcome_verified, outcome_notes, updated_by)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19)`,
          [
            input.assessmentId,
            input.scoreRunId,
            input.cycleId ?? null,
            nextVersion,
            item.horizon,
            item.metricCode,
            item.domainCode,
            item.interventionId,
            item.title,
            item.expectedMechanism,
            item.requiredEvidenceOfChange,
            item.ownerRole,
            item.antiPattern,
            item.priorityBand,
            item.priorityScore,
            item.actionStatus,
            item.outcomeVerified,
            item.outcomeNotes,
            input.actorId ?? null,
          ]
        );
      }
    }
  }

  diagnoses.sort((a, b) => b.priorityScore - a.priorityScore || a.metricCode.localeCompare(b.metricCode));
  roadmapItems.sort((a, b) => b.priorityScore - a.priorityScore || a.metricCode.localeCompare(b.metricCode));

  return {
    versionNumber: input.scoreRunId ? nextVersion : maxVersion || 1,
    scoreRunId: input.scoreRunId ?? null,
    cycleId: input.cycleId ?? null,
    diagnoses,
    topPriorities: diagnoses.slice(0, 15),
    roadmapByHorizon: {
      '90_DAY': roadmapItems.filter((r) => r.horizon === '90_DAY').slice(0, 25),
      '12_MONTH': roadmapItems.filter((r) => r.horizon === '12_MONTH').slice(0, 25),
      '3_YEAR': roadmapItems.filter((r) => r.horizon === '3_YEAR').slice(0, 25),
    },
    interventionLibrary: interventions,
  };
}

export async function getLatestP09Snapshot(assessmentId: string) {
  const diagRes = await query(
    `SELECT * FROM arii_p09_diagnoses
     WHERE assessment_id = $1
       AND score_run_id = COALESCE((SELECT score_run_id FROM arii_p09_diagnoses WHERE assessment_id = $1 ORDER BY created_at DESC LIMIT 1), score_run_id)
     ORDER BY priority_score DESC, metric_code ASC`,
    [assessmentId]
  );
  const roadRes = await query(
    `SELECT * FROM arii_p09_roadmaps
     WHERE assessment_id = $1
       AND version_number = COALESCE((SELECT MAX(version_number) FROM arii_p09_roadmaps WHERE assessment_id = $1), 1)
     ORDER BY priority_score DESC, metric_code ASC`,
    [assessmentId]
  );
  const interventions = loadAriiRegistryJson<any[]>('arii_p09_interventions.json');
  return {
    diagnoses: diagRes.rows,
    roadmapItems: roadRes.rows,
    roadmapByHorizon: {
      '90_DAY': roadRes.rows.filter((r: any) => r.horizon === '90_DAY'),
      '12_MONTH': roadRes.rows.filter((r: any) => r.horizon === '12_MONTH'),
      '3_YEAR': roadRes.rows.filter((r: any) => r.horizon === '3_YEAR'),
    },
    interventionLibrary: interventions,
  };
}

export async function updateRoadmapItemStatus(input: {
  itemId: string;
  assessmentId: string;
  actionStatus: 'PLANNED' | 'IN_PROGRESS' | 'COMPLETED' | 'VERIFIED_OUTCOME' | 'BLOCKED';
  outcomeVerified?: boolean;
  outcomeNotes?: string | null;
  userId: string;
}) {
  // Note: Milestone completion NEVER auto-adjusts metric_assessments or score_runs!
  // Only operational proof & explicit assessor re-scoring can alter scores.
  const res = await query(
    `UPDATE arii_p09_roadmaps
     SET action_status = $3,
         outcome_verified = COALESCE($4, outcome_verified),
         outcome_notes = COALESCE($5, outcome_notes),
         updated_by = $6,
         updated_at = NOW()
     WHERE id = $1 AND assessment_id = $2
     RETURNING *`,
    [
      input.itemId,
      input.assessmentId,
      input.actionStatus,
      input.outcomeVerified ?? null,
      input.outcomeNotes ?? null,
      input.userId,
    ]
  );
  if (!res.rowCount) {
    throw new Error('Roadmap action item not found for this assessment');
  }
  await query(
    `INSERT INTO audit_logs (assessment_id, user_id, action, entity_type, entity_id, details_json)
     VALUES ($1, $2, 'P09_ROADMAP_ACTION_UPDATED', 'arii_p09_roadmaps', $3, $4::jsonb)`,
    [
      input.assessmentId,
      input.userId,
      input.itemId,
      JSON.stringify({
        metricCode: res.rows[0].metric_code,
        actionStatus: input.actionStatus,
        note: 'Milestone update does not auto-raise metric score.',
      }),
    ]
  );
  return res.rows[0];
}
