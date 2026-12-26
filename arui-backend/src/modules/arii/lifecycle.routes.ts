import { Router } from 'express';
import { authenticate, requireInstitutionAccess, requireRole } from '../../middleware/auth.js';
import { query } from '../../db/index.js';
import { loadAriiRegistryJson } from './registryLoader.js';
import {
  acceptBaselineAndSchedule,
  completeCycleAndScheduleNext,
  createNextCycle,
  getLifecycleSchedulerHealth,
  runLifecycleScheduler,
  sendPendingLifecycleEmails,
} from './lifecycle.service.js';
import { evaluateAndSyncAdaptiveProbes, ALLOWED_ADAPTIVE_TRIGGERS, respondToAdaptiveProbe, verifyAdaptiveProbe } from './adaptiveProbes.service.js';
import { evaluateSafeguardGates, upsertSafeguardGateEvaluation } from './safeguards.service.js';
import { buildContinuityReport, recordMetricContinuityState } from './continuity.service.js';
import { generateAndPersistP09Snapshot, getLatestP09Snapshot, updateRoadmapItemStatus } from './diagnosisRoadmap.service.js';
import { calculateScoreRun } from '../scoring/engine.js';

const router = Router();
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const METRIC_CODE_RE = /^D(0[1-9]|1[0-1])-I\d{2}$/;

router.use(authenticate);

const PRIVILEGED_ROLES = new Set(['ASSESSOR', 'LEAD_AUDITOR', 'SUPER_ADMIN']);

type LifecycleScopeResult =
  | { ok: true; institutionId: string; assessmentId: string | null }
  | { ok: false; status: number; error: string };

function isPrivilegedRole(req: any): boolean {
  const role = String(req.user?.role || '').toUpperCase();
  return PRIVILEGED_ROLES.has(role);
}

function resolveInstitutionId(req: any): string | null {
  if (isPrivilegedRole(req)) {
    const requested = req.query?.institutionId || req.body?.institutionId;
    if (requested && typeof requested === 'string' && UUID_RE.test(requested)) {
      return requested;
    }
  }
  return req.user?.institutionId || null;
}

/**
 * Resolves the authorized institution scope for lifecycle queries.
 * Whenever assessmentId is provided, verifies its owning institution and rejects
 * cross-tenant access with HTTP 403 rather than silently falling back.
 */
async function resolveAuthorizedLifecycleScope(req: any): Promise<LifecycleScopeResult> {
  const rawAssessmentId = req.query?.assessmentId;
  const privileged = isPrivilegedRole(req);

  if (rawAssessmentId !== undefined && rawAssessmentId !== '') {
    if (typeof rawAssessmentId !== 'string' || !UUID_RE.test(rawAssessmentId.trim())) {
      return { ok: false, status: 400, error: 'Invalid assessmentId format' };
    }

    const assessmentId = rawAssessmentId.trim();
    const aRes = await query(`SELECT institution_id FROM assessments WHERE id = $1`, [assessmentId]);
    if (!aRes.rowCount) {
      return { ok: false, status: 404, error: 'Assessment not found' };
    }

    const assessmentInstitutionId = String(aRes.rows[0].institution_id);
    if (!privileged) {
      if (!req.user?.institutionId) {
        return { ok: false, status: 403, error: 'Institution access required' };
      }
      if (req.user.institutionId !== assessmentInstitutionId) {
        return { ok: false, status: 403, error: 'Forbidden: Cross-tenant access denied' };
      }
      return { ok: true, institutionId: req.user.institutionId, assessmentId };
    }

    const rawInstitutionId = req.query?.institutionId;
    if (rawInstitutionId !== undefined && rawInstitutionId !== '') {
      if (typeof rawInstitutionId !== 'string' || !UUID_RE.test(rawInstitutionId.trim())) {
        return { ok: false, status: 400, error: 'Invalid institutionId format' };
      }
      if (rawInstitutionId.trim() !== assessmentInstitutionId) {
        return {
          ok: false,
          status: 403,
          error: 'Forbidden: Assessment does not belong to specified institution',
        };
      }
    }

    return { ok: true, institutionId: assessmentInstitutionId, assessmentId };
  }

  const instId = resolveInstitutionId(req);
  if (!instId) {
    return { ok: false, status: 403, error: 'Institution access required' };
  }

  return { ok: true, institutionId: instId, assessmentId: null };
}

