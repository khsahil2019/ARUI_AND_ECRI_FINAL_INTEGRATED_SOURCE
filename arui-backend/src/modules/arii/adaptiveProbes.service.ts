import { query } from '../../db/index.js';
import { loadAriiRegistryJson } from './registryLoader.js';
import { evaluateSafeguardGates } from './safeguards.service.js';
import { EXCLUDED_CONTINUITY_STATES } from './continuity.service.js';

export type AdaptiveTriggerType =
  | 'WEAK_EVIDENCE'
  | 'EXPIRED_EVIDENCE'
  | 'CONTRADICTION'
  | 'MATERIAL_CHANGE'
  | 'RISK'
  | 'ACTION_MILESTONE'
  | 'PLATEAU'
  | 'OUTCOME_VALIDATION';

export const ALLOWED_ADAPTIVE_TRIGGERS: AdaptiveTriggerType[] = [
  'WEAK_EVIDENCE',
  'EXPIRED_EVIDENCE',
  'CONTRADICTION',
  'MATERIAL_CHANGE',
  'RISK',
  'ACTION_MILESTONE',
  'PLATEAU',
  'OUTCOME_VALIDATION',
];

export interface TriggeredProbeCandidate {
  metricCode: string;
  triggerType: AdaptiveTriggerType;
  triggerReason: string;
  priority: 'CRITICAL' | 'HIGH' | 'MEDIUM';
}

