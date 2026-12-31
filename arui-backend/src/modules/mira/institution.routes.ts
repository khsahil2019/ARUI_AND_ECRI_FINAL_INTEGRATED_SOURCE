import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { Router } from 'express';
import { query, pool } from '../../db/index.js';
import { authenticate, forbidMiraEmployeeMutation, requireRole } from '../../middleware/auth.js';
import { toMiraEngineCode } from '../../engines/index.js';
import { createSingleUseInvitation } from './invitations.service.js';
import { createAndDispatchNotification, recordAuditEvent } from './audit.service.js';

const router = Router();
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function resolveInstitutionId(req: any): string | null {
  if (req.user?.viewAs?.institutionId) return req.user.viewAs.institutionId;
  return req.user?.institutionId || null;
}

function ensureInstAdminOrSuperView(req: any, res: any): string | null {
  const role = String(req.user?.role || '').toUpperCase();
  const isViewAs = Boolean(req.user?.viewAs?.institutionId);
  if (!isViewAs && !['INSTITUTION_ADMIN', 'SUPER_ADMIN'].includes(role)) {
    res.status(403).json({ error: 'FORBIDDEN: Institutional Administrator access required.' });
    return null;
  }
  const instId = resolveInstitutionId(req);
  if (!instId || !UUID_RE.test(instId)) {
    res.status(403).json({ error: 'INSTITUTION_REQUIRED: Account is not bound to an institution.' });
    return null;
  }
  return instId;
}

// 1. Institutional Admin Overview (provisioned engines only, cycles, role coverage, closure readiness)
router.get('/overview', authenticate, async (req, res) => {
  const instId = ensureInstAdminOrSuperView(req, res);
  if (!instId) return;

  try {
    const [instRes, enginesRes, cyclesRes, rolesRes, nominatedRes, equivRes, publicRes] = await Promise.all([
      query(`SELECT * FROM institutions WHERE id = $1`, [instId]),
      query(
        `SELECT ie.*, me.name, me.what_it_assesses, me.readiness_status, me.dimensions_count_label, me.detail_spec_json
         FROM institution_engines ie
         JOIN mira_engines me ON me.code = ie.engine_code
         WHERE ie.institution_id = $1 AND ie.activation_status IN ('ACTIVE','COMPLETED')
         ORDER BY me.sort_order ASC`,
        [instId]
      ),
      query(`SELECT * FROM mira_assessment_cycles WHERE institution_id = $1 ORDER BY created_at DESC`, [instId]),
      query(
        `SELECT ir.*
         FROM institutional_roles ir
         WHERE ir.engine_code = 'ALL'
            OR ir.engine_code IN (SELECT engine_code FROM institution_engines WHERE institution_id = $1 AND activation_status IN ('ACTIVE','COMPLETED'))
         ORDER BY ir.is_common_role DESC, ir.sort_order ASC`,
        [instId]
      ),
      query(
        `SELECT m.*, u.name AS user_name, u.email AS user_email, u.phone, u.email_verified, u.account_status,
                r.role_key, r.role_title, r.engine_code
         FROM institution_role_memberships m
         JOIN users u ON u.id = m.user_id
         JOIN institutional_roles r ON r.id = m.institutional_role_id
         WHERE m.institution_id = $1 AND m.is_active = true
         ORDER BY u.name ASC, r.engine_code ASC`,
        [instId]
      ),
      query(
        `SELECT edr.*, ir.role_title, ir.engine_code
         FROM equivalent_designation_requests edr
         JOIN institutional_roles ir ON ir.id = edr.institutional_role_id
         WHERE edr.institution_id = $1 ORDER BY edr.created_at DESC`,
        [instId]
      ),
      query(`SELECT * FROM public_profiles WHERE institution_id = $1 ORDER BY created_at DESC`, [instId]),
    ]);

    const activeCycle = cyclesRes.rows[0] || null;
    let assignmentsSummary: any[] = [];
    let openConflictsCount = 0;
    let ownershipGapsCount = 0;

    if (activeCycle) {
      const stats = await query(
        `SELECT engine_code, status, COUNT(*)::int AS count
         FROM question_assignments WHERE cycle_id = $1
         GROUP BY engine_code, status`,
        [activeCycle.id]
      );
      assignmentsSummary = stats.rows;

      const gaps = await query(
        `SELECT COUNT(*)::int AS unowned,
                COUNT(*) FILTER (WHERE conflict_flag = true)::int AS conflicts
         FROM question_assignments
         WHERE cycle_id = $1 AND (primary_owner_user_id IS NULL OR conflict_flag = true)`,
        [activeCycle.id]
      );
      ownershipGapsCount = gaps.rows[0]?.unowned || 0;
      openConflictsCount = gaps.rows[0]?.conflicts || 0;
    }

    return res.json({
      institution: instRes.rows[0],
      provisionedEngines: enginesRes.rows,
      cycles: cyclesRes.rows,
      activeCycle,
      requiredRoles: rolesRes.rows,
      nominations: nominatedRes.rows,
      equivalentRequests: equivRes.rows,
      assignmentsSummary,
      ownershipGapsCount,
      openConflictsCount,
      publicProfiles: publicRes.rows,
      viewAs: req.user?.viewAs || null,
    });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to load institutional overview', message: err.message });
  }
});

// 2. Validate Short Institutional Profile (Section 6 step 2)
router.post('/profile/validate', authenticate, forbidMiraEmployeeMutation, async (req, res) => {
  const instId = ensureInstAdminOrSuperView(req, res);
  if (!instId) return;

  const { cycleId, legalName, institutionType, location, website, primaryContactName, primaryContactEmail, primaryContactPhone } = req.body || {};
  try {
    await query(
      `UPDATE institutions
       SET name = COALESCE(NULLIF($2, ''), name),
           institution_type = COALESCE($3, institution_type),
           location = COALESCE($4, location),
           website = COALESCE($5, website),
           primary_contact_name = COALESCE($6, primary_contact_name),
           primary_contact_email = COALESCE($7, primary_contact_email),
           primary_contact_phone = COALESCE($8, primary_contact_phone),
           updated_at = NOW()
       WHERE id = $1`,
      [instId, legalName || '', institutionType || null, location || null, website || null, primaryContactName || null, primaryContactEmail || null, primaryContactPhone || null]
    );

    if (cycleId && UUID_RE.test(cycleId)) {
      await query(
        `UPDATE mira_assessment_cycles
         SET profile_validated = true, profile_validated_at = NOW(), profile_validated_by = $2, updated_at = NOW()
         WHERE id = $1 AND institution_id = $3`,
        [cycleId, req.user!.id, instId]
      );
    }

    await recordAuditEvent({
      actorId: req.user!.id,
      actorRole: req.user!.role,
      tenantId: instId,
      objectType: 'INSTITUTION_PROFILE',
      objectId: instId,
      action: 'PROFILE_VALIDATED',
      after: { legalName, institutionType, location, website },
    });

    return res.json({ success: true, validatedAt: new Date().toISOString() });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to validate profile', message: err.message });
  }
});

