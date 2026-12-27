import { query } from '../../db/index.js';
import { calculateEcriMetricPerformance, calculateWeightedMean, ECRI_DIMENSION_WEIGHTS, ECRI_REQUIRED_MATURITY_TARGETS, ECRI_MATURITY_LABELS } from './methodologyFormula.js';
import { assessEvidenceGuard, type EvidenceAssessment, type EvidenceDecision } from '../evidence/guard.js';
import { evaluateSafeguardGates, type SafeguardGateSummary } from '../arii/safeguards.service.js';
import { EXCLUDED_CONTINUITY_STATES, type ContinuityState } from '../arii/continuity.service.js';

export interface ScoreRunCalculationResult {
  overallScore: number | null;
  isPartial: boolean;
  assessedDomainsCount: number;
  totalDomainsCount: number;
  overallCurrentMaturity: number | null;
  overallRequiredMaturity: number;
  overallTransformationDistance: number | null;
  domainResults: Record<string, any>;
  metricResults: Record<string, any>;
  contextResults: Record<string, any>;
  crossDomainFindings: any[];
  antiGamingFlags: any[];
  strengths: any[];
  vulnerabilities: any[];
  contradictions: any[];
  overallEvidenceConfidence: 'low' | 'limited' | 'moderate' | 'strong' | 'independent';
  flags: string[];
  isProvisional: boolean;
  heldMetrics: string[];
  evidenceCutoffAt: string;
  safeguardSummary?: SafeguardGateSummary;
  continuitySummary?: {
    activeCycleId: string | null;
    stateCounts: Record<string, number>;
    excludedFromDenominatorMetrics: string[];
  };
}

export interface ScoreRunOptions {
  enforceEvidenceGuard?: boolean;
}