export async function evaluateAndSyncAdaptiveProbes(input: {
  assessmentId: string;
  cycleId?: string | null;
  explicitTriggers?: TriggeredProbeCandidate[];
}) {
  const [asmRes, metricRes, linksRes, reconRes, agRes, cycleStateRes, roadmapRes, safeg] = await Promise.all([
    query(`SELECT id, institution_id, baseline_cycle_id FROM assessments WHERE id = $1`, [input.assessmentId]),
    query(`SELECT metric_full_code, domain_code, maturity, implementation, outcomes, is_na, score FROM metric_assessments WHERE assessment_id = $1`, [input.assessmentId]),
    query(
      `SELECT l.metric_full_code, e.evidence_level, r.level AS reviewed_level,
              COALESCE(r.temporal_validity_status, e.temporal_validity_status, 'valid') AS temporal_validity_status,
              e.expires_at
       FROM evidence_metric_links l
       JOIN evidence_items e ON e.id = l.evidence_id
       LEFT JOIN evidence_reviews r ON r.evidence_id = e.id
       WHERE e.assessment_id = $1`,
      [input.assessmentId]
    ).catch(() =>
      query(
        `SELECT l.metric_full_code, e.evidence_level, r.level AS reviewed_level,
                COALESCE(r.temporal_validity_status, 'valid') AS temporal_validity_status,
                e.expires_at
         FROM evidence_metric_links l
         JOIN evidence_items e ON e.id = l.evidence_id
         LEFT JOIN evidence_reviews r ON r.evidence_id = e.id
         WHERE e.assessment_id = $1`,
        [input.assessmentId]
      )
    ),
    query(`SELECT metric_code, reconciliation_status, detected_variance, closed_by_institution FROM reconciliation_records WHERE assessment_id = $1`, [input.assessmentId]),
    query(`SELECT rule_code, metric_full_code, message, is_resolved FROM anti_gaming_flags WHERE assessment_id = $1`, [input.assessmentId]),
    input.cycleId
      ? query(`SELECT metric_code, continuity_state, plateau_classification, ceiling_validated, trigger_codes FROM arii_cycle_metric_states WHERE cycle_id = $1`, [input.cycleId])
      : query(
          `SELECT cms.metric_code, cms.continuity_state, cms.plateau_classification, cms.ceiling_validated, cms.trigger_codes
           FROM arii_cycle_metric_states cms
           JOIN arii_assessment_cycles c ON c.id = cms.cycle_id
           WHERE c.assessment_id = $1
           ORDER BY c.cycle_number DESC`,
          [input.assessmentId]
        ),
    query(`SELECT metric_code, action_status, outcome_verified, milestone_due_date, title FROM arii_p09_roadmaps WHERE assessment_id = $1`, [input.assessmentId]),
    evaluateSafeguardGates(input.assessmentId),
  ]);

  if (!asmRes.rowCount) {
    throw new Error('Assessment not found');
  }

  const asm = asmRes.rows[0];
  const effectiveCycleId = input.cycleId ?? asm.baseline_cycle_id ?? null;

  const p11Bank = loadAriiRegistryJson<any[]>('pl_question_bank_v2.json');
  const completeMap = loadAriiRegistryJson<any[]>('arii_complete_metric_question_map.json');
  const p11ByCode = new Map<string, any>();
  for (const q of p11Bank) {
    p11ByCode.set(q.fullCode, q);
  }
  const adaptiveOnlySet = new Set<string>(
    completeMap.filter((x) => x.question_layer === 'P0_11_ADAPTIVE').map((x) => `${x.Domain}-${x['Metric ID']}`)
  );

  const candidates: TriggeredProbeCandidate[] = [...(input.explicitTriggers || [])];

  const linksByMetric = new Map<string, any[]>();
  for (const l of linksRes.rows) {
    if (!linksByMetric.has(l.metric_full_code)) linksByMetric.set(l.metric_full_code, []);
    linksByMetric.get(l.metric_full_code)!.push(l);
  }

  // 1. WEAK_EVIDENCE & EXPIRED_EVIDENCE & OUTCOME_VALIDATION
  for (const m of metricRes.rows) {
    if (m.is_na) continue;
    const links = linksByMetric.get(m.metric_full_code) || [];
    const nowMs = Date.now();
    const expiredLinks = links.filter(
      (l) => l.temporal_validity_status === 'expired' || (l.expires_at && new Date(l.expires_at).getTime() <= nowMs)
    );
    if (expiredLinks.length > 0) {
      candidates.push({
        metricCode: m.metric_full_code,
        triggerType: 'EXPIRED_EVIDENCE',
        triggerReason: 'Supporting evidence has expired or falls outside the valid temporal window; refresh via targeted P0-11 evidence probe.',
        priority: 'HIGH',
      });
    }

    const bestLevel = links.reduce((best: string, l: any) => {
      const lvl = l.reviewed_level || l.evidence_level || 'E0';
      return lvl > best ? lvl : best;
    }, 'E0');

    if (
      (m.maturity !== null && Number(m.maturity) >= 3 && (links.length === 0 || ['E0', 'E1'].includes(bestLevel))) ||
      (adaptiveOnlySet.has(m.metric_full_code) && links.length === 0 && m.maturity !== null)
    ) {
      candidates.push({
        metricCode: m.metric_full_code,
        triggerType: 'WEAK_EVIDENCE',
        triggerReason: adaptiveOnlySet.has(m.metric_full_code)
          ? 'Metric relies on P0-11 adaptive layer or lacks sufficient operational (E2+) evidence.'
          : 'Assessed maturity >= 3 currently lacks E2+ operational corroboration.',
        priority: 'HIGH',
      });
    }

    if (m.outcomes !== null && Number(m.outcomes) >= 3 && !['E3', 'E4'].includes(bestLevel)) {
      candidates.push({
        metricCode: m.metric_full_code,
        triggerType: 'OUTCOME_VALIDATION',
        triggerReason: 'Outcome claim >= 3 requires E3/E4 outcome proof and denominator validation before carry-forward or increase.',
        priority: 'HIGH',
      });
    }
  }

  // 2. CONTRADICTION
  for (const r of reconRes.rows) {
    if (['POTENTIAL_MISMATCH', 'UNSUPPORTED'].includes(r.reconciliation_status) && !r.closed_by_institution && r.metric_code) {
      candidates.push({
        metricCode: r.metric_code,
        triggerType: 'CONTRADICTION',
        triggerReason: r.detected_variance || `Unresolved claim-evidence contradiction (${r.reconciliation_status}).`,
        priority: 'CRITICAL',
      });
    }
  }
  for (const ag of agRes.rows) {
    if (!ag.is_resolved && ag.metric_full_code) {
      candidates.push({
        metricCode: ag.metric_full_code,
        triggerType: 'CONTRADICTION',
        triggerReason: ag.message || `Anti-gaming rule ${ag.rule_code} flagged unresolved discrepancy.`,
        priority: 'CRITICAL',
      });
    }
  }

  // 3. MATERIAL_CHANGE & PLATEAU (from P0-10 cycle metric states)
  for (const cs of cycleStateRes.rows) {
    if (['RECALIBRATED', 'NOT_COMPARABLE', 'FULL_REBASELINE'].includes(cs.continuity_state)) {
      candidates.push({
        metricCode: cs.metric_code,
        triggerType: 'MATERIAL_CHANGE',
        triggerReason: `Cycle continuity state is ${cs.continuity_state}, requiring targeted reassessment probe.`,
        priority: 'HIGH',
      });
    }
    if (cs.plateau_classification && !EXCLUDED_CONTINUITY_STATES.has(cs.continuity_state)) {
      candidates.push({
        metricCode: cs.metric_code,
        triggerType: 'PLATEAU',
        triggerReason: `Plateau rule triggered (${cs.plateau_classification}); verify durability vs measurement ceiling vs intervention failure.`,
        priority: 'MEDIUM',
      });
    }
  }

  // 4. RISK (Critical Safeguard Gate FAIL / CONDITIONAL -> probe linked governance/safeguard metrics)
  const riskMetricBindings: Record<string, string[]> = {
    'GATE-01': ['D02-I04'],
    'GATE-02': ['D02-I09'],
    'GATE-03': ['D02-I03'],
    'GATE-04': ['D02-I05', 'D07-I02'],
    'GATE-05': ['D02-I07'],
    'GATE-06': ['D02-I14'],
  };
  for (const gate of safeg.gates) {
    if (gate.result === 'FAIL' || gate.result === 'CONDITIONAL') {
      for (const mCode of riskMetricBindings[gate.gateId] || []) {
        candidates.push({
          metricCode: mCode,
          triggerType: 'RISK',
          triggerReason: `Critical safeguard ${gate.gateId} (${gate.safeguardName}) is ${gate.result}: ${gate.reasons[0] || 'Remediation verification required.'}`,
          priority: gate.result === 'FAIL' ? 'CRITICAL' : 'HIGH',
        });
      }
    }
  }

  // 5. ACTION_MILESTONE (completed action requiring operational proof — never auto-lifts score)
  for (const rm of roadmapRes.rows) {
    if (rm.action_status === 'COMPLETED' && !rm.outcome_verified) {
      candidates.push({
        metricCode: rm.metric_code,
        triggerType: 'ACTION_MILESTONE',
        triggerReason: `Roadmap intervention completed ("${rm.title}"); verify operational practice and outcome proof before any re-scoring.`,
        priority: 'MEDIUM',
      });
    }
  }

  // Deduplicate by (metricCode, triggerType) and persist via idempotent partial unique index
  const deduped = new Map<string, TriggeredProbeCandidate>();
  for (const c of candidates) {
    if (!p11ByCode.has(c.metricCode)) continue;
    const k = `${c.metricCode}::${c.triggerType}`;
    if (!deduped.has(k)) deduped.set(k, c);
  }

  const synced: any[] = [];
  for (const item of deduped.values()) {
    const promptMeta = p11ByCode.get(item.metricCode);
    const probeQId = promptMeta.promptId || promptMeta.fullCode;
    const res = await query(
      `INSERT INTO arii_adaptive_probe_instances
         (cycle_id, assessment_id, institution_id, metric_code, probe_question_id, trigger_type, trigger_reason, priority, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'TRIGGERED')
       ON CONFLICT (assessment_id, metric_code, trigger_type)
       WHERE status IN ('TRIGGERED','IN_PROGRESS','RESPONDED')
       DO UPDATE SET
         trigger_reason = EXCLUDED.trigger_reason,
         priority = EXCLUDED.priority,
         cycle_id = COALESCE(EXCLUDED.cycle_id, arii_adaptive_probe_instances.cycle_id),
         updated_at = NOW()
       RETURNING *`,
      [
        effectiveCycleId,
        input.assessmentId,
        asm.institution_id,
        item.metricCode,
        probeQId,
        item.triggerType,
        item.triggerReason,
        item.priority,
      ]
    );
    if (res.rows[0]) synced.push(res.rows[0]);
  }

  const allProbesRes = await query(
    `SELECT * FROM arii_adaptive_probe_instances
     WHERE assessment_id = $1
     ORDER BY CASE priority WHEN 'CRITICAL' THEN 1 WHEN 'HIGH' THEN 2 ELSE 3 END, created_at DESC`,
    [input.assessmentId]
  );

  return {
    assessmentId: input.assessmentId,
    cycleId: effectiveCycleId,
    baselineQuestionCount: 63,
    adaptiveProbeCount: allProbesRes.rows.length,
    probes: allProbesRes.rows.map((row: any) => {
      const prompt = p11ByCode.get(row.metric_code);
      return {
        ...row,
        domainCode: prompt?.domainCode ?? row.metric_code.split('-')[0],
        metricName: prompt?.metricName ?? row.metric_code,
        question: prompt?.plainLanguageQuestion ?? null,
        clarification: prompt?.clarification ?? null,
        evidenceRequest: prompt?.evidenceRequest ?? null,
        publicUrlGuidance: prompt?.publicUrlGuidance ?? null,
        periodGuidance: prompt?.periodGuidance ?? null,
      };
    }),
  };
}