// 3. Role Master Nomination with Email Deduplication & Multi-Role Support (SHR-02, SHR-13, Assignment_Form_Spec)
router.post('/roles/nominations', authenticate, forbidMiraEmployeeMutation, async (req, res) => {
  const instId = ensureInstAdminOrSuperView(req, res);
  if (!instId) return;

  const {
    institutionalRoleId,
    personName,
    officialEmail,
    mobileNumber,
    whatsappNumber,
    whatsappConsent = false,
    customDesignation,
    officeDepartment,
    backupPersonName,
    backupOfficialEmail,
    assignmentConfirmed = true,
    sendInviteNow = true,
  } = req.body || {};

  if (!UUID_RE.test(String(institutionalRoleId || ''))) {
    return res.status(400).json({ error: 'Valid institutionalRoleId is required.' });
  }
  const cleanEmail = String(officialEmail || '').trim().toLowerCase();
  if (!cleanEmail || !cleanEmail.includes('@') || !personName || !String(personName).trim()) {
    return res.status(400).json({ error: 'Person full name and valid official email are required.' });
  }

  try {
    // Verify role belongs to an engine provisioned for this institution (or ALL)
    const roleRes = await query(`SELECT * FROM institutional_roles WHERE id = $1`, [institutionalRoleId]);
    if (roleRes.rows.length === 0) return res.status(404).json({ error: 'Institutional role not found in Role Master.' });
    const roleRow = roleRes.rows[0];

    if (roleRow.engine_code !== 'ALL') {
      const provRes = await query(
        `SELECT 1 FROM institution_engines WHERE institution_id = $1 AND engine_code = $2 AND activation_status IN ('ACTIVE','COMPLETED')`,
        [instId, roleRow.engine_code]
      );
      if (provRes.rows.length === 0) {
        return res.status(403).json({
          error: 'UNPROVISIONED_ENGINE_ROLE',
          message: `Cannot nominate role for ${roleRow.engine_code} because it is not provisioned for this institution (Section 9).`,
        });
      }
    }

    // Deduplicate user by verified/official email (SHR-02: one person can hold multiple institutional roles)
    let userRes = await query(`SELECT * FROM users WHERE LOWER(email) = $1 LIMIT 1`, [cleanEmail]);
    let userId: string;
    let isNewAccount = false;

    if (userRes.rows.length > 0) {
      const existing = userRes.rows[0];
      if (existing.institution_id && existing.institution_id !== instId) {
        return res.status(409).json({
          error: 'EMAIL_BELONGS_TO_OTHER_TENANT',
          message: 'This email is bound to a different institution and cannot be cross-assigned.',
        });
      }
      userId = existing.id;
      await query(
        `UPDATE users
         SET phone = COALESCE($2, phone),
             whatsapp_number = COALESCE($3, whatsapp_number),
             whatsapp_consent = CASE WHEN $4 = true THEN true ELSE whatsapp_consent END,
             updated_at = NOW()
         WHERE id = $1`,
        [userId, mobileNumber || null, whatsappNumber || mobileNumber || null, Boolean(whatsappConsent)]
      );
    } else {
      isNewAccount = true;
      const placeholderHash = await bcrypt.hash(crypto.randomBytes(24).toString('hex'), 8);
      const uIns = await query(
        `INSERT INTO users (
           institution_id, email, password_hash, name, role, designation, phone,
           whatsapp_number, whatsapp_consent, email_verified, account_status, invited_at
         )
         VALUES ($1,$2,$3,$4,'ROLE_OWNER',$5,$6,$7,$8,false,'INVITED',NOW())
         RETURNING id`,
        [
          instId,
          cleanEmail,
          placeholderHash,
          personName.trim(),
          customDesignation || roleRow.role_title,
          mobileNumber || null,
          whatsappNumber || mobileNumber || null,
          Boolean(whatsappConsent),
        ]
      );
      userId = uIns.rows[0].id;
    }

    const memRes = await query(
      `INSERT INTO institution_role_memberships (
         institution_id, user_id, institutional_role_id, custom_designation, office_department,
         backup_person_name, backup_official_email, assignment_confirmed, confirmed_by, is_active
       )
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,true)
       ON CONFLICT (institution_id, user_id, institutional_role_id) DO UPDATE SET
         custom_designation = EXCLUDED.custom_designation,
         office_department = EXCLUDED.office_department,
         backup_person_name = EXCLUDED.backup_person_name,
         backup_official_email = EXCLUDED.backup_official_email,
         assignment_confirmed = EXCLUDED.assignment_confirmed,
         is_active = true,
         updated_at = NOW()
       RETURNING *`,
      [
        instId,
        userId,
        institutionalRoleId,
        customDesignation || roleRow.role_title,
        officeDepartment || roleRow.likely_department,
        backupPersonName || null,
        backupOfficialEmail || null,
        Boolean(assignmentConfirmed),
        req.user!.id,
      ]
    );

    let invitation = null;
    if (isNewAccount && sendInviteNow) {
      invitation = await createSingleUseInvitation({
        institutionId: instId,
        userId,
        email: cleanEmail,
        fullName: personName.trim(),
        designation: customDesignation || roleRow.role_title,
        phone: mobileNumber || null,
        inviteType: 'ROLE_OWNER',
        invitedBy: req.user!.id,
        metadata: { roleId: institutionalRoleId, roleTitle: roleRow.role_title },
      });
    } else {
      await createAndDispatchNotification({
        institutionId: instId,
        userId,
        recipientEmail: cleanEmail,
        eventType: 'ROLE_ASSIGNED',
        title: `Assigned Role: ${roleRow.role_title} (${roleRow.engine_code})`,
        body: `Your verified MIRA account has been nominated to hold the institutional role "${roleRow.role_title}" (${roleRow.engine_code}). Sign in with your existing account to see all assigned roles in one workspace.`,
        actionUrl: '/mira/workspace',
      });
    }

    await recordAuditEvent({
      actorId: req.user!.id,
      actorRole: req.user!.role,
      tenantId: instId,
      objectType: 'ROLE_MEMBERSHIP',
      objectId: memRes.rows[0].id,
      action: 'ROLE_NOMINATED',
      after: { email: cleanEmail, roleKey: roleRow.role_key, roleTitle: roleRow.role_title, deduplicatedExistingUser: !isNewAccount },
    });

    return res.status(201).json({
      membership: memRes.rows[0],
      deduplicatedExistingUser: !isNewAccount,
      invitation,
    });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to nominate institutional role', message: err.message });
  }
});

