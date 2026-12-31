import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { Router } from 'express';
import { query, pool } from '../../db/index.js';
import { authenticate, requireSuperAdmin } from '../../middleware/auth.js';
import { recordAuditEvent, createAndDispatchNotification } from './audit.service.js';
import { createSingleUseInvitation } from './invitations.service.js';
import { toMiraEngineCode } from '../../engines/index.js';

const router = Router();
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// 1. Global Super Admin Overview (Section 4)
router.get('/overview', authenticate, requireSuperAdmin, async (_req, res) => {
  try {
    const [
      instStatsRes,
      empStatsRes,
      cycleStatsRes,
      overdueRes,
      assessJobStatsRes,
      reportJobStatsRes,
      exceptionsRes,
      equivPendingRes,
      enginesRes,
    ] = await Promise.all([
      query(`SELECT lifecycle_status, COUNT(*)::int AS count FROM institutions GROUP BY lifecycle_status`),
      query(`SELECT status, COUNT(*)::int AS count FROM mira_employees GROUP BY status`),
      query(`SELECT status, COUNT(*)::int AS count FROM mira_assessment_cycles GROUP BY status`),
      query(`SELECT COUNT(*)::int AS count FROM question_assignments WHERE status = 'OVERDUE' OR (due_at < NOW() AND status NOT IN ('SUBMITTED','DECLARED_NOT_AVAILABLE','DECLARED_NO_FORMAL_DOCUMENT','NA_APPROVED'))`),
      query(`SELECT status, COUNT(*)::int AS count FROM assessment_jobs GROUP BY status`),
      query(`SELECT status, COUNT(*)::int AS count FROM report_jobs GROUP BY status`),
      query(`SELECT COUNT(*)::int AS count FROM extraction_results WHERE extraction_status IN ('UNREADABLE','MISSING_PERIOD','CONFLICT','UNSUPPORTED_CLAIM')`),
      query(`SELECT COUNT(*)::int AS count FROM equivalent_designation_requests WHERE status = 'PENDING'`),
      query(`SELECT readiness_status, COUNT(*)::int AS count FROM mira_engines GROUP BY readiness_status`),
    ]);

    return res.json({
      institutionsByStatus: instStatsRes.rows,
      employeesByStatus: empStatsRes.rows,
      cyclesByStatus: cycleStatsRes.rows,
      overdueAssignmentsCount: overdueRes.rows[0]?.count || 0,
      assessmentJobsByStatus: assessJobStatsRes.rows,
      reportJobsByStatus: reportJobStatsRes.rows,
      openExceptionsCount: exceptionsRes.rows[0]?.count || 0,
      pendingEquivalentRequests: equivPendingRes.rows[0]?.count || 0,
      enginesByReadiness: enginesRes.rows,
    });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to load MIRA Super Admin overview', message: err.message });
  }
});

// 2. Institution Registry & Search
router.get('/institutions', authenticate, requireSuperAdmin, async (req, res) => {
  try {
    const search = String(req.query.q || '').trim();
    const params: any[] = [];
    let whereClause = '';
    if (search) {
      params.push(`%${search}%`);
      whereClause = `WHERE i.name ILIKE $1 OR i.institution_code ILIKE $1 OR i.location ILIKE $1 OR i.primary_contact_email ILIKE $1`;
    }

    const instRes = await query(
      `SELECT i.*,
              COALESCE((SELECT json_agg(json_build_object(
                 'engineCode', ie.engine_code,
                 'status', ie.activation_status,
                 'overrideBySuperAdmin', ie.override_by_super_admin
               ) ORDER BY ie.engine_code) FROM institution_engines ie WHERE ie.institution_id = i.id), '[]'::json) AS engines,
              COALESCE((SELECT json_agg(json_build_object(
                 'employeeId', me.id,
                 'userId', u.id,
                 'name', u.name,
                 'email', u.email,
                 'allocationRole', mia.allocation_role
               )) FROM mira_institution_allocations mia
                  JOIN mira_employees me ON me.id = mia.mira_employee_id
                  JOIN users u ON u.id = me.user_id
                  WHERE mia.institution_id = i.id AND mia.is_active = true), '[]'::json) AS allocated_employees,
              COALESCE((SELECT json_agg(json_build_object(
                 'id', c.id,
                 'cycleCode', c.cycle_code,
                 'quarterStage', c.quarter_stage,
                 'status', c.status,
                 'windowClosesAt', c.window_closes_at
               ) ORDER BY c.created_at DESC) FROM mira_assessment_cycles c WHERE c.institution_id = i.id), '[]'::json) AS cycles
       FROM institutions i
       ${whereClause}
       ORDER BY i.created_at DESC`,
      params
    );

    return res.json({ institutions: instRes.rows, total: instRes.rows.length });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to list institutions', message: err.message });
  }
});