export async function respondToAdaptiveProbe(input: {
  probeId: string;
  assessmentId: string;
  responseJson: Record<string, any>;
  evidenceRefs?: string[];
  userId: string;
}) {
  const res = await query(
    `UPDATE arii_adaptive_probe_instances
     SET status = 'RESPONDED',
         response_json = $3::jsonb,
         evidence_refs = $4::jsonb,
         responded_by = $5,
         responded_at = NOW(),
         updated_at = NOW()
     WHERE id = $1 AND assessment_id = $2
     RETURNING *`,
    [
      input.probeId,
      input.assessmentId,
      JSON.stringify(input.responseJson || {}),
      JSON.stringify(input.evidenceRefs || []),
      input.userId,
    ]
  );
  if (!res.rowCount) {
    throw new Error('Adaptive probe not found for this assessment');
  }
  await query(
    `INSERT INTO audit_logs (assessment_id, user_id, action, entity_type, entity_id, details_json)
     VALUES ($1, $2, 'ADAPTIVE_PROBE_RESPONDED', 'arii_adaptive_probe_instances', $3, $4::jsonb)`,
    [input.assessmentId, input.userId, input.probeId, JSON.stringify({ metricCode: res.rows[0].metric_code, triggerType: res.rows[0].trigger_type })]
  );
  return res.rows[0];
}

export async function verifyAdaptiveProbe(input: {
  probeId: string;
  assessmentId: string;
  status: 'VERIFIED' | 'RESOLVED' | 'DISMISSED';
  reviewNotes?: string;
  reviewerId: string;
}) {
  const res = await query(
    `UPDATE arii_adaptive_probe_instances
     SET status = $3,
         review_notes = $4,
         reviewed_by = $5,
         reviewed_at = NOW(),
         updated_at = NOW()
     WHERE id = $1 AND assessment_id = $2
     RETURNING *`,
    [input.probeId, input.assessmentId, input.status, input.reviewNotes ?? null, input.reviewerId]
  );
  if (!res.rowCount) {
    throw new Error('Adaptive probe not found for this assessment');
  }
  await query(
    `INSERT INTO audit_logs (assessment_id, user_id, action, entity_type, entity_id, details_json)
     VALUES ($1, $2, 'ADAPTIVE_PROBE_REVIEWED', 'arii_adaptive_probe_instances', $3, $4::jsonb)`,
    [input.assessmentId, input.reviewerId, input.probeId, JSON.stringify({ status: input.status, metricCode: res.rows[0].metric_code })]
  );
  return res.rows[0];
}