// Controlled Equivalent Designation Request (SHR-13)
router.post('/roles/equivalent-request', authenticate, forbidMiraEmployeeMutation, async (req, res) => {
  const instId = ensureInstAdminOrSuperView(req, res);
  if (!instId) return;

  const { institutionalRoleId, proposedDesignation, proposedOffice, nomineeName, nomineeEmail, nomineePhone, backupName, backupEmail, rationale } = req.body || {};
  if (!UUID_RE.test(String(institutionalRoleId || '')) || !proposedDesignation || !nomineeName || !nomineeEmail || !rationale) {
    return res.status(400).json({ error: 'All required equivalent designation fields and rationale are required.' });
  }

  try {
    const ins = await query(
      `INSERT INTO equivalent_designation_requests (
         institution_id, institutional_role_id, proposed_designation, proposed_office,
         nominee_name, nominee_email, nominee_phone, backup_name, backup_email, rationale, requested_by
       )
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
       RETURNING *`,
      [
        instId,
        institutionalRoleId,
        proposedDesignation.trim(),
        (proposedOffice || 'Institutional Office').trim(),
        nomineeName.trim(),
        nomineeEmail.trim().toLowerCase(),
        nomineePhone || null,
        backupName || null,
        backupEmail || null,
        rationale.trim(),
        req.user!.id,
      ]
    );
    await recordAuditEvent({
      actorId: req.user!.id,
      actorRole: req.user!.role,
      tenantId: instId,
      objectType: 'EQUIVALENT_DESIGNATION',
      objectId: ins.rows[0].id,
      action: 'EQUIVALENT_DESIGNATION_REQUESTED',
      after: { proposedDesignation, nomineeEmail, institutionalRoleId },
    });
    return res.status(201).json({ request: ins.rows[0] });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to submit equivalent designation request', message: err.message });
  }
});

// 4. Question Assignment Planner: Generate & Fetch Question Assignments (SHR-01..SHR-04, NO duplicate questions)
router.post('/cycles/:cycleId/assignments/generate', authenticate, forbidMiraEmployeeMutation, async (req, res) => {
  const instId = ensureInstAdminOrSuperView(req, res);
  if (!instId) return;
  const cycleId = String(req.params.cycleId || '');
  if (!UUID_RE.test(cycleId)) return res.status(404).json({ error: 'Cycle not found' });

  try {
    const cRes = await query(`SELECT * FROM mira_assessment_cycles WHERE id = $1 AND institution_id = $2`, [cycleId, instId]);
    if (cRes.rows.length === 0) return res.status(404).json({ error: 'Assessment cycle not found.' });
    const cycle = cRes.rows[0];

    const selectedEngines: string[] = Array.isArray(cycle.selected_engines_json) ? cycle.selected_engines_json : [];
    const linkedAssessments: Record<string, string> = cycle.linked_assessments_json || {};

    // Load current institution role memberships grouped by role title & engine
    const memRes = await query(
      `SELECT m.user_id, m.institutional_role_id, r.role_title, r.engine_code
       FROM institution_role_memberships m
       JOIN institutional_roles r ON r.id = m.institutional_role_id
       WHERE m.institution_id = $1 AND m.is_active = true`,
      [instId]
    );

    const roleByEngineTitle = new Map<string, { userId: string; roleId: string }>();
    for (const m of memRes.rows) {
      roleByEngineTitle.set(`${m.engine_code}::${m.role_title.toLowerCase()}`, { userId: m.user_id, roleId: m.institutional_role_id });
    }

    const respMapsRes = await query(
      `SELECT * FROM mira_responsibility_mappings WHERE engine_code = ANY($1::text[])`,
      [selectedEngines]
    );
    const respByEngine = new Map<string, any[]>();
    for (const rm of respMapsRes.rows) {
      if (!respByEngine.has(rm.engine_code)) respByEngine.set(rm.engine_code, []);
      respByEngine.get(rm.engine_code)!.push(rm);
    }

    let createdCount = 0;
    const defaultDue = cycle.window_closes_at || new Date(Date.now() + 21 * 86400000).toISOString();

    for (const engCode of selectedEngines) {
      const engInfo = (await query(`SELECT * FROM mira_engines WHERE code = $1`, [engCode])).rows[0];
      if (!engInfo) continue;
      const internalProd = engInfo.internal_product_code;
      const assessmentId = linkedAssessments[engCode] || null;
      const mvRes = await query(`SELECT id FROM methodology_versions WHERE product_code = $1 AND is_active = true ORDER BY created_at DESC LIMIT 1`, [internalProd]);
      const versionId = mvRes.rows[0]?.id || null;

      // Load questions for live production engines cleanly; for mapped-only overridden engines load mapped responsibility items
      let questionRows: any[] = [];
      if (versionId) {
        const qRes = await query(
          `SELECT id, domain_code, code, prompt, presentation_kind, role, metadata_json
           FROM questions WHERE methodology_version_id = $1 ORDER BY sort_order ASC`,
          [versionId]
        );
        questionRows = qRes.rows;
      }

      const engineRespRows = respByEngine.get(engCode) || [];

      if (questionRows.length > 0) {
        for (let i = 0; i < questionRows.length; i++) {
          const q = questionRows[i];
          const mappedResp = engineRespRows[i % Math.max(1, engineRespRows.length)];
          const targetRoleTitle = mappedResp?.primary_role_title || '';
          const matchedMember = roleByEngineTitle.get(`${engCode}::${targetRoleTitle.toLowerCase()}`);

          const roleObj = mappedResp
            ? (await query(`SELECT id FROM institutional_roles WHERE engine_code = $1 AND LOWER(role_title) = LOWER($2) LIMIT 1`, [engCode, targetRoleTitle])).rows[0]
            : null;

          const collabMode = mappedResp?.default_collaboration_mode || 'SINGLE_OWNER';
          const qCode = `${engCode}-${q.code}`;

          const ins = await query(
            `INSERT INTO question_assignments (
               cycle_id, institution_id, assessment_id, engine_code, dimension_code, metric_code,
               question_id, question_code, question_prompt, response_type, collaboration_mode,
               primary_role_id, primary_owner_user_id, consolidation_owner_user_id, due_at, status, created_by
             )
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,'NOT_STARTED',$16)
             ON CONFLICT (cycle_id, engine_code, question_code) DO NOTHING
             RETURNING id`,
            [
              cycleId,
              instId,
              assessmentId,
              engCode,
              q.domain_code || 'D01',
              mappedResp?.metric_code || `${engCode}-${q.domain_code}`,
              q.id,
              qCode,
              q.prompt,
              q.presentation_kind || 'single_choice',
              collabMode,
              roleObj?.id || null,
              matchedMember?.userId || null,
              matchedMember?.userId || null,
              defaultDue,
              req.user!.id,
            ]
          );
          if (ins.rows.length > 0) createdCount++;
        }
      } else if (engineRespRows.length > 0) {
        // Explicit Super-Admin override on ROLE_EVIDENCE_MAPPED engine uses mapped responsibility items without inventing fake questions
        for (const rm of engineRespRows) {
          const matchedMember = roleByEngineTitle.get(`${engCode}::${rm.primary_role_title.toLowerCase()}`);
          const ins = await query(
            `INSERT INTO question_assignments (
               cycle_id, institution_id, assessment_id, engine_code, dimension_code, metric_code,
               question_id, question_code, question_prompt, response_type, collaboration_mode,
               primary_owner_user_id, consolidation_owner_user_id, due_at, status, created_by
             )
             VALUES ($1,$2,$3,$4,$5,$6,NULL,$7,$8,'evidence_backed_structured',$9,$10,$11,$12,'NOT_STARTED',$13)
             ON CONFLICT (cycle_id, engine_code, question_code) DO NOTHING
             RETURNING id`,
            [
              cycleId,
              instId,
              assessmentId,
              engCode,
              rm.dimension_name.slice(0, 30),
              rm.metric_code,
              `${engCode}-${rm.metric_code}-${rm.evidence_code}`,
              `${rm.metric_area}: ${rm.evidence_request}`,
              rm.default_collaboration_mode || 'SINGLE_OWNER',
              matchedMember?.userId || null,
              matchedMember?.userId || null,
              defaultDue,
              req.user!.id,
            ]
          );
          if (ins.rows.length > 0) createdCount++;
        }
      }
    }

    return res.json({ success: true, createdCount });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to generate question assignments', message: err.message });
  }
});

