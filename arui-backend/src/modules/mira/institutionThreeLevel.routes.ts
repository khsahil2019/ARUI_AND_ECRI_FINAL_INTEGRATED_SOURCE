import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { Router } from 'express';
import { pool, query } from '../../db/index.js';
import { authenticate, forbidMiraEmployeeMutation, requireInstitutionAccess } from '../../middleware/auth.js';
import { displayEngineCode } from '../../engines/index.js';
import { recordAuditEvent } from './audit.service.js';
import { createSingleUseInvitation } from './invitations.service.js';
import { notifyRoleUserWelcomeActivation, sendThreeLevelNotification, resolvePortalBaseUrl } from './email.service.js';
import { reviewAndPublishSubmission } from './assignments.service.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const IIRA_REG_DIR = path.resolve(__dirname, '../../methodology/iira_registry');

const router = Router();
router.use(authenticate, requireInstitutionAccess);

function requireInstituteAdmin(req: any, res: any, next: any) {
  const role = String(req.user?.role || '').toUpperCase();
  if (!['INSTITUTION_ADMIN', 'SUPER_ADMIN'].includes(role)) {
    return res.status(403).json({
      error: 'INSTITUTE_ADMIN_REQUIRED',
      message: 'Only authorized Institute Administrators may manage institute users, assignments, or approvals.',
    });
  }
  return next();
}

function mapInternalProductCode(engineCode: string): string {
  const c = String(engineCode || '').trim().toUpperCase();
  if (c === 'ARII' || c === 'ARUI') return 'arui';
  return c.toLowerCase();
}

async function resolveInstitutionIdForRequest(req: any): Promise<string | null> {
  if (req.user?.institutionId) return req.user.institutionId;
  const qInst = req.query?.institutionId ? String(req.query.institutionId) : null;
  if (req.user?.role?.toUpperCase() === 'SUPER_ADMIN' && qInst) return qInst;
  return null;
}

async function loadEngineModulesAndQuestions(engineCode: string) {
  const code = displayEngineCode(engineCode);
  const pCode = mapInternalProductCode(code);
  const mvRes = await query(
    `SELECT id, version FROM methodology_versions WHERE product_code = $1 AND is_active = true LIMIT 1`,
    [pCode],
  );
  const mvId = mvRes.rows[0]?.id || null;

  let modules: any[] = [];
  let questions: any[] = [];

  if (mvId) {
    const dRes = await query(
      `SELECT id, code, name, sort_order FROM domains WHERE methodology_version_id = $1 ORDER BY sort_order ASC`,
      [mvId],
    );
    modules = dRes.rows;

    const qRes = await query(
      `SELECT id, code, domain_code, prompt, input_type, role, sort_order
       FROM questions
       WHERE methodology_version_id = $1
       ORDER BY domain_code, sort_order ASC, code ASC`,
      [mvId],
    );
    questions = qRes.rows.map((q) => {
      const promptId = q.domain_code && q.code && !String(q.code).startsWith(q.domain_code)
        ? `${q.domain_code}-${q.code}`
        : q.code;
      return {
        id: q.id,
        code: q.code,
        promptId,
        moduleCode: q.domain_code,
        prompt: q.prompt,
        inputType: q.input_type || 'Single',
      };
    });
  } else if (pCode === 'iira' && fs.existsSync(path.join(IIRA_REG_DIR, 'dimensions.json'))) {
    const dims = JSON.parse(fs.readFileSync(path.join(IIRA_REG_DIR, 'dimensions.json'), 'utf8'));
    const qs = JSON.parse(fs.readFileSync(path.join(IIRA_REG_DIR, 'questions.json'), 'utf8'));
    modules = dims.map((d: any, i: number) => ({ id: d.dimensionId, code: d.dimensionId, name: d.title, sort_order: i + 1 }));
    questions = qs.map((q: any) => ({
      id: null,
      code: q.questionId,
      promptId: q.questionId,
      moduleCode: q.dimensionId,
      prompt: q.questionText,
      inputType: 'Maturity',
    }));
  }

  return { modules, questions };
}

/**
 * GET /api/v1/mira/institution/three-level/overview
 */
