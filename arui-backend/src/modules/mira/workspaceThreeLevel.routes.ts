import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { Router } from 'express';
import { query } from '../../db/index.js';
import { authenticate, forbidMiraEmployeeMutation, requireInstitutionAccess } from '../../middleware/auth.js';
import { displayEngineCode, displayRouteSlug } from '../../engines/index.js';
import {
  getUserEngineScope,
  isPromptCodeAllowed,
  submitModuleForApproval,
  upsertRoleUserDraftAnswer,
} from './assignments.service.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const IIRA_REG_DIR = path.resolve(__dirname, '../../methodology/iira_registry');

const router = Router();
router.use(authenticate, requireInstitutionAccess);

function mapInternalProductCode(engineCode: string): string {
  const c = String(engineCode || '').trim().toUpperCase();
  if (c === 'ARII' || c === 'ARUI') return 'arui';
  return c.toLowerCase();
}

async function loadEngineDomainQuestions(engineCode: string, allowedModules: string[], allowedQ: Set<string> | null) {
  const code = displayEngineCode(engineCode);
  const pCode = mapInternalProductCode(code);
  const mvRes = await query(
    `SELECT id FROM methodology_versions WHERE product_code = $1 AND is_active = true LIMIT 1`,
    [pCode],
  );
  const mvId = mvRes.rows[0]?.id || null;

  let domains: any[] = [];
  let questions: any[] = [];

  if (mvId) {
    const dRes = await query(
      `SELECT code, name, sort_order FROM domains WHERE methodology_version_id = $1 ORDER BY sort_order ASC`,
      [mvId],
    );
    domains = dRes.rows.filter((d) => allowedModules.length === 0 || allowedModules.includes(String(d.code).toUpperCase()));

    const qRes = await query(
      `SELECT id, code, domain_code, prompt, input_type FROM questions
       WHERE methodology_version_id = $1 ORDER BY domain_code, sort_order ASC, code ASC`,
      [mvId],
    );
    questions = qRes.rows
      .map((q) => {
        const promptId = q.domain_code && q.code && !String(q.code).startsWith(q.domain_code)
          ? `${q.domain_code}-${q.code}`
          : q.code;
        return {
          code: q.code,
          promptId,
          moduleCode: String(q.domain_code || '').toUpperCase(),
          prompt: q.prompt,
          inputType: q.input_type || 'Single',
        };
      })
      .filter((q) => {
        if (allowedModules.length > 0 && !allowedModules.includes(q.moduleCode)) return false;
        if (allowedQ && !isPromptCodeAllowed(q.promptId, q.moduleCode, allowedQ)) return false;
        return true;
      });
  } else if (pCode === 'iira' && fs.existsSync(path.join(IIRA_REG_DIR, 'dimensions.json'))) {
    const dims = JSON.parse(fs.readFileSync(path.join(IIRA_REG_DIR, 'dimensions.json'), 'utf8'));
    const qs = JSON.parse(fs.readFileSync(path.join(IIRA_REG_DIR, 'questions.json'), 'utf8'));
    domains = dims
      .map((d: any, i: number) => ({ code: d.dimensionId, name: d.title, sort_order: i + 1 }))
      .filter((d: any) => allowedModules.length === 0 || allowedModules.includes(String(d.code).toUpperCase()));
    questions = qs
      .map((q: any) => ({
        code: q.questionId,
        promptId: q.questionId,
        moduleCode: String(q.dimensionId || '').toUpperCase(),
        prompt: q.questionText,
        inputType: 'Maturity',
      }))
      .filter((q: any) => {
        if (allowedModules.length > 0 && !allowedModules.includes(q.moduleCode)) return false;
        if (allowedQ && !isPromptCodeAllowed(q.promptId, q.moduleCode, allowedQ)) return false;
        return true;
      });
  }

  return { domains, questions };
}

/**
 * GET /api/v1/mira/workspace/three-level/overview
 * Strictly returns ONLY the authenticated user's own assigned engines, modules, questions,
 * drafts, submissions, pending reviews, correction-required items, and approved data.
 */