router.get('/cycles/:cycleId/assignments', authenticate, async (req, res) => {
  const instId = ensureInstAdminOrSuperView(req, res);
  if (!instId) return;
  const cycleId = String(req.params.cycleId || '');
  if (!UUID_RE.test(cycleId)) return res.status(404).json({ error: 'Cycle not found' });

  try {
    const engineFilter = req.query.engine ? String(req.query.engine).toUpperCase() : null;
    const params: any[] = [cycleId, instId];
    let engWhere = '';
    if (engineFilter) {
      params.push(engineFilter);
      engWhere = `AND qa.engine_code = $3`;
    }

    const assignRes = await query(
      `SELECT qa.*,
              po.name AS primary_owner_name, po.email AS primary_owner_email,
              co.name AS consolidation_owner_name, co.email AS consolidation_owner_email,
              ir.role_title AS primary_role_title,
              COALESCE((SELECT json_agg(json_build_object(
                 'id', qc.id,
                 'userId', qc.user_id,
                 'userName', cu.name,
                 'userEmail', cu.email,
                 'roleId', qc.institutional_role_id,
                 'roleTitle', cr.role_title,
                 'contributionScope', qc.contribution_scope,
                 'requiredFlag', qc.required_flag,
                 'dueAt', qc.due_at,
                 'status', qc.status,
                 'submittedAt', qc.submitted_at
               ) ORDER BY qc.created_at)
               FROM question_contributors qc
               JOIN users cu ON cu.id = qc.user_id
               LEFT JOIN institutional_roles cr ON cr.id = qc.institutional_role_id
               WHERE qc.assignment_id = qa.id), '[]'::json) AS contributors,
              EXISTS(SELECT 1 FROM consolidated_responses cons WHERE cons.assignment_id = qa.id AND cons.is_latest = true) AS has_consolidated_response
       FROM question_assignments qa
       LEFT JOIN users po ON po.id = qa.primary_owner_user_id
       LEFT JOIN users co ON co.id = qa.consolidation_owner_user_id
       LEFT JOIN institutional_roles ir ON ir.id = qa.primary_role_id
       WHERE qa.cycle_id = $1 AND qa.institution_id = $2 ${engWhere}
       ORDER BY qa.engine_code ASC, qa.dimension_code ASC, qa.question_code ASC`,
      params
    );

    return res.json({ assignments: assignRes.rows, total: assignRes.rows.length });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to load cycle assignments', message: err.message });
  }
});