router.get('/health/scheduler', async (_req, res) => {
  try {
    const health = await getLifecycleSchedulerHealth();
    res.json({ status: 'ok', scheduler: health });
  } catch (err: any) {
    res.status(500).json({ error: err?.message || 'Failed to read scheduler health' });
  }
});

router.post(
  '/scheduler/run',
  requireRole(['ASSESSOR', 'LEAD_AUDITOR', 'SUPER_ADMIN']),
  async (req: any, res) => {
    try {
      const now = req.body?.now ? new Date(req.body.now) : new Date();
      if (Number.isNaN(now.getTime())) {
        return res.status(400).json({ error: 'Invalid synthetic clock timestamp' });
      }
      const tick = await runLifecycleScheduler(now);
      const email = req.body?.flushEmails ? await sendPendingLifecycleEmails() : { skipped: true, reason: 'flushEmails not requested' };
      return res.json({ tick, email });
    } catch (err: any) {
      return res.status(500).json({ error: err?.message || 'Failed to execute scheduler tick' });
    }
  }
);

router.get('/cycles', async (req: any, res) => {
  try {
    const scope = await resolveAuthorizedLifecycleScope(req);
    if (!scope.ok) {
      return res.status(scope.status).json({ error: scope.error });
    }
    const result = await query(
      `SELECT id, assessment_id, baseline_cycle_id, previous_cycle_id, cycle_type, cycle_number,
              anchor_date, reminder_date, window_opens_at, window_closes_at, status,
              methodology_version, score_run_id, completed_at, timezone, created_at
       FROM arii_assessment_cycles
       WHERE institution_id = $1
       ORDER BY cycle_number ASC, created_at ASC`,
      [scope.institutionId]
    );
    return res.json({ cycles: result.rows });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Failed to fetch assessment cycles' });
  }
});

router.get('/notifications', async (req: any, res) => {
  const instId = resolveInstitutionId(req);
  if (!instId) return res.status(403).json({ error: 'Institution access required' });
  const result = await query(
    `SELECT id, cycle_id, event_key, severity, title, body, action_url, read_at, created_at
     FROM arii_in_app_notifications
     WHERE institution_id = $1
     ORDER BY created_at DESC LIMIT 50`,
    [instId]
  );
  const unreadCount = result.rows.filter((n: any) => !n.read_at).length;
  res.json({ notifications: result.rows, unreadCount });
});

router.post('/notifications/:id/read', async (req: any, res) => {
  if (!UUID_RE.test(req.params.id)) return res.status(400).json({ error: 'Invalid notification ID' });
  const instId = req.user?.institutionId || resolveInstitutionId(req);
  const isPrivileged = ['ASSESSOR', 'LEAD_AUDITOR', 'SUPER_ADMIN'].includes(String(req.user?.role || '').toUpperCase());
  const result = isPrivileged && !instId
    ? await query(`UPDATE arii_in_app_notifications SET read_at = NOW() WHERE id = $1 RETURNING id, read_at`, [req.params.id])
    : await query(`UPDATE arii_in_app_notifications SET read_at = NOW() WHERE id = $1 AND institution_id = $2 RETURNING id, read_at`, [
        req.params.id,
        instId,
      ]);
  if (!result.rowCount) return res.status(404).json({ error: 'Notification not found' });
  res.json({ success: true, notification: result.rows[0] });
});

router.post(
  '/cycles/baseline/accept',
  requireRole(['ASSESSOR', 'LEAD_AUDITOR', 'SUPER_ADMIN']),
  async (req: any, res) => {
    const { assessmentId, methodologyVersion, scoreRunId, completedAt, institutionId } = req.body || {};
    if (!assessmentId || !UUID_RE.test(assessmentId) || !methodologyVersion) {
      return res.status(400).json({ error: 'Valid assessmentId (UUID) and methodologyVersion are required' });
    }
    let resolvedInst = institutionId;
    if (!resolvedInst) {
      const aRes = await query(`SELECT institution_id FROM assessments WHERE id = $1`, [assessmentId]);
      if (!aRes.rowCount) return res.status(404).json({ error: 'Assessment not found' });
      resolvedInst = aRes.rows[0].institution_id;
    }
    try {
      const result = await acceptBaselineAndSchedule({
        institutionId: resolvedInst,
        assessmentId,
        methodologyVersion,
        scoreRunId: scoreRunId ?? null,
        completedAt: completedAt ? new Date(completedAt) : new Date(),
        acceptedBy: req.user?.id ?? null,
        requireAuthoritativeApproval: Boolean(scoreRunId),
      });
      res.status(result.created ? 201 : 200).json(result);
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Could not accept baseline' });
    }
  }
);