export async function calculateScoreRun(assessmentId: string, methodologyVersionId?: string, options: ScoreRunOptions = {}): Promise<ScoreRunCalculationResult> {
  // 1. Resolve Assessment & Pinned Methodology Version
  const asmRes = await query(
    `SELECT a.id, a.methodology_version_id, a.product_code, mv.version, mv.product_code as mv_product_code
     FROM assessments a
     LEFT JOIN methodology_versions mv ON mv.id = a.methodology_version_id
     WHERE a.id = $1`,
    [assessmentId]
  );
  const asmRow = asmRes.rows[0];
  let activeVersionId = methodologyVersionId || asmRow?.methodology_version_id;

  // Detect product code: 'arui' vs 'ecri'
  const isEcri = (asmRow?.product_code === 'ecri') || (asmRow?.mv_product_code === 'ecri') || (asmRow?.version && asmRow.version.startsWith('ecri'));
  const productCode = isEcri ? 'ecri' : 'arui';

  // Fetch domains and metrics strictly pinned to assessment's methodology version
  let domainsQuery = `SELECT * FROM domains`;
  let metricsQuery = `SELECT * FROM metrics`;
  const verParams: any[] = [];
  if (activeVersionId) {
    domainsQuery += ` WHERE methodology_version_id = $1`;
    metricsQuery += ` WHERE methodology_version_id = $1`;
    verParams.push(activeVersionId);
  }
  domainsQuery += ` ORDER BY sort_order ASC`;
  metricsQuery += ` ORDER BY domain_code, sort_order ASC`;

  const domainsRes = await query(domainsQuery, verParams);
  const metricsRes = await query(metricsQuery, verParams);
  const scoresRes = await query(`SELECT * FROM metric_assessments WHERE assessment_id = $1`, [assessmentId]);
  const scoreMap: Record<string, any> = {};
  for (const s of scoresRes.rows) {
    scoreMap[s.metric_full_code] = s;
  }

  // 2. Fetch Profile for Context Engine (P0-4 Canonical 25-Field Context Calibration)
  const profRes = await query(
    `SELECT values_json FROM institution_profiles WHERE assessment_id = $1 ORDER BY updated_at DESC LIMIT 1`,
    [assessmentId]
  );
  const profileValues = profRes.rows[0]?.values_json || {};

  // Canonical P0-4 25-Field Factor Resolution: Zero Invented Defaults.
  // When context data is absent or unknown, delta = 0.0 (formal baseline rule).

  // IP06: Location (Metro 0.25, Urban 0.20, Semi-Urban 0.10, Rural 0.0, Missing 0.0)
  const location = profileValues.IP06 || profileValues.IP06_LOCATION;
  let locationDelta = 0.0;
  if (location === 'metro') locationDelta = 0.25;
  else if (location === 'urban') locationDelta = 0.20;
  else if (location === 'semi_urban') locationDelta = 0.10;
  else if (location === 'rural') locationDelta = 0.0;

  // IP08: Student Enrolment Headcount Scale (<2.5k: 0.0, 2.5k-10k: 0.10, 10k-25k: 0.20, 25k-50k: 0.30, >50k: 0.40)
  const studentVal = profileValues.IP08 || profileValues.IP08_STUDENT_ENROLLMENT;
  let scaleDelta = 0.0;
  if (typeof studentVal === 'number') {
    if (studentVal > 50000) scaleDelta = 0.40;
    else if (studentVal >= 25000) scaleDelta = 0.30;
    else if (studentVal >= 10000) scaleDelta = 0.20;
    else if (studentVal >= 2500) scaleDelta = 0.10;
  } else if (typeof studentVal === 'string') {
    const sLower = studentVal.toLowerCase();
    if (sLower.includes('50000') || sLower.includes('>50k') || sLower.includes('>60k')) scaleDelta = 0.40;
    else if (sLower.includes('25000') || sLower.includes('30k_60k') || sLower.includes('large')) scaleDelta = 0.30;
    else if (sLower.includes('10000') || sLower.includes('medium')) scaleDelta = 0.20;
    else if (sLower.includes('2500') || sLower.includes('small')) scaleDelta = 0.10;
  }

  // IP09: Faculty Headcount Scale
  const facultyVal = profileValues.IP09 || profileValues.IP09_FACULTY_COUNT;
  let facultyDelta = 0.0;
  if (typeof facultyVal === 'number') {
    if (facultyVal > 1500) facultyDelta = 0.20;
    else if (facultyVal >= 300) facultyDelta = 0.10;
  } else if (typeof facultyVal === 'string') {
    if (facultyVal.includes('1500') || facultyVal.includes('large')) facultyDelta = 0.20;
    else if (facultyVal.includes('300') || facultyVal.includes('medium')) facultyDelta = 0.10;
  }

  // IP10, IP11, IP12, IP13: Academic Programmes Breadth
  const activeProgVal = profileValues.IP10 || profileValues.IP10_ACTIVE_PROGRAMMES;
  const docProgVal = profileValues.IP13 || profileValues.IP13_DOCTORAL_PROGRAMMES;
  let progComplexityDelta = 0.0;
  if (activeProgVal !== undefined || docProgVal !== undefined) {
    const activeProg = Number(activeProgVal) || 0;
    const docProg = Number(docProgVal) || 0;
    if (activeProg > 50 || docProg > 10) progComplexityDelta = 0.20;
    else if (activeProg >= 15 || docProg >= 3) progComplexityDelta = 0.10;
  }

  // IP14: Major Disciplines Clusters
  const disciplines = Array.isArray(profileValues.IP14 || profileValues.IP14_MAJOR_DISCIPLINES)
    ? (profileValues.IP14 || profileValues.IP14_MAJOR_DISCIPLINES)
    : [];
  let discExposureDelta = 0.0;
  const hasHighExposureDisc = disciplines.some((d: string) =>
    ['engineering_cs', 'engineering', 'cs', 'health_medicine', 'medicine', 'stem', 'professional'].some(k => String(d).toLowerCase().includes(k))
  );
  if (hasHighExposureDisc) discExposureDelta = 0.35;
  else if (disciplines.length > 0) discExposureDelta = 0.15;

  // IP15: Research Intensity (Teaching-only 0.0, Low 0.10, Moderate 0.25, High/Research-intensive 0.50)
  const researchIntVal = profileValues.IP15 || profileValues.IP15_RESEARCH_INTENSITY;
  let researchDelta = 0.0;
  if (typeof researchIntVal === 'number') {
    if (researchIntVal >= 5) researchDelta = 0.50;
    else if (researchIntVal >= 4) researchDelta = 0.25;
    else if (researchIntVal >= 3) researchDelta = 0.10;
  } else if (typeof researchIntVal === 'string') {
    const lower = researchIntVal.toLowerCase();
    if (lower.includes('high') || lower.includes('intensive') || lower.includes('5')) researchDelta = 0.50;
    else if (lower.includes('mod') || lower.includes('balanced') || lower.includes('4')) researchDelta = 0.25;
    else if (lower.includes('low') || lower.includes('3')) researchDelta = 0.10;
  }

  // IP19 & IP20: Industry Engagement & Innovation Ecosystem
  const industryEng = profileValues.IP19;
  const innovationEco = profileValues.IP20;
  let ecosystemDelta = 0.0;
  if (industryEng || innovationEco) {
    if (String(industryEng).toLowerCase().includes('extensive') || String(innovationEco).toLowerCase().includes('advanced')) {
      ecosystemDelta = 0.25;
    } else if (String(industryEng).toLowerCase().includes('mod') || String(innovationEco).toLowerCase().includes('emerging')) {
      ecosystemDelta = 0.10;
    }
  }

  // IP23: Institutional Mandate (Teaching 0.0, Broad T+R 0.25, Research-intensive 0.50, Professional/regulated 0.50, Specialist 0.25)
  const rawMandate = profileValues.IP23 || profileValues.IP03_MANDATE;
  const mandateVal = Array.isArray(rawMandate) ? rawMandate[0] : rawMandate;
  let mandateDelta = 0.0;
  if (mandateVal) {
    if (mandateVal === 'research_intensive' || mandateVal === 'professional') mandateDelta = 0.50;
    else if (mandateVal === 'comprehensive' || mandateVal === 'broad_teaching_research' || mandateVal === 'specialist') mandateDelta = 0.25;
    else if (mandateVal === 'teaching') mandateDelta = 0.0;
  }

  // IP25: International Exposure
  const intlExpo = profileValues.IP25;
  let intlDelta = 0.0;
  if (intlExpo) {
    if (String(intlExpo).toLowerCase().includes('high')) intlDelta = 0.15;
    else if (String(intlExpo).toLowerCase().includes('mod')) intlDelta = 0.05;
  }

  // Composite Baseline Context Shift: sum of calibrated factors normalized
  const factorSum = mandateDelta + discExposureDelta + researchDelta + scaleDelta + locationDelta + facultyDelta + progComplexityDelta + ecosystemDelta + intlDelta;
  const baseContextShift = factorSum > 0 ? factorSum / 3.0 : 0.0;

  // 3. Query Evidence Items and Metric Links (Provenance, Freshness, Triangulation)
  const evRes = await query(
    `SELECT e.*, er.level as reviewed_level, er.temporal_validity_status, er.authenticity_status
     FROM evidence_items e
     LEFT JOIN LATERAL (
       SELECT level, temporal_validity_status, authenticity_status
       FROM evidence_reviews
       WHERE evidence_id = e.id
       ORDER BY created_at DESC, id DESC
       LIMIT 1
     ) er ON true
     WHERE e.assessment_id = $1`,
    [assessmentId]
  );
  const evidenceItems = evRes.rows;

  const linksRes = await query(
    `SELECT eml.metric_full_code, eml.evidence_id, e.status, e.source_origin, e.file_hash, e.file_name, er.level as reviewed_level, er.temporal_validity_status, er.authenticity_status, e.evidence_level
     FROM evidence_metric_links eml
     JOIN evidence_items e ON e.id = eml.evidence_id
     LEFT JOIN LATERAL (
       SELECT level, temporal_validity_status, authenticity_status
       FROM evidence_reviews
       WHERE evidence_id = e.id
       ORDER BY created_at DESC, id DESC
       LIMIT 1
     ) er ON true
     WHERE e.assessment_id = $1`,
    [assessmentId]
  );

  // Reconciliation records & Anti-gaming flags for contradiction and denominator detection
  const reconRes = await query(
    `SELECT rr.metric_code, rr.reconciliation_status, rr.evidence_id, eml.metric_full_code
     FROM reconciliation_records rr
     LEFT JOIN evidence_metric_links eml ON eml.evidence_id = rr.evidence_id
     WHERE rr.assessment_id = $1`,
    [assessmentId]
  );

  const antiGamingFlagsRes = await query(`SELECT * FROM anti_gaming_flags WHERE assessment_id = $1`, [assessmentId]);

  let safeguardSummary: SafeguardGateSummary | undefined;
  const cycleStateMap = new Map<string, any>();
  let activeCycleId: string | null = null;
  const continuityStateCounts: Record<string, number> = {};
  const excludedFromDenominatorMetrics: string[] = [];

  if (!isEcri) {
    try {
      safeguardSummary = await evaluateSafeguardGates(assessmentId);
    } catch {
      safeguardSummary = undefined;
    }
    try {
      const cycleRes = await query(
        `SELECT id FROM arii_assessment_cycles
         WHERE assessment_id = $1
         ORDER BY cycle_number DESC, created_at DESC LIMIT 1`,
        [assessmentId]
      );
      activeCycleId = cycleRes.rows[0]?.id ?? null;
      if (activeCycleId) {
        const cmsRes = await query(
          `SELECT metric_code, continuity_state, prior_score, current_score, plateau_classification, ceiling_validated, durability_verified
           FROM arii_cycle_metric_states WHERE cycle_id = $1`,
          [activeCycleId]
        );
        for (const cms of cmsRes.rows) {
          cycleStateMap.set(cms.metric_code, cms);
          continuityStateCounts[cms.continuity_state] = (continuityStateCounts[cms.continuity_state] || 0) + 1;
        }
      }
    } catch {
      // Table may not be seeded on isolated unit tests
    }
  }

  const contradictoryMetricSet = new Set<string>();
  const unvalidatedDenominatorMetricSet = new Set<string>();
  let hasAssessmentContradiction = false;

  for (const r of reconRes.rows) {
    if (r.reconciliation_status === 'POTENTIAL_MISMATCH' || r.reconciliation_status === 'UNRECONCILED') {
      hasAssessmentContradiction = true;
      if (r.metric_code && r.metric_code !== 'UNMAPPED') contradictoryMetricSet.add(r.metric_code);
      if (r.metric_full_code) contradictoryMetricSet.add(r.metric_full_code);
    }
  }

  for (const f of antiGamingFlagsRes.rows) {
    if (f.rule_code === 'AG-CONTRADICTION' || f.rule_code === 'AG10') {
      hasAssessmentContradiction = true;
      if (f.metric_full_code && f.metric_full_code !== 'UNMAPPED') contradictoryMetricSet.add(f.metric_full_code);
    }
    if (f.rule_code === 'AG-DENOMINATOR') {
      if (f.metric_full_code && f.metric_full_code !== 'UNMAPPED') unvalidatedDenominatorMetricSet.add(f.metric_full_code);
    }
  }

  // Assessment-wide duplicate file hash detection
  const allAssessmentHashes = evidenceItems.map((e: any) => e.file_hash).filter(Boolean);
  const hashCounts: Record<string, number> = {};
  for (const h of allAssessmentHashes) {
    hashCounts[h] = (hashCounts[h] || 0) + 1;
  }
  const duplicateHashSet = new Set(Object.keys(hashCounts).filter(h => hashCounts[h] > 1));
  const hasAssessmentDuplicate = duplicateHashSet.size > 0;

  const domainEvidenceMap: Record<string, any[]> = {};
  for (const d of domainsRes.rows) {
    domainEvidenceMap[d.code] = [];
  }
  for (const row of linksRes.rows) {
    const domainCode = row.metric_full_code.split('-')[0];
    if (domainEvidenceMap[domainCode]) {
      domainEvidenceMap[domainCode].push(row);
    }
  }

  // Evidence without an explicit metric mapping must remain unassigned until mapped

  const metricResults: Record<string, any> = {};
  const domainMetricScores: Record<string, number[]> = {};
  const allGuardFlags: string[] = [];
  const heldMetrics: string[] = [];
  let isProvisional = false;

  // 4. Score Each Metric (Methodology Specific Formula & Server-Side Guardrails)
  for (const m of metricsRes.rows) {
    const sm = scoreMap[m.full_code];
    let score: number | null = null;
    let isNa = false;
    let maturity: number | null = null;
    let effectiveMaturity: number | null = null;
    let implementation: number | null = null;
    let outcomes: number | null = null;

    // Resolve evidence linked to this metric
    const mLinks = linksRes.rows.filter((l: any) => l.metric_full_code === m.full_code);

    const hasItems = mLinks.length > 0;
    const mHashes = mLinks.map((l: any) => l.file_hash).filter(Boolean);
    const hasDuplicateHash = new Set(mHashes).size < mHashes.length || mHashes.some(h => duplicateHashSet.has(h));
    const mOrigins = new Set(mLinks.map((l: any) => l.source_origin || l.evidence_id).filter(Boolean));
    const distinctMHashes = new Set(mHashes);
    const hasIndependentCorroboration = mOrigins.size >= 2 && distinctMHashes.size >= 2 && !hasDuplicateHash;
    const hasDatedOperatingExample = mLinks.some((l: any) =>
      ['E2', 'E3', 'E4'].includes(l.reviewed_level || l.evidence_level) &&
      l.temporal_validity_status !== 'expired'
    );
    const policyOnly = hasItems && mLinks.every((l: any) =>
      (l.reviewed_level === 'E1' || l.evidence_level === 'E1')
    );
    const narrativeOnly = !hasItems || (!!sm?.evidence_text && mLinks.length === 0);
    const evidenceIsCurrent = hasItems ? mLinks.every((l: any) => l.temporal_validity_status !== 'expired') : true;
    const hasConflictingDates = mLinks.some((l: any) =>
      l.temporal_validity_status === 'invalid' || l.authenticity_status === 'conflicting_dates'
    );
    const outcomeClaimed = !!(m.has_outcome && sm?.outcomes !== null && sm?.outcomes !== undefined && Number(sm.outcomes) > 0);
    const outcomeEvidencePresent = mLinks.some((l: any) =>
      ['E3', 'E4'].includes(l.reviewed_level || l.evidence_level)
    );
    const denominatorValidated = sm?.denominator_validated !== false && !unvalidatedDenominatorMetricSet.has(m.full_code);
    const metricContradiction = sm?.has_contradiction === true || sm?.contradiction_flagged === true || contradictoryMetricSet.has(m.full_code) || hasConflictingDates;

    let bestLevel: 'E0' | 'E1' | 'E2' | 'E3' | 'E4' = 'E0';
    if (mLinks.some((l: any) => (l.reviewed_level || l.evidence_level) === 'E4')) bestLevel = 'E4';
    else if (mLinks.some((l: any) => (l.reviewed_level || l.evidence_level) === 'E3')) bestLevel = 'E3';
    else if (mLinks.some((l: any) => (l.reviewed_level || l.evidence_level) === 'E2')) bestLevel = 'E2';
    else if (mLinks.some((l: any) => (l.reviewed_level || l.evidence_level) === 'E1')) bestLevel = 'E1';

    const guardDecision = assessEvidenceGuard({
      evidenceLevel: bestLevel,
      hasDatedOperatingExample,
      hasIndependentCorroboration,
      outcomeClaimed,
      outcomeEvidencePresent,
      denominatorValidated,
      highStakesClaim: false,
      materialContradiction: metricContradiction,
      evidenceIsCurrent,
      policyOnly,
      narrativeOnly,
      isDuplicate: hasDuplicateHash,
      isDoubleCounted: false,
      hasConflictingDates,
    });

    if (sm) {
      isNa = !!sm.is_na;
      if (isNa && (!sm.rationale || !sm.rationale.trim())) {
        guardDecision.flags.push('MISSING_EVIDENCE_NOT_NA');
      }

      maturity = sm.maturity !== undefined && sm.maturity !== null ? Number(sm.maturity) : null;
      implementation = sm.implementation !== undefined && sm.implementation !== null ? Number(sm.implementation) : null;
      outcomes = sm.outcomes !== undefined && sm.outcomes !== null ? Number(sm.outcomes) : null;
    }

    const cycleStateRow = cycleStateMap.get(m.full_code);
    const continuityState = (cycleStateRow?.continuity_state as ContinuityState | undefined) ?? null;
    const continuityExcluded = Boolean(continuityState && EXCLUDED_CONTINUITY_STATES.has(continuityState));
    if (continuityExcluded) {
      excludedFromDenominatorMetrics.push(m.full_code);
    }

    const explicitGate06Fail = Boolean(
      safeguardSummary?.gates?.some((g) => g.gateId === 'GATE-06' && g.result === 'FAIL' && g.source === 'REVIEWER_EXPLICIT')
    );

    if (sm && !continuityExcluded && !isNa && maturity !== null) {
      // Enforce evidence guard by default unless explicitly disabled
      const shouldEnforceGuard = options.enforceEvidenceGuard !== false;
      const isHeld = guardDecision.status === 'held_contradiction' || explicitGate06Fail;

      if (isHeld && shouldEnforceGuard) {
        // Held metric: exclude from applicable score calculation
        score = null;
        effectiveMaturity = null;
      } else {
        const activeMaturity = shouldEnforceGuard
          ? Math.min(maturity, guardDecision.maximumPermittedMaturity)
          : maturity;
        effectiveMaturity = activeMaturity;

        if (isEcri) {
          score = calculateEcriMetricPerformance({
            maturity: activeMaturity,
            implementation,
            outcome: outcomes,
            hasOutcome: !!m.has_outcome,
          });
        } else {
          // ARUI Canonical P0-3 Metric Calculation
          const mat = Math.max(0, Math.min(5, activeMaturity));
          const imp = implementation !== null ? Math.max(0, Math.min(5, implementation)) : mat;
          if (m.has_outcome && outcomes !== null && outcomes !== undefined) {
            const outVal = Number(outcomes);
            const outNorm = outVal > 5 ? outVal / 20.0 : Math.max(0, Math.min(5, outVal));
            score = Math.round(((100 * (0.45 * mat + 0.30 * imp + 0.25 * outNorm)) / 5) * 100) / 100;
          } else {
            score = Math.round(((100 * (0.60 * mat + 0.40 * imp)) / 5) * 100) / 100;
          }
        }
      }
    }

    const isHeldMetric = guardDecision.status === 'held_contradiction' || explicitGate06Fail;
    if (isHeldMetric) {
      heldMetrics.push(m.full_code);
      isProvisional = true;
    }
    if (guardDecision.flags.includes('OUTCOME_DENOMINATOR_UNVALIDATED')) {
      isProvisional = true;
    }
    allGuardFlags.push(...guardDecision.flags);

    metricResults[m.full_code] = {
      metricCode: m.full_code,
      domainCode: m.domain_code,
      name: m.name,
      maturity,
      effectiveMaturity,
      defensibleMaturity: guardDecision.maximumPermittedMaturity,
      implementation,
      outcomes,
      isNa: isNa || continuityExcluded,
      continuityState,
      continuityExcluded,
      plateauClassification: cycleStateRow?.plateau_classification ?? null,
      ceilingValidated: Boolean(cycleStateRow?.ceiling_validated),
      isHeld: isHeldMetric,
      heldReason: isHeldMetric
        ? (explicitGate06Fail ? 'Suspended pending GATE-06 evidence integrity investigation' : (guardDecision.reason.join('; ') || 'Held due to material contradiction'))
        : null,
      score,
      rationale: sm?.rationale || null,
      evidenceGuard: guardDecision,
    };

    if (!domainMetricScores[m.domain_code]) {
      domainMetricScores[m.domain_code] = [];
    }
    if (score !== null) {
      domainMetricScores[m.domain_code].push(score);
    }
  }

  // 5. Compute Domain Results. Maturity and performance remain separate constructs.
  const domainResults: Record<string, any> = {};
  const contextResults: Record<string, any> = {};
  let weightedSum = 0;
  let totalWeightAssessed = 0;
  let assessedDomainsCount = 0;

  for (const d of domainsRes.rows) {
    const domainMetrics = metricsRes.rows.filter((m: any) => m.domain_code === d.code);
    const scored = domainMetrics.map((m: any) => ({ m, r: metricResults[m.full_code] }))
      .filter(({ r }: any) => r && r.score !== null && !r.isNa);
    const assessed = scored.length > 0;
    if (assessed) assessedDomainsCount++;

    const domainScore = calculateWeightedMean(scored.map(({ m, r }: any) => ({ value: Number(r.score), weight: Number(m.weight || 1) })));
    const rawCurrentMaturity = calculateWeightedMean(scored
      .filter(({ r }: any) => r.maturity !== null)
      .map(({ m, r }: any) => ({ value: Number(r.maturity), weight: Number(m.weight || 1) })));
    const currentMaturity = calculateWeightedMean(scored
      .filter(({ r }: any) => (r.effectiveMaturity ?? r.maturity) !== null)
      .map(({ m, r }: any) => ({ value: Number(r.effectiveMaturity ?? r.maturity), weight: Number(m.weight || 1) })));

    let requiredMaturity = 3;
    if (isEcri) {
      requiredMaturity = ECRI_REQUIRED_MATURITY_TARGETS[d.code] ?? 3;
    } else {
      // Dynamic Context Calibration for ARUI
      let baseTarget = 3.0;
      if (researchDelta >= 0.25 && (d.code === 'D10' || d.code === 'D01')) {
        baseTarget += researchDelta;
      }
      if (discExposureDelta >= 0.25 && (d.code === 'D02' || d.code === 'D07')) {
        baseTarget += discExposureDelta;
      }
      const rawTarget = Math.round(baseTarget + baseContextShift);
      requiredMaturity = Math.max(1, Math.min(5, rawTarget));
    }

    const transformationDistance = currentMaturity !== null ? Math.round((requiredMaturity - currentMaturity) * 10) / 10 : null;

    const linkedDomainEv = domainEvidenceMap[d.code] || [];
    const reviewedDomainEv = linkedDomainEv.filter((e) =>
      (e.status === 'REVIEWED' || e.status === 'CORROBORATED') &&
      e.temporal_validity_status !== 'expired' && e.temporal_validity_status !== 'invalid'
    );
    const e2PlusCount = reviewedDomainEv.filter((e) => ['E2', 'E3', 'E4'].includes(e.reviewed_level || 'E2')).length;
    const distinctOrigins = new Set(reviewedDomainEv.map((e) => e.source_origin || e.evidence_id || e.id)).size;
    let domainConfidence: 'unverified' | 'preliminary' | 'corroborated' = 'unverified';
    if (e2PlusCount >= 2 && distinctOrigins >= 2) domainConfidence = 'corroborated';
    else if (reviewedDomainEv.length >= 1 || linkedDomainEv.length >= 1) domainConfidence = 'preliminary';

    const matLabel = ECRI_MATURITY_LABELS[Math.round(currentMaturity ?? 0)] || null;
    const reqLabel = ECRI_MATURITY_LABELS[requiredMaturity] || `Level ${requiredMaturity}`;

    domainResults[d.code] = {
      code: d.code, name: d.name, assessed, domainScore, currentMaturity,
      rawMaturity: rawCurrentMaturity,
      currentMaturityLabel: currentMaturity === null ? null : matLabel,
      requiredMaturity, requiredMaturityLabel: reqLabel,
      transformationDistance, evidenceConfidence: domainConfidence,
      metricsAssessedCount: scored.length, totalMetricsCount: domainMetrics.length,
      metricWeightsUsed: scored.reduce((sum: number, { m }: any) => sum + Number(m.weight || 1), 0),
    };
    contextResults[d.code] = { domainCode: d.code, requiredMaturity, currentMaturity, transformationDistance };

    if (assessed && domainScore !== null) {
      const w = isEcri ? (ECRI_DIMENSION_WEIGHTS[d.code] ?? 0.09) : Number(d.provisional_weight || 1.0);
      weightedSum += domainScore * w;
      totalWeightAssessed += w;
    }
  }

  // 6. Cross-Domain Diagnostic Engine (Executes 25 rules / 413 links; strictly diagnostic, 0 score impact)
  const crossDomainFindings: any[] = [];
  let cdRulesQuery = `SELECT * FROM cross_domain_rules`;
  const cdParams: any[] = [];
  if (activeVersionId) {
    cdRulesQuery += ` WHERE methodology_version_id = $1`;
    cdParams.push(activeVersionId);
  }
  const cdRulesRes = await query(cdRulesQuery, cdParams);

  // Track triggered rules to avoid duplicate redundant findings
  const triggeredRuleMap = new Map<string, boolean>();

  for (const rule of cdRulesRes.rows) {
    const fromM = metricResults[rule.from_metric];
    const toM = metricResults[rule.to_metric];

    if (fromM && toM && fromM.score !== null && toM.score !== null) {
      const fromScore = fromM.score;
      const toScore = toM.score;
      const scoreGap = fromScore - toScore;
      const pairKey = `${rule.rule_id}-${rule.from_metric}-${rule.to_metric}`;

      // Rule Category 1: Contradiction Alert (High advance score with weak foundational capability)
      if (fromScore >= 70 && toScore <= 30 && !triggeredRuleMap.has(pairKey)) {
        triggeredRuleMap.set(pairKey, true);
        crossDomainFindings.push({
          ruleId: rule.rule_id,
          severity: 'CONTRADICTION',
          type: 'contradiction',
          fromMetric: rule.from_metric,
          toMetric: rule.to_metric,
          message: `Cross-domain contradiction (${rule.rule_id}): Advanced capability evaluated in ${rule.from_metric} (${fromScore}%) while foundational capability in ${rule.to_metric} is low (${toScore}%).`,
        });
      }
      // Rule Category 2: Dependency Gap (Upstream dependency lag)
      else if (scoreGap >= 40 && !triggeredRuleMap.has(pairKey)) {
        triggeredRuleMap.set(pairKey, true);
        crossDomainFindings.push({
          ruleId: rule.rule_id,
          severity: 'DEPENDENCY_GAP',
          type: 'dependency_gap',
          fromMetric: rule.from_metric,
          toMetric: rule.to_metric,
          message: `Cross-domain dependency gap (${rule.rule_id}): Downstream capability ${rule.from_metric} (${fromScore}%) exceeds foundational capability ${rule.to_metric} (${toScore}%) by ${Math.round(scoreGap)} points.`,
        });
      }
    }
  }

  // Also evaluate high-level domain contradictions (e.g., D01 high vs D03 low)
  const d01Score = domainResults['D01']?.domainScore;
  const d03Score = domainResults['D03']?.domainScore;
  if (typeof d01Score === 'number' && typeof d03Score === 'number') {
    if (d01Score >= 70 && d03Score <= 30 && !triggeredRuleMap.has('DOMAIN_D01_D03_CONTRADICTION')) {
      triggeredRuleMap.set('DOMAIN_D01_D03_CONTRADICTION', true);
      crossDomainFindings.push({
        ruleId: 'CD-DOMAIN-01',
        severity: 'CONTRADICTION',
        type: 'contradiction',
        fromMetric: 'D01',
        toMetric: 'D03',
        message: `Cross-domain contradiction: Advanced strategy capability in D01 (${d01Score}%) while operational practice in D03 is low (${d03Score}%).`,
      });
    }
  }

  // 7. Behavioural Anti-Gaming Detection Engine (AG01–AG10)
  const antiGamingFlags: any[] = [...antiGamingFlagsRes.rows];

  // Helper to record detected flag
  const addDetectedFlag = (code: string, severity: string, message: string) => {
    if (!antiGamingFlags.some((f) => f.rule_code === code)) {
      antiGamingFlags.push({
        assessment_id: assessmentId,
        rule_code: code,
        severity,
        message,
        is_resolved: false,
        created_at: '1970-01-01T00:00:00.000Z',
      });
    }
  };

  // AG01: Policy-only inflation (claims M>=4 with only E1 policy evidence and zero E2+ implementation evidence)
  for (const [domainCode, dRes] of Object.entries(domainResults)) {
    if (dRes.assessed && dRes.currentMaturity && dRes.currentMaturity >= 4) {
      const dEv = domainEvidenceMap[domainCode] || [];
      const hasE2Plus = dEv.some((e) => ['E2', 'E3', 'E4'].includes(e.reviewed_level));
      const hasOnlyE1 = dEv.length > 0 && dEv.every((e) => e.reviewed_level === 'E1');
      if (hasOnlyE1 && !hasE2Plus) {
        addDetectedFlag('AG01', 'WARNING', `Policy-only inflation (AG01): Domain ${domainCode} claims Level ${dRes.currentMaturity} maturity without operational implementation evidence (E2+).`);
      }
    }
  }

  // AG02: Self-authored corroboration (all submitted evidence items share single origin)
  if (evidenceItems.length >= 3) {
    const distinctOrigins = new Set(evidenceItems.map((e) => e.source_origin || e.uploader_id)).size;
    if (distinctOrigins === 1) {
      addDetectedFlag('AG02', 'WARNING', 'Self-authored corroboration (AG02): Multiple evidence artifacts originate from a single source origin without independent corroboration.');
    }
  }

  // AG03: Evidence recycling (1 artifact linked across >5 distinct domains)
  const artifactDomainCount = new Map<string, Set<string>>();
  for (const link of linksRes.rows) {
    const dCode = link.metric_full_code.split('-')[0];
    if (!artifactDomainCount.has(link.evidence_id)) {
      artifactDomainCount.set(link.evidence_id, new Set());
    }
    artifactDomainCount.get(link.evidence_id)!.add(dCode);
  }
  for (const [evId, dSet] of artifactDomainCount.entries()) {
    if (dSet.size > 5) {
      addDetectedFlag('AG03', 'WARNING', `Evidence recycling (AG03): Artifact ${evId.slice(0, 8)} linked across ${dSet.size} distinct domains without specialized substantiation.`);
    }
  }

  // AG05: Duplicate evidence / recycled narrative
  const hashCount = new Map<string, number>();
  for (const ev of evidenceItems) {
    if (ev.file_hash) {
      hashCount.set(ev.file_hash, (hashCount.get(ev.file_hash) || 0) + 1);
    }
  }
  for (const [hash, count] of hashCount.entries()) {
    if (count > 1) {
      addDetectedFlag('AG05', 'WARNING', `Duplicate evidence (AG05): Duplicate file content detected across ${count} distinct artifact submissions.`);
    }
  }

  // AG08: Expired / Outdated evidence (>24 months)
  const hasExpired = evidenceItems.some((e) => e.temporal_validity_status === 'expired');
  if (hasExpired) {
    addDetectedFlag('AG08', 'WARNING', 'Outdated evidence (AG08): One or more evidence artifacts fall outside the 24-month validity window.');
  }

  // AG09: Unsupported outcomes (O >= 4 with I <= 1)
  for (const [mCode, mRes] of Object.entries(metricResults)) {
    if (mRes.outcomes && mRes.outcomes >= 4 && (mRes.implementation === null || mRes.implementation <= 1)) {
      addDetectedFlag('AG09', 'WARNING', `Unsupported outcome (AG09): Metric ${mCode} claims high outcome (${mRes.outcomes}) without demonstrated operational implementation.`);
    }
  }

  // AG10: Contradiction suppression (severe contradiction without assessor notes)
  if (crossDomainFindings.some((f) => f.severity === 'CONTRADICTION')) {
    addDetectedFlag('AG10', 'WARNING', 'Contradiction suppression (AG10): Unresolved cross-domain contradiction detected across institutional capabilities.');
  }

  // Ensure assessment-level evidence flags are captured
  if (hasAssessmentDuplicate && !allGuardFlags.includes('DUPLICATE_SOURCE_DETECTED')) {
    allGuardFlags.push('DUPLICATE_SOURCE_DETECTED');
  }
  if (evidenceItems.some((e: any) => e.temporal_validity_status === 'expired') && !allGuardFlags.includes('EVIDENCE_STALE')) {
    allGuardFlags.push('EVIDENCE_STALE');
  }
  if (evidenceItems.some((e: any) => e.evidence_level === 'E1' || (e.description && e.description.toLowerCase().includes('policy_only'))) && !allGuardFlags.includes('POLICY_WITHOUT_OPERATING_PROOF')) {
    allGuardFlags.push('POLICY_WITHOUT_OPERATING_PROOF');
  }
  if (hasAssessmentContradiction) {
    if (!allGuardFlags.includes('MATERIAL_CONTRADICTION')) {
      allGuardFlags.push('MATERIAL_CONTRADICTION');
    }
    isProvisional = true;
  }

  // 8. Overall Score & Dynamic Required Maturity Calculation
  // Overall score is strictly withheld/null if:
  // 1) Partial assessment (not all 11 domains are assessed)
  // 2) Provisional assessment (held metrics, unresolved material contradictions, unvalidated outcome denominators, or review conditions flagged)
  const hasUnvalidatedDenominator = unvalidatedDenominatorMetricSet.size > 0 ||
    allGuardFlags.includes('OUTCOME_DENOMINATOR_UNVALIDATED') ||
    allGuardFlags.includes('AG-DENOMINATOR') ||
    antiGamingFlags.some((f: any) => f.rule_code === 'AG-DENOMINATOR' || f.rule_code === 'OUTCOME_DENOMINATOR_UNVALIDATED');

  if (hasUnvalidatedDenominator) {
    if (!allGuardFlags.includes('OUTCOME_DENOMINATOR_UNVALIDATED')) {
      allGuardFlags.push('OUTCOME_DENOMINATOR_UNVALIDATED');
    }
    isProvisional = true;
  }

  const hasExplicitCriticalSafeguardFail = Boolean(
    safeguardSummary?.gates?.some((g) => g.result === 'FAIL' && g.source === 'REVIEWER_EXPLICIT')
  );
  if (hasExplicitCriticalSafeguardFail && !allGuardFlags.includes('CRITICAL_SAFEGUARD_GATE_FAILURE')) {
    allGuardFlags.push('CRITICAL_SAFEGUARD_GATE_FAILURE');
  }

  const isProvisionalAssessment = Boolean(
    isProvisional ||
    heldMetrics.length > 0 ||
    hasAssessmentContradiction ||
    allGuardFlags.includes('MATERIAL_CONTRADICTION') ||
    hasUnvalidatedDenominator ||
    hasExplicitCriticalSafeguardFail
  );
  const isPartial = assessedDomainsCount < domainsRes.rows.length;
  const shouldWithholdOverall = isPartial || isProvisionalAssessment;

  const overallScore = (!shouldWithholdOverall && totalWeightAssessed > 0)
    ? Math.round((weightedSum / totalWeightAssessed) * 100) / 100
    : null;

  const assessedForMaturity = Object.values(domainResults).filter((d: any) => d.assessed && d.currentMaturity !== null);
  const overallCurrentMaturity = (!isPartial && assessedForMaturity.length > 0)
    ? Math.round((assessedForMaturity.reduce((sum: number, d: any) => sum + Number(d.currentMaturity), 0) / assessedForMaturity.length) * 10) / 10
    : null;

  // Required maturity is a separate declared target; it is never derived from the score.
  const applicableDomainRdValues = Object.values(domainResults)
    .filter((d: any) => (isPartial ? true : d.assessed) && d.requiredMaturity !== null)
    .map((d: any) => Number(d.requiredMaturity));
  const overallRequiredMaturity = applicableDomainRdValues.length > 0
    ? Math.round((applicableDomainRdValues.reduce((a, b) => a + b, 0) / applicableDomainRdValues.length) * 10) / 10
    : 3;

  const overallTransformationDistance = (!isPartial && overallCurrentMaturity !== null)
    ? Math.round((overallRequiredMaturity - overallCurrentMaturity) * 10) / 10
    : null;

  // 9. Dynamic Strengths and Vulnerabilities Generation from actual scores
  const assessedDomainEntries = Object.values(domainResults).filter((d: any) => d.assessed && d.domainScore !== null);
  assessedDomainEntries.sort((a: any, b: any) => (b.domainScore || 0) - (a.domainScore || 0));

  const strengths: any[] = [];
  const vulnerabilities: any[] = [];

  if (assessedDomainEntries.length > 0) {
    // Top performing domain(s)
    const top = assessedDomainEntries[0];
    strengths.push({
      title: `${top.name} (${top.code})`,
      body: `Demonstrates the highest evaluated capability baseline across assessed areas (${top.domainScore}% score, Level ${top.currentMaturity} maturity).`,
      between: [top.code],
    });

    if (assessedDomainEntries.length > 1) {
      const secondTop = assessedDomainEntries[1];
      if ((secondTop.domainScore || 0) >= 50) {
        strengths.push({
          title: `${secondTop.name} (${secondTop.code})`,
          body: `Shows structured operational capability with established baseline practices (${secondTop.domainScore}% score).`,
          between: [secondTop.code],
        });
      }
    }

    // Lowest performing domain(s)
    const lowest = assessedDomainEntries[assessedDomainEntries.length - 1];
    if (lowest.code !== top.code) {
      vulnerabilities.push({
        title: `${lowest.name} (${lowest.code})`,
        body: `Represents a key transformation gap where current maturity (Level ${lowest.currentMaturity}) lags required maturity (Level ${lowest.requiredMaturity}, distance: +${lowest.transformationDistance}).`,
        between: [lowest.code],
      });
    }
  }

  const uniqueFlags = [...new Set([...allGuardFlags, ...antiGamingFlags.map((f: any) => f.rule_code)])];
  const allReviewed = evidenceItems.filter((e) =>
    (e.status === 'REVIEWED' || e.status === 'CORROBORATED') &&
    e.temporal_validity_status !== 'expired' && e.temporal_validity_status !== 'invalid'
  );
  const totalE2Plus = allReviewed.filter((e) => ['E2', 'E3', 'E4'].includes(e.reviewed_level || 'E2')).length;
  const totalOrigins = new Set(allReviewed.map((e) => e.source_origin || e.id)).size;

  let overallEvidenceConfidence: 'low' | 'limited' | 'moderate' | 'strong' | 'independent' = 'low';
  if (allReviewed.some((e) => e.reviewed_level === 'E4')) {
    overallEvidenceConfidence = 'independent';
  } else if (totalE2Plus >= 4 && totalOrigins >= 3) {
    overallEvidenceConfidence = 'strong';
  } else if (totalE2Plus >= 2 && totalOrigins >= 2) {
    overallEvidenceConfidence = 'moderate';
  } else if (evidenceItems.length > 0) {
    overallEvidenceConfidence = 'limited';
  }

  return {
    overallScore,
    isPartial,
    assessedDomainsCount,
    totalDomainsCount: domainsRes.rows.length,
    overallCurrentMaturity,
    overallRequiredMaturity,
    overallTransformationDistance,
    domainResults,
    metricResults,
    contextResults,
    crossDomainFindings,
    antiGamingFlags,
    strengths,
    vulnerabilities,
    contradictions: crossDomainFindings.filter((f) => f.type === 'contradiction' || f.severity === 'CONTRADICTION'),
    overallEvidenceConfidence,
    flags: uniqueFlags,
    isProvisional: isProvisionalAssessment,
    heldMetrics,
    evidenceCutoffAt: new Date().toISOString(),
    safeguardSummary,
    continuitySummary: !isEcri
      ? {
          activeCycleId,
          stateCounts: continuityStateCounts,
          excludedFromDenominatorMetrics,
        }
      : undefined,
  };
}