// Configure Per-Question Collaboration Mode, Primary Owner, Consolidator & Contributors (SHR-01..SHR-04)
router.patch('/assignments/:assignmentId', authenticate, forbidMiraEmployeeMutation, async (req, res) => {
  const instId = ensureInstAdminOrSuperView(req, res);
  if (!instId) return;
  const assignmentId = String(req.params.assignmentId || '');
  if (!UUID_RE.test(assignmentId)) return res.status(404).json({ error: 'Assignment not found' });

  const { collaborationMode, primaryOwnerUserId, consolidationOwnerUserId, dueAt, contributors = [] } = req.body || {};

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const aRes = await client.query(
      `SELECT * FROM question_assignments WHERE id = $1 AND institution_id = $2`,
      [assignmentId, instId]
    );
    if (aRes.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Question assignment not found' });
    }
    const existing = aRes.rows[0];
    if (existing.is_locked) {
      await client.query('ROLLBACK');
      return res.status(409).json({ error: 'ASSIGNMENT_LOCKED: Cycle snapshot is closed.' });
    }

    // Tenant verify owner IDs belong to instId
    for (const uid of [primaryOwnerUserId, consolidationOwnerUserId].filter(Boolean)) {
      const checkU = await client.query(`SELECT 1 FROM users WHERE id = $1 AND institution_id = $2`, [uid, instId]);
      if (checkU.rows.length === 0) {
        await client.query('ROLLBACK');
        return res.status(403).json({ error: 'CROSS_TENANT_USER: Assigned owner must belong to this institution.' });
      }
    }

    const nextMode = collaborationMode || existing.collaboration_mode;
    const upd = await client.query(
      `UPDATE question_assignments
       SET collaboration_mode = $2,
           primary_owner_user_id = COALESCE($3, primary_owner_user_id),
           consolidation_owner_user_id = COALESCE($4, consolidation_owner_user_id, $3),
           due_at = COALESCE($5, due_at),
           updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [assignmentId, nextMode, primaryOwnerUserId || null, consolidationOwnerUserId || null, dueAt ? new Date(dueAt).toISOString() : null]
    );

    if (Array.isArray(contributors)) {
      await client.query(`DELETE FROM question_contributors WHERE assignment_id = $1`, [assignmentId]);
      for (const c of contributors) {
        if (!c?.userId || !UUID_RE.test(c.userId)) continue;
        const checkC = await client.query(`SELECT id, email, name FROM users WHERE id = $1 AND institution_id = $2`, [c.userId, instId]);
        if (checkC.rows.length === 0) continue;
        await client.query(
          `INSERT INTO question_contributors (
             assignment_id, institution_id, user_id, institutional_role_id,
             contribution_scope, required_flag, due_at, status
           )
           VALUES ($1,$2,$3,$4,$5,$6,$7,'NOT_STARTED')
           ON CONFLICT (assignment_id, user_id) DO UPDATE SET
             contribution_scope = EXCLUDED.contribution_scope,
             required_flag = EXCLUDED.required_flag,
             due_at = EXCLUDED.due_at`,
          [
            assignmentId,
            instId,
            c.userId,
            c.institutionalRoleId && UUID_RE.test(c.institutionalRoleId) ? c.institutionalRoleId : null,
            String(c.contributionScope || 'Departmental verification and supporting records').trim(),
            c.requiredFlag !== false,
            c.dueAt ? new Date(c.dueAt).toISOString() : upd.rows[0].due_at,
          ]
        );
      }
    }

    await client.query('COMMIT');

    await recordAuditEvent({
      actorId: req.user!.id,
      actorRole: req.user!.role,
      tenantId: instId,
      objectType: 'QUESTION_ASSIGNMENT',
      objectId: assignmentId,
      action: 'ASSIGNMENT_COLLABORATION_CONFIGURED',
      after: {
        collaborationMode: nextMode,
        primaryOwnerUserId: upd.rows[0].primary_owner_user_id,
        consolidationOwnerUserId: upd.rows[0].consolidation_owner_user_id,
        contributorCount: Array.isArray(contributors) ? contributors.length : 0,
      },
    });

    return res.json({ assignment: upd.rows[0] });
  } catch (err: any) {
    await client.query('ROLLBACK').catch(() => {});
    return res.status(500).json({ error: 'Failed to configure question assignment', message: err.message });
  } finally {
    client.release();
  }
});

// 5. Launch Cycle Window & Dispatch Assignment Invitations/Notifications
router.post('/cycles/:cycleId/launch', authenticate, forbidMiraEmployeeMutation, async (req, res) => {
  const instId = ensureInstAdminOrSuperView(req, res);
  if (!instId) return;
  const cycleId = String(req.params.cycleId || '');
  if (!UUID_RE.test(cycleId)) return res.status(404).json({ error: 'Cycle not found' });

  const { windowOpensAt, windowClosesAt, reminder72hEnabled = true, reminder24hEnabled = true, escalationEnabled = false } = req.body || {};

  try {
    const opensAt = windowOpensAt ? new Date(windowOpensAt).toISOString() : new Date().toISOString();
    const closesAt = windowClosesAt ? new Date(windowClosesAt).toISOString() : new Date(Date.now() + 21 * 86400000).toISOString();

    const upd = await query(
      `UPDATE mira_assessment_cycles
       SET window_opens_at = $2,
           window_closes_at = $3,
           reminder_72h_enabled = $4,
           reminder_24h_enabled = $5,
           escalation_enabled = $6,
           status = 'OPEN',
           updated_at = NOW()
       WHERE id = $1 AND institution_id = $7
       RETURNING *`,
      [cycleId, opensAt, closesAt, Boolean(reminder72hEnabled), Boolean(reminder24hEnabled), Boolean(escalationEnabled), instId]
    );
    if (upd.rows.length === 0) return res.status(404).json({ error: 'Cycle not found' });

    await query(
      `UPDATE question_assignments SET due_at = COALESCE(due_at, $2) WHERE cycle_id = $1`,
      [cycleId, closesAt]
    );

    // Notify all unique nominated assignees (primary owners + contributors)
    const usersRes = await query(
      `SELECT DISTINCT u.id, u.email, u.name, u.whatsapp_number, u.whatsapp_consent
       FROM users u
       WHERE u.institution_id = $1 AND (
         u.id IN (SELECT primary_owner_user_id FROM question_assignments WHERE cycle_id = $2 AND primary_owner_user_id IS NOT NULL)
         OR u.id IN (SELECT user_id FROM question_contributors qc JOIN question_assignments qa ON qa.id = qc.assignment_id WHERE qa.cycle_id = $2)
       )`,
      [instId, cycleId]
    );

    for (const u of usersRes.rows) {
      await createAndDispatchNotification({
        institutionId: instId,
        cycleId,
        userId: u.id,
        recipientEmail: u.email,
        recipientWhatsapp: u.whatsapp_number,
        whatsappConsent: Boolean(u.whatsapp_consent),
        eventType: 'WINDOW_OPENED_ASSIGNMENT_DISPATCHED',
        severity: 'ACTION_REQUIRED',
        title: `Assessment Window Open — Action Required (${upd.rows[0].cycle_code})`,
        body: `Your institutional assessment tasks are now open through ${new Date(closesAt).toLocaleDateString()}. Open your Role-Owner Task Workspace to contribute or consolidate assigned items.`,
        actionUrl: '/mira/workspace',
      });
    }

    await recordAuditEvent({
      actorId: req.user!.id,
      actorRole: req.user!.role,
      tenantId: instId,
      objectType: 'ASSESSMENT_CYCLE',
      objectId: cycleId,
      action: 'CYCLE_WINDOW_LAUNCHED',
      after: { windowOpensAt: opensAt, windowClosesAt: closesAt, notifiedUsersCount: usersRes.rows.length },
    });

    return res.json({ cycle: upd.rows[0], notifiedUsersCount: usersRes.rows.length });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to launch assessment window', message: err.message });
  }
});

// Reminder & Overdue Escalation Dispatch (Section 10)
router.post('/cycles/:cycleId/reminders/dispatch', authenticate, async (req, res) => {
  const instId = ensureInstAdminOrSuperView(req, res);
  if (!instId) return;
  const cycleId = String(req.params.cycleId || '');

  try {
    const overdueUpd = await query(
      `UPDATE question_assignments
       SET status = 'OVERDUE', updated_at = NOW()
       WHERE cycle_id = $1 AND institution_id = $2
         AND due_at < NOW()
         AND status IN ('NOT_STARTED','IN_PROGRESS','CLARIFICATION_REQUIRED')
       RETURNING id, primary_owner_user_id, question_code`,
      [cycleId, instId]
    );

    const remRes = await query(
      `SELECT DISTINCT u.id, u.email, u.name
       FROM question_assignments qa
       JOIN users u ON u.id = qa.primary_owner_user_id
       WHERE qa.cycle_id = $1 AND qa.status IN ('NOT_STARTED','IN_PROGRESS','CLARIFICATION_REQUIRED','OVERDUE')`,
      [cycleId]
    );
    for (const u of remRes.rows) {
      await createAndDispatchNotification({
        institutionId: instId,
        cycleId,
        userId: u.id,
        recipientEmail: u.email,
        eventType: 'DEADLINE_REMINDER',
        severity: overdueUpd.rows.length > 0 ? 'CRITICAL' : 'WARNING',
        title: overdueUpd.rows.length > 0 ? 'Overdue MIRA Assessment Tasks' : 'Approaching MIRA Assessment Deadline',
        body: 'You have pending or overdue institutional questions/contributions. Please submit or declare unavailable items before closure.',
        actionUrl: '/mira/workspace',
      });
    }

    return res.json({
      markedOverdueCount: overdueUpd.rows.length,
      remindersDispatched: remRes.rows.length,
    });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to dispatch reminders', message: err.message });
  }
});

// 6. Institutional Process-Closure Declaration & Immutable Snapshot Creation (Sections 6, 10, 11, SHR-10, SHR-12)
router.post('/cycles/:cycleId/close', authenticate, forbidMiraEmployeeMutation, async (req, res) => {
  const instId = ensureInstAdminOrSuperView(req, res);
  if (!instId) return;
  const cycleId = String(req.params.cycleId || '');
  const { declarationText, disclosedGaps = [] } = req.body || {};

  if (!UUID_RE.test(cycleId)) return res.status(404).json({ error: 'Cycle not found' });
  if (!declarationText || String(declarationText).trim().length < 10) {
    return res.status(400).json({ error: 'Institutional process-closure declaration text is required.' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const cRes = await client.query(
      `SELECT * FROM mira_assessment_cycles WHERE id = $1 AND institution_id = $2 FOR UPDATE`,
      [cycleId, instId]
    );
    if (cRes.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Assessment cycle not found.' });
    }
    const cycle = cRes.rows[0];
    if (['LOCKED', 'CLOSURE_SUBMITTED', 'AI_PROCESSING', 'REPORT_READY', 'PUBLIC_APPROVED'].includes(cycle.status)) {
      await client.query('ROLLBACK');
      return res.status(409).json({ error: 'CYCLE_ALREADY_CLOSED: Institutional closure snapshot is already locked.' });
    }

    // Mark remaining unsubmitted items cleanly as NOT_SUBMITTED before snapshot
    await client.query(
      `UPDATE question_assignments
       SET status = CASE WHEN status IN ('NOT_STARTED','IN_PROGRESS') THEN 'NOT_SUBMITTED' ELSE status END,
           is_locked = true,
           updated_at = NOW()
       WHERE cycle_id = $1`,
      [cycleId]
    );

    const decIns = await client.query(
      `INSERT INTO declarations (
         institution_id, cycle_id, subject_type, subject_id,
         declaration_text, gaps_disclosed_json, actor_user_id, actor_role
       )
       VALUES ($1,$2,'INSTITUTIONAL_CLOSURE',$2,$3,$4,$5,$6)
       RETURNING id`,
      [instId, cycleId, declarationText.trim(), JSON.stringify(disclosedGaps), req.user!.id, req.user!.role]
    );
    const closureDeclarationId = decIns.rows[0].id;

    // Gather immutable snapshot datasets sequentially on single client
    const assignments = await client.query(`SELECT * FROM question_assignments WHERE cycle_id = $1 ORDER BY engine_code, question_code`, [cycleId]);
    const contributions = await client.query(`SELECT qct.* FROM question_contributions qct JOIN question_assignments qa ON qa.id = qct.assignment_id WHERE qa.cycle_id = $1`, [cycleId]);
    const consolidated = await client.query(`SELECT cr.* FROM consolidated_responses cr JOIN question_assignments qa ON qa.id = cr.assignment_id WHERE qa.cycle_id = $1`, [cycleId]);
    const evidenceLinks = await client.query(`SELECT rel.*, ei.title, ei.file_name, ei.file_hash, ei.period_covered, ei.source_origin FROM response_evidence_links rel JOIN evidence_items ei ON ei.id = rel.evidence_id JOIN question_assignments qa ON qa.id = rel.assignment_id WHERE qa.cycle_id = $1`, [cycleId]);
    const decls = await client.query(`SELECT * FROM declarations WHERE cycle_id = $1 ORDER BY created_at ASC`, [cycleId]);

    const completionMetrics = {
      totalQuestions: assignments.rows.length,
      submittedCount: assignments.rows.filter((a: any) => a.status === 'SUBMITTED').length,
      declaredNotAvailableCount: assignments.rows.filter((a: any) => a.status === 'DECLARED_NOT_AVAILABLE').length,
      declaredNoFormalDocCount: assignments.rows.filter((a: any) => a.status === 'DECLARED_NO_FORMAL_DOCUMENT').length,
      naApprovedCount: assignments.rows.filter((a: any) => a.status === 'NA_APPROVED').length,
      notSubmittedCount: assignments.rows.filter((a: any) => ['NOT_SUBMITTED', 'OVERDUE'].includes(a.status)).length,
      evidenceLinkedCount: evidenceLinks.rows.filter((e: any) => !e.is_unavailable_declaration).length,
      closedAt: new Date().toISOString(),
    };

    const snapshotPayload = {
      cycleId,
      assignments: assignments.rows,
      contributions: contributions.rows,
      consolidatedResponses: consolidated.rows,
      evidenceManifest: evidenceLinks.rows,
      declarations: decls.rows,
      completionMetrics,
    };
    const snapshotHash = crypto.createHash('sha256').update(JSON.stringify(snapshotPayload)).digest('hex');

    const snapIns = await client.query(
      `INSERT INTO assessment_snapshots (
         cycle_id, institution_id, snapshot_hash, assignments_json, contributions_json,
         consolidated_responses_json, evidence_manifest_json, declarations_json, completion_metrics_json, created_by
       )
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
       ON CONFLICT (cycle_id) DO UPDATE SET
         snapshot_hash = EXCLUDED.snapshot_hash,
         assignments_json = EXCLUDED.assignments_json,
         contributions_json = EXCLUDED.contributions_json,
         consolidated_responses_json = EXCLUDED.consolidated_responses_json,
         evidence_manifest_json = EXCLUDED.evidence_manifest_json,
         declarations_json = EXCLUDED.declarations_json,
         completion_metrics_json = EXCLUDED.completion_metrics_json
       RETURNING id`,
      [
        cycleId,
        instId,
        snapshotHash,
        JSON.stringify(assignments.rows),
        JSON.stringify(contributions.rows),
        JSON.stringify(consolidated.rows),
        JSON.stringify(evidenceLinks.rows),
        JSON.stringify(decls.rows),
        JSON.stringify(completionMetrics),
        req.user!.id,
      ]
    );
    const snapshotId = snapIns.rows[0].id;

    // Transition linked engine assessments to submitted/locked state cleanly
    const linkedMap: Record<string, string> = cycle.linked_assessments_json || {};
    for (const assessId of Object.values(linkedMap)) {
      if (UUID_RE.test(String(assessId))) {
        await client.query(
          `UPDATE assessments SET submitted_at = NOW(), submitted_by = $2, status = 'ASSESSOR_REVIEW', updated_at = NOW() WHERE id = $1`,
          [assessId, req.user!.id]
        );
      }
    }

    const cycleUpd = await client.query(
      `UPDATE mira_assessment_cycles
       SET status = 'LOCKED', closed_at = NOW(), closed_by = $2,
           closure_declaration_id = $3, snapshot_id = $4, updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [cycleId, req.user!.id, closureDeclarationId, snapshotId]
    );

    await client.query('COMMIT');

    // Notify allocated MIRA Advisor that closure snapshot is ready for Level 5 AI Processing
    const allocAdvisors = await query(
      `SELECT u.id, u.email FROM mira_institution_allocations mia JOIN mira_employees me ON me.id = mia.mira_employee_id JOIN users u ON u.id = me.user_id WHERE mia.institution_id = $1 AND mia.is_active = true`,
      [instId]
    );
    for (const adv of allocAdvisors.rows) {
      await createAndDispatchNotification({
        institutionId: instId,
        cycleId,
        userId: adv.id,
        recipientEmail: adv.email,
        eventType: 'INSTITUTIONAL_CLOSURE_LOCKED',
        severity: 'ACTION_REQUIRED',
        title: `Institutional Closure Completed (${cycle.cycle_code})`,
        body: `Institution submitted process-closure declaration and created immutable snapshot (${snapshotHash.slice(0, 12)}). Ready for Level 5 AI Assessment & Report generation.`,
        actionUrl: `/mira/operations`,
      });
    }

    await recordAuditEvent({
      actorId: req.user!.id,
      actorRole: req.user!.role,
      tenantId: instId,
      objectType: 'ASSESSMENT_SNAPSHOT',
      objectId: snapshotId,
      action: 'INSTITUTIONAL_CLOSURE_LOCKED',
      after: { snapshotHash, closureDeclarationId, completionMetrics },
    });

    return res.json({
      cycle: cycleUpd.rows[0],
      snapshotId,
      snapshotHash,
      closureDeclarationId,
      completionMetrics,
    });
  } catch (err: any) {
    await client.query('ROLLBACK').catch(() => {});
    return res.status(500).json({ error: 'Failed to close institutional assessment cycle', message: err.message });
  } finally {
    client.release();
  }
});

