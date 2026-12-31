import crypto from 'node:crypto';
import { Router } from 'express';
import { query, pool } from '../../db/index.js';
import { authenticate, requireMiraStaff } from '../../middleware/auth.js';
import { toMiraEngineCode } from '../../engines/index.js';
import { EntitlementService } from '../entitlements/service.js';
import { createSingleUseInvitation } from './invitations.service.js';
import { recordAuditEvent } from './audit.service.js';

const router = Router();
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function generateInstitutionCode(clientOrQuery: { query: typeof query }): Promise<string> {
  const year = new Date().getFullYear();
  const countRes = await clientOrQuery.query(`SELECT COUNT(*)::int AS cnt FROM institutions`);
  let seq = (countRes.rows[0]?.cnt || 0) + 1;
  while (seq < 99999) {
    const candidate = `MIRA-${year}-${String(seq).padStart(4, '0')}`;
    const exists = await clientOrQuery.query(
      `SELECT 1 FROM institutions WHERE institution_code = $1 LIMIT 1`,
      [candidate]
    );
    if (exists.rows.length === 0) return candidate;
    seq++;
  }
  return `MIRA-${year}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
}

// List institutions permitted for the logged-in MIRA Employee (or all for Super Admin)
router.get('/institutions', authenticate, requireMiraStaff('MONITOR_ALLOCATED'), async (req, res) => {
  try {
    const isSuper = req.user!.role === 'SUPER_ADMIN';
    const allocatedIds = req.user!.allocatedInstitutionIds || [];

    if (!isSuper && allocatedIds.length === 0) {
      return res.json({ institutions: [], total: 0 });
    }

    const filterClause = isSuper ? '' : `WHERE i.id = ANY($1::uuid[])`;
    const params = isSuper ? [] : [allocatedIds];

    const instRes = await query(
      `SELECT i.*,
              (SELECT json_agg(json_build_object(
                 'engineCode', ie.engine_code,
                 'status', ie.activation_status,
                 'overrideBySuperAdmin', ie.override_by_super_admin,
                 'activatedAt', ie.activated_at
               ) ORDER BY ie.engine_code)
               FROM institution_engines ie WHERE ie.institution_id = i.id) AS engines,
              (SELECT json_agg(json_build_object(
                 'id', c.id,
                 'cycleCode', c.cycle_code,
                 'quarterStage', c.quarter_stage,
                 'status', c.status,
                 'windowClosesAt', c.window_closes_at
               ) ORDER BY c.created_at DESC)
               FROM mira_assessment_cycles c WHERE c.institution_id = i.id) AS cycles
       FROM institutions i
       ${filterClause}
       ORDER BY i.created_at DESC`,
      params
    );

    return res.json({ institutions: instRes.rows, total: instRes.rows.length });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to list allocated institutions', message: err.message });
  }
});

// Section 5: MIRA Employee Creates Institution, Records Agreed Engines & Invites First Institutional Admin
router.post('/institutions', authenticate, requireMiraStaff('CREATE_INSTITUTION'), async (req, res) => {
  const {
    legalName,
    institutionType = 'Comprehensive University',
    location,
    country = 'India',
    state,
    district,
    website,
    primaryContactName,
    primaryContactEmail,
    primaryContactPhone,
    adminName,
    adminEmail,
    adminDesignation = 'Institutional Assessment Administrator',
    adminPhone,
    agreedEngines = [],
    overrideIncomplete = false,
    overrideReason,
    commercialReference,
    cycleTitle,
    quarterStage = 'Q1_BASELINE',
  } = req.body || {};

  if (!legalName || typeof legalName !== 'string' || !legalName.trim()) {
    return res.status(400).json({ error: 'Institution legal name is required.' });
  }
  const targetAdminEmail = String(adminEmail || primaryContactEmail || '').trim().toLowerCase();
  const targetAdminName = String(adminName || primaryContactName || '').trim();
  if (!targetAdminEmail || !targetAdminEmail.includes('@')) {
    return res.status(400).json({ error: 'Valid official email for first Institutional Administrator is required.' });
  }
  if (!targetAdminName) {
    return res.status(400).json({ error: 'Full name for first Institutional Administrator is required.' });
  }

  const normalizedEngines: string[] = Array.isArray(agreedEngines)
    ? Array.from(new Set(agreedEngines.map((c: string) => toMiraEngineCode(c))))
    : [];
  if (normalizedEngines.length === 0) {
    return res.status(400).json({ error: 'At least one agreed MIRA engine must be selected.' });
  }

  // Validate engine readiness upfront before opening transaction (SHR-14)
  const enginesRes = await query(`SELECT * FROM mira_engines WHERE code = ANY($1::text[])`, [normalizedEngines]);
  if (enginesRes.rows.length !== normalizedEngines.length) {
    return res.status(400).json({ error: 'One or more selected engine codes do not exist in MIRA Engine Register.' });
  }
  const blocked = enginesRes.rows.filter((e: any) => !e.is_normal_activation_allowed);
  if (blocked.length > 0) {
    const isSuper = req.user!.role === 'SUPER_ADMIN';
    if (!isSuper || !overrideIncomplete || !String(overrideReason || '').trim()) {
      return res.status(422).json({
        error: 'INCOMPLETE_ENGINE_BLOCKED',
        blockedEngines: blocked.map((b: any) => ({
          code: b.code,
          name: b.name,
          readinessStatus: b.readiness_status,
          reason: b.source_status_label,
        })),
        message: `Engines (${blocked.map((b: any) => b.code).join(', ')}) have incomplete metric/question/role masters and are blocked from normal activation unless Super Admin applies an audited override (SHR-14).`,
      });
    }
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const instCode = await generateInstitutionCode(client as any);
    const slug = `${legalName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${crypto.randomBytes(3).toString('hex')}`;
    const resolvedLocation =
      location?.trim() || [district, state, country].filter(Boolean).join(', ') || 'India';

    const instRes = await client.query(
      `INSERT INTO institutions (
         name, slug, country, state, district, institution_code, institution_type,
         location, website, primary_contact_name, primary_contact_email, primary_contact_phone,
         lifecycle_status, commercial_reference, created_by_user_id
       )
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,'INVITED',$13,$14)
       RETURNING *`,
      [
        legalName.trim(),
        slug,
        country,
        state || null,
        district || null,
        instCode,
        institutionType,
        resolvedLocation,
        website || null,
        primaryContactName || targetAdminName,
        primaryContactEmail || targetAdminEmail,
        primaryContactPhone || adminPhone || null,
        commercialReference || null,
        req.user!.id,
      ]
    );
    const institution = instRes.rows[0];

    // Allocate creator MIRA employee so they see the institution they onboarded
    if (req.user!.miraEmployeeId) {
      await client.query(
        `INSERT INTO mira_institution_allocations (mira_employee_id, institution_id, allocation_role, allocated_by, is_active)
         VALUES ($1, $2, 'PRIMARY_ADVISOR', $3, true)
         ON CONFLICT (mira_employee_id, institution_id) DO UPDATE SET is_active = true`,
        [req.user!.miraEmployeeId, institution.id, req.user!.id]
      );
    }

    // Create placeholder unactivated account if email does not yet exist
    const existingUser = await client.query(`SELECT id FROM users WHERE LOWER(email) = LOWER($1)`, [targetAdminEmail]);
    let adminUserId: string;
    if (existingUser.rows.length > 0) {
      adminUserId = existingUser.rows[0].id;
    } else {
      const placeholderHash = await (await import('bcryptjs')).default.hash(crypto.randomBytes(24).toString('hex'), 8);
      const uIns = await client.query(
        `INSERT INTO users (
           institution_id, email, password_hash, name, role, designation, phone,
           email_verified, account_status, invited_at
         )
         VALUES ($1,$2,$3,$4,'INSTITUTION_ADMIN',$5,$6,false,'INVITED',NOW())
         RETURNING id`,
        [institution.id, targetAdminEmail, placeholderHash, targetAdminName, adminDesignation, adminPhone || null]
      );
      adminUserId = uIns.rows[0].id;
    }

    await client.query('COMMIT');

    // Provision agreed engines & assessments (zero payment gates)
    const provisionedEngines = [];
    const linkedAssessments: Record<string, string> = {};
    for (const engCode of normalizedEngines) {
      const ent = await EntitlementService.provisionEngine(institution.id, engCode, req.user!.id, {
        actorRole: req.user!.role,
        overrideIncomplete: Boolean(overrideIncomplete),
        overrideReason: overrideReason || undefined,
      });
      provisionedEngines.push(ent);
      if (ent.assessmentId) linkedAssessments[engCode] = ent.assessmentId;
    }

    // Create initial baseline cycle for agreed engines
    const cycleCode = `${new Date().getFullYear()}-${quarterStage}`;
    const cycleRes = await query(
      `INSERT INTO mira_assessment_cycles (
         institution_id, cycle_code, cycle_title, quarter_stage, cycle_number,
         selected_engines_json, linked_assessments_json, status, created_by
       )
       VALUES ($1,$2,$3,$4,1,$5,$6,'NOMINATIONS_IN_PROGRESS',$7)
       RETURNING *`,
      [
        institution.id,
        cycleCode,
        cycleTitle || `${legalName.trim()} — MIRA Baseline Cycle`,
        quarterStage,
        JSON.stringify(normalizedEngines),
        JSON.stringify(linkedAssessments),
        req.user!.id,
      ]
    );

    // Issue expiring single-use activation link (never plaintext password)
    const invite = await createSingleUseInvitation({
      institutionId: institution.id,
      userId: adminUserId,
      email: targetAdminEmail,
      fullName: targetAdminName,
      designation: adminDesignation,
      phone: adminPhone || null,
      inviteType: 'INSTITUTION_ADMIN',
      invitedBy: req.user!.id,
    });

    await recordAuditEvent({
      actorId: req.user!.id,
      actorRole: req.user!.role,
      tenantId: institution.id,
      objectType: 'INSTITUTION',
      objectId: institution.id,
      action: 'INSTITUTION_ONBOARDED',
      after: {
        institutionCode: institution.institution_code,
        agreedEngines: normalizedEngines,
        adminEmail: targetAdminEmail,
      },
    });

    return res.status(201).json({
      institution: {
        id: institution.id,
        institutionCode: institution.institution_code,
        name: institution.name,
        institutionType: institution.institution_type,
        location: institution.location,
        website: institution.website,
        lifecycleStatus: institution.lifecycle_status,
      },
      provisionedEngines,
      cycle: cycleRes.rows[0],
      invitation: {
        invitationId: invite.invitationId,
        email: targetAdminEmail,
        activationPath: invite.activationPath,
        expiresAt: invite.expiresAt,
      },
    });
  } catch (err: any) {
    await client.query('ROLLBACK').catch(() => {});
    return res.status(err.status || 500).json({ error: err.message || 'Failed to onboard institution' });
  } finally {
    client.release();
  }
});

// Monitor Single Allocated Institution (Operational read-only monitor for MIRA Employee)
router.get('/institutions/:id', authenticate, requireMiraStaff('MONITOR_ALLOCATED'), async (req, res) => {
  const institutionId = String(req.params.id || '');
  if (!UUID_RE.test(institutionId)) return res.status(404).json({ error: 'Institution not found' });

  if (req.user!.role === 'MIRA_EMPLOYEE' && !(req.user!.allocatedInstitutionIds || []).includes(institutionId)) {
    return res.status(403).json({
      error: 'ALLOCATION_REQUIRED',
      message: 'MIRA employees may only view institutions allocated to them.',
    });
  }

  try {
    const [instRes, enginesRes, cyclesRes, rolesRes, invitesRes, jobsRes, reportJobsRes] = await Promise.all([
      query(`SELECT * FROM institutions WHERE id = $1`, [institutionId]),
      query(
        `SELECT ie.*, me.name AS engine_name, me.readiness_status
         FROM institution_engines ie
         JOIN mira_engines me ON me.code = ie.engine_code
         WHERE ie.institution_id = $1 ORDER BY me.sort_order ASC`,
        [institutionId]
      ),
      query(`SELECT * FROM mira_assessment_cycles WHERE institution_id = $1 ORDER BY created_at DESC`, [institutionId]),
      query(
        `SELECT m.id, u.name AS user_name, u.email AS user_email, u.email_verified,
                r.role_title, r.engine_code, m.custom_designation, m.office_department, m.is_active
         FROM institution_role_memberships m
         JOIN users u ON u.id = m.user_id
         JOIN institutional_roles r ON r.id = m.institutional_role_id
         WHERE m.institution_id = $1 ORDER BY r.engine_code, u.name`,
        [institutionId]
      ),
      query(`SELECT id, email, full_name, invite_type, delivery_status, expires_at, used_at FROM mira_invitations WHERE institution_id = $1 ORDER BY created_at DESC`, [institutionId]),
      query(`SELECT * FROM assessment_jobs WHERE institution_id = $1 ORDER BY created_at DESC`, [institutionId]),
      query(`SELECT * FROM report_jobs WHERE institution_id = $1 ORDER BY created_at DESC`, [institutionId]),
    ]);

    if (instRes.rows.length === 0) return res.status(404).json({ error: 'Institution not found' });

    // Task completion summary across active cycles
    const assignStatsRes = await query(
      `SELECT cycle_id, status, COUNT(*)::int AS count, BOOL_OR(conflict_flag) AS has_conflicts
       FROM question_assignments
       WHERE institution_id = $1
       GROUP BY cycle_id, status`,
      [institutionId]
    );

    return res.json({
      institution: instRes.rows[0],
      engines: enginesRes.rows,
      cycles: cyclesRes.rows,
      roleMemberships: rolesRes.rows,
      invitations: invitesRes.rows,
      assignmentStats: assignStatsRes.rows,
      assessmentJobs: jobsRes.rows,
      reportJobs: reportJobsRes.rows,
    });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to inspect institution', message: err.message });
  }
});

// Add / Update Agreed Engines on an Institution (MIRA Employee with PROVISION_ENGINES or Super Admin)
router.post('/institutions/:id/engines', authenticate, requireMiraStaff('PROVISION_ENGINES'), async (req, res) => {
  const institutionId = String(req.params.id || '');
  const { engineCode, overrideIncomplete, overrideReason, cycleLabel } = req.body || {};
  if (!UUID_RE.test(institutionId)) return res.status(404).json({ error: 'Institution not found' });
  if (req.user!.role === 'MIRA_EMPLOYEE' && !(req.user!.allocatedInstitutionIds || []).includes(institutionId)) {
    return res.status(403).json({ error: 'ALLOCATION_REQUIRED', message: 'Institution is not allocated to your employee account.' });
  }

  try {
    const ent = await EntitlementService.provisionEngine(institutionId, String(engineCode || ''), req.user!.id, {
      actorRole: req.user!.role,
      overrideIncomplete: Boolean(overrideIncomplete),
      overrideReason,
      cycle: cycleLabel,
    });
    await recordAuditEvent({
      actorId: req.user!.id,
      actorRole: req.user!.role,
      tenantId: institutionId,
      objectType: 'INSTITUTION_ENGINE',
      objectId: ent.id,
      action: overrideIncomplete ? 'ENGINE_PROVISIONED_WITH_OVERRIDE' : 'ENGINE_PROVISIONED',
      reason: overrideReason || 'Agreed institutional engine provisioning',
      after: ent,
    });
    return res.json({ engine: ent });
  } catch (err: any) {
    return res.status(err.status || 500).json({ error: err.code || 'PROVISION_FAILED', message: err.message });
  }
});

// Re-issue single-use activation link to Institutional Admin
router.post('/institutions/:id/reinvite-admin', authenticate, requireMiraStaff('ISSUE_INVITES'), async (req, res) => {
  const institutionId = String(req.params.id || '');
  const { email, fullName, designation } = req.body || {};
  if (!UUID_RE.test(institutionId)) return res.status(404).json({ error: 'Institution not found' });
  if (req.user!.role === 'MIRA_EMPLOYEE' && !(req.user!.allocatedInstitutionIds || []).includes(institutionId)) {
    return res.status(403).json({ error: 'ALLOCATION_REQUIRED' });
  }
  if (!email) return res.status(400).json({ error: 'Official email is required.' });

  try {
    const uRes = await query(`SELECT id, name, designation FROM users WHERE LOWER(email) = LOWER($1) LIMIT 1`, [email.trim()]);
    const invite = await createSingleUseInvitation({
      institutionId,
      userId: uRes.rows[0]?.id || null,
      email: email.trim(),
      fullName: fullName || uRes.rows[0]?.name || 'Institutional Administrator',
      designation: designation || uRes.rows[0]?.designation || 'Institutional Administrator',
      inviteType: 'INSTITUTION_ADMIN',
      invitedBy: req.user!.id,
    });
    return res.json({ invitation: invite });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to reissue invitation', message: err.message });
  }
});

export default router;