router.post(
  '/cycles/:id/complete',
  requireRole(['ASSESSOR', 'LEAD_AUDITOR', 'SUPER_ADMIN']),
  async (req: any, res) => {
    if (!UUID_RE.test(req.params.id)) return res.status(400).json({ error: 'Invalid cycle ID' });
    const cycleRes = await query(`SELECT institution_id FROM arii_assessment_cycles WHERE id = $1`, [req.params.id]);
    if (!cycleRes.rowCount) return res.status(404).json({ error: 'Cycle not found' });
    const instId = cycleRes.rows[0].institution_id;
    try {
      const out = await completeCycleAndScheduleNext({
        institutionId: instId,
        cycleId: req.params.id,
        scoreRunId: req.body?.scoreRunId ?? null,
        annual: Boolean(req.body?.annual),
        rebaseline: Boolean(req.body?.rebaseline),
        actorId: req.user?.id ?? null,
      });
      res.json(out);
    } catch (error: any) {
      res.status(409).json({ error: error.message || 'Cycle cannot be completed in its current state' });
    }
  }
);

router.post(
  '/cycles/:id/schedule-next',
  requireRole(['ASSESSOR', 'LEAD_AUDITOR', 'SUPER_ADMIN']),
  async (req: any, res) => {
    if (!UUID_RE.test(req.params.id)) return res.status(400).json({ error: 'Invalid cycle ID' });
    const { methodologyVersion, scoreRunId, annual, rebaseline } = req.body || {};
    if (!methodologyVersion) return res.status(400).json({ error: 'methodologyVersion is required' });
    const cycleRes = await query(`SELECT institution_id FROM arii_assessment_cycles WHERE id = $1`, [req.params.id]);
    if (!cycleRes.rowCount) return res.status(404).json({ error: 'Cycle not found' });
    try {
      const result = await createNextCycle({
        institutionId: cycleRes.rows[0].institution_id,
        completedCycleId: req.params.id,
        methodologyVersion,
        scoreRunId: scoreRunId ?? null,
        annual: Boolean(annual),
        rebaseline: Boolean(rebaseline),
        actorId: req.user?.id ?? null,
      });
      res.status(result.created ? 201 : 200).json(result);
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Could not schedule next cycle' });
    }
  }
);

router.get('/methodology/assessment-map', (_req, res) => {
  try {
    res.json({
      questionMetricMap: loadAriiRegistryJson('arii_question_metric_map.json'),
      completeMetricQuestionMap: loadAriiRegistryJson('arii_complete_metric_question_map.json'),
      metricEvidence: loadAriiRegistryJson('arii_metric_evidence_specifications.json'),
      metricCoverageReconciliation: loadAriiRegistryJson('arii_metric_coverage_reconciliation.json'),
      quarterRules: loadAriiRegistryJson('arii_quarter_rules.json'),
      continuityTriggers: loadAriiRegistryJson('arii_continuity_triggers.json'),
      annualRenewalRules: loadAriiRegistryJson('arii_annual_renewal_rules.json'),
      safeguardGates: loadAriiRegistryJson('arii_safeguard_gates.json'),
      responseContracts: loadAriiRegistryJson('arii_63q_response_contract.json'),
      plateauRules: loadAriiRegistryJson('arii_p10_plateau_rules.json'),
      p0_11MetricPrompts: loadAriiRegistryJson('pl_question_bank_v2.json'),
    });
  } catch (error: any) {
    res.status(503).json({ error: error.message });
  }
});

router.get('/methodology/longitudinal-rules', (_req, res) => {
  try {
    res.json(loadAriiRegistryJson('arii_longitudinal_rules.json'));
  } catch (error: any) {
    res.status(503).json({ error: error.message || 'ARII longitudinal rules registry is not installed' });
  }
});