// Institution Lifecycle Status Control (Activate / Suspend / Archive with audited reason)
router.patch('/institutions/:id/status', authenticate, requireSuperAdmin, async (req, res) => {
  const id = String(req.params.id || '');
  const { status, reason } = req.body || {};
  if (!UUID_RE.test(id)) return res.status(404).json({ error: 'Institution not found' });
  const allowed = new Set(['DRAFT', 'INVITED', 'ACTIVE', 'SUSPENDED', 'ARCHIVED']);
  const nextStatus = String(status || '').toUpperCase();
  if (!allowed.has(nextStatus)) {
    return res.status(400).json({ error: 'Invalid institutional lifecycle status.' });
  }
  if (!reason || String(reason).trim().length < 5) {
    return res.status(400).json({ error: 'Written audit reason is required for privileged lifecycle status changes (Section 4).' });
  }

  try {
    const prev = await query(`SELECT lifecycle_status FROM institutions WHERE id = $1`, [id]);
    if (prev.rows.length === 0) return res.status(404).json({ error: 'Institution not found' });

    const upd = await query(
      `UPDATE institutions SET lifecycle_status = $2, updated_at = NOW() WHERE id = $1 RETURNING *`,
      [id, nextStatus]
    );
    await recordAuditEvent({
      actorId: req.user!.id,
      actorRole: req.user!.role,
      tenantId: id,
      objectType: 'INSTITUTION',
      objectId: id,
      action: `INSTITUTION_STATUS_${nextStatus}`,
      before: { lifecycleStatus: prev.rows[0].lifecycle_status },
      after: { lifecycleStatus: nextStatus },
      reason: String(reason).trim(),
    });
    return res.json({ institution: upd.rows[0] });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to update institution status', message: err.message });
  }
});

