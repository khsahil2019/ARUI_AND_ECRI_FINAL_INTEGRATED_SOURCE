import { query } from '../../db/index.js';
import { loadAriiRegistryJson } from './registryLoader.js';

export type SafeguardGateResult = 'PASS' | 'CONDITIONAL' | 'FAIL' | 'NOT_EVIDENCED' | 'NA_APPROVED';

export interface EvaluatedSafeguardGate {
  gateId: string;
  safeguardName: string;
  passCondition: string;
  minimumVerificationEvidence: string;
  allowedResults: string;
  scoringAndReportingTreatment: string;
  result: SafeguardGateResult;
  source: 'REVIEWER_EXPLICIT' | 'SYSTEM_SYNTHESIZED';
  autoDetectedResult: SafeguardGateResult;
  reasons: string[];
  disclosureText: string | null;
  remediationRequired: boolean;
  evidenceRefs: string[];
  naRationale: string | null;
  naApproved: boolean;
  reviewedBy: string | null;
  reviewedAt: string | null;
}

export interface SafeguardGateSummary {
  gates: EvaluatedSafeguardGate[];
  anyCriticalFailure: boolean;
  blocksUnqualifiedReadinessClaim: boolean;
  suspendedMetricCodes: string[];
  disclosures: Array<{
    gateId: string;
    safeguardName: string;
    result: SafeguardGateResult;
    message: string;
    treatment: string;
  }>;
  statusCounts: Record<SafeguardGateResult, number>;
}

const GATE_METRIC_BINDINGS: Record<string, string[]> = {
  'GATE-01': ['D02-I04', 'D02-I03', 'D08-I01', 'D08-I02', 'D08-I04'],
  'GATE-02': ['D02-I09', 'D02-I02', 'D02-I01', 'D02-I08'],
  'GATE-03': ['D02-I03', 'D06-I01', 'D06-I04', 'D06-I05'],
  'GATE-04': ['D02-I05', 'D02-I06', 'D07-I01', 'D07-I02', 'D07-I03'],
  'GATE-05': ['D02-I07', 'D02-I08', 'D02-I10', 'D02-I12'],
  'GATE-06': [],
};

const VALID_GATE_RESULTS: SafeguardGateResult[] = ['PASS', 'CONDITIONAL', 'FAIL', 'NOT_EVIDENCED', 'NA_APPROVED'];

function normalizeGateResult(val?: string | null): SafeguardGateResult {
  const upper = String(val || 'NOT_EVIDENCED').trim().toUpperCase().replace(/\s+/g, '_');
  if (VALID_GATE_RESULTS.includes(upper as SafeguardGateResult)) {
    return upper as SafeguardGateResult;
  }
  if (upper === 'N/A' || upper === 'NA') return 'NA_APPROVED';
  return 'NOT_EVIDENCED';
}

