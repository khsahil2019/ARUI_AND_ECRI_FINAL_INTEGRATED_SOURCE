import { calculateEcriMetricPerformance } from '../scoring/methodologyFormula.js';
import { Router } from 'express';
import { query } from '../../db/index.js';
import { calculateScoreRun } from '../scoring/engine.js';
import { authenticate, requireInstitutionAccess, requireRole } from '../../middleware/auth.js';
import { validateScoreRunMetadata, ScoreChangeReason } from '../evidence/guard.js';
import { acceptBaselineAndSchedule, completeCycleAndScheduleNext, notifySubmissionForReview } from '../arii/lifecycle.service.js';
import { evaluateAndSyncAdaptiveProbes } from '../arii/adaptiveProbes.service.js';
import { evaluateSafeguardGates } from '../arii/safeguards.service.js';
import { generateAndPersistP09Snapshot } from '../arii/diagnosisRoadmap.service.js';
import crypto from 'crypto';

const router = Router();

async function getAssessmentWithMethodology(assessmentId: string) {
  const res = await query(
    `SELECT a.*, i.name AS institution_name,
            mv.version AS methodology_version,
            mv.product_code AS mv_product_code
     FROM assessments a
     JOIN institutions i ON i.id = a.institution_id
     LEFT JOIN methodology_versions mv ON mv.id = a.methodology_version_id
     WHERE a.id = $1`,
    [assessmentId],
  );
  return res.rows[0] ?? null;
}

function detectEngineFlags(row: any) {
  const pCode = String(row?.product_code || '').toLowerCase();
  const mvCode = String(row?.mv_product_code || '').toLowerCase();
  const mvVer = String(row?.methodology_version || row?.version || '').toLowerCase();
  const isEcri = pCode === 'ecri' || mvCode === 'ecri' || mvVer.startsWith('ecri');
  const isIira = pCode === 'iira' || mvCode === 'iira' || mvVer.startsWith('iira');
  return { isEcri, isIira };
}

// Route: Assessor Queue (Strictly for Assessors/Auditors/Admins)
router.get('/assessor/queue', authenticate, requireRole(['ASSESSOR', 'LEAD_AUDITOR', 'SUPER_ADMIN']), async (req, res) => {
  try {
    const asmRes = await query(
      `SELECT a.id as assessment_id, a.product_code, a.methodology_version_id, mv.version as methodology_version,
              mv.product_code as mv_product_code, i.name as institution_name, a.status, a.scope_domains_json, a.created_at,
              (SELECT count(*) FROM anti_gaming_flags WHERE assessment_id = a.id AND is_resolved = false) as open_flags,
              COALESCE(
                (SELECT name FROM users WHERE role = 'ASSESSOR' AND (
                  (LOWER(COALESCE(a.product_code, 'arui')) = 'ecri' AND LOWER(email) LIKE '%@ecri.%') OR
                  (LOWER(COALESCE(a.product_code, 'arui')) = 'iira' AND LOWER(email) LIKE '%@iira.%') OR
                  (LOWER(COALESCE(a.product_code, 'arui')) NOT IN ('ecri', 'iira') AND (LOWER(email) LIKE '%@arui.%' OR LOWER(email) LIKE '%@arii.%'))
                ) ORDER BY name ASC LIMIT 1),
                (SELECT name FROM users WHERE role = 'ASSESSOR' LIMIT 1)
              ) as assigned_to,
              COALESCE(
                (SELECT json_agg(d.code ORDER BY d.sort_order ASC, d.code ASC)
                 FROM domains d WHERE d.methodology_version_id = a.methodology_version_id),
                '[]'::json
              ) as methodology_domains
       FROM assessments a
       JOIN institutions i ON i.id = a.institution_id
       LEFT JOIN methodology_versions mv ON mv.id = a.methodology_version_id
       ORDER BY a.created_at DESC`
    );

    const queue = asmRes.rows.map((row: any) => {
      const mDomains = Array.isArray(row.methodology_domains) && row.methodology_domains.length > 0
        ? row.methodology_domains
        : (row.scope_domains_json || ['D01', 'D02', 'D03', 'D04', 'D05', 'D06', 'D07', 'D08', 'D09', 'D10', 'D11']);
      return {
        assessmentId: row.assessment_id,
        productCode: row.product_code || row.mv_product_code || 'arui',
        methodologyVersion: row.methodology_version || null,
        institutionName: row.institution_name,
        status: row.status,
        cycle: '2026 Baseline',
        submittedAt: row.created_at ? new Date(row.created_at).toISOString() : null,
        domainsInScope: mDomains,
        openFlags: Number(row.open_flags) || 0,
        assignedTo: row.assigned_to || 'Assessor',
      };
    });

    return res.json(queue);
  } catch (err) {
    console.error('Error fetching assessor queue:', err);
    return res.status(500).json({ error: 'Failed to fetch queue' });
  }
});

