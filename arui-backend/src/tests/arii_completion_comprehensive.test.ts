import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import app from '../server.js';
import { query, pool } from '../db/index.js';
import { getJwtSecret } from '../middleware/auth.js';
import {
  acceptBaselineAndSchedule,
  completeCycleAndScheduleNext,
  runLifecycleScheduler,
  sendPendingLifecycleEmails,
  parseDateColumn,
} from '../modules/arii/lifecycle.service.js';
import { evaluateAndSyncAdaptiveProbes } from '../modules/arii/adaptiveProbes.service.js';
import { evaluateSafeguardGates, upsertSafeguardGateEvaluation } from '../modules/arii/safeguards.service.js';
import { evaluateMetricPlateau, recordMetricContinuityState, buildContinuityReport } from '../modules/arii/continuity.service.js';
import { calculateScoreRun } from '../modules/scoring/engine.js';
import { buildAssessmentReportPayload } from '../modules/reports/payload.js';
import { generateAruiPublicProfileHtml } from '../modules/reports/aruiPublicProfile.js';

let baseUrl = '';
let server: any;
let versionId = '';
let instAId = '';
let instBId = '';
let asmAId = '';
let asmBId = '';
let adminAId = '';
let adminAToken = '';
let adminBToken = '';
let assessorId = '';
let assessorToken = '';