export async function evaluateSafeguardGates(assessmentId: string): Promise<SafeguardGateSummary> {
  const registryGates = loadAriiRegistryJson<any[]>('arii_safeguard_gates.json');

  const [storedRes, metricRes, evidenceRes, linksRes, antiGamingRes, reconRes] = await Promise.all([
    query(`SELECT * FROM arii_safeguard_gate_evaluations WHERE assessment_id = $1`, [assessmentId]),
    query(`SELECT metric_full_code, maturity, implementation, outcomes, is_na, na_approved, score FROM metric_assessments WHERE assessment_id = $1`, [assessmentId]),
    query(
      `SELECT e.id, e.title, e.status, e.evidence_level, e.file_hash, e.source_origin, e.expires_at,
              r.authenticity_status,
              COALESCE(r.temporal_validity_status, 'valid') AS temporal_validity_status,
              r.level AS reviewed_level
       FROM evidence_items e
       LEFT JOIN LATERAL (
         SELECT er.authenticity_status, er.temporal_validity_status, er.level
         FROM evidence_reviews er
         WHERE er.evidence_id = e.id
         ORDER BY er.created_at DESC, er.id DESC
         LIMIT 1
       ) r ON true
       WHERE e.assessment_id = $1
       ORDER BY e.created_at DESC, e.id DESC`,
      [assessmentId]
    ),
    query(
      `SELECT l.evidence_id, l.metric_full_code, r.authenticity_status,
              COALESCE(r.temporal_validity_status, 'valid') AS temporal_validity_status,
              r.level AS reviewed_level
       FROM evidence_metric_links l
       JOIN evidence_items e ON e.id = l.evidence_id
       LEFT JOIN LATERAL (
         SELECT er.authenticity_status, er.temporal_validity_status, er.level
         FROM evidence_reviews er
         WHERE er.evidence_id = e.id
         ORDER BY er.created_at DESC, er.id DESC
         LIMIT 1
       ) r ON true
       WHERE e.assessment_id = $1`,
      [assessmentId]
    ),
    query(`SELECT rule_code, severity, message, metric_full_code, is_resolved FROM anti_gaming_flags WHERE assessment_id = $1`, [assessmentId]),
    query(`SELECT metric_code, reconciliation_status, closed_by_institution FROM reconciliation_records WHERE assessment_id = $1`, [assessmentId]),
  ]);

  const storedMap = new Map<string, any>();
  for (const row of storedRes.rows) storedMap.set(row.gate_id, row);

  const metricMap = new Map<string, any>();
  for (const m of metricRes.rows) metricMap.set(m.metric_full_code, m);

  const linksByMetric = new Map<string, any[]>();
  for (const link of linksRes.rows) {
    if (!linksByMetric.has(link.metric_full_code)) linksByMetric.set(link.metric_full_code, []);
    linksByMetric.get(link.metric_full_code)!.push(link);
  }

  const unresolvedContradictions = reconRes.rows.filter(
    (r: any) => ['POTENTIAL_MISMATCH', 'UNSUPPORTED'].includes(r.reconciliation_status) && !r.closed_by_institution
  );
  const unresolvedAntiGaming = antiGamingRes.rows.filter((f: any) => !f.is_resolved);
  const suspendedMetricSet = new Set<string>();
  for (const uc of unresolvedContradictions) {
    if (uc.metric_code) suspendedMetricSet.add(uc.metric_code);
  }
  for (const ag of unresolvedAntiGaming) {
    if (ag.metric_full_code) suspendedMetricSet.add(ag.metric_full_code);
  }

  const evaluated: EvaluatedSafeguardGate[] = [];

  for (const gateDef of registryGates) {
    const gateId = String(gateDef['Gate ID']);
    const safeguardName = String(gateDef['Safeguard']);
    const stored = storedMap.get(gateId);
    const boundMetrics = GATE_METRIC_BINDINGS[gateId] || [];

    const reasons: string[] = [];
    let autoResult: SafeguardGateResult = 'NOT_EVIDENCED';

    if (gateId === 'GATE-06') {
      const hasConflictingDates = [...linksRes.rows, ...evidenceRes.rows].some(
        (l: any) => l.temporal_validity_status === 'invalid' || l.authenticity_status === 'conflicting_dates'
      );
      if (hasConflictingDates || unresolvedContradictions.length >= 2) {
        autoResult = 'FAIL';
        reasons.push(
          `Evidence honesty / integrity issue detected (${unresolvedContradictions.length} unresolved mismatches${hasConflictingDates ? ', conflicting/invalid dates' : ''}). Affected metric claims are suspended pending resolution.`
        );
      } else if (unresolvedAntiGaming.length > 0 || unresolvedContradictions.length === 1) {
        autoResult = 'CONDITIONAL';
        reasons.push(`${unresolvedAntiGaming.length} unresolved anti-gaming flag(s) and ${unresolvedContradictions.length} open reconciliation check(s).`);
      } else if (evidenceRes.rows.some((e: any) => ['REVIEWED', 'CORROBORATED'].includes(e.status))) {
        autoResult = 'PASS';
        reasons.push('Reviewed evidence provenance and reconciliation checks show no unresolved integrity conflicts.');
      } else {
        autoResult = 'NOT_EVIDENCED';
        reasons.push('Evidence integrity requires verified provenance and independent corroboration.');
      }
    } else {
      const assessedBound = boundMetrics.map((c) => metricMap.get(c)).filter(Boolean);
      const linkedEvForGate = boundMetrics.flatMap((c) => linksByMetric.get(c) || []);
      const validOperationalEv = linkedEvForGate.filter(
        (l) =>
          ['E2', 'E3', 'E4'].includes(l.reviewed_level || '') &&
          !['expired', 'invalid'].includes(l.temporal_validity_status || '')
      );

      if (assessedBound.length === 0 && linkedEvForGate.length === 0) {
        autoResult = 'NOT_EVIDENCED';
        reasons.push(`Required safeguard metrics (${boundMetrics.join(', ')}) have not yet been evaluated with supporting evidence.`);
      } else {
        const minMat = assessedBound.length
          ? Math.min(...assessedBound.filter((m: any) => m.maturity !== null && !m.is_na).map((m: any) => Number(m.maturity)))
          : null;
        if (minMat !== null && Number.isFinite(minMat) && minMat <= 1) {
          autoResult = 'FAIL';
          reasons.push(`One or more linked safeguard metrics are at Maturity Level ${minMat} (${boundMetrics.join(', ')}).`);
        } else if (minMat !== null && Number.isFinite(minMat) && minMat >= 3 && validOperationalEv.length >= 1) {
          autoResult = 'PASS';
          reasons.push('Operational safeguard controls and corroborating evidence verified.');
        } else {
          autoResult = 'CONDITIONAL';
          reasons.push(
            validOperationalEv.length === 0
              ? 'Policy or partial controls exist without verified E2+ operational implementation samples.'
              : 'Safeguard controls are partially established; operational sampling incomplete.'
          );
        }
      }
    }

    let finalResult: SafeguardGateResult = autoResult;
    let source: 'REVIEWER_EXPLICIT' | 'SYSTEM_SYNTHESIZED' = 'SYSTEM_SYNTHESIZED';
    if (stored) {
      const explicit = normalizeGateResult(stored.result);
      // Enforce non-silent N/A rule: N/A is invalid unless rationale AND reviewer approval exist
      if (explicit === 'NA_APPROVED' && (!stored.na_rationale?.trim() || !stored.na_approved)) {
        finalResult = 'NOT_EVIDENCED';
        reasons.push('Requested N/A rejected until written screening rationale and reviewer approval are recorded.');
      } else {
        finalResult = explicit;
        source = 'REVIEWER_EXPLICIT';
      }
    }

    const remediationRequired = finalResult === 'FAIL' || finalResult === 'CONDITIONAL' || finalResult === 'NOT_EVIDENCED';
    const disclosureText = stored?.disclosure_text || (remediationRequired ? reasons.join(' ') : null);

    if (gateId === 'GATE-06' && finalResult === 'FAIL') {
      for (const m of metricRes.rows) suspendedMetricSet.add(m.metric_full_code);
    }

    evaluated.push({
      gateId,
      safeguardName,
      passCondition: String(gateDef['Pass condition']),
      minimumVerificationEvidence: String(gateDef['Minimum verification evidence']),
      allowedResults: String(gateDef['Allowed result']),
      scoringAndReportingTreatment: String(gateDef['Scoring and reporting treatment']),
      result: finalResult,
      source,
      autoDetectedResult: autoResult,
      reasons,
      disclosureText,
      remediationRequired,
      evidenceRefs: Array.isArray(stored?.evidence_refs) ? stored.evidence_refs : [],
      naRationale: stored?.na_rationale ?? null,
      naApproved: Boolean(stored?.na_approved),
      reviewedBy: stored?.reviewed_by ?? null,
      reviewedAt: stored?.reviewed_at ?? null,
    });
  }

  const statusCounts: Record<SafeguardGateResult, number> = {
    PASS: 0,
    CONDITIONAL: 0,
    FAIL: 0,
    NOT_EVIDENCED: 0,
    NA_APPROVED: 0,
  };
  for (const g of evaluated) statusCounts[g.result]++;

  const anyCriticalFailure = evaluated.some((g) => g.result === 'FAIL');
  const blocksUnqualifiedReadinessClaim = evaluated.some((g) => g.result === 'FAIL' || g.result === 'NOT_EVIDENCED');

  const disclosures = evaluated
    .filter((g) => g.result === 'FAIL' || g.result === 'CONDITIONAL' || g.result === 'NOT_EVIDENCED')
    .map((g) => ({
      gateId: g.gateId,
      safeguardName: g.safeguardName,
      result: g.result,
      message: g.disclosureText || g.reasons[0] || `${g.safeguardName} requires remediation.`,
      treatment: g.scoringAndReportingTreatment,
    }));

  return {
    gates: evaluated,
    anyCriticalFailure,
    blocksUnqualifiedReadinessClaim,
    suspendedMetricCodes: [...suspendedMetricSet],
    disclosures,
    statusCounts,
  };
}