// 3. Complete Section 4 Institution Tree:
// Institution → engine → cycle → dimension → metric → question → role assignment → contributor → response → evidence → clarification → declaration
router.get('/institutions/:id/tree', authenticate, requireSuperAdmin, async (req, res) => {
  const id = String(req.params.id || '');
  if (!UUID_RE.test(id)) return res.status(404).json({ error: 'Institution not found' });

  try {
    const [
      instRes,
      enginesRes,
      cyclesRes,
      rolesRes,
      assignmentsRes,
      contributorsRes,
      contributionsRes,
      consolidatedRes,
      evidenceRes,
      clarificationsRes,
      declarationsRes,
      snapshotsRes,
      assessJobsRes,
      reportJobsRes,
      publicProfilesRes,
    ] = await Promise.all([
      query(`SELECT * FROM institutions WHERE id = $1`, [id]),
      query(`SELECT ie.*, me.name AS engine_name, me.readiness_status FROM institution_engines ie JOIN mira_engines me ON me.code = ie.engine_code WHERE ie.institution_id = $1`, [id]),
      query(`SELECT * FROM mira_assessment_cycles WHERE institution_id = $1 ORDER BY created_at DESC`, [id]),
      query(`SELECT m.*, r.role_title, r.engine_code, u.name AS user_name, u.email AS user_email FROM institution_role_memberships m JOIN institutional_roles r ON r.id = m.institutional_role_id JOIN users u ON u.id = m.user_id WHERE m.institution_id = $1`, [id]),
      query(`SELECT qa.*, u.name AS primary_owner_name, u.email AS primary_owner_email, cu.name AS consolidation_owner_name FROM question_assignments qa LEFT JOIN users u ON u.id = qa.primary_owner_user_id LEFT JOIN users cu ON cu.id = qa.consolidation_owner_user_id WHERE qa.institution_id = $1 ORDER BY qa.engine_code, qa.dimension_code, qa.question_code`, [id]),
      query(`SELECT qc.*, u.name AS user_name, u.email AS user_email, r.role_title FROM question_contributors qc JOIN users u ON u.id = qc.user_id LEFT JOIN institutional_roles r ON r.id = qc.institutional_role_id WHERE qc.institution_id = $1`, [id]),
      query(`SELECT qct.*, u.name AS contributor_name, u.email AS contributor_email FROM question_contributions qct JOIN users u ON u.id = qct.contributor_user_id WHERE qct.institution_id = $1 ORDER BY qct.version DESC`, [id]),
      query(`SELECT cr.*, u.name AS consolidated_by_name FROM consolidated_responses cr JOIN users u ON u.id = cr.consolidated_by WHERE cr.institution_id = $1 ORDER BY cr.version DESC`, [id]),
      query(`SELECT rel.*, ei.title AS evidence_title, ei.file_name, ei.mime_type, ei.period_covered, ei.source_origin, u.name AS uploader_name FROM response_evidence_links rel JOIN evidence_items ei ON ei.id = rel.evidence_id JOIN users u ON u.id = rel.uploader_user_id WHERE rel.institution_id = $1`, [id]),
      query(`SELECT c.*, rb.name AS raised_by_name, ru.name AS recipient_name FROM clarifications c LEFT JOIN users rb ON rb.id = c.raised_by LEFT JOIN users ru ON ru.id = c.recipient_user_id WHERE c.institution_id = $1 ORDER BY c.created_at DESC`, [id]),
      query(`SELECT d.*, u.name AS actor_name, u.email AS actor_email FROM declarations d JOIN users u ON u.id = d.actor_user_id WHERE d.institution_id = $1 ORDER BY d.created_at DESC`, [id]),
      query(`SELECT id, cycle_id, snapshot_hash, completion_metrics_json, created_by, created_at FROM assessment_snapshots WHERE institution_id = $1 ORDER BY created_at DESC`, [id]),
      query(`SELECT * FROM assessment_jobs WHERE institution_id = $1 ORDER BY created_at DESC`, [id]),
      query(`SELECT * FROM report_jobs WHERE institution_id = $1 ORDER BY created_at DESC`, [id]),
      query(`SELECT id, cycle_id, public_slug, publication_status, published_at, updated_at FROM public_profiles WHERE institution_id = $1 ORDER BY created_at DESC`, [id]),
    ]);

    if (instRes.rows.length === 0) return res.status(404).json({ error: 'Institution not found' });

    return res.json({
      institution: instRes.rows[0],
      engines: enginesRes.rows,
      cycles: cyclesRes.rows,
      roleMemberships: rolesRes.rows,
      assignments: assignmentsRes.rows,
      contributors: contributorsRes.rows,
      contributions: contributionsRes.rows,
      consolidatedResponses: consolidatedRes.rows,
      evidenceLinks: evidenceRes.rows,
      clarifications: clarificationsRes.rows,
      declarations: declarationsRes.rows,
      snapshots: snapshotsRes.rows,
      assessmentJobs: assessJobsRes.rows,
      reportJobs: reportJobsRes.rows,
      publicProfiles: publicProfilesRes.rows,
    });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to load institution hierarchy tree', message: err.message });
  }
});