router.get('/three-level/overview', requireInstituteAdmin, async (req, res) => {
  const instId = await resolveInstitutionIdForRequest(req);
  if (!instId) return res.status(400).json({ error: 'Institute context is required.' });

  try {
    const [instRes, engRes, userStats, subStats, notifRes] = await Promise.all([
      query(`SELECT * FROM institutions WHERE id = $1`, [instId]),
      query(
        `SELECT ie.*, me.name AS engine_name, me.tagline, me.dimensions_count_label, me.readiness_status, me.internal_product_code,
                (SELECT id FROM assessments a WHERE a.institution_id = ie.institution_id AND LOWER(a.product_code) = LOWER(me.internal_product_code) ORDER BY a.created_at DESC LIMIT 1) AS assessment_id
         FROM institution_engines ie
         JOIN mira_engines me ON me.code = ie.engine_code
         WHERE ie.institution_id = $1 AND ie.activation_status = 'ACTIVE'
         ORDER BY me.sort_order ASC`,
        [instId],
      ),
      query(
        `SELECT
           COUNT(*)::int AS total_users,
           COUNT(*) FILTER (WHERE COALESCE(account_status, 'ACTIVE') <> 'SUSPENDED')::int AS active_users
         FROM users WHERE institution_id = $1 AND role IN ('ROLE_OWNER','CONTRIBUTOR')`,
        [instId],
      ),
      query(
        `SELECT
           COUNT(*)::int AS total_submissions,
           COUNT(*) FILTER (WHERE status IN ('SUBMITTED','UNDER_REVIEW','RESUBMITTED'))::int AS pending_submissions,
           COUNT(*) FILTER (WHERE status = 'APPROVED')::int AS approved_submissions,
           COUNT(*) FILTER (WHERE status = 'REJECTED')::int AS rejected_submissions,
           COUNT(*) FILTER (WHERE status = 'CHANGES_REQUESTED')::int AS changes_requested_submissions,
           COUNT(*) FILTER (WHERE status = 'DRAFT')::int AS draft_submissions
         FROM submissions WHERE institution_id = $1`,
        [instId],
      ),
      query(
        `SELECT COUNT(*)::int AS unread FROM mira_notifications
         WHERE institution_id = $1 AND read_at IS NULL
           AND (user_id = $2 OR user_id IS NULL)`,
        [instId, req.user!.id],
      ),
    ]);

    const uRow = userStats.rows[0] || {};
    const sRow = subStats.rows[0] || {};

    return res.json({
      institution: instRes.rows[0] || null,
      authorizedEngines: engRes.rows,
      stats: {
        authorizedEngines: engRes.rows.length,
        totalUsers: Number(uRow.total_users || 0),
        activeUsers: Number(uRow.active_users || 0),
        totalSubmissions: Number(sRow.total_submissions || 0),
        pendingSubmissions: Number(sRow.pending_submissions || 0),
        approvedSubmissions: Number(sRow.approved_submissions || 0),
        rejectedSubmissions: Number(sRow.rejected_submissions || 0),
        changesRequestedSubmissions: Number(sRow.changes_requested_submissions || 0),
        draftSubmissions: Number(sRow.draft_submissions || 0),
        unreadNotifications: Number(notifRes.rows[0]?.unread || 0),
      },
    });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Failed to load Institute three-level overview' });
  }
});

/**
 * GET /api/v1/mira/institution/modules
 * Returns existing modules & questions STRICTLY for engines authorized by Super Admin for this Institute.
 */
router.get('/modules', requireInstituteAdmin, async (req, res) => {
  const instId = await resolveInstitutionIdForRequest(req);
  if (!instId) return res.status(400).json({ error: 'Institute context required.' });

  const requestedEngine = req.query.engineCode ? displayEngineCode(String(req.query.engineCode)) : null;

  try {
    const authEngRes = await query(
      `SELECT ie.engine_code, me.name, me.internal_product_code, me.dimensions_count_label
       FROM institution_engines ie
       JOIN mira_engines me ON me.code = ie.engine_code
       WHERE ie.institution_id = $1 AND ie.activation_status = 'ACTIVE'
       ORDER BY me.sort_order ASC`,
      [instId],
    );
    const authorizedCodes = new Set(authEngRes.rows.map((r) => String(r.engine_code).toUpperCase()));

    if (requestedEngine && !authorizedCodes.has(requestedEngine)) {
      return res.status(403).json({
        error: 'ENGINE_NOT_AUTHORIZED',
        message: `Engine ${requestedEngine} has not been authorized for this institute by Super Admin.`,
      });
    }

    const enginesOut: any[] = [];
    for (const row of authEngRes.rows) {
      if (requestedEngine && row.engine_code !== requestedEngine) continue;
      const { modules, questions } = await loadEngineModulesAndQuestions(row.engine_code);
      enginesOut.push({
        engineCode: row.engine_code,
        engineName: row.name,
        internalProductCode: row.internal_product_code,
        modulesCount: modules.length,
        questionsCount: questions.length,
        modules,
        questions,
      });
    }

    return res.json({ engines: enginesOut });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Failed to fetch authorized modules' });
  }
});

/**
 * GET /api/v1/mira/institution/users
 * Lists role-based users created by this institute, their module/question assignments & progress.
 */