export async function upsertSafeguardGateEvaluation(input: {
  assessmentId: string;
  cycleId?: string | null;
  gateId: string;
  result: SafeguardGateResult;
  disclosureText?: string | null;
  evidenceRefs?: string[];
  naRationale?: string | null;
  naApproved?: boolean;
  reviewerId: string;
}) {
  const registryGates = loadAriiRegistryJson<any[]>('arii_safeguard_gates.json');
  const gateDef = registryGates.find((g) => String(g['Gate ID']).toUpperCase() === input.gateId.toUpperCase());
  if (!gateDef) {
    throw new Error(`Invalid safeguard gate ID: ${input.gateId}`);
  }
  const normalizedResult = normalizeGateResult(input.result);
  if (normalizedResult === 'NA_APPROVED') {
    if (!input.naRationale || !input.naRationale.trim()) {
      throw new Error('Safeguard gate N/A requires a documented screening rationale.');
    }
    if (!input.naApproved) {
      throw new Error('Safeguard gate N/A requires explicit reviewer approval (naApproved=true).');
    }
  }
  const remediationRequired = normalizedResult !== 'PASS' && normalizedResult !== 'NA_APPROVED';
  const res = await query(
    `INSERT INTO arii_safeguard_gate_evaluations
       (assessment_id, cycle_id, gate_id, safeguard_name, result, disclosure_text, remediation_required,
        evidence_refs, na_rationale, na_approved, reviewed_by, reviewed_at, updated_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9, $10, $11, NOW(), NOW())
     ON CONFLICT (assessment_id, gate_id) DO UPDATE SET
       cycle_id = COALESCE(EXCLUDED.cycle_id, arii_safeguard_gate_evaluations.cycle_id),
       result = EXCLUDED.result,
       disclosure_text = EXCLUDED.disclosure_text,
       remediation_required = EXCLUDED.remediation_required,
       evidence_refs = EXCLUDED.evidence_refs,
       na_rationale = EXCLUDED.na_rationale,
       na_approved = EXCLUDED.na_approved,
       reviewed_by = EXCLUDED.reviewed_by,
       reviewed_at = NOW(),
       updated_at = NOW()
     RETURNING *`,
    [
      input.assessmentId,
      input.cycleId ?? null,
      gateDef['Gate ID'],
      gateDef['Safeguard'],
      normalizedResult,
      input.disclosureText ?? null,
      remediationRequired,
      JSON.stringify(input.evidenceRefs ?? []),
      input.naRationale ?? null,
      normalizedResult === 'NA_APPROVED' ? true : Boolean(input.naApproved),
      input.reviewerId,
    ]
  );

  await query(
    `INSERT INTO audit_logs (assessment_id, user_id, action, entity_type, entity_id, details_json)
     VALUES ($1, $2, 'SAFEGUARD_GATE_EVALUATED', 'arii_safeguard_gate_evaluations', $3, $4::jsonb)`,
    [
      input.assessmentId,
      input.reviewerId,
      res.rows[0].id,
      JSON.stringify({ gateId: gateDef['Gate ID'], result: normalizedResult, naApproved: Boolean(input.naApproved) }),
    ]
  );

  return res.rows[0];
}