router.get('/three-level/overview', async (req, res) => {
  const userId = req.user!.id;
  const instId = req.user!.institutionId;
  if (!instId) {
    return res.json({
      user: req.user,
      assignedEngines: [],
      assignedModules: [],
      assignedQuestions: [],
      submissions: [],
      drafts: [],
      pendingReview: [],
      correctionRequired: [],
      rejectedSubmissions: [],
      approvedSubmissions: [],
      approvedRecords: [],
      notifications: [],
    });
  }

  try {
    const [uRes, instRes, uaRes, subsRes, ansRes, appRes, notifRes] = await Promise.all([
      query(
        `SELECT id, email, name, role, designation, department, role_label, phone, account_status, last_login_at
         FROM users WHERE id = $1`,
        [userId],
      ),
      query(`SELECT id, name, institution_code, institution_type, location FROM institutions WHERE id = $1`, [instId]),
      query(
        `SELECT ua.*, me.name AS engine_name, me.tagline, me.internal_product_code
         FROM user_assignments ua
         JOIN mira_engines me ON me.code = ua.engine_code
         JOIN institution_engines ie ON ie.institution_id = ua.institution_id AND ie.engine_code = ua.engine_code AND ie.activation_status = 'ACTIVE'
         WHERE ua.user_id = $1 AND ua.institution_id = $2 AND ua.is_active = true
         ORDER BY me.sort_order ASC`,
        [userId, instId],
      ),
      query(
        `SELECT s.*, me.name AS engine_name, rev.name AS reviewer_name,
                (SELECT COUNT(*)::int FROM submission_answers sa WHERE sa.submission_id = s.id) AS answers_count
         FROM submissions s
         LEFT JOIN mira_engines me ON me.code = UPPER(s.engine_code)
         LEFT JOIN users rev ON rev.id = s.reviewed_by
         WHERE s.user_id = $1 AND s.institution_id = $2
         ORDER BY s.updated_at DESC`,
        [userId, instId],
      ),
      query(
        `SELECT sa.* FROM submission_answers sa
         JOIN submissions s ON s.id = sa.submission_id
         WHERE sa.user_id = $1 AND sa.institution_id = $2`,
        [userId, instId],
      ),
      query(
        `SELECT ar.*, app_u.name AS approved_by_name
         FROM approved_records ar
         JOIN users app_u ON app_u.id = ar.approved_by
         WHERE ar.institution_id = $1 AND ar.submitted_by = $2
         ORDER BY ar.published_at DESC`,
        [instId, userId],
      ),
      query(
        `SELECT * FROM mira_notifications
         WHERE user_id = $1 AND institution_id = $2
         ORDER BY created_at DESC LIMIT 50`,
        [userId, instId],
      ),
    ]);

    const answerByKey = new Map<string, any>();
    for (const a of ansRes.rows) {
      answerByKey.set(`${String(a.engine_code).toUpperCase()}::${a.prompt_id}`, a);
    }

    const assignedEngines: any[] = [];
    const assignedModules: any[] = [];
    const assignedQuestions: any[] = [];

    for (const ua of uaRes.rows) {
      const pCode = ua.internal_product_code || mapInternalProductCode(ua.engine_code);
      const routeSlug = displayRouteSlug(ua.engine_code);
      const asmRes = await query(
        `SELECT id, status, stage FROM assessments
         WHERE institution_id = $1 AND LOWER(product_code) = LOWER($2)
         ORDER BY created_at DESC LIMIT 1`,
        [instId, pCode],
      );
      const assessmentId = asmRes.rows[0]?.id || null;

      const scope = await getUserEngineScope(userId, instId, ua.engine_code);
      const { domains, questions } = await loadEngineDomainQuestions(
        ua.engine_code,
        scope.allowedModules,
        scope.allowedQuestionCodes,
      );

      assignedEngines.push({
        assignmentId: ua.id,
        engineCode: ua.engine_code,
        engineName: ua.engine_name,
        tagline: ua.tagline,
        routeSlug,
        assessmentId,
        moduleCount: domains.length,
        questionCount: questions.length,
        designation: ua.designation,
        department: ua.department,
        roleTitle: ua.role_title,
      });

      for (const d of domains) {
        const modQuestions = questions.filter((q) => q.moduleCode === String(d.code).toUpperCase());
        const answeredCount = modQuestions.filter((q) => answerByKey.has(`${ua.engine_code}::${q.promptId}`)).length;
        const latestSub = subsRes.rows.find(
          (s) => String(s.engine_code).toUpperCase() === ua.engine_code && String(s.module_code).toUpperCase() === String(d.code).toUpperCase(),
        );
        const existingFormUrl = `/${routeSlug}/assessment/${d.code}`;

        assignedModules.push({
          engineCode: ua.engine_code,
          engineName: ua.engine_name,
          routeSlug,
          assessmentId,
          moduleCode: d.code,
          moduleName: d.name,
          questionCount: modQuestions.length,
          answeredCount,
          submissionId: latestSub?.id || null,
          submissionStatus: latestSub?.status || 'NOT_STARTED',
          submissionVersion: latestSub?.version || 1,
          latestRemarks: latestSub?.latest_remarks || null,
          existingFormUrl,
        });
      }

      for (const q of questions) {
        const saved = answerByKey.get(`${ua.engine_code}::${q.promptId}`);
        const formUrl = routeSlug === 'iira'
          ? `/iira/assessment/${q.moduleCode}`
          : `/${routeSlug}/assessment/${q.moduleCode}?p=${encodeURIComponent(q.promptId)}`;
        assignedQuestions.push({
          engineCode: ua.engine_code,
          engineName: ua.engine_name,
          routeSlug,
          assessmentId,
          moduleCode: q.moduleCode,
          questionCode: q.code,
          promptId: q.promptId,
          prompt: q.prompt,
          inputType: q.inputType,
          existingFormUrl: formUrl,
          savedState: saved?.state || null,
          savedValue: saved?.response_value_json ?? null,
          savedNotes: saved?.notes || null,
        });
      }
    }

    const submissions = subsRes.rows;
    const drafts = submissions.filter((s) => s.status === 'DRAFT');
    const pendingReview = submissions.filter((s) => ['SUBMITTED', 'UNDER_REVIEW', 'RESUBMITTED'].includes(s.status));
    const correctionRequired = submissions.filter((s) => ['CHANGES_REQUESTED', 'REJECTED'].includes(s.status));
    const approvedSubmissions = submissions.filter((s) => s.status === 'APPROVED');

    return res.json({
      user: uRes.rows[0] || req.user,
      institution: instRes.rows[0] || null,
      assignedEngines,
      assignedModules,
      assignedQuestions,
      submissions,
      drafts,
      pendingReview,
      correctionRequired,
      rejectedSubmissions: submissions.filter((s) => s.status === 'REJECTED'),
      approvedSubmissions,
      approvedRecords: appRes.rows,
      notifications: notifRes.rows,
    });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Failed to load user workspace overview' });
  }
});