router.get('/users', requireInstituteAdmin, async (req, res) => {
  const instId = await resolveInstitutionIdForRequest(req);
  if (!instId) return res.status(400).json({ error: 'Institute context required.' });

  try {
    const usersRes = await query(
      `SELECT
         u.id, u.email, u.name, u.role, u.designation, u.department, u.role_label, u.phone,
         COALESCE(u.account_status, 'ACTIVE') AS account_status,
         u.email_verified, u.invited_at, u.activated_at, u.last_login_at, u.created_at,
         COALESCE(
           (SELECT json_agg(json_build_object(
              'id', ua.id,
              'engineCode', ua.engine_code,
              'moduleCodes', ua.module_codes_json,
              'questionScopeMode', ua.question_scope_mode,
              'designation', ua.designation,
              'department', ua.department,
              'roleTitle', ua.role_title,
              'isActive', ua.is_active,
              'questionCodes', COALESCE((SELECT json_agg(aq.question_code ORDER BY aq.module_code, aq.question_code) FROM assignment_questions aq WHERE aq.assignment_id = ua.id AND aq.is_active = true), '[]'::json)
           ) ORDER BY ua.engine_code)
            FROM user_assignments ua WHERE ua.user_id = u.id AND ua.institution_id = $1 AND ua.is_active = true),
           '[]'::json
         ) AS assignments,
         (SELECT COUNT(*)::int FROM submissions s WHERE s.user_id = u.id AND s.institution_id = $1 AND s.status = 'DRAFT') AS draft_count,
         (SELECT COUNT(*)::int FROM submissions s WHERE s.user_id = u.id AND s.institution_id = $1 AND s.status IN ('SUBMITTED','UNDER_REVIEW','RESUBMITTED')) AS pending_count,
         (SELECT COUNT(*)::int FROM submissions s WHERE s.user_id = u.id AND s.institution_id = $1 AND s.status = 'APPROVED') AS approved_count,
         (SELECT COUNT(*)::int FROM submissions s WHERE s.user_id = u.id AND s.institution_id = $1 AND s.status IN ('REJECTED','CHANGES_REQUESTED')) AS returned_count
       FROM users u
       WHERE u.institution_id = $1 AND u.role IN ('ROLE_OWNER','CONTRIBUTOR')
       ORDER BY u.created_at DESC`,
      [instId],
    );
    return res.json({ users: usersRes.rows });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Failed to load institute users' });
  }
});

/**
 * POST /api/v1/mira/institution/users
 * Institute creates a role-based user and assigns authorized Engine, Modules, and optional specific Questions.
 * Generates single-use expiring activation link and emails welcome instructions (no plaintext password).
 */