// 7. Create Subsequent Quarterly Reassessment Cycle (Q2, Q3, Q4 — Section 15)
// Reuses validated profile, role memberships, and identifies reuse-eligible evidence; NEVER copies old answers!
router.post('/cycles', authenticate, forbidMiraEmployeeMutation, async (req, res) => {
  const instId = ensureInstAdminOrSuperView(req, res);
  if (!instId) return;

  const { quarterStage = 'Q2_EFFECTIVENESS', priorCycleId, cycleTitle, windowOpensAt, windowClosesAt } = req.body || {};
  const validStages = ['Q1_BASELINE', 'Q2_EFFECTIVENESS', 'Q3_INSTITUTIONALISATION', 'Q4_OUTCOMES_SUSTAINABILITY'];
  if (!validStages.includes(quarterStage)) {
    return res.status(400).json({ error: 'Invalid quarterStage.' });
  }

  try {
    const provEnginesRes = await query(
      `SELECT engine_code FROM institution_engines WHERE institution_id = $1 AND activation_status IN ('ACTIVE','COMPLETED')`,
      [instId]
    );
    const engines = provEnginesRes.rows.map((r: any) => r.engine_code);
    if (engines.length === 0) return res.status(400).json({ error: 'No provisioned engines for this institution.' });

    const priorRes = priorCycleId && UUID_RE.test(priorCycleId)
      ? await query(`SELECT * FROM mira_assessment_cycles WHERE id = $1 AND institution_id = $2`, [priorCycleId, instId])
      : await query(`SELECT * FROM mira_assessment_cycles WHERE institution_id = $1 ORDER BY cycle_number DESC LIMIT 1`, [instId]);
    const prior = priorRes.rows[0] || null;

    const nextNumber = prior ? Number(prior.cycle_number || 1) + 1 : 1;
    const cycleCode = `${new Date().getFullYear()}-${quarterStage}-C${nextNumber}`;

    const ins = await query(
      `INSERT INTO mira_assessment_cycles (
         institution_id, cycle_code, cycle_title, quarter_stage, cycle_number,
         prior_cycle_id, selected_engines_json, linked_assessments_json,
         window_opens_at, window_closes_at, status, profile_validated, created_by
       )
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'NOMINATIONS_IN_PROGRESS',$11,$12)
       RETURNING *`,
      [
        instId,
        cycleCode,
        cycleTitle || `MIRA Quarterly Assessment — ${quarterStage.replace('_', ' ')}`,
        quarterStage,
        nextNumber,
        prior?.id || null,
        JSON.stringify(engines),
        JSON.stringify(prior?.linked_assessments_json || {}),
        windowOpensAt ? new Date(windowOpensAt).toISOString() : null,
        windowClosesAt ? new Date(windowClosesAt).toISOString() : null,
        Boolean(prior?.profile_validated),
        req.user!.id,
      ]
    );
    const newCycle = ins.rows[0];

    // Identify valid evidence from prior cycle whose period/validity hasn't expired (for user review — NO answers copied!)
    let reusableEvidenceSuggestions: any[] = [];
    if (prior) {
      const reuseRes = await query(
        `SELECT DISTINCT ei.id AS evidence_id, ei.title, ei.file_name, ei.period_covered, ei.expires_at, qa.question_code, qa.metric_code
         FROM response_evidence_links rel
         JOIN evidence_items ei ON ei.id = rel.evidence_id
         JOIN question_assignments qa ON qa.id = rel.assignment_id
         WHERE qa.cycle_id = $1
           AND rel.is_unavailable_declaration = false
           AND (ei.expires_at IS NULL OR ei.expires_at > NOW())`,
        [prior.id]
      );
      reusableEvidenceSuggestions = reuseRes.rows;
    }

    await recordAuditEvent({
      actorId: req.user!.id,
      actorRole: req.user!.role,
      tenantId: instId,
      objectType: 'ASSESSMENT_CYCLE',
      objectId: newCycle.id,
      action: 'QUARTERLY_CYCLE_CREATED',
      after: { cycleCode, quarterStage, priorCycleId: prior?.id || null, reusableEvidenceCount: reusableEvidenceSuggestions.length },
    });

    return res.status(201).json({
      cycle: newCycle,
      reusableEvidenceSuggestions,
      policyNote: 'Profile and valid role memberships carried forward. Prior answers are NEVER copied automatically; only valid non-expired evidence is surfaced for review.',
    });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to create quarterly cycle', message: err.message });
  }
});