router.get('/cycles/:id/adaptive-probes', async (req: any, res) => {
  if (!UUID_RE.test(req.params.id)) return res.status(400).json({ error: 'Invalid cycle ID' });
  const cRes = await query(`SELECT id, institution_id, assessment_id, cycle_type, status FROM arii_assessment_cycles WHERE id = $1`, [req.params.id]);
  if (!cRes.rowCount) return res.status(404).json({ error: 'Cycle not found' });
  const cycle = cRes.rows[0];
  if (!isPrivilegedRole(req) && req.user?.institutionId !== cycle.institution_id) {
    return res.status(403).json({ error: 'Forbidden: Cross-tenant access denied' });
  }

  const all = loadAriiRegistryJson<any[]>('pl_question_bank_v2.json');
  const metricCodes = String(req.query.metricCodes || '')
    .split(',')
    .map((x: string) => x.trim())
    .filter(Boolean);
  const trigger = String(req.query.trigger || '').toUpperCase();
  const allowed = new Set<string>(ALLOWED_ADAPTIVE_TRIGGERS);
  if (trigger && !allowed.has(trigger)) {
    return res.status(400).json({ error: 'A valid P0-11 trigger is required' });
  }

  const activeInstancesRes = await query(
    `SELECT * FROM arii_adaptive_probe_instances WHERE cycle_id = $1 ORDER BY created_at DESC`,
    [cycle.id]
  );

  const selected = trigger
    ? all.filter((x: any) => !metricCodes.length || metricCodes.includes(x.fullCode) || metricCodes.includes(x.metricCode))
    : all.filter((x: any) => activeInstancesRes.rows.some((p: any) => p.metric_code === x.fullCode));

  res.json({
    cycle,
    trigger: trigger || null,
    adaptive: true,
    baselineQuestionCount: 63,
    metricPromptCount: selected.length,
    instances: activeInstancesRes.rows,
    prompts: selected.map((x: any) => ({
      domainCode: x.domainCode,
      metricCode: x.fullCode,
      metricName: x.metricName,
      question: x.plainLanguageQuestion,
      clarification: x.clarification,
      evidenceRequest: x.evidenceRequest,
      publicUrlGuidance: x.publicUrlGuidance,
      periodGuidance: x.periodGuidance,
    })),
  });
});

router.post(
  '/cycles/:id/metric-state',
  requireRole(['ASSESSOR', 'LEAD_AUDITOR', 'SUPER_ADMIN']),
  async (req: any, res) => {
    if (!UUID_RE.test(req.params.id)) return res.status(400).json({ error: 'Invalid cycle ID' });
    const {
      metricCode,
      continuityState,
      priorScore,
      currentScore,
      rationale,
      evidenceRefs = [],
      contextChanged,
      externalConstraint,
      ceilingValidated,
      durabilityVerified,
      overrideComparability,
      triggerCodes,
    } = req.body || {};
    const valid = ['REAFFIRMED', 'REASSESSED', 'RECALIBRATED', 'NOT_COMPARABLE', 'DEFERRED_NOT_OBSERVABLE', 'NOT_APPLICABLE', 'FULL_REBASELINE'];
    if (!metricCode || !METRIC_CODE_RE.test(metricCode) || !valid.includes(continuityState)) {
      return res.status(400).json({ error: 'Valid metricCode (Dxx-Iyy) and continuityState are required' });
    }
    const cRes = await query(`SELECT id, institution_id FROM arii_assessment_cycles WHERE id = $1`, [req.params.id]);
    if (!cRes.rowCount) return res.status(404).json({ error: 'Cycle not found' });

    try {
      const result = await recordMetricContinuityState({
        cycleId: req.params.id,
        institutionId: cRes.rows[0].institution_id,
        metricCode,
        continuityState,
        priorScore,
        currentScore,
        rationale,
        evidenceRefs,
        contextChanged,
        externalConstraint,
        ceilingValidated,
        durabilityVerified,
        overrideComparability,
        triggerCodes,
        reviewedBy: req.user?.id ?? null,
      });
      res.json(result);
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Failed to record metric continuity state' });
    }
  }
);