router.post('/users', requireInstituteAdmin, forbidMiraEmployeeMutation, async (req, res) => {
  const instId = await resolveInstitutionIdForRequest(req);
  if (!instId) return res.status(400).json({ error: 'Institute context required.' });

  const {
    fullName,
    name,
    email,
    designation,
    department,
    roleTitle,
    roleLabel,
    role = 'ROLE_OWNER',
    phone,
    engineCode,
    moduleCodes = [],
    questionCodes = [],
  } = req.body || {};

  const cleanName = String(fullName || name || '').trim();
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanEngine = displayEngineCode(String(engineCode || ''));
  const targetRole = String(role || 'ROLE_OWNER').toUpperCase() === 'CONTRIBUTOR' ? 'CONTRIBUTOR' : 'ROLE_OWNER';

  if (cleanName.length < 2 || !cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return res.status(400).json({ error: 'Valid full name and email address are required.' });
  }

  try {
    // Verify Super Admin authorized this engine for this institute
    const engAuth = await query(
      `SELECT ie.id, me.name AS engine_name
       FROM institution_engines ie
       JOIN mira_engines me ON me.code = ie.engine_code
       WHERE ie.institution_id = $1 AND ie.engine_code = $2 AND ie.activation_status = 'ACTIVE'`,
      [instId, cleanEngine],
    );
    if (authCheckEmpty(engAuth)) {
      return res.status(403).json({
        error: 'ENGINE_NOT_AUTHORIZED',
        message: `Engine ${cleanEngine} is not authorized for your institute.`,
      });
    }
    const engineName = engAuth.rows[0].engine_name;

    // Cross-institute isolation check
    const existing = await query(`SELECT id, institution_id, role, email_verified FROM users WHERE LOWER(email) = $1`, [cleanEmail]);
    if (existing.rows.length > 0 && existing.rows[0].institution_id && existing.rows[0].institution_id !== instId) {
      return res.status(409).json({
        error: 'CROSS_INSTITUTE_EMAIL_CONFLICT',
        message: 'This email is already registered under a different institute.',
      });
    }
    if (existing.rows.length > 0 && !existing.rows[0].institution_id) {
      return res.status(409).json({
        error: 'PLATFORM_ACCOUNT_CONFLICT',
        message: 'This email belongs to a platform-level governance account.',
      });
    }

    const instRes = await query(`SELECT id, name FROM institutions WHERE id = $1`, [instId]);
    const institutionName = instRes.rows[0]?.name || 'Institute';

    // Validate requested modules & questions against existing engine schema
    const { modules, questions } = await loadEngineModulesAndQuestions(cleanEngine);
    const validModSet = new Set(modules.map((m) => String(m.code).toUpperCase()));
    const cleanModules: string[] = Array.isArray(moduleCodes)
      ? [...new Set(moduleCodes.map((m: any) => String(m || '').trim().toUpperCase()).filter((m) => validModSet.has(m)))]
      : [];

    if (cleanModules.length === 0) {
      return res.status(400).json({
        error: 'MODULE_SELECTION_REQUIRED',
        message: `Select at least one valid module for ${cleanEngine}.`,
      });
    }

    const cleanQCodes: string[] = Array.isArray(questionCodes)
      ? [...new Set(questionCodes.map((q: any) => String(q || '').trim()).filter(Boolean))]
      : [];

    // Create or update Role-Based User row first so Institute sees pending activation & can manage immediately
    let targetUserId = existing.rows[0]?.id as string | undefined;
    if (!targetUserId) {
      const placeholderHash = await bcrypt.hash(crypto.randomBytes(24).toString('hex'), 10);
      const uIns = await query(
        `INSERT INTO users (
           institution_id, email, password_hash, name, role, designation, department, role_label, phone,
           email_verified, account_status, invited_at, created_by_user_id
         ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,false,'PENDING_ACTIVATION',NOW(),$10)
         RETURNING id`,
        [
          instId,
          cleanEmail,
          placeholderHash,
          cleanName,
          targetRole,
          designation || roleTitle || roleLabel || 'Faculty / Department User',
          department || null,
          roleLabel || roleTitle || designation || targetRole,
          phone || null,
          req.user!.id,
        ],
      );
      targetUserId = uIns.rows[0].id as string;
    } else {
      await query(
        `UPDATE users
         SET name = COALESCE(NULLIF($2,''), name),
             department = COALESCE($3, department),
             role_label = COALESCE($4, role_label),
             designation = COALESCE($5, designation),
             phone = COALESCE($6, phone),
             updated_at = NOW()
         WHERE id = $1`,
        [targetUserId, cleanName, department || null, roleLabel || roleTitle || designation || null, designation || null, phone || null],
      );
    }

    const invite = await createSingleUseInvitation({
      inviteType: 'ROLE_OWNER',
      institutionId: instId,
      userId: targetUserId,
      email: cleanEmail,
      fullName: cleanName,
      designation: designation || roleTitle || roleLabel || 'Faculty / Department User',
      phone: phone || null,
      invitedBy: req.user!.id,
      metadata: { targetRole, department: department || null, engineCode: cleanEngine },
    });

    const scopeMode = cleanQCodes.length > 0 ? 'SPECIFIC_QUESTIONS' : 'ALL_IN_MODULES';
    const uaRes = await query(
      `INSERT INTO user_assignments (
         institution_id, user_id, engine_code, module_codes_json, question_scope_mode,
         designation, department, role_title, assigned_by, is_active, updated_at
       ) VALUES ($1,$2,$3,$4::jsonb,$5,$6,$7,$8,$9,true,NOW())
       ON CONFLICT (institution_id, user_id, engine_code) DO UPDATE SET
         module_codes_json = EXCLUDED.module_codes_json,
         question_scope_mode = EXCLUDED.question_scope_mode,
         designation = EXCLUDED.designation,
         department = EXCLUDED.department,
         role_title = EXCLUDED.role_title,
         assigned_by = EXCLUDED.assigned_by,
         is_active = true,
         updated_at = NOW()
       RETURNING *`,
      [
        instId,
        targetUserId,
        cleanEngine,
        JSON.stringify(cleanModules),
        scopeMode,
        designation || null,
        department || null,
        roleLabel || roleTitle || designation || targetRole,
        req.user!.id,
      ],
    );
    const assignment = uaRes.rows[0];

    await query(`DELETE FROM assignment_questions WHERE assignment_id = $1`, [assignment.id]);
    if (scopeMode === 'SPECIFIC_QUESTIONS') {
      const qLookup = new Map<string, any>();
      for (const q of questions) {
        qLookup.set(q.promptId, q);
        qLookup.set(q.code, q);
      }
      for (const qc of cleanQCodes) {
        const meta = qLookup.get(qc);
        const mod = meta?.moduleCode || cleanModules[0];
        if (!cleanModules.includes(String(mod).toUpperCase())) continue;
        await query(
          `INSERT INTO assignment_questions (
             assignment_id, institution_id, user_id, engine_code, module_code, question_id, question_code, is_active
           ) VALUES ($1,$2,$3,$4,$5,$6,$7,true)
           ON CONFLICT (assignment_id, module_code, question_code) DO UPDATE SET is_active = true`,
          [assignment.id, instId, targetUserId, cleanEngine, mod, meta?.id || null, meta?.promptId || qc],
        );
      }
    }

    await notifyRoleUserWelcomeActivation({
      institutionId: instId,
      institutionName,
      userId: targetUserId,
      userName: cleanName,
      userEmail: cleanEmail,
      designation: designation || null,
      department: department || null,
      engineCode: cleanEngine,
      engineName,
      moduleCodes: cleanModules,
      activationPath: invite.activationPath,
    }).catch(() => {});

    await recordAuditEvent({
      actorId: req.user!.id,
      actorRole: req.user!.role.toUpperCase(),
      tenantId: instId,
      objectType: 'USER_ASSIGNMENT',
      objectId: assignment.id,
      action: 'INSTITUTE_CREATED_ASSIGNED_USER',
      after: {
        userId: targetUserId,
        email: cleanEmail,
        designation: designation || null,
        department: department || null,
        engineCode: cleanEngine,
        modules: cleanModules,
        questionScopeMode: scopeMode,
        specificQuestionsCount: cleanQCodes.length,
      },
    });

    return res.status(201).json({
      success: true,
      user: {
        id: targetUserId,
        name: cleanName,
        email: cleanEmail,
        role: targetRole.toLowerCase(),
        designation: designation || null,
        department: department || null,
      },
      assignment,
      invitation: {
        invitationId: invite.invitationId,
        activationPath: invite.activationPath,
        expiresAt: invite.expiresAt,
      },
    });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Failed to create role-based user' });
  }
});