/**
 * GET /api/v1/mira/workspace/three-level/submissions/:submissionId
 * View own submission details + institute remarks + versioned approval history.
 */
router.get('/three-level/submissions/:submissionId', async (req, res) => {
  const userId = req.user!.id;
  const instId = req.user!.institutionId;
  try {
    const subRes = await query(
      `SELECT s.*, me.name AS engine_name
       FROM submissions s
       LEFT JOIN mira_engines me ON me.code = UPPER(s.engine_code)
       WHERE s.id = $1 AND s.user_id = $2 AND s.institution_id = $3`,
      [req.params.submissionId, userId, instId],
    );
    if (subRes.rows.length === 0) return res.status(404).json({ error: 'Submission not found' });

    const ansRes = await query(
      `SELECT * FROM submission_answers WHERE submission_id = $1 ORDER BY module_code, prompt_id ASC`,
      [req.params.submissionId],
    );
    const histRes = await query(
      `SELECT ah.*, act.name AS actor_name
       FROM approval_history ah
       LEFT JOIN users act ON act.id = ah.actor_user_id
       WHERE ah.submission_id = $1
       ORDER BY ah.created_at DESC`,
      [req.params.submissionId],
    );
    return res.json({
      submission: subRes.rows[0],
      answers: ansRes.rows,
      approvalHistory: histRes.rows,
    });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Failed to load submission history' });
  }
});