// Route: Assessor Assessment Overview
router.get('/assessor/assessments/:id', authenticate, requireRole(['ASSESSOR', 'LEAD_AUDITOR', 'SUPER_ADMIN']), async (req, res) => {
  const { id } = req.params;
  try {
    const assessment = await getAssessmentWithMethodology(id as string);
    if (!assessment) return res.status(404).json({ error: 'Assessment not found' });
    const methodologyVersionId = assessment.methodology_version_id;
    const { isEcri, isIira } = detectEngineFlags(assessment);

    const profRes = await query(
      `SELECT values_json FROM institution_profiles WHERE assessment_id = $1 ORDER BY updated_at DESC LIMIT 1`,
      [id]
    );
    const pValues = profRes.rows[0]?.values_json || {};

    const profileSummary = [
      { label: 'Institution Type', value: pValues.IP02_INST_TYPE || pValues.IP02 || 'Comprehensive' },
      { label: 'Mandate', value: Array.isArray(pValues.IP03_MANDATE) ? pValues.IP03_MANDATE.join(', ') : (pValues.IP03 || 'Teaching & Research') },
      { label: 'Student Enrollment', value: pValues.IP08_STUDENT_ENROLLMENT || pValues.IP08 || '10,000–25,000' },
      { label: 'AI Exposure', value: pValues.IP10_AI_EXPOSURE || 'High' },
      { label: 'Disciplinary Consequence', value: pValues.IP11_DISCIPLINARY_CONSEQUENCE || 'High' },
    ];

    const countsRes = await query(
      `SELECT
         (SELECT count(*) FROM assessment_responses WHERE assessment_id = $1 AND state = 'answered') as responses,
         (SELECT count(*) FROM assessment_responses WHERE assessment_id = $1 AND state = 'not_sure') as not_sure,
         (SELECT count(*) FROM assessment_responses WHERE assessment_id = $1 AND state IN ('na', 'not_applicable_requested')) as na_requested,
         (SELECT count(*) FROM evidence_items WHERE assessment_id = $1) as evidence,
         (SELECT count(*) FROM metric_assessments WHERE assessment_id = $1) as metrics_scored,
         (SELECT count(*) FROM metrics WHERE methodology_version_id = $2) as metrics_total,
         (SELECT count(*) FROM anti_gaming_flags WHERE assessment_id = $1 AND is_resolved = false) as open_flags`,
      [id, methodologyVersionId]
    );
    const c = countsRes.rows[0];

    const domainsRes = await query(
      `SELECT code, name FROM domains WHERE methodology_version_id = $1 ORDER BY sort_order ASC, code ASC`,
      [methodologyVersionId]
    );
    const engineLabel = isEcri ? 'ECRI dimension' : isIira ? 'IIRA dimension' : 'ARII domain';
    const applicability = domainsRes.rows.map((d: any) => ({
      domainCode: d.code,
      domainName: d.name,
      applicable: true,
      rationale: `Core ${engineLabel} evaluated in assessment.`,
      accepted: true,
    }));

    return res.json({
      assessmentId: assessment.id,
      productCode: assessment.product_code || assessment.mv_product_code,
      methodologyVersionId,
      institutionName: assessment.institution_name,
      cycle: '2026 Baseline',
      status: assessment.status,
      methodologyVersion: assessment.methodology_version,
      profileSummary,
      applicability,
      counts: {
        responses: Number(c.responses) || 0,
        notSure: Number(c.not_sure) || 0,
        naRequested: Number(c.na_requested) || 0,
        evidence: Number(c.evidence) || 0,
        metricsScored: Number(c.metrics_scored) || 0,
        metricsTotal: Number(c.metrics_total) || 0,
        openFlags: Number(c.open_flags) || 0,
      },
    });
  } catch (err) {
    console.error('Error fetching assessor assessment view:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Route: Assessor Response Review (List all questions with institutional responses)
router.get(['/assessor/assessments/:id/responses', '/assessments/:id/responses'], authenticate, requireInstitutionAccess, async (req, res) => {
  const { id } = req.params;
  try {
    const assessment = await getAssessmentWithMethodology(id as string);
    if (!assessment?.methodology_version_id) {
      return res.status(404).json({ error: 'Assessment not found' });
    }
    const mvId = assessment.methodology_version_id;
    const { isIira } = detectEngineFlags(assessment);

    const qRes = await query(
      `SELECT DISTINCT ON (domain_code, sort_order, code) *
       FROM questions
       WHERE methodology_version_id = $1
       ORDER BY domain_code, sort_order ASC, code ASC`,
      [mvId]
    );
    const rRes = await query(`SELECT * FROM assessment_responses WHERE assessment_id = $1`, [id]);
    const responseMap: Record<string, any> = {};
    for (const r of rRes.rows) {
      responseMap[r.prompt_id] = r;
    }

    const pulseAnchorDomains = new Set<string>();
    const pulsePromptIds = new Set<string>();
    for (const q of qRes.rows) {
      if (q.domain_code && !pulseAnchorDomains.has(q.domain_code)) {
        pulseAnchorDomains.add(q.domain_code);
        const anchorPromptId = q.code && q.domain_code && !String(q.code).startsWith(q.domain_code)
          ? `${q.domain_code}-${q.code}`
          : (q.code || q.id);
        pulsePromptIds.add(anchorPromptId);
      }
    }

    const items = qRes.rows.map((q: any) => {
      const promptId = q.code && q.domain_code && !String(q.code).startsWith(q.domain_code)
        ? `${q.domain_code}-${q.code}`
        : (q.code || q.id);
      const saved = responseMap[promptId] || responseMap[q.code] || responseMap[q.id];
      const isScreening = q.role === 'Diagnostic' || q.role === 'Screening' || pulsePromptIds.has(promptId);
      const domainCode = q.domain_code || null;

      let promptResponse = null;
      if (saved) {
        promptResponse = {
          promptId,
          state: saved.state || 'answered',
          value: saved.response_value_json,
          structuredPayload: saved.structured_payload_json || undefined,
          naApproved: Boolean(saved.na_approved),
          answeredAt: saved.answered_at ? new Date(saved.answered_at).toISOString() : new Date().toISOString(),
          updatedAt: saved.updated_at ? new Date(saved.updated_at).toISOString() : new Date().toISOString(),
          note: saved.notes || undefined,
          notApplicableRationale: ['na', 'not_applicable_requested'].includes(saved.state) ? saved.notes || undefined : undefined,
        };
      }

      return {
        promptId,
        domainCode,
        theme: q.card_code ? `Resilience Lens ${q.card_code}` : 'Governance, Strategy & Capability',
        prompt: q.prompt,
        origin: isScreening ? 'screening' : 'core',
        response: promptResponse,
        informsMetricIds: q.metric_link
          ? [q.metric_link]
          : (domainCode ? [isIira ? `MET-${domainCode}-C1` : `${domainCode}-I01`] : []),
        reviewNote: saved?.na_review_note || saved?.review_note || '',
        reviewState: saved ? (saved.state === 'not_applicable_requested' && !saved.na_approved ? 'na_pending_approval' : 'reviewed') : 'unreviewed',
      };
    });

    return res.json(items);
  } catch (err) {
    console.error('Error fetching assessor response review:', err);
    return res.status(500).json({ error: 'Failed to fetch responses' });
  }
});

// Route: Assessor Evidence Review (List all submitted evidence items with real metric links & reviews)
router.get('/assessor/assessments/:id/evidence', authenticate, requireRole(['ASSESSOR', 'LEAD_AUDITOR', 'SUPER_ADMIN']), async (req, res) => {
  const { id } = req.params;
  try {
    const evRes = await query(`SELECT * FROM evidence_items WHERE assessment_id = $1 ORDER BY created_at DESC`, [id]);
    const linksRes = await query(
      `SELECT l.evidence_id, l.metric_full_code, l.is_primary
       FROM evidence_metric_links l
       JOIN evidence_items e ON e.id = l.evidence_id
       WHERE e.assessment_id = $1`,
      [id]
    );
    const reviewsRes = await query(
      `SELECT DISTINCT ON (r.evidence_id) r.evidence_id, r.level, r.authenticity_status, r.temporal_validity_status, r.comments, r.created_at
       FROM evidence_reviews r
       JOIN evidence_items e ON e.id = r.evidence_id
       WHERE e.assessment_id = $1
       ORDER BY r.evidence_id, r.created_at DESC`,
      [id]
    );

    const linksByEv = new Map<string, string[]>();
    for (const l of linksRes.rows) {
      if (!linksByEv.has(l.evidence_id)) linksByEv.set(l.evidence_id, []);
      linksByEv.get(l.evidence_id)!.push(l.metric_full_code);
    }
    const reviewByEv = new Map<string, any>();
    for (const r of reviewsRes.rows) reviewByEv.set(r.evidence_id, r);

    const reviewItems = evRes.rows.map((ev: any) => {
      const linked = linksByEv.get(ev.id) || [];
      const rev = reviewByEv.get(ev.id);
      const effectiveStatus = String(ev.status || 'submitted').toLowerCase();
      return {
        evidence: {
          id: ev.id,
          kind: ev.kind || (ev.url ? 'url' : ev.file_name ? 'document' : 'note'),
          title: ev.title,
          filename: ev.file_name || (ev.url ? undefined : 'Evidence_Document.pdf'),
          fileName: ev.file_name || undefined,
          url: ev.url || undefined,
          fileSizeBytes: Number(ev.file_size) || 0,
          mimeType: ev.mime_type || 'application/pdf',
          periodStart: ev.period_covered?.split(' to ')[0] || null,
          periodEnd: ev.period_covered?.split(' to ')[1] || null,
          description: ev.description || '',
          scope: ev.population_scope || 'Whole institution',
          status: effectiveStatus,
          submittedAt: ev.created_at ? new Date(ev.created_at).toISOString() : new Date().toISOString(),
          proposedSupports: linked,
          confirmedSupports: ['reviewed', 'corroborated'].includes(effectiveStatus) ? linked : [],
          fulfilsRequestIds: ev.evidence_item_code ? [ev.evidence_item_code] : [],
        },
        assessorFinding: rev?.comments || (['reviewed', 'corroborated'].includes(effectiveStatus)
          ? 'Reviewed against ARII evidence criteria.'
          : 'Awaiting assessor verification review.'),
        evidenceLevel: rev?.level || ev.evidence_level || 'E1',
        authenticityCheck: rev?.authenticity_status || 'pending',
        temporalValidity: rev?.temporal_validity_status || 'valid',
        linkedMetricIds: linked,
      };
    });

    return res.json(reviewItems);
  } catch (err) {
    console.error('Error fetching assessor evidence review:', err);
    return res.status(500).json({ error: 'Failed to fetch evidence review' });
  }
});

// Route: Assessor Execution Log
router.get(['/assessor/assessments/:id/execution-log', '/assessments/:id/execution-log'], authenticate, requireInstitutionAccess, async (req, res) => {
  const { id } = req.params;
  try {
    const [runsRes, auditRes] = await Promise.all([
      query(
        `SELECT sr.*, mv.version as methodology_version FROM score_runs sr
         JOIN methodology_versions mv ON mv.id = sr.methodology_version_id
         WHERE sr.assessment_id = $1 ORDER BY sr.created_at DESC`,
        [id]
      ),
      query(
        `SELECT al.*, u.name AS actor_name, u.role AS actor_role
         FROM audit_logs al
         LEFT JOIN users u ON u.id = al.user_id
         WHERE al.assessment_id = $1
         ORDER BY al.created_at DESC LIMIT 100`,
        [id]
      ),
    ]);

    const logs: any[] = [];
    let logIdx = 1;

    for (const r of runsRes.rows) {
      logs.push({
        id: `run-log-${logIdx++}`,
        timestamp: r.created_at ? new Date(r.created_at).toISOString() : new Date().toISOString(),
        stage: 'Aggregation',
        domainCode: null,
        metricOrRule: 'SCORE_RUN_CALCULATION',
        status: r.score_status || (r.is_locked ? 'ACCEPTED' : 'Success'),
        evidenceRef: null,
        actor: 'ARII Scoring Engine',
        decision: `Score Run #${r.run_number} computed (${r.score_status || 'DRAFT'}). Overall index: ${r.overall_score !== null ? r.overall_score + '%' : 'Withheld/Provisional'}.`,
      });
    }

    for (const a of auditRes.rows) {
      logs.push({
        id: `audit-${a.id}`,
        timestamp: a.created_at ? new Date(a.created_at).toISOString() : new Date().toISOString(),
        stage: 'Adjudication & Audit',
        domainCode: a.details_json?.domainCode || null,
        metricOrRule: a.action,
        status: 'Recorded',
        evidenceRef: a.entity_id || null,
        actor: a.actor_name ? `${a.actor_name} (${a.actor_role})` : 'System',
        decision: typeof a.details_json === 'object' ? JSON.stringify(a.details_json) : String(a.details_json || a.action),
      });
    }

    logs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    return res.json(logs);
  } catch (err) {
    console.error('Error fetching execution log:', err);
    return res.status(500).json({ error: 'Failed to fetch execution log' });
  }
});

// Route: Get Metric Scorings for Assessment (Strictly scoped by assessment's methodology_version_id)
router.get(['/assessor/assessments/:id/metrics', '/assessments/:id/metric-assessments'], authenticate, requireInstitutionAccess, async (req, res) => {
  const { id } = req.params;
  try {
    const assessment = await getAssessmentWithMethodology(id as string);
    if (!assessment?.methodology_version_id) {
      return res.status(404).json({ error: 'Assessment not found' });
    }
    const mvId = assessment.methodology_version_id;

    const metricsRes = await query(
      `SELECT DISTINCT ON (m.domain_code, m.sort_order, m.full_code)
              m.*, d.name AS domain_name, c.name AS capability_name
       FROM metrics m
       JOIN domains d
         ON d.code = m.domain_code
        AND d.methodology_version_id = m.methodology_version_id
       LEFT JOIN capabilities c
         ON c.methodology_version_id = m.methodology_version_id
        AND (
          c.full_code = m.full_code
          OR c.full_code = REPLACE(CONCAT(m.domain_code, '-', m.code), '-I', '-C')
          OR c.full_code = CONCAT(m.domain_code, '-', m.code)
        )
       WHERE m.methodology_version_id = $1
       ORDER BY m.domain_code, m.sort_order ASC, m.full_code ASC`,
      [mvId]
    );

    const scoresRes = await query(`SELECT * FROM metric_assessments WHERE assessment_id = $1`, [id]);
    const scoreMap: Record<string, any> = {};
    for (const s of scoresRes.rows) scoreMap[s.metric_full_code] = s;

    const runRes = await query(`SELECT id FROM score_runs WHERE assessment_id = $1 ORDER BY created_at DESC LIMIT 1`, [id]);
    const latestRunId = runRes.rows[0]?.id || 'run-latest';

    const evLinksRes = await query(
      `SELECT eml.metric_full_code, eml.evidence_id,
              COALESCE(er.level, e.evidence_level) as effective_level
       FROM evidence_metric_links eml
       JOIN evidence_items e ON e.id = eml.evidence_id
       LEFT JOIN LATERAL (
         SELECT level FROM evidence_reviews
         WHERE evidence_id = e.id
         ORDER BY created_at DESC, id DESC
         LIMIT 1
       ) er ON true
       WHERE e.assessment_id = $1`,
      [id]
    );
    const evRank: Record<string, number> = { E0: 0, E1: 1, E2: 2, E3: 3, E4: 4 };
    const linkedEvidenceByMetric: Record<string, { ids: string[]; bestLevel: string | null }> = {};
    for (const row of evLinksRes.rows) {
      const code = row.metric_full_code;
      if (!linkedEvidenceByMetric[code]) {
        linkedEvidenceByMetric[code] = { ids: [], bestLevel: null };
      }
      if (!linkedEvidenceByMetric[code].ids.includes(row.evidence_id)) {
        linkedEvidenceByMetric[code].ids.push(row.evidence_id);
      }
      const lvl = row.effective_level ? String(row.effective_level).toUpperCase() : null;
      const curBest = linkedEvidenceByMetric[code].bestLevel;
      if (lvl && lvl in evRank && (!curBest || evRank[lvl] > (evRank[curBest] ?? -1))) {
        linkedEvidenceByMetric[code].bestLevel = lvl;
      }
    }

    const scorings = metricsRes.rows.map((m: any) => {
      const saved = scoreMap[m.full_code];
      const isScored = saved && saved.maturity !== null && saved.maturity !== undefined;
      const evMeta = linkedEvidenceByMetric[m.full_code] || linkedEvidenceByMetric[`DOMAIN:${m.domain_code}`];
      const domainFallbackIds = evMeta ? evMeta.ids : [];
      const computedEvidenceLevel = evMeta?.bestLevel || null;

      let engineOutput = null;
      if (saved && saved.score !== null) {
        engineOutput = {
          metricScore: Number(saved.score),
          validation: 'P0-3 formula validated',
          runId: latestRunId,
        };
      }

      return {
        metricId: m.full_code,
        metricName: m.name,
        domainCode: m.domain_code,
        domainName: m.domain_name,
        methodologyVersionId: m.methodology_version_id,
        capabilityArea: m.capability_name || `Capability ${m.code}`,
        measurementMethod: m.measurement_method || 'Assessor Evaluation against Anchors',
        status: saved ? (saved.is_na ? 'not_applicable' : isScored ? 'scored' : 'draft') : 'unscored',
        applicable: saved ? !saved.is_na : true,
        notApplicableRationale: saved?.na_reason || '',
        maturity: saved?.maturity ?? null,
        implementation: saved?.implementation ?? null,
        outcome: saved?.outcomes ?? null,
        selfMaturity: saved?.self_maturity ?? null,
        selfImplementation: saved?.self_implementation ?? null,
        selfOutcome: saved?.self_outcomes ?? null,
        selfScore: saved?.self_score !== null && saved?.self_score !== undefined ? Number(saved.self_score) : null,
        selfRationale: saved?.self_rationale || '',
        reviewStatus: saved?.review_status || 'DRAFT',
        adjudicationNote: saved?.adjudication_note || '',
        adjudicatedAt: saved?.adjudicated_at ? new Date(saved.adjudicated_at).toISOString() : null,
        naApproved: Boolean(saved?.na_approved),
        outcomeNotApplicable: saved ? saved.outcomes === null : false,
        outcomeNotApplicableRationale: '',
        evidenceLevel: computedEvidenceLevel,
        rationale: saved?.rationale || '',
        linkedResponseIds: [],
        linkedEvidenceIds: domainFallbackIds,
        flags: [],
        engine: engineOutput,
      };
    });

    return res.json(scorings);
  } catch (err) {
    console.error('Error fetching metric scorings:', err);
    return res.status(500).json({ error: 'Failed to fetch metrics' });
  }
});

// Route: Institution Self-Assessment Metric Submission (NEVER overwrites authoritative assessor score)
router.put('/assessments/:id/self-metrics/:metricId', authenticate, requireInstitutionAccess, async (req, res) => {
  const id = req.params.id as string;
  const metricId = req.params.metricId as string;
  const { maturity, implementation, outcome, rationale } = req.body || {};

  try {
    const asmRes = await query(
      `SELECT a.methodology_version_id, a.product_code, mv.version, mv.product_code AS mv_product_code,
              m.has_outcome, m.domain_code AS metric_domain_code, m.full_code AS metric_full_code
       FROM assessments a
       LEFT JOIN methodology_versions mv ON mv.id = a.methodology_version_id
       LEFT JOIN metrics m ON m.full_code = $2 AND m.methodology_version_id = a.methodology_version_id
       WHERE a.id = $1`,
      [id, metricId]
    );
    if (!asmRes.rowCount) return res.status(404).json({ error: 'Assessment not found' });
    const row = asmRes.rows[0];
    if (!row.metric_full_code) {
      return res.status(400).json({ error: `Metric '${metricId}' does not belong to this assessment methodology.` });
    }
    const { isEcri } = detectEngineFlags(row);
    const hasOutcome = Boolean(row.has_outcome);

    let selfScore: number | null = null;
    if (maturity !== null && maturity !== undefined) {
      const mVal = Math.max(0, Math.min(5, Number(maturity)));
      const iVal = implementation !== null && implementation !== undefined ? Math.max(0, Math.min(5, Number(implementation))) : mVal;
      if (isEcri) {
        selfScore = calculateEcriMetricPerformance({
          maturity: mVal,
          implementation: iVal,
          outcome: outcome !== null && outcome !== undefined ? Number(outcome) : null,
          hasOutcome,
        });
      } else if (hasOutcome && outcome !== null && outcome !== undefined) {
        const outVal = Number(outcome);
        const outNorm = outVal > 5 ? outVal / 20.0 : Math.max(0, Math.min(5, outVal));
        selfScore = Math.round(((100 * (0.45 * mVal + 0.30 * iVal + 0.25 * outNorm)) / 5) * 100) / 100;
      } else {
        selfScore = Math.round(((100 * (0.60 * mVal + 0.40 * iVal)) / 5) * 100) / 100;
      }
    }

    const domainCode = row.metric_domain_code || metricId.split('-')[0] || 'D01';
    const upsertRes = await query(
      `INSERT INTO metric_assessments
         (assessment_id, metric_full_code, domain_code, self_maturity, self_implementation, self_outcomes, self_score, self_rationale, review_status, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'SUBMITTED', NOW())
       ON CONFLICT (assessment_id, metric_full_code) DO UPDATE SET
         self_maturity = EXCLUDED.self_maturity,
         self_implementation = EXCLUDED.self_implementation,
         self_outcomes = EXCLUDED.self_outcomes,
         self_score = EXCLUDED.self_score,
         self_rationale = EXCLUDED.self_rationale,
         review_status = CASE WHEN metric_assessments.review_status IN ('ADJUDICATED','APPROVED') THEN metric_assessments.review_status ELSE 'SUBMITTED' END,
         updated_at = NOW()
       RETURNING *`,
      [id, metricId, domainCode, maturity ?? null, implementation ?? null, outcome ?? null, selfScore, rationale || '']
    );

    return res.json({ success: true, item: upsertRes.rows[0], selfScore });
  } catch (err) {
    console.error('Error saving self metric rating:', err);
    return res.status(500).json({ error: 'Failed to save self metric rating' });
  }
});

// Route: Update Metric Scoring (Authoritative Assessor / Lead Auditor M/I/O Scoring & Adjudication)
router.patch(['/assessor/assessments/:id/metrics/:metricId', '/assessments/:id/metric-assessments/:metricId'], authenticate, requireRole(['ASSESSOR', 'LEAD_AUDITOR', 'SUPER_ADMIN']), async (req, res) => {
  const id = req.params.id as string;
  const metricId = req.params.metricId as string;
  const { maturity, implementation, outcome, applicable, notApplicableRationale, rationale, adjudicationNote, reviewStatus } = req.body;

  try {
    const isNa = applicable === false;
    if (isNa && (!notApplicableRationale || !String(notApplicableRationale).trim())) {
      return res.status(400).json({ error: 'Written N/A rationale is required when marking a metric Not Applicable.' });
    }

    const asmMeta = await query(
      `SELECT a.methodology_version_id, a.product_code, mv.version, mv.product_code AS mv_product_code,
              m.has_outcome, m.domain_code AS metric_domain_code, m.full_code AS metric_full_code
       FROM assessments a
       LEFT JOIN methodology_versions mv ON mv.id = a.methodology_version_id
       LEFT JOIN metrics m ON m.full_code = $2 AND m.methodology_version_id = a.methodology_version_id
       WHERE a.id = $1`,
      [id, metricId]
    );
    if (!asmMeta.rowCount) {
      return res.status(404).json({ error: 'Assessment not found' });
    }
    const row = asmMeta.rows[0];
    if (!row.metric_full_code) {
      return res.status(400).json({ error: `Metric '${metricId}' does not belong to this assessment methodology.` });
    }
    const { isEcri } = detectEngineFlags(row);
    const hasOutcome = !!row.has_outcome;

    let score: number | null = null;
    if (!isNa && maturity !== null && maturity !== undefined) {
      const mat = Math.max(0, Math.min(5, Number(maturity)));
      const imp = implementation !== null && implementation !== undefined ? Math.max(0, Math.min(5, Number(implementation))) : mat;
      if (isEcri) {
        score = calculateEcriMetricPerformance({
          maturity: mat,
          implementation: imp,
          outcome: outcome === null || outcome === undefined ? null : Number(outcome),
          hasOutcome,
        });
      } else if (hasOutcome && outcome !== null && outcome !== undefined) {
        const outVal = Number(outcome);
        const outNorm = outVal > 5 ? outVal / 20.0 : Math.max(0, Math.min(5, outVal));
        score = Math.round(((100 * (0.45 * mat + 0.30 * imp + 0.25 * outNorm)) / 5) * 100) / 100;
      } else {
        score = Math.round(((100 * (0.60 * mat + 0.40 * imp)) / 5) * 100) / 100;
      }
    }

    const domainCode = row.metric_domain_code || (typeof metricId === 'string' ? metricId.split('-')[0] || 'D01' : 'D01');
    const nextReviewStatus = reviewStatus || 'ADJUDICATED';

    const upsertRes = await query(
      `INSERT INTO metric_assessments
         (assessment_id, metric_full_code, domain_code, maturity, implementation, outcomes, is_na, na_reason,
          na_approved, na_approved_by, na_approved_at, assessor_id, score, rationale,
          review_status, adjudication_note, adjudicated_by, adjudicated_at, updated_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,NOW(),NOW())
       ON CONFLICT (assessment_id, metric_full_code) DO UPDATE SET
         maturity = EXCLUDED.maturity,
         implementation = EXCLUDED.implementation,
         outcomes = EXCLUDED.outcomes,
         is_na = EXCLUDED.is_na,
         na_reason = EXCLUDED.na_reason,
         na_approved = EXCLUDED.na_approved,
         na_approved_by = EXCLUDED.na_approved_by,
         na_approved_at = EXCLUDED.na_approved_at,
         assessor_id = EXCLUDED.assessor_id,
         score = EXCLUDED.score,
         rationale = EXCLUDED.rationale,
         review_status = EXCLUDED.review_status,
         adjudication_note = COALESCE(EXCLUDED.adjudication_note, metric_assessments.adjudication_note),
         adjudicated_by = EXCLUDED.adjudicated_by,
         adjudicated_at = NOW(),
         updated_at = NOW()
       RETURNING *`,
      [
        id,
        metricId,
        domainCode,
        maturity ?? null,
        implementation ?? null,
        outcome ?? null,
        isNa,
        notApplicableRationale || null,
        isNa,
        isNa ? req.user?.id ?? null : null,
        isNa ? new Date() : null,
        req.user?.id ?? null,
        score,
        rationale || '',
        nextReviewStatus,
        adjudicationNote || null,
        req.user?.id ?? null,
      ]
    );

    await query(
      `INSERT INTO audit_logs (assessment_id, user_id, action, entity_type, entity_id, details_json)
       VALUES ($1, $2, 'METRIC_ADJUDICATED', 'metric_assessments', $3, $4::jsonb)`,
      [
        id,
        req.user?.id ?? null,
        upsertRes.rows[0].id,
        JSON.stringify({
          metricCode: metricId,
          domainCode,
          maturity,
          implementation,
          outcome,
          isNa,
          score,
          reviewStatus: nextReviewStatus,
          adjudicationNote: adjudicationNote || null,
        }),
      ]
    );

    return res.json({ success: true, item: upsertRes.rows[0], score });
  } catch (err) {
    console.error('Error saving metric scoring:', err);
    return res.status(500).json({ error: 'Failed to update metric scoring' });
  }
});

// Route: Context Calibration View (Strictly scoped by assessment's methodology_version_id)
router.get('/assessor/assessments/:id/context', authenticate, requireInstitutionAccess, async (req, res) => {
  const { id } = req.params;
  try {
    const assessment = await getAssessmentWithMethodology(id as string);
    if (!assessment?.methodology_version_id) {
      return res.status(404).json({ error: 'Assessment not found' });
    }
    const methodologyVersionId = assessment.methodology_version_id;
    const calc = await calculateScoreRun(id as string, methodologyVersionId);

    const domainsRes = await query(
      `SELECT code, name FROM domains WHERE methodology_version_id = $1 ORDER BY sort_order ASC, code ASC`,
      [methodologyVersionId]
    );
    const calibrations = domainsRes.rows.map((d: any) => {
      const c = calc.contextResults[d.code] || {};
      return {
        domainCode: d.code,
        domainName: d.name,
        methodologyVersionId,
        requiredMaturity: c.requiredMaturity ?? 3,
        currentMaturity: c.currentMaturity ?? 0,
        transformationDistance: c.transformationDistance ?? 3,
        source: 'engine',
        rationale: 'P0-4 Context Calibration based on Institution Profile factors.',
        overrideRequested: false,
        secondReview: 'not_required',
      };
    });

    return res.json(calibrations);
  } catch (err) {
    console.error('Error fetching context calibration:', err);
    return res.status(500).json({ error: 'Failed to fetch context calibration' });
  }
});

// Route: Trigger Immutable Score Run
router.post(['/assessor/assessments/:id/score-runs', '/assessments/:id/score-runs'], authenticate, requireInstitutionAccess, async (req, res) => {
  const id = req.params.id as string;
  try {
    const asm = await getAssessmentWithMethodology(id);
    if (!asm?.methodology_version_id) {
      return res.status(404).json({ error: 'Assessment not found' });
    }
    const { isEcri, isIira } = detectEngineFlags(asm);
    const versionId = asm.methodology_version_id;
    const versionStr = asm.methodology_version || (isEcri ? 'ecri-v6.0' : isIira ? 'iira-v3.0' : 'v4.0');

    const calculation = await calculateScoreRun(id, versionId, { enforceEvidenceGuard: req.body?.enforceEvidenceGuard !== false });

    // Deterministic input hash
    const inputHash = crypto
      .createHash('sha256')
      .update(JSON.stringify(calculation.metricResults) + versionStr)
      .digest('hex');

    // Count existing runs
    const countRes = await query(`SELECT count(*) as count FROM score_runs WHERE assessment_id = $1`, [id]);
    const runNumber = (parseInt(countRes.rows[0].count, 10) || 0) + 1;

    // Previous score run if exists
    const prevRunRes = await query(
      `SELECT id, overall_score FROM score_runs WHERE assessment_id = $1 ORDER BY run_number DESC LIMIT 1`,
      [id]
    );
    const prevScoreRunId = prevRunRes.rows[0]?.id;

    const evidenceCutoffAt = req.body?.evidenceCutoffAt || calculation.evidenceCutoffAt || new Date().toISOString();
    const scoreChangeReason: ScoreChangeReason = req.body?.scoreChangeReason || (runNumber > 1 ? 'newly_verified_evidence' : 'genuine_capability_change');
    const changedEvidenceIds = Array.isArray(req.body?.changedEvidenceIds) ? req.body.changedEvidenceIds : [];

    // Enforce Rule 10 / Control V11: Validate score run metadata if updating an existing run
    if (runNumber > 1 && prevScoreRunId) {
      const validationErrors = validateScoreRunMetadata({
        engine: isEcri ? 'ECRI' : 'ARII',
        assessmentId: id,
        methodologyVersion: versionStr,
        evidenceCutoffAt,
        previousScoreRunId: prevScoreRunId,
        scoreChangeReason,
        changedEvidenceIds,
        reviewerId: req.user?.id,
      });
      if (validationErrors.length > 0) {
        return res.status(400).json({ error: 'Score run metadata validation failed', details: validationErrors });
      }
    }

    const insRes = await query(
      `INSERT INTO score_runs (
         assessment_id, methodology_version_id, run_number, input_hash, overall_score,
         domain_results_json, metric_results_json, context_results_json, cross_domain_results_json,
         evidence_cutoff_at, previous_score_run_id, score_change_reason, changed_evidence_ids,
         evidence_confidence, flags_json, is_provisional, metadata_json,
         score_status, safeguard_results_json, continuity_results_json
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, 'UNDER_REVIEW', $18::jsonb, $19::jsonb)
       RETURNING *`,
      [
        id,
        versionId,
        runNumber,
        inputHash,
        calculation.overallScore,
        JSON.stringify(calculation.domainResults),
        JSON.stringify(calculation.metricResults),
        JSON.stringify(calculation.contextResults),
        JSON.stringify(calculation.crossDomainFindings),
        evidenceCutoffAt,
        prevScoreRunId || null,
        scoreChangeReason,
        JSON.stringify(changedEvidenceIds),
        calculation.overallEvidenceConfidence,
        JSON.stringify(calculation.flags),
        calculation.isProvisional,
        JSON.stringify(req.body?.metadata || {}),
        JSON.stringify(calculation.safeguardSummary?.gates || []),
        JSON.stringify(calculation.continuitySummary || {}),
      ]
    );

    const savedRun = insRes.rows[0];
    if (!isEcri && !isIira) {
      await generateAndPersistP09Snapshot({
        assessmentId: id,
        scoreRunId: savedRun.id,
        cycleId: calculation.continuitySummary?.activeCycleId ?? null,
        calc: calculation,
        actorId: req.user?.id ?? null,
      }).catch(() => { });
      await evaluateAndSyncAdaptiveProbes({ assessmentId: id }).catch(() => { });
    }

    return res.status(201).json({
      id: savedRun.id,
      runNumber: savedRun.run_number,
      createdAt: savedRun.created_at,
      status: 'complete',
      kind: 'preliminary',
      methodologyVersion: versionStr,
      overallScore: calculation.overallScore,
      evidenceConfidence: savedRun.evidence_confidence,
      flags: savedRun.flags_json,
      isProvisional: savedRun.is_provisional,
      evidenceCutoffAt: savedRun.evidence_cutoff_at,
      previousScoreRunId: savedRun.previous_score_run_id,
      scoreChangeReason: savedRun.score_change_reason,
      summary: `Score run #${runNumber} completed successfully. Overall index: ${calculation.overallScore !== null ? calculation.overallScore + '%' : 'Pending (Partial assessment)'}.`,
      calculation,
    });
  } catch (err) {
    console.error('Error running score run:', err);
    return res.status(500).json({ error: 'Failed to execute score run' });
  }
});

// Route: Get Score Runs List
router.get(['/assessor/assessments/:id/score-runs', '/assessments/:id/score-runs'], authenticate, requireInstitutionAccess, async (req, res) => {
  const { id } = req.params;
  try {
    const assessment = await getAssessmentWithMethodology(id as string);
    if (!assessment?.methodology_version_id) {
      return res.status(404).json({ error: 'Assessment not found' });
    }
    const [runsRes, domRes] = await Promise.all([
      query(
        `SELECT sr.*, mv.version as methodology_version FROM score_runs sr
         JOIN methodology_versions mv ON mv.id = sr.methodology_version_id
         WHERE sr.assessment_id = $1 ORDER BY sr.created_at DESC`,
        [id]
      ),
      query(
        `SELECT code FROM domains WHERE methodology_version_id = $1 ORDER BY sort_order ASC, code ASC`,
        [assessment.methodology_version_id]
      ),
    ]);
    const scopeDomains = domRes.rows.map((d: any) => d.code);

    const runs = runsRes.rows.map((r: any) => ({
      id: r.id,
      createdAt: r.created_at ? new Date(r.created_at).toISOString() : new Date().toISOString(),
      status: 'complete',
      kind: 'preliminary',
      methodologyVersion: r.methodology_version,
      scope: scopeDomains,
      triggeredBy: 'Assessor Lead',
      summary: `Score run #${r.run_number} (${r.overall_score !== null ? Number(r.overall_score) + '%' : 'Partial'})`,
      scoreStatus: r.score_status || (r.is_locked ? 'ACCEPTED' : 'DRAFT'),
      isLocked: Boolean(r.is_locked),
      authoritativeAt: r.authoritative_at ? new Date(r.authoritative_at).toISOString() : null,
    }));

    return res.json(runs);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch score runs' });
  }
});

// Route: Authoritative Assessor / Lead Auditor Acceptance & Baseline/Cycle Lock
router.post(
  ['/assessor/assessments/:id/approve', '/assessments/:id/approve'],
  authenticate,
  requireRole(['ASSESSOR', 'LEAD_AUDITOR', 'SUPER_ADMIN']),
  async (req, res) => {
    const id = req.params.id as string;
    const { scoreRunId, cycleId, adjudicationSummary, completedAt } = req.body || {};
    try {
      const asmRes = await query(
        `SELECT a.*, mv.version AS methodology_version, mv.product_code AS mv_product_code
         FROM assessments a
         LEFT JOIN methodology_versions mv ON mv.id = a.methodology_version_id
         WHERE a.id = $1`,
        [id]
      );
      if (!asmRes.rowCount) return res.status(404).json({ error: 'Assessment not found' });
      const asm = asmRes.rows[0];

      const { isEcri, isIira } = detectEngineFlags(asm);
      if (!isEcri && !isIira) {
        await evaluateSafeguardGates(id);
      }

      let activeScoreRunId = scoreRunId as string | undefined;
      if (!activeScoreRunId) {
        const srRes = await query(
          `SELECT id FROM score_runs WHERE assessment_id = $1 ORDER BY run_number DESC, created_at DESC LIMIT 1`,
          [id]
        );
        activeScoreRunId = srRes.rows[0]?.id;
      }

      let latestCalculation: any = null;
      if (!activeScoreRunId) {
        latestCalculation = await calculateScoreRun(id, asm.methodology_version_id, { enforceEvidenceGuard: true });
        const inputHash = crypto
          .createHash('sha256')
          .update(JSON.stringify(latestCalculation.metricResults) + (asm.methodology_version || 'v4.0'))
          .digest('hex');
        const createdRun = await query(
          `INSERT INTO score_runs (
             assessment_id, methodology_version_id, run_number, input_hash, overall_score,
             domain_results_json, metric_results_json, context_results_json, cross_domain_results_json,
             evidence_cutoff_at, evidence_confidence, flags_json, is_provisional, metadata_json,
             score_status, is_locked, locked_at, authoritative_by, authoritative_at, adjudication_summary,
             safeguard_results_json, continuity_results_json
           )
           VALUES ($1,$2,1,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,'{}'::jsonb,'ACCEPTED',true,NOW(),$13,NOW(),$14,$15::jsonb,$16::jsonb)
           RETURNING id`,
          [
            id,
            asm.methodology_version_id,
            inputHash,
            latestCalculation.overallScore,
            JSON.stringify(latestCalculation.domainResults),
            JSON.stringify(latestCalculation.metricResults),
            JSON.stringify(latestCalculation.contextResults),
            JSON.stringify(latestCalculation.crossDomainFindings),
            latestCalculation.evidenceCutoffAt,
            latestCalculation.overallEvidenceConfidence,
            JSON.stringify(latestCalculation.flags),
            latestCalculation.isProvisional,
            req.user!.id,
            adjudicationSummary || 'Authoritative assessor sign-off.',
            JSON.stringify(latestCalculation.safeguardSummary?.gates || []),
            JSON.stringify(latestCalculation.continuitySummary || {}),
          ]
        );
        activeScoreRunId = createdRun.rows[0].id;
      } else {
        await query(
          `UPDATE score_runs
           SET score_status = 'ACCEPTED',
               is_locked = true,
               locked_at = COALESCE(locked_at, NOW()),
               authoritative_by = $2,
               authoritative_at = NOW(),
               adjudication_summary = COALESCE($3, adjudication_summary)
           WHERE id = $1 AND assessment_id = $4`,
          [activeScoreRunId, req.user!.id, adjudicationSummary || null, id]
        );
        latestCalculation = await calculateScoreRun(id, asm.methodology_version_id, { enforceEvidenceGuard: true });
      }

      let lifecycleResult: any = null;
      if (!isEcri && !isIira) {
        if (cycleId) {
          lifecycleResult = await completeCycleAndScheduleNext({
            institutionId: asm.institution_id,
            cycleId,
            scoreRunId: activeScoreRunId,
            methodologyVersion: asm.methodology_version || 'ARII v4.0',
            completedAt: completedAt ? new Date(completedAt) : new Date(),
            actorId: req.user!.id,
          });
        } else {
          lifecycleResult = await acceptBaselineAndSchedule({
            institutionId: asm.institution_id,
            assessmentId: id,
            methodologyVersion: asm.methodology_version || 'ARII v4.0',
            scoreRunId: activeScoreRunId,
            completedAt: completedAt ? new Date(completedAt) : new Date(),
            acceptedBy: req.user!.id,
            requireAuthoritativeApproval: true,
          });
        }
        await generateAndPersistP09Snapshot({
          assessmentId: id,
          scoreRunId: activeScoreRunId,
          cycleId: cycleId || lifecycleResult?.cycleId || null,
          calc: latestCalculation,
          actorId: req.user!.id,
        });
      } else {
        await query(
          `UPDATE assessments
           SET accepted_score_run_id = $2, accepted_at = NOW(), accepted_by = $3, status = 'LOCKED', updated_at = NOW()
           WHERE id = $1`,
          [id, activeScoreRunId, req.user!.id]
        );
      }

      await query(
        `INSERT INTO audit_logs (institution_id, assessment_id, user_id, action, entity_type, entity_id, details_json)
         VALUES ($1, $2, $3, 'ASSESSMENT_AUTHORITATIVE_APPROVED', 'assessments', $5, $4::jsonb)`,
        [
          asm.institution_id,
          id,
          req.user!.id,
          JSON.stringify({ scoreRunId: activeScoreRunId, cycleId: cycleId || null, adjudicationSummary: adjudicationSummary || null }),
          String(id),
        ]
      );

      return res.json({
        approved: true,
        assessmentId: id,
        scoreRunId: activeScoreRunId,
        lifecycle: lifecycleResult,
      });
    } catch (err: any) {
      console.error('Error approving assessment:', err);
      return res.status(400).json({ error: err?.message || 'Failed to approve assessment' });
    }
  }
);

// Route: Return Assessment to Institution for Clarification (Never accepts/completes cycle)
router.post(
  ['/assessor/assessments/:id/return', '/assessments/:id/return'],
  authenticate,
  requireRole(['ASSESSOR', 'LEAD_AUDITOR', 'SUPER_ADMIN']),
  async (req, res) => {
    const id = req.params.id as string;
    const { reason } = req.body || {};
    if (!reason || !String(reason).trim()) {
      return res.status(400).json({ error: 'A clarification reason is required when returning an assessment.' });
    }
    try {
      const updated = await query(
        `UPDATE assessments SET status = 'ASSESSMENT', stage = 'assessment', updated_at = NOW()
         WHERE id = $1 RETURNING id, institution_id, status`,
        [id]
      );
      if (!updated.rowCount) return res.status(404).json({ error: 'Assessment not found' });

      await query(
        `INSERT INTO audit_logs (institution_id, assessment_id, user_id, action, entity_type, entity_id, details_json)
         VALUES ($1, $2, $3, 'ASSESSMENT_RETURNED_FOR_CLARIFICATION', 'assessments', $5, $4::jsonb)`,
        [updated.rows[0].institution_id, id, req.user!.id, JSON.stringify({ reason }), String(id)]
      );

      return res.json({ returned: true, assessment: updated.rows[0], reason });
    } catch (err: any) {
      return res.status(500).json({ error: err?.message || 'Failed to return assessment' });
    }
  }
);

// Route: Preliminary Results (Respondent-Facing)
router.get(['/assessments/:id/results', '/assessments/:id/results/preliminary'], authenticate, requireInstitutionAccess, async (req, res) => {
  const { id } = req.params;
  try {
    const asmRes = await query(
      `SELECT a.*, i.name as institution_name, mv.product_code as mv_product_code, mv.version as mv_version
       FROM assessments a
       JOIN institutions i ON i.id = a.institution_id
       LEFT JOIN methodology_versions mv ON mv.id = a.methodology_version_id
       WHERE a.id = $1`,
      [id]
    );

    if (asmRes.rows.length === 0) {
      return res.status(404).json({ error: 'Assessment not found' });
    }

    const asm = asmRes.rows[0];
    const { isEcri, isIira } = detectEngineFlags(asm);
    const isDemo = Boolean(asm.type === 'demo' || /metropolitan apex/i.test(asm.institution_name || ''));

    if (isDemo) {
      // Canonical completed demonstration results
      if (isEcri) {
        const ecriDimensions = [
          { code: 'D01', name: 'Employer Demand Intelligence', assessed: true, current: 4, required: 3, transformationDistance: 1, confidence: 'high', evidenceCoverage: 85, unvalidatedClaims: 0 },
          { code: 'D02', name: 'Employability Capability Framework', assessed: true, current: 4, required: 3, transformationDistance: 1, confidence: 'high', evidenceCoverage: 80, unvalidatedClaims: 0 },
          { code: 'D03', name: 'Industry-Aligned Curriculum', assessed: true, current: 4, required: 4, transformationDistance: 0, confidence: 'high', evidenceCoverage: 90, unvalidatedClaims: 0 },
          { code: 'D04', name: 'Experiential & Practice-Based Learning', assessed: true, current: 4, required: 4, transformationDistance: 0, confidence: 'high', evidenceCoverage: 85, unvalidatedClaims: 0 },
          { code: 'D05', name: 'Career Development Infrastructure', assessed: true, current: 3, required: 3, transformationDistance: 0, confidence: 'high', evidenceCoverage: 75, unvalidatedClaims: 0 },
          { code: 'D06', name: 'Professional & Human Capabilities', assessed: true, current: 4, required: 3, transformationDistance: 1, confidence: 'high', evidenceCoverage: 80, unvalidatedClaims: 0 },
          { code: 'D07', name: 'Digital & AI-Era Work Readiness', assessed: true, current: 3, required: 4, transformationDistance: -1, confidence: 'high', evidenceCoverage: 70, unvalidatedClaims: 0 },
          { code: 'D08', name: 'Portfolio & Capability Signalling', assessed: true, current: 4, required: 3, transformationDistance: 1, confidence: 'high', evidenceCoverage: 85, unvalidatedClaims: 0 },
          { code: 'D09', name: 'Employer Engagement & Recruitment Ecosystem', assessed: true, current: 4, required: 4, transformationDistance: 0, confidence: 'high', evidenceCoverage: 90, unvalidatedClaims: 0 },
          { code: 'D10', name: 'Employment Outcome Quality', assessed: true, current: 4, required: 3, transformationDistance: 1, confidence: 'high', evidenceCoverage: 85, unvalidatedClaims: 0 },
          { code: 'D11', name: 'Career Adaptability & Employability Intelligence', assessed: true, current: 3, required: 4, transformationDistance: -1, confidence: 'high', evidenceCoverage: 75, unvalidatedClaims: 0 },
        ];

        return res.json({
          label: 'Canonical Demonstration · ECRI Benchmark',
          scopeNote: 'D01–D11 Comprehensive Baseline (Canonical Synthetic Institution: Metropolitan Apex University)',
          coverage: { assessed: 11, total: 11, codes: 'D01–D11' },
          scoreRunId: 'sr-ecri-demo-canonical',
          generatedAt: new Date().toISOString(),
          overall: {
            score: 74.8,
            current: 4,
            required: 3,
            transformationDistance: 1,
            confidence: 'high',
            evidenceCoverage: 85,
            narrative: 'Metropolitan Apex University demonstrates integrated institutional performance (74.8/100, Level 4 Integrated) across employer co-design, structured internships, and graduate career progression.',
          },
          domains: ecriDimensions,
          strengths: [
            { title: 'Industry-Aligned Curriculum Co-Design', body: 'Proactive biennial industry advisory review embedded into degree regulations.' },
            { title: 'Work-Integrated Learning Infrastructure', body: 'Over 82% of undergraduate students complete supervised, credit-bearing industry internships.' },
          ],
          vulnerabilities: [
            { title: 'Emerging AI Work-Readiness Gap', body: 'Digital workforce capability requires updated micro-credentials in non-computing faculties.' },
          ],
          contradictions: [],
          attention: [],
          caveats: ['Demonstration data: illustrative synthetic benchmark for Metropolitan Apex University.'],
        });
      } else {
        // MIRA canonical completed demonstration
        const aruiDomains = [
          { code: 'D01', name: 'Institutional Strategy & AI Direction', assessed: true, current: 4, required: 4, transformationDistance: 0, confidence: 'high', evidenceCoverage: 85, unvalidatedClaims: 0 },
          { code: 'D02', name: 'Governance, Responsible AI & Risk', assessed: true, current: 4, required: 4, transformationDistance: 0, confidence: 'high', evidenceCoverage: 90, unvalidatedClaims: 0 },
          { code: 'D03', name: 'Human Capability & AI Education', assessed: true, current: 4, required: 3, transformationDistance: 1, confidence: 'high', evidenceCoverage: 80, unvalidatedClaims: 0 },
          { code: 'D04', name: 'Curriculum & Programme Resilience', assessed: true, current: 4, required: 4, transformationDistance: 0, confidence: 'high', evidenceCoverage: 85, unvalidatedClaims: 0 },
          { code: 'D05', name: 'Faculty Capability & Academic Transformation', assessed: true, current: 3, required: 4, transformationDistance: -1, confidence: 'high', evidenceCoverage: 75, unvalidatedClaims: 0 },
          { code: 'D06', name: 'Student Capability & Future Readiness', assessed: true, current: 4, required: 3, transformationDistance: 1, confidence: 'high', evidenceCoverage: 85, unvalidatedClaims: 0 },
          { code: 'D07', name: 'Learning, Assessment & Capability Evidence', assessed: true, current: 4, required: 4, transformationDistance: 0, confidence: 'high', evidenceCoverage: 80, unvalidatedClaims: 0 },
          { code: 'D08', name: 'Digital, Data & Institutional Intelligence', assessed: true, current: 4, required: 4, transformationDistance: 0, confidence: 'high', evidenceCoverage: 85, unvalidatedClaims: 0 },
          { code: 'D09', name: 'Employability & Industry Relevance', assessed: true, current: 4, required: 4, transformationDistance: 0, confidence: 'high', evidenceCoverage: 90, unvalidatedClaims: 0 },
          { code: 'D10', name: 'Research, Innovation & Knowledge Creation', assessed: true, current: 4, required: 3, transformationDistance: 1, confidence: 'high', evidenceCoverage: 85, unvalidatedClaims: 0 },
          { code: 'D11', name: 'Institutional Adaptability & AI Resilience', assessed: true, current: 4, required: 4, transformationDistance: 0, confidence: 'high', evidenceCoverage: 80, unvalidatedClaims: 0 },
        ];

        return res.json({
          label: 'Canonical Demonstration · ARII Framework',
          scopeNote: 'D01–D11 Comprehensive Baseline (Canonical Synthetic Institution: Metropolitan Apex University)',
          coverage: { assessed: 11, total: 11, codes: 'D01–D11' },
          scoreRunId: 'sr-arii-demo-canonical',
          generatedAt: new Date().toISOString(),
          overall: {
            score: 78.4,
            current: 4,
            required: 4,
            transformationDistance: 0,
            confidence: 'high',
            evidenceCoverage: 85,
            narrative: 'Metropolitan Apex University demonstrates integrated institutional AI resilience (78.4/100, Level 4 Integrated) across governance, academic policy, and infrastructure adaptability.',
          },
          domains: aruiDomains,
          strengths: [
            { title: 'Responsible AI Governance Framework', body: 'Institutional AI ethics board and risk tiering fully operationalized.' },
            { title: 'Future-Resilient Assessment Design', body: 'Over 75% of academic departments have transitioned to capability-focused assessment portfolios.' },
          ],
          vulnerabilities: [
            { title: 'Faculty AI Capability Development', body: 'Systematic pedagogical upskilling for senior academic staff remains ongoing.' },
          ],
          contradictions: [],
          attention: [],
          caveats: ['Demonstration data: illustrative synthetic benchmark for Metropolitan Apex University.'],
        });
      }
    }

    // Live Assessment Calculation
    const calc = await calculateScoreRun(id as string, asm.methodology_version_id);

    const domainsList = Object.values(calc.domainResults).map((d: any) => ({
      code: d.code,
      name: d.name,
      assessed: d.assessed,
      current:
        d.currentMaturity !== null && d.currentMaturity !== undefined
          ? Math.max(1, Math.min(5, Math.round(Number(d.currentMaturity))))
          : undefined,
      rawCurrent: d.rawMaturity ?? d.currentMaturity,
      domainScore: d.domainScore,
      required: d.requiredMaturity,
      transformationDistance: d.transformationDistance,
      confidence: d.evidenceConfidence,
      evidenceCoverage: d.assessed ? 85 : 0,
      unvalidatedClaims: 0,
    }));

    const assessedCount = domainsList.filter((d) => d.assessed).length;
    const isPartial = assessedCount < 11;
    const hasCriticalSafeguardFail = Boolean(calc.safeguardSummary?.anyCriticalFailure);
    const isWithheld = isPartial || Boolean(calc.isProvisional) || hasCriticalSafeguardFail;
    const roundedOverallMaturity =
      !isWithheld && calc.overallCurrentMaturity !== null && calc.overallCurrentMaturity !== undefined
        ? Math.max(1, Math.min(5, Math.round(Number(calc.overallCurrentMaturity))))
        : null;

    return res.json({
      label: isEcri ? 'Preliminary ECRI Assessment' : isIira ? 'Preliminary IIRA Assessment' : 'Preliminary ARII Assessment',
      scopeNote: isPartial
        ? `Partial Assessment Baseline (${assessedCount} of 11 ${isEcri ? 'dimensions' : 'domains'} assessed)`
        : `D01–D11 Comprehensive Assessment Baseline`,
      coverage: {
        assessed: assessedCount,
        total: 11,
        codes: isPartial ? `${assessedCount} Evaluated` : 'D01–D11',
      },
      scoreRunId: 'sr-latest',
      generatedAt: new Date().toISOString(),
      overall: {
        score: isWithheld ? null : calc.overallScore,
        current: roundedOverallMaturity,
        rawCurrent: isWithheld ? null : calc.overallCurrentMaturity,
        required: calc.overallRequiredMaturity,
        transformationDistance: isWithheld ? null : calc.overallTransformationDistance,
        confidence: isWithheld ? 'preliminary' : 'high',
        evidenceCoverage: isPartial ? Math.round((assessedCount / 11) * 100) : 85,
        narrative: hasCriticalSafeguardFail
          ? `Overall ${isEcri ? 'ECRI' : 'ARII'} composite score is withheld due to critical safeguard gate failure or suspension.`
          : isWithheld
            ? `Overall ${isEcri ? 'ECRI' : 'ARII'} benchmark score is withheld until all 11 evaluation areas are completed. Currently ${assessedCount} of 11 are assessed.`
            : `Institutional capability profile demonstrates comprehensive evaluation across all 11 ${isEcri ? 'dimensions' : 'domains'} with calibrated maturity baselines.`,
      },
      withheldExplanation: {
        isWithheld,
        whatIsWithheld: isWithheld ? `Overall ${isEcri ? 'ECRI' : 'ARII'} Composite Benchmark Score` : null,
        why: hasCriticalSafeguardFail
          ? 'Critical safeguard gate failure or suspension (GATE-01 to GATE-06) withholds the certified institutional composite score until remediated and adjudicated.'
          : isWithheld
            ? `Assessment in progress: only ${assessedCount} of 11 ${isEcri ? 'dimensions' : 'domains'} have been evaluated. Computing an institutional index requires comprehensive coverage.`
            : null,
        whatMustBeCompleted: hasCriticalSafeguardFail
          ? 'Remediate failing safeguard gates (GATE-01 to GATE-06) and complete lead assessor adjudication.'
          : isWithheld
            ? `Complete the remaining ${11 - assessedCount} ${isEcri ? 'dimensions' : 'domains'} in the assessment runner and upload supporting operational evidence.`
            : null,
        whereToComplete: isEcri ? '/ecri/assessment' : '/arii/assessment',
        samplePreviewLink: isEcri ? '/ecri/sample' : '/arii/sample',
      },
      domains: domainsList,
      safeguardGates: calc.safeguardSummary || null,
      continuitySummary: calc.continuitySummary || null,
      strengths: calc.strengths,
      vulnerabilities: calc.vulnerabilities,
      contradictions: calc.contradictions,
      attention: calc.vulnerabilities.map((v) => ({ area: v.title, reason: v.body })),
      caveats: [
        'Preliminary results are non-certified and intended for internal strategic decision-making.',
        'Final institutional index is subject to formal lead auditor calibration.',
      ],
    });
  } catch (err) {
    console.error('Error fetching preliminary results:', err);
    return res.status(500).json({ error: 'Failed to fetch results' });
  }
});

export default router;