function authCheckEmpty(r: any) {
  return !r || !r.rows || r.rows.length === 0;
}

/**
 * PUT /api/v1/mira/institution/users/:userId/assignments
 * Updates an existing user's assigned engines, modules, and specific questions.
 */
router.put('/users/:userId/assignments', requireInstituteAdmin, forbidMiraEmployeeMutation, async (req, res) => {
  const instId = await resolveInstitutionIdForRequest(req);
  if (!instId) return res.status(400).json({ error: 'Institute context required.' });
  const userId = String(req.params.userId);
  const { engineCode, moduleCodes = [], questionCodes = [], designation, department, roleTitle } = req.body || {};
  const cleanEngine = displayEngineCode(String(engineCode || ''));

  try {
    const uRes = await query(`SELECT id, name, email, institution_id FROM users WHERE id = $1`, [userId]);
    if (uRes.rows.length === 0) return res.status(404).json({ error: 'User not found' });
    if (uRes.rows[0].institution_id !== instId) {
      return res.status(403).json({ error: 'FORBIDDEN: User belongs to another institute.' });
    }
    const targetUser = uRes.rows[0];

    const engAuth = await query(
      `SELECT ie.id, me.name AS engine_name
       FROM institution_engines ie
       JOIN mira_engines me ON me.code = ie.engine_code
       WHERE ie.institution_id = $1 AND ie.engine_code = $2 AND ie.activation_status = 'ACTIVE'`,
      [instId, cleanEngine],
    );
    if (engAuth.rows.length === 0) {
      return res.status(403).json({ error: 'ENGINE_NOT_AUTHORIZED', message: `Engine ${cleanEngine} is not authorized for your institute.` });
    }

    const { modules, questions } = await loadEngineModulesAndQuestions(cleanEngine);
    const validModSet = new Set(modules.map((m) => String(m.code).toUpperCase()));
    const cleanModules: string[] = Array.isArray(moduleCodes)
      ? [...new Set(moduleCodes.map((m: any) => String(m || '').trim().toUpperCase()).filter((m) => validModSet.has(m)))]
      : [];
    if (cleanModules.length === 0) return res.status(400).json({ error: 'Select at least one valid module.' });

    const cleanQCodes: string[] = Array.isArray(questionCodes)
      ? [...new Set(questionCodes.map((q: any) => String(q || '').trim()).filter(Boolean))]
      : [];
    const scopeMode = cleanQCodes.length > 0 ? 'SPECIFIC_QUESTIONS' : 'ALL_IN_MODULES';

    const uaRes = await query(
      `INSERT INTO user_assignments (
         institution_id, user_id, engine_code, module_codes_json, question_scope_mode,
         designation, department, role_title, assigned_by, is_active, updated_at
       ) VALUES ($1,$2,$3,$4::jsonb,$5,$6,$7,$8,$9,true,NOW())
       ON CONFLICT (institution_id, user_id, engine_code) DO UPDATE SET
         module_codes_json = EXCLUDED.module_codes_json,
         question_scope_mode = EXCLUDED.question_scope_mode,
         designation = COALESCE(EXCLUDED.designation, user_assignments.designation),
         department = COALESCE(EXCLUDED.department, user_assignments.department),
         role_title = COALESCE(EXCLUDED.role_title, user_assignments.role_title),
         assigned_by = EXCLUDED.assigned_by,
         is_active = true,
         updated_at = NOW()
       RETURNING *`,
      [instId, userId, cleanEngine, JSON.stringify(cleanModules), scopeMode, designation || null, department || null, roleTitle || null, req.user!.id],
    );
    const assignment = uaRes.rows[0];

    await query(`DELETE FROM assignment_questions WHERE assignment_id = $1`, [assignment.id]);
    if (scopeMode === 'SPECIFIC_QUESTIONS') {
      const qLookup = new Map<string, any>();
      for (const q of questions) {
        qLookup.set(q.promptId, q);
        qLookup.set(q.code, q);
      }
      for (const qc of cleanQCodes) {
        const meta = qLookup.get(qc);
        const mod = meta?.moduleCode || cleanModules[0];
        if (!cleanModules.includes(String(mod).toUpperCase())) continue;
        await query(
          `INSERT INTO assignment_questions (
             assignment_id, institution_id, user_id, engine_code, module_code, question_id, question_code, is_active
           ) VALUES ($1,$2,$3,$4,$5,$6,$7,true)
           ON CONFLICT (assignment_id, module_code, question_code) DO UPDATE SET is_active = true`,
          [assignment.id, instId, userId, cleanEngine, mod, meta?.id || null, meta?.promptId || qc],
        );
      }
    }

    await sendThreeLevelNotification({
      institutionId: instId,
      recipientUserId: userId,
      recipientEmail: targetUser.email,
      category: 'NEW_ASSIGNMENT',
      title: `New Module Assignment · ${cleanEngine}`,
      body: `You have been assigned modules (${cleanModules.join(', ')}) in ${engAuth.rows[0].engine_name} (${cleanEngine})${cleanQCodes.length > 0 ? ` (${cleanQCodes.length} specific questions)` : ''}. Sign in at ${resolvePortalBaseUrl()}/mira/login.`,
      entityType: 'USER_ASSIGNMENT',
      entityId: assignment.id,
      actionUrl: '/mira/workspace',
    }).catch(() => {});

    await recordAuditEvent({
      actorId: req.user!.id,
      actorRole: req.user!.role.toUpperCase(),
      tenantId: instId,
      objectType: 'USER_ASSIGNMENT',
      objectId: assignment.id,
      action: 'USER_ASSIGNMENTS_UPDATED',
      after: { userId, engineCode: cleanEngine, modules: cleanModules, questionScopeMode: scopeMode },
    });

    return res.json({ success: true, assignment });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Failed to update assignments' });
  }
});