/**
 * POST /api/v1/mira/workspace/submissions/draft
 * Save draft answers for an assigned engine & module directly (also invoked via existing forms).
 */
router.post('/submissions/draft', forbidMiraEmployeeMutation, async (req, res) => {
  const userId = req.user!.id;
  const instId = req.user!.institutionId;
  if (!instId) return res.status(403).json({ error: 'Institute context required.' });

  const { engineCode, moduleCode, assessmentId, answers } = req.body || {};
  const cleanEngine = displayEngineCode(String(engineCode || 'ARII'));
  const cleanMod = String(moduleCode || '').trim().toUpperCase();
  if (!cleanMod || !Array.isArray(answers) || answers.length === 0) {
    return res.status(400).json({ error: 'engineCode, moduleCode, and at least one answer are required.' });
  }

  try {
    const scope = await getUserEngineScope(userId, instId, cleanEngine);
    if (!scope.hasAssignment || (scope.allowedModules.length > 0 && !scope.allowedModules.includes(cleanMod))) {
      return res.status(403).json({ error: 'MODULE_ACCESS_FORBIDDEN', message: `Module ${cleanMod} is not assigned to you.` });
    }

    let resolvedAsmId = assessmentId || null;
    if (!resolvedAsmId) {
      const pCode = mapInternalProductCode(cleanEngine);
      const aRes = await query(
        `SELECT id FROM assessments WHERE institution_id = $1 AND LOWER(product_code) = LOWER($2) ORDER BY created_at DESC LIMIT 1`,
        [instId, pCode],
      );
      resolvedAsmId = aRes.rows[0]?.id || null;
    }

    let latestSub: any = null;
    const savedAnswers: any[] = [];
    for (const ans of answers) {
      const promptId = String(ans.promptId || '').trim();
      if (!promptId) continue;
      if (scope.allowedQuestionCodes && !isPromptCodeAllowed(promptId, cleanMod, scope.allowedQuestionCodes)) {
        return res.status(403).json({ error: 'QUESTION_SCOPE_FORBIDDEN', message: `Question ${promptId} is not assigned to you.` });
      }
      const r = await upsertRoleUserDraftAnswer({
        institutionId: instId,
        assessmentId: resolvedAsmId,
        assignmentId: scope.assignmentId,
        userId,
        engineCode: cleanEngine,
        moduleCode: cleanMod,
        promptId,
        state: ans.state || 'answered',
        value: ans.value,
        structuredPayload: ans.structuredPayload,
        notes: ans.notes ?? ans.note ?? null,
      });
      latestSub = r.submission;
      savedAnswers.push(r.answer);
    }

    return res.json({ success: true, submission: latestSub, answers: savedAnswers });
  } catch (err: any) {
    return res.status(err?.statusCode || 500).json({ error: err?.code || 'DRAFT_SAVE_FAILED', message: err?.message });
  }
});

/**
 * POST /api/v1/mira/workspace/submissions/submit
 * SUBMIT FOR APPROVAL or RESUBMIT corrected answers.
 */
router.post('/submissions/submit', forbidMiraEmployeeMutation, async (req, res) => {
  const instId = req.user!.institutionId;
  if (!instId) return res.status(403).json({ error: 'Institute context required.' });
  const { submissionId, engineCode, moduleCode, notes } = req.body || {};

  try {
    const sub = await submitModuleForApproval({
      institutionId: instId,
      userId: req.user!.id,
      userRole: req.user!.role,
      submissionId: submissionId || null,
      engineCode: engineCode || null,
      moduleCode: moduleCode || null,
      notes: notes || null,
    });
    return res.json({ success: true, submission: sub });
  } catch (err: any) {
    return res.status(err?.statusCode || 500).json({ error: err?.code || 'SUBMIT_FAILED', message: err?.message });
  }
});

export default router;