router.get('/continuity-report', async (req: any, res) => {
  try {
    const scope = await resolveAuthorizedLifecycleScope(req);
    if (!scope.ok) {
      return res.status(scope.status).json({ error: scope.error });
    }
    const report = await buildContinuityReport(scope.institutionId, scope.assessmentId);
    return res.json(report);
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Failed to generate continuity report' });
  }
});

// Assessment-scoped P0-11 Adaptive Probes
router.get('/assessments/:id/adaptive-probes', requireInstitutionAccess, async (req: any, res) => {
  if (!UUID_RE.test(req.params.id)) return res.status(400).json({ error: 'Invalid assessment ID' });
  try {
    const data = await evaluateAndSyncAdaptiveProbes({
      assessmentId: req.params.id,
      cycleId: typeof req.query?.cycleId === 'string' ? req.query.cycleId : null,
    });
    res.json(data);
  } catch (err: any) {
    res.status(400).json({ error: err?.message || 'Failed to load adaptive probes' });
  }
});

router.post('/assessments/:id/adaptive-probes/evaluate', requireInstitutionAccess, async (req: any, res) => {
  if (!UUID_RE.test(req.params.id)) return res.status(400).json({ error: 'Invalid assessment ID' });
  try {
    const data = await evaluateAndSyncAdaptiveProbes({
      assessmentId: req.params.id,
      cycleId: req.body?.cycleId ?? null,
      explicitTriggers: Array.isArray(req.body?.explicitTriggers) ? req.body.explicitTriggers : undefined,
    });
    res.json(data);
  } catch (err: any) {
    res.status(400).json({ error: err?.message || 'Failed to evaluate adaptive probes' });
  }
});

router.post('/assessments/:id/adaptive-probes/:probeId/respond', requireInstitutionAccess, async (req: any, res) => {
  if (!UUID_RE.test(req.params.id) || !UUID_RE.test(req.params.probeId)) {
    return res.status(400).json({ error: 'Invalid UUID parameter' });
  }
  try {
    const updated = await respondToAdaptiveProbe({
      probeId: req.params.probeId,
      assessmentId: req.params.id,
      responseJson: req.body?.response ?? req.body?.responseJson ?? {},
      evidenceRefs: Array.isArray(req.body?.evidenceRefs) ? req.body.evidenceRefs : [],
      userId: req.user.id,
    });
    res.json({ probe: updated });
  } catch (err: any) {
    res.status(400).json({ error: err?.message || 'Failed to save probe response' });
  }
});

router.post(
  '/assessments/:id/adaptive-probes/:probeId/verify',
  requireRole(['ASSESSOR', 'LEAD_AUDITOR', 'SUPER_ADMIN']),
  async (req: any, res) => {
    if (!UUID_RE.test(req.params.id) || !UUID_RE.test(req.params.probeId)) {
      return res.status(400).json({ error: 'Invalid UUID parameter' });
    }
    const status = String(req.body?.status || '').toUpperCase();
    if (!['VERIFIED', 'RESOLVED', 'DISMISSED'].includes(status)) {
      return res.status(400).json({ error: 'Valid verification status is required: VERIFIED, RESOLVED, DISMISSED' });
    }
    try {
      const updated = await verifyAdaptiveProbe({
        probeId: req.params.probeId,
        assessmentId: req.params.id,
        status: status as any,
        reviewNotes: req.body?.reviewNotes,
        reviewerId: req.user.id,
      });
      res.json({ probe: updated });
    } catch (err: any) {
      res.status(400).json({ error: err?.message || 'Failed to verify adaptive probe' });
    }
  }
);

// Assessment-scoped Safeguard Gates (GATE-01..GATE-06)
router.get('/assessments/:id/safeguard-gates', requireInstitutionAccess, async (req: any, res) => {
  if (!UUID_RE.test(req.params.id)) return res.status(400).json({ error: 'Invalid assessment ID' });
  try {
    const summary = await evaluateSafeguardGates(req.params.id);
    res.json(summary);
  } catch (err: any) {
    res.status(500).json({ error: err?.message || 'Failed to evaluate safeguard gates' });
  }
});