/**
 * PATCH /api/v1/mira/institution/users/:userId/status
 */
router.patch('/users/:userId/status', requireInstituteAdmin, forbidMiraEmployeeMutation, async (req, res) => {
  const instId = await resolveInstitutionIdForRequest(req);
  if (!instId) return res.status(400).json({ error: 'Institute context required.' });
  const userId = String(req.params.userId);
  const status = String(req.body?.status || '').toUpperCase();
  if (!['ACTIVE', 'SUSPENDED'].includes(status)) {
    return res.status(400).json({ error: 'Status must be ACTIVE or SUSPENDED.' });
  }
  if (userId === req.user!.id) {
    return res.status(400).json({ error: 'You cannot suspend your own account.' });
  }

  try {
    const upd = await query(
      `UPDATE users
       SET account_status = $3::varchar,
           deactivated_at = CASE WHEN $3::text = 'SUSPENDED' THEN NOW() ELSE NULL END,
           updated_at = NOW()
       WHERE id = $1 AND institution_id = $2
       RETURNING id, name, email, role, account_status`,
      [userId, instId, status],
    );
    if (upd.rows.length === 0) return res.status(404).json({ error: 'User not found in this institute.' });

    await recordAuditEvent({
      actorId: req.user!.id,
      actorRole: req.user!.role.toUpperCase(),
      tenantId: instId,
      objectType: 'USER',
      objectId: userId,
      action: status === 'ACTIVE' ? 'INSTITUTE_USER_ACTIVATED' : 'INSTITUTE_USER_DEACTIVATED',
    });

    return res.json({ success: true, user: upd.rows[0] });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Failed to update user status' });
  }
});

/**
 * POST /api/v1/mira/institution/users/:userId/resend-activation
 */
router.post('/users/:userId/resend-activation', requireInstituteAdmin, forbidMiraEmployeeMutation, async (req, res) => {
  const instId = await resolveInstitutionIdForRequest(req);
  if (!instId) return res.status(400).json({ error: 'Institute context required.' });
  const userId = String(req.params.userId);

  try {
    const uRes = await query(`SELECT * FROM users WHERE id = $1 AND institution_id = $2`, [userId, instId]);
    if (uRes.rows.length === 0) return res.status(404).json({ error: 'User not found in this institute.' });
    const u = uRes.rows[0];
    const instRes = await query(`SELECT name FROM institutions WHERE id = $1`, [instId]);
    const assignRes = await query(
      `SELECT ua.engine_code, ua.module_codes_json, me.name AS engine_name
       FROM user_assignments ua
       JOIN mira_engines me ON me.code = ua.engine_code
       WHERE ua.user_id = $1 AND ua.institution_id = $2 AND ua.is_active = true
       ORDER BY ua.created_at DESC LIMIT 1`,
      [userId, instId],
    );

    const invite = await createSingleUseInvitation({
      inviteType: 'ROLE_OWNER',
      institutionId: instId,
      userId: u.id,
      email: u.email,
      fullName: u.name,
      designation: u.designation || u.role_label || 'Role User',
      phone: u.phone || null,
      invitedBy: req.user!.id,
    });

    const aRow = assignRes.rows[0];
    await notifyRoleUserWelcomeActivation({
      institutionId: instId,
      institutionName: instRes.rows[0]?.name || 'Institute',
      userId: u.id,
      userName: u.name,
      userEmail: u.email,
      designation: u.designation,
      department: u.department,
      engineCode: aRow?.engine_code || 'ARII',
      engineName: aRow?.engine_name || aRow?.engine_code || 'Assigned Engine',
      moduleCodes: Array.isArray(aRow?.module_codes_json) ? aRow.module_codes_json : [],
      activationPath: invite.activationPath,
    }).catch(() => {});

    return res.json({
      success: true,
      invitation: {
        invitationId: invite.invitationId,
        activationPath: invite.activationPath,
        expiresAt: invite.expiresAt,
      },
    });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Failed to resend activation email' });
  }
});