// 4. MIRA Employee Administration (CRUD, Granular Permissions, Allocations, Suspension)
router.get('/employees', authenticate, requireSuperAdmin, async (_req, res) => {
  try {
    const empRes = await query(
      `SELECT me.*, u.name, u.email, u.phone, u.account_status, u.last_login_at, u.email_verified,
              COALESCE((SELECT json_agg(json_build_object(
                 'allocationId', mia.id,
                 'institutionId', i.id,
                 'institutionCode', i.institution_code,
                 'institutionName', i.name,
                 'allocationRole', mia.allocation_role,
                 'isActive', mia.is_active
               )) FROM mira_institution_allocations mia
                  JOIN institutions i ON i.id = mia.institution_id
                  WHERE mia.mira_employee_id = me.id), '[]'::json) AS allocations
       FROM mira_employees me
       JOIN users u ON u.id = me.user_id
       ORDER BY me.created_at DESC`
    );
    return res.json({ employees: empRes.rows });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to load MIRA employees', message: err.message });
  }
});

router.post('/employees', authenticate, requireSuperAdmin, async (req, res) => {
  const {
    name,
    email,
    department = 'Institutional Operations',
    phone,
    permissions = ['CREATE_INSTITUTION', 'PROVISION_ENGINES', 'ISSUE_INVITES', 'MONITOR_ALLOCATED', 'VIEW_REPORTS'],
    allocatedInstitutionIds = [],
    notes,
  } = req.body || {};

  if (!name || !email || !String(email).includes('@')) {
    return res.status(400).json({ error: 'Employee name and official MIRA email are required.' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const cleanEmail = String(email).trim().toLowerCase();
    const existing = await client.query(`SELECT id FROM users WHERE LOWER(email) = $1`, [cleanEmail]);
    if (existing.rows.length > 0) {
      await client.query('ROLLBACK');
      return res.status(409).json({ error: 'A user account already exists with this email.' });
    }

    const tempHash = await bcrypt.hash(crypto.randomBytes(24).toString('hex'), 8);
    const uRes = await client.query(
      `INSERT INTO users (
         institution_id, email, password_hash, name, role, designation, phone,
         email_verified, account_status, invited_at
       )
       VALUES (NULL,$1,$2,$3,'MIRA_EMPLOYEE',$4,$5,false,'INVITED',NOW())
       RETURNING id`,
      [cleanEmail, tempHash, name.trim(), `${department} Advisor`, phone || null]
    );
    const userId = uRes.rows[0].id;

    const countRes = await client.query(`SELECT COUNT(*)::int AS cnt FROM mira_employees`);
    const empCode = `EMP-MIRA-${String((countRes.rows[0]?.cnt || 0) + 1).padStart(3, '0')}`;

    const empRes = await client.query(
      `INSERT INTO mira_employees (user_id, employee_code, department, permissions_json, status, notes, created_by)
       VALUES ($1,$2,$3,$4,'ACTIVE',$5,$6)
       RETURNING *`,
      [userId, empCode, department, JSON.stringify(permissions), notes || null, req.user!.id]
    );
    const employee = empRes.rows[0];

    for (const instId of Array.isArray(allocatedInstitutionIds) ? allocatedInstitutionIds : []) {
      if (UUID_RE.test(String(instId))) {
        await client.query(
          `INSERT INTO mira_institution_allocations (mira_employee_id, institution_id, allocated_by, is_active)
           VALUES ($1, $2, $3, true) ON CONFLICT (mira_employee_id, institution_id) DO UPDATE SET is_active = true`,
          [employee.id, instId, req.user!.id]
        );
      }
    }

    await client.query('COMMIT');

    const invitation = await createSingleUseInvitation({
      institutionId: null,
      userId,
      email: cleanEmail,
      fullName: name.trim(),
      designation: department,
      phone: phone || null,
      inviteType: 'MIRA_EMPLOYEE',
      invitedBy: req.user!.id,
    });

    await recordAuditEvent({
      actorId: req.user!.id,
      actorRole: req.user!.role,
      objectType: 'MIRA_EMPLOYEE',
      objectId: employee.id,
      action: 'EMPLOYEE_CREATED',
      after: { employeeCode: empCode, email: cleanEmail, permissions, allocatedInstitutionIds },
      reason: notes || 'MIRA employee provisioned by Super Admin',
    });

    return res.status(201).json({ employee, invitation });
  } catch (err: any) {
    await client.query('ROLLBACK').catch(() => {});
    return res.status(500).json({ error: 'Failed to create MIRA employee', message: err.message });
  } finally {
    client.release();
  }
});

router.patch('/employees/:id', authenticate, requireSuperAdmin, async (req, res) => {
  const empId = String(req.params.id || '');
  const { permissions, status, department, notes, reason } = req.body || {};
  if (!UUID_RE.test(empId)) return res.status(404).json({ error: 'MIRA employee not found' });

  try {
    const prev = await query(`SELECT * FROM mira_employees WHERE id = $1`, [empId]);
    if (prev.rows.length === 0) return res.status(404).json({ error: 'MIRA employee not found' });

    const nextStatus = status ? String(status).toUpperCase() : prev.rows[0].status;
    const nextPerms = Array.isArray(permissions) ? permissions : prev.rows[0].permissions_json;

    const upd = await query(
      `UPDATE mira_employees
       SET permissions_json = $2,
           status = $3,
           department = COALESCE($4, department),
           notes = COALESCE($5, notes),
           updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [empId, JSON.stringify(nextPerms), nextStatus, department || null, notes || null]
    );

    if (nextStatus === 'SUSPENDED') {
      await query(`UPDATE users SET account_status = 'SUSPENDED' WHERE id = $1`, [prev.rows[0].user_id]);
    } else if (nextStatus === 'ACTIVE') {
      await query(`UPDATE users SET account_status = 'ACTIVE' WHERE id = $1`, [prev.rows[0].user_id]);
    }

    await recordAuditEvent({
      actorId: req.user!.id,
      actorRole: req.user!.role,
      objectType: 'MIRA_EMPLOYEE',
      objectId: empId,
      action: 'EMPLOYEE_UPDATED',
      before: { status: prev.rows[0].status, permissions: prev.rows[0].permissions_json },
      after: { status: nextStatus, permissions: nextPerms },
      reason: reason || 'Super Admin permission/status update',
    });

    return res.json({ employee: upd.rows[0] });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to update employee', message: err.message });
  }
});

router.post('/employees/:id/allocations', authenticate, requireSuperAdmin, async (req, res) => {
  const empId = String(req.params.id || '');
  const { institutionId, allocationRole = 'PRIMARY_ADVISOR', isActive = true, reason } = req.body || {};
  if (!UUID_RE.test(empId) || !UUID_RE.test(String(institutionId || ''))) {
    return res.status(400).json({ error: 'Valid employeeId and institutionId are required.' });
  }

  try {
    const upRes = await query(
      `INSERT INTO mira_institution_allocations (mira_employee_id, institution_id, allocation_role, is_active, allocated_by, notes)
       VALUES ($1,$2,$3,$4,$5,$6)
       ON CONFLICT (mira_employee_id, institution_id) DO UPDATE SET
         allocation_role = EXCLUDED.allocation_role,
         is_active = EXCLUDED.is_active,
         allocated_by = EXCLUDED.allocated_by,
         notes = EXCLUDED.notes,
         updated_at = NOW()
       RETURNING *`,
      [empId, institutionId, allocationRole, Boolean(isActive), req.user!.id, reason || null]
    );

    await recordAuditEvent({
      actorId: req.user!.id,
      actorRole: req.user!.role,
      tenantId: institutionId,
      objectType: 'MIRA_ALLOCATION',
      objectId: upRes.rows[0].id,
      action: isActive ? 'INSTITUTION_ALLOCATED' : 'INSTITUTION_ALLOCATION_REVOKED',
      after: upRes.rows[0],
      reason: reason || 'Super Admin allocation update',
    });

    return res.json({ allocation: upRes.rows[0] });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to update allocation', message: err.message });
  }
});

// 5. Engine Catalogue Maintenance & SHR-14 Override
router.patch('/engines/:code', authenticate, requireSuperAdmin, async (req, res) => {
  const code = toMiraEngineCode(String(req.params.code || ''));
  const { name, tagline, whatItAssesses, readinessStatus, isNormalActivationAllowed, detailSpec, reason } = req.body || {};
  try {
    const prev = await query(`SELECT * FROM mira_engines WHERE code = $1`, [code]);
    if (prev.rows.length === 0) return res.status(404).json({ error: 'Engine not found' });

    const upd = await query(
      `UPDATE mira_engines
       SET name = COALESCE($2, name),
           tagline = COALESCE($3, tagline),
           what_it_assesses = COALESCE($4, what_it_assesses),
           readiness_status = COALESCE($5, readiness_status),
           is_normal_activation_allowed = COALESCE($6, is_normal_activation_allowed),
           detail_spec_json = COALESCE($7, detail_spec_json),
           updated_at = NOW()
       WHERE code = $1
       RETURNING *`,
      [
        code,
        name || null,
        tagline || null,
        whatItAssesses || null,
        readinessStatus || null,
        typeof isNormalActivationAllowed === 'boolean' ? isNormalActivationAllowed : null,
        detailSpec ? JSON.stringify(detailSpec) : null,
      ]
    );

    await recordAuditEvent({
      actorId: req.user!.id,
      actorRole: req.user!.role,
      objectType: 'MIRA_ENGINE',
      objectId: code,
      action: 'ENGINE_CATALOGUE_UPDATED',
      before: { readinessStatus: prev.rows[0].readiness_status, isNormalActivationAllowed: prev.rows[0].is_normal_activation_allowed },
      after: { readinessStatus: upd.rows[0].readiness_status, isNormalActivationAllowed: upd.rows[0].is_normal_activation_allowed },
      reason: reason || 'Super Admin engine catalogue configuration',
    });

    return res.json({ engine: upd.rows[0] });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to update engine catalogue', message: err.message });
  }
});

// 6. Controlled Equivalent Designation Review (SHR-13)
router.get('/equivalent-designations', authenticate, requireSuperAdmin, async (_req, res) => {
  try {
    const r = await query(
      `SELECT edr.*, i.name AS institution_name, i.institution_code,
              ir.role_title AS canonical_role_title, ir.engine_code
       FROM equivalent_designation_requests edr
       JOIN institutions i ON i.id = edr.institution_id
       JOIN institutional_roles ir ON ir.id = edr.institutional_role_id
       ORDER BY CASE WHEN edr.status = 'PENDING' THEN 0 ELSE 1 END, edr.created_at DESC`
    );
    return res.json({ requests: r.rows });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to list equivalent designation requests', message: err.message });
  }
});

router.patch('/equivalent-designations/:id', authenticate, requireSuperAdmin, async (req, res) => {
  const reqId = String(req.params.id || '');
  const { decision, reviewNote } = req.body || {};
  if (!UUID_RE.test(reqId)) return res.status(404).json({ error: 'Request not found' });
  const upperDecision = String(decision || '').toUpperCase();
  if (!['APPROVED', 'REJECTED'].includes(upperDecision)) {
    return res.status(400).json({ error: 'Decision must be APPROVED or REJECTED.' });
  }

  try {
    const eqRes = await query(`SELECT * FROM equivalent_designation_requests WHERE id = $1`, [reqId]);
    if (eqRes.rows.length === 0) return res.status(404).json({ error: 'Request not found' });
    const reqRow = eqRes.rows[0];

    await query(
      `UPDATE equivalent_designation_requests
       SET status = $2, reviewed_by = $3, review_note = $4, reviewed_at = NOW(), updated_at = NOW()
       WHERE id = $1`,
      [reqId, upperDecision, req.user!.id, reviewNote || null]
    );

    let invitation: any = null;
    if (upperDecision === 'APPROVED') {
      const cleanEmail = String(reqRow.nominee_email).trim().toLowerCase();
      let uRes = await query(`SELECT id FROM users WHERE LOWER(email) = $1`, [cleanEmail]);
      let userId: string;
      if (uRes.rows.length > 0) {
        userId = uRes.rows[0].id;
      } else {
        const tempHash = await bcrypt.hash(crypto.randomBytes(24).toString('hex'), 8);
        const insU = await query(
          `INSERT INTO users (institution_id, email, password_hash, name, role, designation, phone, email_verified, account_status, invited_at)
           VALUES ($1,$2,$3,$4,'ROLE_OWNER',$5,$6,false,'INVITED',NOW())
           RETURNING id`,
          [reqRow.institution_id, cleanEmail, tempHash, reqRow.nominee_name, reqRow.proposed_designation, reqRow.nominee_phone || null]
        );
        userId = insU.rows[0].id;
        invitation = await createSingleUseInvitation({
          institutionId: reqRow.institution_id,
          userId,
          email: cleanEmail,
          fullName: reqRow.nominee_name,
          designation: reqRow.proposed_designation,
          phone: reqRow.nominee_phone,
          inviteType: 'ROLE_OWNER',
          invitedBy: req.user!.id,
        });
      }

      await query(
        `INSERT INTO institution_role_memberships (
           institution_id, user_id, institutional_role_id, custom_designation,
           office_department, backup_person_name, backup_official_email, assignment_confirmed, confirmed_by
         )
         VALUES ($1,$2,$3,$4,$5,$6,$7,true,$8)
         ON CONFLICT (institution_id, user_id, institutional_role_id) DO UPDATE SET
           custom_designation = EXCLUDED.custom_designation,
           office_department = EXCLUDED.office_department,
           is_active = true,
           updated_at = NOW()`,
        [
          reqRow.institution_id,
          userId,
          reqRow.institutional_role_id,
          reqRow.proposed_designation,
          reqRow.proposed_office,
          reqRow.backup_name,
          reqRow.backup_email,
          req.user!.id,
        ]
      );
    }

    if (reqRow.requested_by) {
      await createAndDispatchNotification({
        institutionId: reqRow.institution_id,
        userId: reqRow.requested_by,
        eventType: 'EQUIVALENT_DESIGNATION_DECISION',
        title: `Equivalent Designation Request ${upperDecision}`,
        body: `Request for "${reqRow.proposed_designation}" was ${upperDecision.toLowerCase()}. ${reviewNote || ''}`,
      });
    }

    await recordAuditEvent({
      actorId: req.user!.id,
      actorRole: req.user!.role,
      tenantId: reqRow.institution_id,
      objectType: 'EQUIVALENT_DESIGNATION',
      objectId: reqId,
      action: `EQUIVALENT_DESIGNATION_${upperDecision}`,
      reason: reviewNote || upperDecision,
    });

    return res.json({ status: upperDecision, invitation });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to decide equivalent designation request', message: err.message });
  }
});

// 7. Audited Window Extension & Controlled Reopen After Snapshot Lock (Section 10, SHR-12)
router.post('/cycles/:cycleId/extend-window', authenticate, requireSuperAdmin, async (req, res) => {
  const cycleId = String(req.params.cycleId || '');
  const { newCloseDate, reason } = req.body || {};
  if (!UUID_RE.test(cycleId)) return res.status(404).json({ error: 'Cycle not found' });
  if (!newCloseDate || !reason || String(reason).trim().length < 5) {
    return res.status(400).json({ error: 'newCloseDate and a written audit reason are required.' });
  }

  try {
    const prev = await query(`SELECT * FROM mira_assessment_cycles WHERE id = $1`, [cycleId]);
    if (prev.rows.length === 0) return res.status(404).json({ error: 'Cycle not found' });

    const upd = await query(
      `UPDATE mira_assessment_cycles
       SET extended_closes_at = $2,
           window_closes_at = $2,
           extension_reason = $3,
           extension_approved_by = $4,
           updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [cycleId, new Date(newCloseDate).toISOString(), String(reason).trim(), req.user!.id]
    );

    await recordAuditEvent({
      actorId: req.user!.id,
      actorRole: req.user!.role,
      tenantId: prev.rows[0].institution_id,
      objectType: 'ASSESSMENT_CYCLE',
      objectId: cycleId,
      action: 'WINDOW_EXTENDED',
      before: { windowClosesAt: prev.rows[0].window_closes_at },
      after: { windowClosesAt: upd.rows[0].window_closes_at },
      reason: String(reason).trim(),
    });

    return res.json({ cycle: upd.rows[0] });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to extend assessment window', message: err.message });
  }
});

router.post('/cycles/:cycleId/reopen', authenticate, requireSuperAdmin, async (req, res) => {
  const cycleId = String(req.params.cycleId || '');
  const { reason, newCloseDate } = req.body || {};
  if (!UUID_RE.test(cycleId)) return res.status(404).json({ error: 'Cycle not found' });
  if (!reason || String(reason).trim().length < 5) {
    return res.status(400).json({ error: 'Written amendment/reopen reason is mandatory.' });
  }

  try {
    const prev = await query(`SELECT * FROM mira_assessment_cycles WHERE id = $1`, [cycleId]);
    if (prev.rows.length === 0) return res.status(404).json({ error: 'Cycle not found' });

    const upd = await query(
      `UPDATE mira_assessment_cycles
       SET status = 'IN_PROGRESS',
           window_closes_at = COALESCE($2, NOW() + INTERVAL '14 days'),
           updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [cycleId, newCloseDate ? new Date(newCloseDate).toISOString() : null]
    );

    await query(
      `UPDATE question_assignments SET is_locked = false, updated_at = NOW() WHERE cycle_id = $1`,
      [cycleId]
    );

    await recordAuditEvent({
      actorId: req.user!.id,
      actorRole: req.user!.role,
      tenantId: prev.rows[0].institution_id,
      objectType: 'ASSESSMENT_CYCLE',
      objectId: cycleId,
      action: 'CYCLE_REOPENED_FOR_AMENDMENT',
      before: { status: prev.rows[0].status, snapshotId: prev.rows[0].snapshot_id },
      after: { status: 'IN_PROGRESS', note: 'Original snapshot retained in assessment_snapshots' },
      reason: String(reason).trim(),
    });

    return res.json({ cycle: upd.rows[0] });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to reopen assessment cycle', message: err.message });
  }
});

// 8. Global Anonymised Analytics & Security Audit Log Inspector (Section 4)
router.get('/analytics', authenticate, requireSuperAdmin, async (_req, res) => {
  try {
    const [engineStats, cycleCompletion, aggScores] = await Promise.all([
      query(`SELECT engine_code, activation_status, COUNT(*)::int AS count FROM institution_engines GROUP BY engine_code, activation_status ORDER BY engine_code`),
      query(`SELECT quarter_stage, status, COUNT(*)::int AS count FROM mira_assessment_cycles GROUP BY quarter_stage, status`),
      query(`SELECT product_code, COUNT(*)::int AS sample_size, ROUND(AVG(overall_score), 2) AS avg_score FROM benchmark_dataset_snapshots GROUP BY product_code`),
    ]);
    return res.json({
      engineProvisioningBreakdown: engineStats.rows,
      cycleStageBreakdown: cycleCompletion.rows,
      anonymisedBenchmarkAggregates: aggScores.rows,
    });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to load global analytics', message: err.message });
  }
});

router.get('/audit-events', authenticate, requireSuperAdmin, async (req, res) => {
  try {
    const tenantId = req.query.institutionId ? String(req.query.institutionId) : null;
    const limit = Math.min(200, Math.max(10, Number(req.query.limit || 80)));
    const rows = tenantId && UUID_RE.test(tenantId)
      ? await query(`SELECT ae.*, u.name AS actor_name, u.email AS actor_email FROM mira_audit_events ae LEFT JOIN users u ON u.id = ae.actor_id WHERE ae.tenant_id = $1 ORDER BY ae.created_at DESC LIMIT $2`, [tenantId, limit])
      : await query(`SELECT ae.*, u.name AS actor_name, u.email AS actor_email FROM mira_audit_events ae LEFT JOIN users u ON u.id = ae.actor_id ORDER BY ae.created_at DESC LIMIT $1`, [limit]);
    return res.json({ events: rows.rows });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to load audit events', message: err.message });
  }
});

export default router;