router.put(
  '/assessments/:id/safeguard-gates/:gateId',
  requireRole(['ASSESSOR', 'LEAD_AUDITOR', 'SUPER_ADMIN']),
  async (req: any, res) => {
    if (!UUID_RE.test(req.params.id)) return res.status(400).json({ error: 'Invalid assessment ID' });
    try {
      const gate = await upsertSafeguardGateEvaluation({
        assessmentId: req.params.id,
        cycleId: req.body?.cycleId ?? null,
        gateId: req.params.gateId,
        result: req.body?.result,
        disclosureText: req.body?.disclosureText ?? null,
        evidenceRefs: Array.isArray(req.body?.evidenceRefs) ? req.body.evidenceRefs : [],
        naRationale: req.body?.naRationale ?? null,
        naApproved: Boolean(req.body?.naApproved),
        reviewerId: req.user.id,
      });
      const summary = await evaluateSafeguardGates(req.params.id);
      res.json({ gate, summary });
    } catch (err: any) {
      res.status(400).json({ error: err?.message || 'Failed to update safeguard gate' });
    }
  }
);

// Assessment-scoped P0-9 Diagnosis, Priority & Transformation Roadmap
router.get('/assessments/:id/p09', requireInstitutionAccess, async (req: any, res) => {
  if (!UUID_RE.test(req.params.id)) return res.status(400).json({ error: 'Invalid assessment ID' });
  try {
    const existing = await getLatestP09Snapshot(req.params.id);
    if (existing.diagnoses.length === 0) {
      const calc = await calculateScoreRun(req.params.id);
      const generated = await generateAndPersistP09Snapshot({
        assessmentId: req.params.id,
        scoreRunId: null,
        calc,
        actorId: req.user?.id ?? null,
      });
      return res.json(generated);
    }
    res.json(existing);
  } catch (err: any) {
    res.status(500).json({ error: err?.message || 'Failed to fetch P0-9 diagnosis & roadmap' });
  }
});

router.post('/assessments/:id/p09/generate', requireInstitutionAccess, async (req: any, res) => {
  if (!UUID_RE.test(req.params.id)) return res.status(400).json({ error: 'Invalid assessment ID' });
  try {
    const srRes = await query(
      `SELECT id FROM score_runs WHERE assessment_id = $1 ORDER BY run_number DESC, created_at DESC LIMIT 1`,
      [req.params.id]
    );
    const calc = await calculateScoreRun(req.params.id);
    const snapshot = await generateAndPersistP09Snapshot({
      assessmentId: req.params.id,
      scoreRunId: req.body?.scoreRunId ?? srRes.rows[0]?.id ?? null,
      cycleId: req.body?.cycleId ?? null,
      calc,
      actorId: req.user?.id ?? null,
    });
    res.json(snapshot);
  } catch (err: any) {
    res.status(400).json({ error: err?.message || 'Failed to generate P0-9 snapshot' });
  }
});

router.patch('/assessments/:id/p09/roadmap/:itemId', requireInstitutionAccess, async (req: any, res) => {
  if (!UUID_RE.test(req.params.id) || !UUID_RE.test(req.params.itemId)) {
    return res.status(400).json({ error: 'Invalid UUID parameter' });
  }
  const { actionStatus, outcomeVerified, outcomeNotes } = req.body || {};
  const allowed = ['PLANNED', 'IN_PROGRESS', 'COMPLETED', 'VERIFIED_OUTCOME', 'BLOCKED'];
  if (!allowed.includes(actionStatus)) {
    return res.status(400).json({ error: `Valid actionStatus required: ${allowed.join(', ')}` });
  }
  try {
    const item = await updateRoadmapItemStatus({
      itemId: req.params.itemId,
      assessmentId: req.params.id,
      actionStatus,
      outcomeVerified,
      outcomeNotes,
      userId: req.user.id,
    });
    if (actionStatus === 'COMPLETED') {
      await evaluateAndSyncAdaptiveProbes({
        assessmentId: req.params.id,
        explicitTriggers: [
          {
            metricCode: item.metric_code,
            triggerType: 'ACTION_MILESTONE',
            triggerReason: `Roadmap milestone "${item.title}" marked COMPLETED; verify operational evidence & outcome target before any re-scoring.`,
            priority: 'MEDIUM',
          },
        ],
      });
    }
    res.json({ item });
  } catch (err: any) {
    res.status(400).json({ error: err?.message || 'Failed to update roadmap action' });
  }
});

export default router;