/**
 * GET /api/v1/mira/institution/submissions
 */
router.get('/submissions', requireInstituteAdmin, async (req, res) => {
  const instId = await resolveInstitutionIdForRequest(req);
  if (!instId) return res.status(400).json({ error: 'Institute context required.' });
  const status = req.query.status ? String(req.query.status).toUpperCase() : null;
  const engineCode = req.query.engineCode ? displayEngineCode(String(req.query.engineCode)) : null;

  try {
    const conds = [`s.institution_id = $1`];
    const params: any[] = [instId];
    if (status) {
      params.push(status);
      conds.push(`s.status = $${params.length}`);
    }
    if (engineCode) {
      params.push(engineCode);
      conds.push(`UPPER(s.engine_code) = $${params.length}`);
    }

    const resRows = await query(
      `SELECT
         s.*,
         me.name AS engine_name,
         u.name AS user_name, u.email AS user_email, u.designation, u.department, u.role_label,
         rev.name AS reviewer_name,
         (SELECT COUNT(*)::int FROM submission_answers sa WHERE sa.submission_id = s.id) AS answers_count
       FROM submissions s
       JOIN users u ON u.id = s.user_id
       LEFT JOIN mira_engines me ON me.code = UPPER(s.engine_code)
       LEFT JOIN users rev ON rev.id = s.reviewed_by
       WHERE ${conds.join(' AND ')}
       ORDER BY s.updated_at DESC
       LIMIT 200`,
      params,
    );
    return res.json({ submissions: resRows.rows });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Failed to fetch institute submissions' });
  }
});

/**
 * GET /api/v1/mira/institution/submissions/:submissionId
 * Inspect submitted answers & full versioned approval history.
 */
router.get('/submissions/:submissionId', requireInstituteAdmin, async (req, res) => {
  const instId = await resolveInstitutionIdForRequest(req);
  if (!instId) return res.status(400).json({ error: 'Institute context required.' });
  const submissionId = String(req.params.submissionId);

  try {
    const subRes = await query(
      `SELECT s.*, u.name AS user_name, u.email AS user_email, u.designation, u.department,
              me.name AS engine_name
       FROM submissions s
       JOIN users u ON u.id = s.user_id
       LEFT JOIN mira_engines me ON me.code = UPPER(s.engine_code)
       WHERE s.id = $1 AND s.institution_id = $2`,
      [submissionId, instId],
    );
    if (subRes.rows.length === 0) return res.status(404).json({ error: 'Submission not found' });
    const sub = subRes.rows[0];

    const { questions } = await loadEngineModulesAndQuestions(sub.engine_code);
    const qMap = new Map<string, any>();
    for (const q of questions) {
      qMap.set(q.promptId, q);
      qMap.set(q.code, q);
    }

    const ansRes = await query(
      `SELECT * FROM submission_answers WHERE submission_id = $1 ORDER BY module_code, prompt_id ASC`,
      [submissionId],
    );
    const answers = ansRes.rows.map((a) => ({
      ...a,
      questionPrompt: qMap.get(a.prompt_id)?.prompt || a.prompt_id,
    }));

    const histRes = await query(
      `SELECT ah.*, act.name AS actor_name, act.email AS actor_email
       FROM approval_history ah
       LEFT JOIN users act ON act.id = ah.actor_user_id
       WHERE ah.submission_id = $1
       ORDER BY ah.created_at DESC`,
      [submissionId],
    );

    return res.json({
      submission: sub,
      answers,
      approvalHistory: histRes.rows,
    });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Failed to inspect submission' });
  }
});

/**
 * POST /api/v1/mira/institution/submissions/:submissionId/review
 * Decision: UNDER_REVIEW | APPROVE | REJECT | REQUEST_CORRECTIONS
 */
router.post('/submissions/:submissionId/review', requireInstituteAdmin, forbidMiraEmployeeMutation, async (req, res) => {
  const instId = await resolveInstitutionIdForRequest(req);
  if (!instId) return res.status(400).json({ error: 'Institute context required.' });
  const submissionId = String(req.params.submissionId);
  const { decision, remarks } = req.body || {};

  try {
    const out = await reviewAndPublishSubmission({
      institutionId: instId,
      reviewerId: req.user!.id,
      reviewerRole: req.user!.role.toUpperCase(),
      submissionId,
      decision,
      remarks: remarks || null,
    });
    return res.json({ success: true, ...out });
  } catch (err: any) {
    return res.status(err?.statusCode || 500).json({
      error: err?.code || 'REVIEW_FAILED',
      message: err?.message || 'Failed to review submission',
    });
  }
});

/**
 * GET /api/v1/mira/institution/approved-records
 */