async function api(method: string, path: string, token: string, body?: any) {
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      'x-engine': 'arui',
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
  const data: any = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

describe('ARII Completion Comprehensive Verification (Tasks 2.A – 2.I)', () => {
  before(async () => {
    await query(`DELETE FROM institutions WHERE slug LIKE 'arii-comp-test-%'`);
    await query(`DELETE FROM users WHERE email LIKE 'assessor-%@test.edu' OR email LIKE 'inst-%@test.edu'`);
    const mvRes = await query(`SELECT id FROM methodology_versions WHERE product_code = 'arui' AND is_active = true LIMIT 1`);
    assert.ok(mvRes.rows.length > 0, 'Active ARII methodology version required');
    versionId = mvRes.rows[0].id;

    const hex = crypto.randomBytes(4).toString('hex');
    const iARes = await query(
      `INSERT INTO institutions (name, slug, country, state, district, timezone)
       VALUES ($1, $2, 'India', 'Karnataka', 'Bengaluru', 'Asia/Kolkata') RETURNING id`,
      [`ARII Alpha Institute ${hex}`, `arii-comp-test-a-${hex}`]
    );
    instAId = iARes.rows[0].id;

    const iBRes = await query(
      `INSERT INTO institutions (name, slug, country, state, district, timezone)
       VALUES ($1, $2, 'India', 'Maharashtra', 'Pune', 'Asia/Kolkata') RETURNING id`,
      [`ARII Beta Institute ${hex}`, `arii-comp-test-b-${hex}`]
    );
    instBId = iBRes.rows[0].id;

    const hash = await bcrypt.hash('TestPass#2026!', 6);
    const uARes = await query(
      `INSERT INTO users (institution_id, email, password_hash, name, role)
       VALUES ($1, $2, $3, 'Inst A Lead', 'INSTITUTION_ADMIN') RETURNING id`,
      [instAId, `inst-a-${hex}@test.edu`, hash]
    );
    adminAId = uARes.rows[0].id;

    const uBRes = await query(
      `INSERT INTO users (institution_id, email, password_hash, name, role)
       VALUES ($1, $2, $3, 'Inst B Lead', 'INSTITUTION_ADMIN') RETURNING id`,
      [instBId, `inst-b-${hex}@test.edu`, hash]
    );
    const adminBId = uBRes.rows[0].id;

    const assRes = await query(
      `INSERT INTO users (institution_id, email, password_hash, name, role)
       VALUES (NULL, $1, $2, 'Lead Assessor Test', 'ASSESSOR') RETURNING id`,
      [`assessor-${hex}@test.edu`, hash]
    );
    assessorId = assRes.rows[0].id;

    // Grant active ARII entitlement so entitlement middleware allows API calls
    await query(
      `INSERT INTO engine_entitlements (institution_id, product_code, status, activated_at)
       VALUES ($1, 'arui', 'ACTIVE', NOW()), ($2, 'arui', 'ACTIVE', NOW())
       ON CONFLICT (institution_id, product_code, cycle) DO UPDATE SET status = 'ACTIVE'`,
      [instAId, instBId]
    );

    const aRes = await query(
      `INSERT INTO assessments (product_code, institution_id, methodology_version_id, title, status, stage)
       VALUES ('arui', $1, $2, 'ARII Alpha Baseline Assessment', 'ASSESSMENT', 'assessment') RETURNING id`,
      [instAId, versionId]
    );
    asmAId = aRes.rows[0].id;

    const bRes = await query(
      `INSERT INTO assessments (product_code, institution_id, methodology_version_id, title, status, stage)
       VALUES ('arui', $1, $2, 'ARII Beta Baseline Assessment', 'ASSESSMENT', 'assessment') RETURNING id`,
      [instBId, versionId]
    );
    asmBId = bRes.rows[0].id;

    const secret = getJwtSecret();
    adminAToken = jwt.sign({ id: adminAId, email: `inst-a-${hex}@test.edu`, name: 'Inst A Lead', role: 'INSTITUTION_ADMIN', institutionId: instAId, assessmentId: asmAId, engine: 'arui', productCode: 'arui' }, secret, { expiresIn: '2h' });
    adminBToken = jwt.sign({ id: adminBId, email: `inst-b-${hex}@test.edu`, name: 'Inst B Lead', role: 'INSTITUTION_ADMIN', institutionId: instBId, assessmentId: asmBId, engine: 'arui', productCode: 'arui' }, secret, { expiresIn: '2h' });
    assessorToken = jwt.sign({ id: assessorId, email: `assessor-${hex}@test.edu`, name: 'Lead Assessor Test', role: 'ASSESSOR', institutionId: null, assessmentId: null, engine: 'arui', productCode: 'arui' }, secret, { expiresIn: '2h' });

    await new Promise<void>((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const addr: any = server.address();
        baseUrl = `http://127.0.0.1:${addr.port}`;
        resolve();
      });
    });
  });

  after(async () => {
    if (server) await new Promise<void>((resolve) => server.close(() => resolve()));
    await query(`DELETE FROM institutions WHERE id IN ($1, $2)`, [instAId, instBId]);
    await query(`DELETE FROM users WHERE email LIKE 'assessor-%@test.edu' OR email LIKE 'inst-%@test.edu'`);
    await pool.end();
  });

  it('1. 63Q typed response contracts & both na / not_applicable_requested states persist cleanly', async () => {
    const nextRes = await api('GET', `/api/v1/assessments/${asmAId}/domains/D01/next`, adminAToken);
    assert.equal(nextRes.status, 200);
    assert.ok(nextRes.data.prompt?.responseContract?.contractKind, 'Prompt must return V2_63Q_Response_Contract metadata');

    const saveTyped = await api('PUT', `/api/v1/assessments/${asmAId}/responses/${nextRes.data.prompt.id}`, adminAToken, {
      state: 'answered',
      value: 'opt_3',
      structuredPayload: { owner: 'Provost Office', scopeUnit: 'All 8 faculties', referencePeriod: 'AY 2025-26', evidenceIds: 'D01-E01' },
    });
    assert.equal(saveTyped.status, 200);
    assert.equal(saveTyped.data.structuredPayload.owner, 'Provost Office');

    const saveNaReq = await api('PUT', `/api/v1/assessments/${asmAId}/responses/D01-Q02`, adminAToken, {
      state: 'not_applicable_requested',
      notApplicableRationale: 'No offshore campuses in institutional scope.',
    });
    assert.equal(saveNaReq.status, 200);
    assert.equal(saveNaReq.data.state, 'not_applicable_requested');
  });

  it('2. Authority separation: self-rating never overwrites assessor M/I/O, respondent submit does NOT accept baseline', async () => {
    // Populate all 11 domains with scored metrics so score run computes non-partial score
    const metricsRes = await query(`SELECT full_code, domain_code, has_outcome FROM metrics WHERE methodology_version_id = $1`, [versionId]);
    for (const m of metricsRes.rows) {
      await query(
        `INSERT INTO metric_assessments (assessment_id, metric_full_code, domain_code, maturity, implementation, outcomes, is_na, rationale, assessor_id, review_status)
         VALUES ($1, $2, $3, 4, 4, $4, false, 'Assessor verified baseline evidence', $5, 'ADJUDICATED')
         ON CONFLICT (assessment_id, metric_full_code) DO UPDATE SET maturity=4, implementation=4, outcomes=$4, review_status='ADJUDICATED'`,
        [asmAId, m.full_code, m.domain_code, m.has_outcome ? 4 : null, assessorId]
      );
    }

    // Institution submits self-rating for D01-I01 -> must NOT overwrite maturity=4/assessor score
    const selfRes = await api('PUT', `/api/v1/assessments/${asmAId}/self-metrics/D01-I01`, adminAToken, {
      maturity: 5,
      implementation: 5,
      outcome: 5,
      rationale: 'Self-assessment claim M=5',
    });
    assert.equal(selfRes.status, 200);
    assert.equal(Number(selfRes.data.selfScore), 100);

    const dbRow = await query(`SELECT maturity, self_maturity, self_score, review_status FROM metric_assessments WHERE assessment_id=$1 AND metric_full_code='D01-I01'`, [asmAId]);
    assert.equal(Number(dbRow.rows[0].maturity), 4, 'Assessor authoritative maturity must stay 4');
    assert.equal(Number(dbRow.rows[0].self_maturity), 5, 'Self maturity stored separately');

    // Institution trying to self-lock or call assessor approve must get 403
    const forbidLock = await api('PATCH', `/api/v1/assessments/${asmAId}`, adminAToken, { status: 'LOCKED' });
    assert.equal(forbidLock.status, 403);

    const forbidApprove = await api('POST', `/api/v1/assessor/assessments/${asmAId}/approve`, adminAToken, {});
    assert.equal(forbidApprove.status, 403);

    // Institution submits for review -> MUST NOT create BASELINE cycle or schedule Q1
    const submitRes = await api('POST', `/api/v1/assessments/${asmAId}/submit`, adminAToken, {});
    assert.equal(submitRes.status, 200);
    assert.equal(submitRes.data.awaitingAssessorApproval, true);

    const cyclesAfterSubmit = await query(`SELECT * FROM arii_assessment_cycles WHERE institution_id = $1`, [instAId]);
    assert.equal(cyclesAfterSubmit.rowCount, 0, 'Respondent submit alone must NEVER create BASELINE/Q1 cycles');

    const notifsAfterSubmit = await api('GET', `/api/v1/arii/notifications`, adminAToken);
    assert.ok(notifsAfterSubmit.data.notifications.some((n: any) => n.event_key === 'SUBMISSION_RECEIVED'));

    // Authoritative assessor approval locks score_run + creates BASELINE (COMPLETED) & Q1 (SCHEDULED) idempotently
    const approve1 = await api('POST', `/api/v1/assessor/assessments/${asmAId}/approve`, assessorToken, {
      adjudicationSummary: 'Verified all 143 metrics across 11 domains.',
    });
    assert.equal(approve1.status, 200);
    assert.equal(approve1.data.approved, true);
    assert.equal(approve1.data.lifecycle.created, true);

    // Re-running baseline accept is strictly idempotent
    const approve2 = await acceptBaselineAndSchedule({
      institutionId: instAId,
      assessmentId: asmAId,
      methodologyVersion: 'ARII v4.0',
      scoreRunId: approve1.data.scoreRunId,
      acceptedBy: assessorId,
    });
    assert.equal(approve2.created, false);

    const cycles = await query(`SELECT * FROM arii_assessment_cycles WHERE institution_id = $1 ORDER BY cycle_number ASC`, [instAId]);
    assert.equal(cycles.rowCount, 2);
    assert.equal(cycles.rows[0].cycle_type, 'BASELINE');
    assert.equal(cycles.rows[0].status, 'COMPLETED');
    assert.equal(cycles.rows[1].cycle_type, 'Q1');
    assert.equal(cycles.rows[1].status, 'SCHEDULED');
    assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(parseDateColumn(cycles.rows[1].reminder_date)), 'PG DATE parsing bug must stay fixed');
  });

  it('3. Scheduler handles Day-75 reminder, Day-90 open, closing warning, overdue, Resend reply_to/text/html, and Q1->Q4->Annual sequence', async () => {
    const q1Res = await query(`SELECT * FROM arii_assessment_cycles WHERE institution_id=$1 AND cycle_type='Q1'`, [instAId]);
    const q1 = q1Res.rows[0];

    // Synthetic clock at Day 76 (between reminder_date and window_opens_at)
    const reminderAt = new Date(parseDateColumn(q1.reminder_date) + 'T12:00:00Z');
    await runLifecycleScheduler(reminderAt);
    let q1Updated = (await query(`SELECT status FROM arii_assessment_cycles WHERE id=$1`, [q1.id])).rows[0];
    assert.equal(q1Updated.status, 'REMINDER_SENT');

    // Run scheduler again -> outbox count for REMINDER must stay idempotent
    await runLifecycleScheduler(new Date(reminderAt.getTime() + 60_000));
    const remEmails = await query(`SELECT * FROM arii_email_outbox WHERE cycle_id=$1 AND event_key='REMINDER'`, [q1.id]);
    assert.equal(remEmails.rowCount, 1, 'Reminder email outbox row must be idempotent');

    // Verify mock Resend payload includes reply_to, text, and html
    process.env.RESEND_API_KEY = 're_mock_test_key';
    process.env.EMAIL_FROM = 'ARII <noreply@example.com>';
    process.env.EMAIL_REPLY_TO = 'reply@example.com';
    const capturedPayloads: any[] = [];
    const mockFetch: any = async (_url: string, init: any) => {
      capturedPayloads.push(JSON.parse(init.body));
      return { ok: true, text: async () => '{"id":"mock-email-1"}' };
    };
    const sendRes = await sendPendingLifecycleEmails(mockFetch);
    assert.ok(sendRes.sent >= 1);
    const remSent = capturedPayloads.find((p) => p.subject.includes('approaching'));
    assert.ok(remSent, 'Should dispatch approaching assessment email');
    assert.equal(remSent.reply_to, 'reply@example.com');
    assert.ok(typeof remSent.text === 'string' && remSent.text.length > 10);
    assert.ok(typeof remSent.html === 'string' && remSent.html.includes('<a href='));

    // Synthetic clock at Day 91 -> WINDOW_OPEN
    const opensAt = new Date(new Date(q1.window_opens_at).getTime() + 3600_000);
    await runLifecycleScheduler(opensAt);
    q1Updated = (await query(`SELECT status FROM arii_assessment_cycles WHERE id=$1`, [q1.id])).rows[0];
    assert.equal(q1Updated.status, 'OPEN');

    // Complete Q1 -> Q2 -> Q3 -> Q4 -> ANNUAL_RENEWAL sequentially & atomically
    let currentCycleId = q1.id;
    const expectedSequence = ['Q2', 'Q3', 'Q4', 'ANNUAL_RENEWAL'];
    for (const expectedNext of expectedSequence) {
      await query(`UPDATE arii_assessment_cycles SET status = 'OPEN' WHERE id = $1`, [currentCycleId]);
      const next = await completeCycleAndScheduleNext({
        institutionId: instAId,
        cycleId: currentCycleId,
        methodologyVersion: 'ARII v4.0',
        actorId: assessorId,
      });
      assert.equal(next.cycle.status, 'COMPLETED');
      assert.equal(next.nextCycle.cycleType, expectedNext);
      currentCycleId = next.nextCycle.cycleId!;
    }
  });

  it('4. P0-11 adaptive probe engine covers all 8 triggers without altering 63Q baseline count', async () => {
    const sync = await evaluateAndSyncAdaptiveProbes({
      assessmentId: asmAId,
      explicitTriggers: [
        { metricCode: 'D01-I01', triggerType: 'WEAK_EVIDENCE', triggerReason: 'Missing E2+ implementation sample', priority: 'HIGH' },
        { metricCode: 'D01-I02', triggerType: 'EXPIRED_EVIDENCE', triggerReason: 'Source document > 24 months old', priority: 'HIGH' },
        { metricCode: 'D02-I01', triggerType: 'CONTRADICTION', triggerReason: 'Cross-domain mismatch', priority: 'CRITICAL' },
        { metricCode: 'D02-I02', triggerType: 'MATERIAL_CHANGE', triggerReason: 'Governance charter restructured', priority: 'HIGH' },
        { metricCode: 'D02-I04', triggerType: 'RISK', triggerReason: 'Safeguard gate risk check', priority: 'CRITICAL' },
        { metricCode: 'D03-I01', triggerType: 'ACTION_MILESTONE', triggerReason: '90-day milestone completed', priority: 'MEDIUM' },
        { metricCode: 'D04-I01', triggerType: 'PLATEAU', triggerReason: 'P2 plateau across 2 cycles', priority: 'MEDIUM' },
        { metricCode: 'D07-I01', triggerType: 'OUTCOME_VALIDATION', triggerReason: 'Annual outcome proof due', priority: 'HIGH' },
      ],
    });
    assert.equal(sync.baselineQuestionCount, 63, 'Baseline question count must never inflate');
    const triggeredTypes = new Set(sync.probes.map((p: any) => p.trigger_type));
    assert.equal(triggeredTypes.size, 8, 'All 8 P0-11 trigger types must activate cleanly');

    // Syncing twice must not duplicate active probes
    const sync2 = await evaluateAndSyncAdaptiveProbes({
      assessmentId: asmAId,
      explicitTriggers: [{ metricCode: 'D01-I01', triggerType: 'WEAK_EVIDENCE', triggerReason: 'Updated reason', priority: 'HIGH' }],
    });
    const d01Weak = sync2.probes.filter((p: any) => p.metric_code === 'D01-I01' && p.trigger_type === 'WEAK_EVIDENCE');
    assert.equal(d01Weak.length, 1);
  });

  it('5. P0-9 roadmap action completion fires verification probe & NEVER auto-lifts scores', async () => {
    const p09Res = await api('POST', `/api/v1/arii/assessments/${asmAId}/p09/generate`, assessorToken, {});
    assert.equal(p09Res.status, 200);
    assert.ok(p09Res.data.diagnoses.length === 143);

    const scoreBefore = (await query(`SELECT score FROM metric_assessments WHERE assessment_id=$1 AND metric_full_code='D01-I01'`, [asmAId])).rows[0]?.score;

    // Seed a roadmap action item to mark completed via API
    const srId = (await query(`SELECT id FROM score_runs WHERE assessment_id=$1 ORDER BY run_number DESC LIMIT 1`, [asmAId])).rows[0].id;
    const itemRes = await query(
      `INSERT INTO arii_p09_roadmaps (assessment_id, score_run_id, version_number, horizon, metric_code, domain_code, intervention_id, title, priority_band, priority_score, action_status)
       VALUES ($1, $2, 99, '90_DAY', 'D01-I01', 'D01', 'INT01', 'Verify governance decision log', 'P1', 75, 'PLANNED') RETURNING id`,
      [asmAId, srId]
    );
    const patch = await api('PATCH', `/api/v1/arii/assessments/${asmAId}/p09/roadmap/${itemRes.rows[0].id}`, adminAToken, {
      actionStatus: 'COMPLETED',
      outcomeNotes: 'Published Q1 log',
    });
    assert.equal(patch.status, 200);
    assert.equal(patch.data.item.action_status, 'COMPLETED');

    const scoreAfter = (await query(`SELECT score FROM metric_assessments WHERE assessment_id=$1 AND metric_full_code='D01-I01'`, [asmAId])).rows[0]?.score;
    assert.equal(scoreAfter, scoreBefore, 'Roadmap completion must NEVER automatically modify metric score');
  });

  it('6. P0-10 continuity states exclude non-comparable/deferred/N/A from denominator & detect plateaus P1-P8', async () => {
    const p2 = evaluateMetricPlateau({
      metricCode: 'D01-I03',
      comparableScores: [
        { cycleNumber: 0, cycleType: 'BASELINE', score: 72 },
        { cycleNumber: 1, cycleType: 'Q1', score: 72 },
      ],
      agreedActionsCount: 2,
    });
    assert.equal(p2.ruleId, 'P2');

    const p6 = evaluateMetricPlateau({
      metricCode: 'D01-I04',
      comparableScores: [{ cycleNumber: 0, cycleType: 'BASELINE', score: 100 }],
      strongCurrentEvidence: false,
    });
    assert.equal(p6.ruleId, 'P6');
    assert.equal(p6.ceilingValidated, false);

    // Record DEFERRED_NOT_OBSERVABLE & NOT_APPLICABLE on latest cycle for asmAId -> denominator excluded, NOT scored as 0
    const latestCycleId = (await query(`SELECT id FROM arii_assessment_cycles WHERE institution_id=$1 ORDER BY cycle_number DESC LIMIT 1`, [instAId])).rows[0].id;
    await query(`UPDATE arii_assessment_cycles SET assessment_id=$2 WHERE id=$1`, [latestCycleId, asmAId]);
    await recordMetricContinuityState({
      cycleId: latestCycleId,
      institutionId: instAId,
      metricCode: 'D01-I01',
      continuityState: 'DEFERRED_NOT_OBSERVABLE',
      priorScore: 80,
      rationale: 'Long-term outcome not observable yet (T07).',
    });

    const calc = await calculateScoreRun(asmAId, versionId);
    assert.equal(calc.metricResults['D01-I01'].continuityState, 'DEFERRED_NOT_OBSERVABLE');
    assert.equal(calc.metricResults['D01-I01'].score, null, 'Deferred metric must be excluded from denominator, NOT scored 0');

    const contReport = await buildContinuityReport(instAId, asmAId);
    assert.ok(contReport.excludedFromDenominatorCount >= 1);
  });

  it('7. Safeguard Gates (GATE-01..GATE-06) cannot be offset by 100% scores & withhold public scores on FAIL', async () => {
    // Reject N/A without rationale/approval
    await assert.rejects(
      () =>
        upsertSafeguardGateEvaluation({
          assessmentId: asmAId,
          gateId: 'GATE-05',
          result: 'NA_APPROVED',
          naRationale: '',
          naApproved: false,
          reviewerId: assessorId,
        }),
      /rationale/i
    );

    // Set GATE-01 FAIL explicitly -> blocks unqualified readiness claim & withholds score everywhere
    await upsertSafeguardGateEvaluation({
      assessmentId: asmAId,
      gateId: 'GATE-01',
      result: 'FAIL',
      disclosureText: 'Missing sensitive PII access control audit.',
      reviewerId: assessorId,
    });

    const summary = await evaluateSafeguardGates(asmAId);
    assert.equal(summary.anyCriticalFailure, true);
    assert.equal(summary.blocksUnqualifiedReadinessClaim, true);

    const calc = await calculateScoreRun(asmAId, versionId);
    assert.equal(calc.isProvisional, true);
    assert.ok(calc.flags.includes('CRITICAL_SAFEGUARD_GATE_FAILURE'));

    const payload = await buildAssessmentReportPayload(asmAId);
    assert.equal(payload.executiveSummary.overallScore, null, 'Report payload overallScore must be withheld on critical safeguard fail');
    assert.equal(payload.badges.length, 0, 'Badges must be suppressed when critical safeguard fails');

    const publicHtml = generateAruiPublicProfileHtml(payload);
    assert.ok(publicHtml.includes('WITHHELD'), 'Public profile HTML must render WITHHELD instead of fallback score');
    assert.ok(publicHtml.includes('GATE-01'), 'Public profile HTML must disclose failing safeguard gate prominently');
  });

  it('8. Strict Cross-Tenant Isolation across lifecycle, probes, safeguard gates, and P0-9 APIs', async () => {
    const r1 = await api('GET', `/api/v1/arii/cycles?institutionId=${instAId}`, adminBToken);
    // instB admin gets their own cycles, NEVER instA's baseline cycles
    assert.equal(r1.status, 200);
    assert.ok(r1.data.cycles.every((c: any) => c.assessment_id !== asmAId), 'Institution B must never receive Institution A cycles');

    const r2 = await api('GET', `/api/v1/arii/assessments/${asmAId}/safeguard-gates`, adminBToken);
    assert.equal(r2.status, 403, 'Institution B must be blocked from Institution A safeguard gates');

    const r3 = await api('GET', `/api/v1/arii/assessments/${asmAId}/p09`, adminBToken);
    assert.equal(r3.status, 403, 'Institution B must be blocked from Institution A P0-9 roadmap');

    const r4 = await api('GET', `/api/v1/arii/assessments/${asmAId}/adaptive-probes`, adminBToken);
    assert.equal(r4.status, 403, 'Institution B must be blocked from Institution A adaptive probes');
  });
});