// 8. Institutional Public Profile Publication Approval Gate (Section 14)
router.post('/cycles/:cycleId/public-profile/approve', authenticate, forbidMiraEmployeeMutation, async (req, res) => {
  const instId = ensureInstAdminOrSuperView(req, res);
  if (!instId) return;
  const cycleId = String(req.params.cycleId || '');
  const { decision = 'APPROVED', note } = req.body || {};
  const upperDecision = String(decision).toUpperCase();
  if (!['APPROVED', 'REJECTED', 'WITHDRAWN'].includes(upperDecision)) {
    return res.status(400).json({ error: 'Decision must be APPROVED, REJECTED, or WITHDRAWN.' });
  }

  try {
    const profRes = await query(
      `SELECT * FROM public_profiles WHERE cycle_id = $1 AND institution_id = $2`,
      [cycleId, instId]
    );
    if (profRes.rows.length === 0) {
      return res.status(404).json({ error: 'Public profile has not been generated for this cycle yet.' });
    }
    const profile = profRes.rows[0];

    const decRes = await query(
      `INSERT INTO declarations (
         institution_id, cycle_id, subject_type, subject_id,
         declaration_text, actor_user_id, actor_role
       )
       VALUES ($1,$2,'PUBLICATION_APPROVAL',$3,$4,$5,$6)
       RETURNING id`,
      [
        instId,
        cycleId,
        profile.id,
        `Authorised Institutional Representative decision: ${upperDecision}. ${note || ''}`.trim(),
        req.user!.id,
        req.user!.role,
      ]
    );

    await query(
      `INSERT INTO publication_approvals (
         public_profile_id, institution_id, cycle_id, decision, note, approved_by, declaration_id
       )
       VALUES ($1,$2,$3,$4,$5,$6,$7)`,
      [profile.id, instId, cycleId, upperDecision, note || null, req.user!.id, decRes.rows[0].id]
    );

    const nextStatus = upperDecision === 'APPROVED' ? 'PUBLISHED' : upperDecision === 'WITHDRAWN' ? 'WITHDRAWN' : 'DRAFT_PENDING_APPROVAL';
    const updProf = await query(
      `UPDATE public_profiles
       SET publication_status = $2::varchar,
           published_at = CASE WHEN $2::text = 'PUBLISHED' THEN NOW() ELSE published_at END,
           updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [profile.id, nextStatus]
    );

    if (upperDecision === 'APPROVED') {
      await query(
        `UPDATE mira_assessment_cycles SET status = 'PUBLIC_APPROVED', updated_at = NOW() WHERE id = $1`,
        [cycleId]
      );
    }

    await recordAuditEvent({
      actorId: req.user!.id,
      actorRole: req.user!.role,
      tenantId: instId,
      objectType: 'PUBLIC_PROFILE',
      objectId: profile.id,
      action: `PUBLIC_PROFILE_${upperDecision}`,
      reason: note || upperDecision,
    });

    return res.json({ publicProfile: updProf.rows[0] });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to process public profile approval', message: err.message });
  }
});

export default router;