router.get('/approved-records', requireInstituteAdmin, async (req, res) => {
  const instId = await resolveInstitutionIdForRequest(req);
  if (!instId) return res.status(400).json({ error: 'Institute context required.' });
  const engineCode = req.query.engineCode ? displayEngineCode(String(req.query.engineCode)) : null;

  try {
    const conds = [`ar.institution_id = $1`];
    const params: any[] = [instId];
    if (engineCode) {
      params.push(engineCode);
      conds.push(`UPPER(ar.engine_code) = $${params.length}`);
    }
    const recRes = await query(
      `SELECT ar.*, sub_u.name AS submitted_by_name, sub_u.email AS submitted_by_email, app_u.name AS approved_by_name
       FROM approved_records ar
       JOIN users sub_u ON sub_u.id = ar.submitted_by
       JOIN users app_u ON app_u.id = ar.approved_by
       WHERE ${conds.join(' AND ')}
       ORDER BY ar.published_at DESC
       LIMIT 300`,
      params,
    );
    return res.json({ records: recRes.rows });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Failed to fetch approved records' });
  }
});

/**
 * GET /api/v1/mira/institution/approved-records/export
 */
router.get('/approved-records/export', requireInstituteAdmin, async (req, res) => {
  const instId = await resolveInstitutionIdForRequest(req);
  if (!instId) return res.status(400).json({ error: 'Institute context required.' });
  const format = String(req.query.format || 'csv').toLowerCase();

  try {
    const recRes = await query(
      `SELECT ar.engine_code, ar.module_code, ar.prompt_id, ar.approved_state, ar.approved_value_json,
              ar.approved_notes, ar.approval_remarks, ar.submission_version, ar.published_at,
              sub_u.name AS submitted_by, app_u.name AS approved_by
       FROM approved_records ar
       JOIN users sub_u ON sub_u.id = ar.submitted_by
       JOIN users app_u ON app_u.id = ar.approved_by
       WHERE ar.institution_id = $1
       ORDER BY ar.engine_code, ar.module_code, ar.prompt_id`,
      [instId],
    );

    if (format === 'json') {
      res.setHeader('Content-Disposition', 'attachment; filename="institute_approved_records.json"');
      return res.json({ records: recRes.rows });
    }

    const header = ['Engine', 'Module', 'QuestionID', 'State', 'Answer', 'Notes', 'Version', 'SubmittedBy', 'ApprovedBy', 'Remarks', 'PublishedAt'];
    const esc = (v: any) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const lines = [
      header.join(','),
      ...recRes.rows.map((r) =>
        [
          r.engine_code,
          r.module_code,
          r.prompt_id,
          r.approved_state,
          typeof r.approved_value_json === 'string' ? r.approved_value_json : JSON.stringify(r.approved_value_json),
          r.approved_notes,
          r.submission_version,
          r.submitted_by,
          r.approved_by,
          r.approval_remarks,
          r.published_at,
        ]
          .map(esc)
          .join(','),
      ),
    ];
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="institute_approved_records.csv"');
    return res.send(lines.join('\n'));
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Failed to export approved records' });
  }
});

/**
 * GET /api/v1/mira/institution/notifications & POST .../read
 */
router.get('/notifications', requireInstituteAdmin, async (req, res) => {
  const instId = await resolveInstitutionIdForRequest(req);
  if (!instId) return res.status(400).json({ error: 'Institute context required.' });
  try {
    const nRes = await query(
      `SELECT * FROM mira_notifications
       WHERE institution_id = $1 AND (user_id = $2 OR user_id IS NULL)
       ORDER BY created_at DESC LIMIT 100`,
      [instId, req.user!.id],
    );
    return res.json({ notifications: nRes.rows });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Failed to fetch notifications' });
  }
});

router.post('/notifications/:id/read', requireInstituteAdmin, async (req, res) => {
  const instId = await resolveInstitutionIdForRequest(req);
  try {
    await query(
      `UPDATE mira_notifications SET read_at = COALESCE(read_at, NOW())
       WHERE id = $1 AND institution_id = $2`,
      [req.params.id, instId],
    );
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Failed to mark notification read' });
  }
});

/**
 * PATCH /api/v1/mira/institution/profile
 */
router.patch('/profile', requireInstituteAdmin, forbidMiraEmployeeMutation, async (req, res) => {
  const instId = await resolveInstitutionIdForRequest(req);
  if (!instId) return res.status(400).json({ error: 'Institute context required.' });
  const { name, institutionType, location, website, contactEmail, contactPhone, address } = req.body || {};
  try {
    const upd = await query(
      `UPDATE institutions
       SET name = COALESCE($2, name),
           institution_type = COALESCE($3, institution_type),
           location = COALESCE($4, location),
           website = COALESCE($5, website),
           contact_email = COALESCE($6, contact_email),
           contact_phone = COALESCE($7, contact_phone),
           address = COALESCE($8, address),
           updated_at = NOW()
       WHERE id = $1 RETURNING *`,
      [instId, name || null, institutionType || null, location || null, website || null, contactEmail || null, contactPhone || null, address || null],
    );
    return res.json({ success: true, institution: upd.rows[0] });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Failed to update institute profile' });
  }
});

export default router;
