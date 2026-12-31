import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { Router } from 'express';
import { pool, query } from '../../db/index.js';
import { authenticate, requireSuperAdmin } from '../../middleware/auth.js';
import { displayEngineCode, normalizeProductCode } from '../../engines/index.js';
import { recordAuditEvent } from './audit.service.js';
import { createSingleUseInvitation } from './invitations.service.js';
import { sendThreeLevelNotification, resolvePortalBaseUrl } from './email.service.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const IIRA_REG_DIR = path.resolve(__dirname, '../../methodology/iira_registry');

const router = Router();
router.use(authenticate, requireSuperAdmin);

function mapInternalProductCode(engineCode: string): string {
  const c = String(engineCode || '').trim().toUpperCase();
  if (c === 'ARII' || c === 'ARUI') return 'arui';
  return c.toLowerCase();
}

/**
 * GET /api/v1/mira/admin/three-level/overview
 * Returns all 10 required Super Admin dashboard metrics + institute performance summary.
 */
router.get('/three-level/overview', async (_req, res) => {
  try {
    const [
      instStats,
      engStats,
      userStats,
      assignStats,
      subStats,
      perfRes,
    ] = await Promise.all([
      query(`
        SELECT
          COUNT(*)::int AS total_institutes,
          COUNT(*) FILTER (WHERE COALESCE(lifecycle_status, 'ACTIVE') NOT IN ('SUSPENDED', 'DEACTIVATED'))::int AS active_institutes,
          COUNT(*) FILTER (WHERE COALESCE(lifecycle_status, 'ACTIVE') IN ('SUSPENDED', 'DEACTIVATED'))::int AS inactive_institutes
        FROM institutions
      `),
      query(`SELECT COUNT(*)::int AS total_engines FROM mira_engines`),
      query(`
        SELECT
          COUNT(*)::int AS total_users,
          COUNT(*) FILTER (WHERE role = 'INSTITUTION_ADMIN')::int AS institute_admins,
          COUNT(*) FILTER (WHERE role IN ('ROLE_OWNER', 'CONTRIBUTOR'))::int AS role_based_users
        FROM users
      `),
      query(`SELECT COUNT(*)::int AS total_assignments FROM user_assignments WHERE is_active = true`),
      query(`
        SELECT
          COUNT(*)::int AS total_submissions,
          COUNT(*) FILTER (WHERE status IN ('SUBMITTED', 'UNDER_REVIEW', 'RESUBMITTED'))::int AS pending_approvals,
          COUNT(*) FILTER (WHERE status = 'APPROVED')::int AS approved_submissions,
          COUNT(*) FILTER (WHERE status = 'REJECTED')::int AS rejected_submissions,
          COUNT(*) FILTER (WHERE status = 'CHANGES_REQUESTED')::int AS changes_requested_submissions
        FROM submissions
      `),
      query(`
        SELECT
          i.id,
          i.institution_code,
          i.name,
          i.institution_type,
          i.location,
          COALESCE(i.lifecycle_status, 'ACTIVE') AS lifecycle_status,
          (SELECT COUNT(*)::int FROM institution_engines ie WHERE ie.institution_id = i.id AND ie.activation_status = 'ACTIVE') AS active_engines_count,
          (SELECT COUNT(*)::int FROM users u WHERE u.institution_id = i.id AND u.role IN ('ROLE_OWNER','CONTRIBUTOR')) AS role_users_count,
          (SELECT COUNT(*)::int FROM user_assignments ua WHERE ua.institution_id = i.id AND ua.is_active = true) AS assignments_count,
          (SELECT COUNT(*)::int FROM submissions s WHERE s.institution_id = i.id) AS submissions_count,
          (SELECT COUNT(*)::int FROM submissions s WHERE s.institution_id = i.id AND s.status = 'APPROVED') AS approved_count,
          (SELECT COUNT(*)::int FROM submissions s WHERE s.institution_id = i.id AND s.status IN ('SUBMITTED','UNDER_REVIEW','RESUBMITTED')) AS pending_count,
          (SELECT COUNT(*)::int FROM submissions s WHERE s.institution_id = i.id AND s.status = 'REJECTED') AS rejected_count
        FROM institutions i
        ORDER BY i.created_at DESC
        LIMIT 100
      `),
    ]);

    const iRow = instStats.rows[0] || {};
    const eRow = engStats.rows[0] || {};
    const uRow = userStats.rows[0] || {};
    const aRow = assignStats.rows[0] || {};
    const sRow = subStats.rows[0] || {};

    return res.json({
      stats: {
        totalInstitutes: Number(iRow.total_institutes || 0),
        activeInstitutes: Number(iRow.active_institutes || 0),
        inactiveInstitutes: Number(iRow.inactive_institutes || 0),
        totalEngines: Number(eRow.total_engines || 0),
        totalUsers: Number(uRow.total_users || 0),
        instituteAdmins: Number(uRow.institute_admins || 0),
        roleBasedUsers: Number(uRow.role_based_users || 0),
        totalAssignments: Number(aRow.total_assignments || 0),
        totalSubmissions: Number(sRow.total_submissions || 0),
        pendingApprovals: Number(sRow.pending_approvals || 0),
        approvedSubmissions: Number(sRow.approved_submissions || 0),
        rejectedSubmissions: Number(sRow.rejected_submissions || 0),
        changesRequestedSubmissions: Number(sRow.changes_requested_submissions || 0),
      },
      institutePerformance: perfRes.rows,
    });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Failed to load three-level Super Admin overview' });
  }
});

/**
 * POST /api/v1/mira/admin/institutions
 * Super Admin creates a new Institute, generates Institute Admin account, assigns authorized engines,
 * and sends a single-use expiring activation link (no plaintext password emailed).
 */
router.post('/institutions', async (req, res) => {
  const {
    legalName,
    name,
    institutionType = 'Comprehensive Multidisciplinary University',
    location,
    website,
    contactEmail,
    contactPhone,
    address,
    notes,
    adminName,
    adminEmail,
    adminDesignation = 'Registrar & Institutional Assessment Administrator',
    adminPhone,
    agreedEngines = ['ARII', 'ECRI'],
    overrideIncomplete = false,
    overrideReason,
  } = req.body || {};

  const instName = String(legalName || name || '').trim();
  const normalizedAdminEmail = String(adminEmail || contactEmail || '').trim().toLowerCase();
  const effectiveAdminName = String(adminName || `${instName} Administrator`).trim();

  if (!instName || !normalizedAdminEmail) {
    return res.status(400).json({ error: 'Institute name and administrator email are required.' });
  }

  const engineCodes: string[] = Array.isArray(agreedEngines) && agreedEngines.length > 0
    ? [...new Set(agreedEngines.map((e: any) => displayEngineCode(String(e))))]
    : ['ARII'];

  const client = await pool.connect();
  try {
    const existingUser = await query(`SELECT id FROM users WHERE LOWER(email) = $1`, [normalizedAdminEmail]);
    if (existingUser.rows.length > 0) {
      return res.status(409).json({
        error: 'EMAIL_ALREADY_REGISTERED',
        message: `Account ${normalizedAdminEmail} already exists.`,
      });
    }

    const engMetaRes = await query(`SELECT * FROM mira_engines WHERE code = ANY($1::text[])`, [engineCodes]);
    if (engMetaRes.rows.length !== engineCodes.length) {
      return res.status(400).json({ error: 'UNKNOWN_ENGINE_CODE', message: 'One or more engine codes are unknown.' });
    }
    for (const eng of engMetaRes.rows) {
      if (!eng.is_normal_activation_allowed && (!overrideIncomplete || !String(overrideReason || '').trim())) {
        return res.status(422).json({
          error: 'INCOMPLETE_ENGINE_BLOCKED',
          engineCode: eng.code,
          readinessStatus: eng.readiness_status,
          message: `${eng.code} (${eng.readiness_status}) cannot be activated without an explicit Super Admin override reason.`,
        });
      }
    }

    await client.query('BEGIN');

    const baseSlug = instName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '') || 'institute';
    const slug = `${baseSlug}-${crypto.randomBytes(3).toString('hex')}`;
    const instCode = `MIRA-${new Date().getFullYear()}-${String(crypto.randomInt(1000, 9999))}`;

    const instRes = await client.query(
      `INSERT INTO institutions (
         name, slug, institution_code, institution_type, location, website,
         primary_contact_name, primary_contact_email, primary_contact_phone,
         contact_email, contact_phone, address, notes, created_by_user_id, created_by, lifecycle_status
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$14,'INVITED')
       RETURNING *`,
      [
        instName,
        slug,
        instCode,
        institutionType,
        location ? String(location).trim() : null,
        website ? String(website).trim() : null,
        effectiveAdminName,
        normalizedAdminEmail,
        adminPhone || contactPhone || null,
        contactEmail ? String(contactEmail).trim().toLowerCase() : normalizedAdminEmail,
        contactPhone ? String(contactPhone).trim() : (adminPhone || null),
        address ? String(address).trim() : null,
        notes ? String(notes).trim() : null,
        req.user!.id,
      ],
    );
    const inst = instRes.rows[0];

    const provEngines: string[] = [];
    const linkedAssessments: Record<string, string> = {};
    for (const engCode of engineCodes) {
      const engMeta = engMetaRes.rows.find((r) => r.code === engCode)!;
      const pCode = engMeta.internal_product_code || mapInternalProductCode(engCode);
      const mvRes = await client.query(
        `SELECT id FROM methodology_versions WHERE product_code = $1 AND is_active = true LIMIT 1`,
        [pCode],
      );
      const mvId = mvRes.rows[0]?.id || null;

      await client.query(
        `INSERT INTO institution_engines (
           institution_id, engine_code, methodology_version_id, activation_status,
           activated_by, override_by_super_admin, override_reason, cycle_label, activated_at
         ) VALUES ($1,$2,$3,'ACTIVE',$4,$5,$6,'2026-2027',NOW())
         ON CONFLICT (institution_id, engine_code) DO UPDATE SET
           activation_status = 'ACTIVE',
           revoked_at = NULL,
           revoked_by = NULL,
           updated_at = NOW()`,
        [
          inst.id,
          engCode,
          mvId,
          req.user!.id,
          !engMeta.is_normal_activation_allowed && Boolean(overrideIncomplete),
          overrideReason || null,
        ],
      );

      await client.query(
        `INSERT INTO engine_entitlements (institution_id, product_code, status, cycle, activated_at)
         VALUES ($1,$2,'ACTIVE','2026-2027',NOW())
         ON CONFLICT (institution_id, product_code, cycle) DO UPDATE SET status = 'ACTIVE', activated_at = NOW()`,
        [inst.id, pCode],
      ).catch(() => {});

      if (mvId) {
        const defaultDomain = pCode === 'iira' ? 'D1' : 'D01';
        const asmIns = await client.query(
          `INSERT INTO assessments (product_code, institution_id, methodology_version_id, title, status, stage, current_domain)
           VALUES ($1,$2,$3,$4,'DRAFT','profile',$5)
           RETURNING id`,
          [pCode, inst.id, mvId, `${instName} — ${engMeta.name}`, defaultDomain],
        );
        if (asmIns.rows[0]?.id) {
          linkedAssessments[engCode] = asmIns.rows[0].id;
        }
      }
      provEngines.push(engCode);
    }

    const cycleRes = await client.query(
      `INSERT INTO mira_assessment_cycles (
         institution_id, cycle_code, cycle_title, quarter_stage, selected_engines_json, linked_assessments_json, status, created_by
       )
       VALUES ($1,$2,$3,'Q1_BASELINE',$4::jsonb,$5::jsonb,'DRAFT',$6)
       RETURNING *`,
      [
        inst.id,
        `${new Date().getFullYear()}-Q1`,
        `${instName} Baseline Cycle`,
        JSON.stringify(provEngines),
        JSON.stringify(linkedAssessments),
        req.user!.id,
      ],
    );

    const placeholderHash = await bcrypt.hash(crypto.randomBytes(24).toString('hex'), 10);
    const insUser = await client.query(
      `INSERT INTO users (
         institution_id, email, password_hash, name, role, designation, phone,
         email_verified, account_status, invited_at, created_by_user_id
       ) VALUES ($1,$2,$3,$4,'INSTITUTION_ADMIN',$5,$6,false,'PENDING_ACTIVATION',NOW(),$7)
       RETURNING id`,
      [inst.id, normalizedAdminEmail, placeholderHash, effectiveAdminName, adminDesignation, adminPhone || contactPhone || null, req.user!.id],
    );
    const adminUserId = insUser.rows[0].id as string;

    await client.query('COMMIT');

    const invite = await createSingleUseInvitation({
      inviteType: 'INSTITUTION_ADMIN',
      institutionId: inst.id,
      userId: adminUserId,
      email: normalizedAdminEmail,
      fullName: effectiveAdminName,
      designation: adminDesignation,
      phone: adminPhone || contactPhone || null,
      invitedBy: req.user!.id,
    });

    const portalUrl = `${resolvePortalBaseUrl()}/mira/login`;
    await sendThreeLevelNotification({
      institutionId: inst.id,
      recipientUserId: adminUserId,
      recipientEmail: normalizedAdminEmail,
      category: 'INSTITUTE_ACTIVATION',
      title: `Institute Account Created · ${inst.name} (${inst.institution_code})`,
      body: `Welcome ${effectiveAdminName}. Your institute account for ${inst.name} has been created with authorized engines (${provEngines.join(', ')}). Portal: ${portalUrl}. Activation link: ${resolvePortalBaseUrl()}${invite.activationPath}`,
      htmlBody: `<p>Hello <strong>${effectiveAdminName}</strong>,</p><p>Your institute account for <strong>${inst.name}</strong> (<code>${inst.institution_code}</code>) has been created on MIRA.</p><p><strong>Authorized Engines:</strong> ${provEngines.join(', ')}<br/><strong>Portal URL:</strong> <a href="${portalUrl}">${portalUrl}</a></p><p><a href="${resolvePortalBaseUrl()}${invite.activationPath}">Activate Institute Account</a></p>`,
      entityType: 'INSTITUTION',
      entityId: inst.id,
      actionUrl: invite.activationPath,
    }).catch(() => {});

    await recordAuditEvent({
      actorId: req.user!.id,
      actorRole: 'SUPER_ADMIN',
      tenantId: inst.id,
      objectType: 'INSTITUTION',
      objectId: inst.id,
      action: 'SUPER_ADMIN_CREATED_INSTITUTION',
      after: { institutionCode: inst.institution_code, name: inst.name, engines: provEngines, adminEmail: normalizedAdminEmail },
    });

    return res.status(201).json({
      success: true,
      institution: {
        id: inst.id,
        institutionCode: inst.institution_code,
        name: inst.name,
        institutionType: inst.institution_type,
        location: inst.location,
        lifecycleStatus: inst.lifecycle_status,
        authorizedEngines: provEngines,
      },
      cycle: cycleRes.rows[0],
      invitation: {
        invitationId: invite.invitationId,
        userId: adminUserId,
        email: normalizedAdminEmail,
        activationPath: invite.activationPath,
        expiresAt: invite.expiresAt,
      },
    });
  } catch (err: any) {
    await client.query('ROLLBACK').catch(() => {});
    return res.status(500).json({ error: err?.message || 'Failed to create institute' });
  } finally {
    client.release();
  }
});

/**
 * PATCH /api/v1/mira/admin/institutions/:id
 * Edit institute profile details cleanly.
 */
router.patch('/institutions/:id', async (req, res) => {
  const id = String(req.params.id);
  const { name, legalName, institutionType, location, website, contactEmail, contactPhone, address, notes } = req.body || {};
  try {
    const cleanName = typeof (legalName || name) === 'string' && String(legalName || name).trim() ? String(legalName || name).trim() : null;
    const upd = await query(
      `UPDATE institutions
       SET name = COALESCE($2, name),
           institution_type = COALESCE($3, institution_type),
           location = COALESCE($4, location),
           website = COALESCE($5, website),
           contact_email = COALESCE($6, contact_email),
           contact_phone = COALESCE($7, contact_phone),
           address = COALESCE($8, address),
           notes = COALESCE($9, notes),
           updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [
        id,
        cleanName,
        institutionType ?? null,
        location ?? null,
        website ?? null,
        contactEmail ? String(contactEmail).trim().toLowerCase() : null,
        contactPhone ?? null,
        address ?? null,
        notes ?? null,
      ],
    );
    if (upd.rows.length === 0) return res.status(404).json({ error: 'Institute not found' });

    await recordAuditEvent({
      actorId: req.user!.id,
      actorRole: 'SUPER_ADMIN',
      tenantId: id,
      objectType: 'INSTITUTION',
      objectId: id,
      action: 'INSTITUTION_DETAILS_UPDATED',
      after: { name: upd.rows[0].name, institutionType: upd.rows[0].institution_type, location: upd.rows[0].location },
    });

    return res.json({ success: true, institution: upd.rows[0] });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Failed to update institute' });
  }
});

/**
 * POST /api/v1/mira/admin/institutions/:id/generate-account
 * Super Admin generates a new Institute Admin login account or reissues single-use activation invite.
 */
router.post('/institutions/:id/generate-account', async (req, res) => {
  const id = String(req.params.id);
  const { name, email, designation = 'Institute Administrator', phone } = req.body || {};

  try {
    const instRes = await query(`SELECT id, name, institution_code, contact_email FROM institutions WHERE id = $1`, [id]);
    if (instRes.rows.length === 0) return res.status(404).json({ error: 'Institute not found' });
    const inst = instRes.rows[0];

    const targetEmail = String(email || inst.contact_email || '').trim().toLowerCase();
    if (!targetEmail) return res.status(400).json({ error: 'Administrator email is required.' });

    const existing = await query(`SELECT id, institution_id FROM users WHERE LOWER(email) = $1`, [targetEmail]);
    if (existing.rows.length > 0 && existing.rows[0].institution_id && existing.rows[0].institution_id !== id) {
      return res.status(409).json({
        error: 'EMAIL_BELONGS_TO_OTHER_INSTITUTE',
        message: 'Email is already assigned to another institute.',
      });
    }

    const adminFullName = String(name || `${inst.name} Administrator`).trim();
    let adminUserId = existing.rows[0]?.id as string | undefined;
    if (!adminUserId) {
      const placeholderHash = await bcrypt.hash(crypto.randomBytes(24).toString('hex'), 10);
      const ins = await query(
        `INSERT INTO users (
           institution_id, email, password_hash, name, role, designation, phone,
           email_verified, account_status, invited_at, created_by_user_id
         ) VALUES ($1,$2,$3,$4,'INSTITUTION_ADMIN',$5,$6,false,'PENDING_ACTIVATION',NOW(),$7)
         RETURNING id`,
        [id, targetEmail, placeholderHash, adminFullName, designation, phone || null, req.user!.id],
      );
      adminUserId = ins.rows[0].id as string;
    }

    const invite = await createSingleUseInvitation({
      inviteType: 'INSTITUTION_ADMIN',
      institutionId: id,
      userId: adminUserId,
      email: targetEmail,
      fullName: adminFullName,
      designation,
      phone: phone || null,
      invitedBy: req.user!.id,
    });

    await recordAuditEvent({
      actorId: req.user!.id,
      actorRole: 'SUPER_ADMIN',
      tenantId: id,
      objectType: 'USER',
      objectId: adminUserId,
      action: 'INSTITUTE_ACCOUNT_GENERATED',
      after: { email: targetEmail, institutionCode: inst.institution_code },
    });

    return res.status(201).json({
      success: true,
      invitation: {
        invitationId: invite.invitationId,
        userId: adminUserId,
        email: targetEmail,
        activationPath: invite.activationPath,
        expiresAt: invite.expiresAt,
      },
    });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Failed to generate institute account' });
  }
});

/**
 * POST /api/v1/mira/admin/institutions/:id/engines
 * Super Admin assigns/enables engines for an institute.
 */
router.post('/institutions/:id/engines', async (req, res) => {
  const id = String(req.params.id);
  const { engines = [], engineCode, overrideIncomplete = false, overrideReason } = req.body || {};
  const list: string[] = Array.isArray(engines) && engines.length > 0
    ? engines.map((e: any) => displayEngineCode(String(e)))
    : engineCode
      ? [displayEngineCode(String(engineCode))]
      : [];

  if (list.length === 0) return res.status(400).json({ error: 'At least one engineCode is required.' });

  try {
    const instRes = await query(`SELECT id, name FROM institutions WHERE id = $1`, [id]);
    if (instRes.rows.length === 0) return res.status(404).json({ error: 'Institute not found' });
    const inst = instRes.rows[0];

    const activated: string[] = [];
    for (const code of [...new Set(list)]) {
      const engRes = await query(`SELECT * FROM mira_engines WHERE code = $1`, [code]);
      if (engRes.rows.length === 0) return res.status(404).json({ error: `Engine ${code} not found` });
      const eng = engRes.rows[0];
      if (!eng.is_normal_activation_allowed && (!overrideIncomplete || !String(overrideReason || '').trim())) {
        return res.status(422).json({
          error: 'INCOMPLETE_ENGINE_BLOCKED',
          engineCode: code,
          message: `${code} is not production-ready without explicit overrideReason.`,
        });
      }
      const pCode = eng.internal_product_code || mapInternalProductCode(code);
      const mvRes = await query(
        `SELECT id FROM methodology_versions WHERE product_code = $1 AND is_active = true LIMIT 1`,
        [pCode],
      );
      const mvId = mvRes.rows[0]?.id || null;

      await query(
        `INSERT INTO institution_engines (
           institution_id, engine_code, methodology_version_id, activation_status,
           activated_by, override_by_super_admin, override_reason, cycle_label, activated_at
         ) VALUES ($1,$2,$3,'ACTIVE',$4,$5,$6,'2026-2027',NOW())
         ON CONFLICT (institution_id, engine_code) DO UPDATE SET
           activation_status = 'ACTIVE',
           revoked_at = NULL,
           revoked_by = NULL,
           updated_at = NOW()`,
        [id, code, mvId, req.user!.id, !eng.is_normal_activation_allowed && Boolean(overrideIncomplete), overrideReason || null],
      );
      await query(
        `INSERT INTO engine_entitlements (institution_id, product_code, status, cycle, activated_at)
         VALUES ($1,$2,'ACTIVE','2026-2027',NOW())
         ON CONFLICT (institution_id, product_code, cycle) DO UPDATE SET status = 'ACTIVE', activated_at = NOW()`,
        [id, pCode],
      ).catch(() => {});

      if (mvId) {
        const existsAsm = await query(`SELECT id FROM assessments WHERE institution_id = $1 AND product_code = $2 LIMIT 1`, [id, pCode]);
        if (existsAsm.rows.length === 0) {
          await query(
            `INSERT INTO assessments (product_code, institution_id, methodology_version_id, title, status, stage, current_domain)
             VALUES ($1,$2,$3,$4,'DRAFT','profile',$5)`,
            [pCode, id, mvId, `${inst.name} — ${eng.name}`, pCode === 'iira' ? 'D1' : 'D01'],
          );
        }
      }
      activated.push(code);
    }

    await recordAuditEvent({
      actorId: req.user!.id,
      actorRole: 'SUPER_ADMIN',
      tenantId: id,
      objectType: 'INSTITUTION_ENGINES',
      action: 'ENGINE_ACCESS_ASSIGNED',
      after: { engines: activated },
    });

    return res.json({ success: true, activatedEngines: activated });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Failed to assign engines' });
  }
});

/**
 * DELETE /api/v1/mira/admin/institutions/:id/engines/:engineCode
 * Revokes/removes engine access for an institute while preserving all historical data.
 */
router.delete('/institutions/:id/engines/:engineCode', async (req, res) => {
  const id = String(req.params.id);
  const code = displayEngineCode(String(req.params.engineCode));
  const reason = typeof req.body?.reason === 'string' && req.body.reason.trim()
    ? req.body.reason.trim()
    : 'Revoked by Super Admin';

  try {
    const engRes = await query(`SELECT internal_product_code FROM mira_engines WHERE code = $1`, [code]);
    if (engRes.rows.length === 0) return res.status(404).json({ error: `Engine ${code} not found` });
    const pCode = engRes.rows[0].internal_product_code || mapInternalProductCode(code);

    const upd = await query(
      `UPDATE institution_engines
       SET activation_status = 'REVOKED',
           revoked_at = NOW(),
           revoked_by = $3,
           updated_at = NOW()
       WHERE institution_id = $1 AND engine_code = $2
       RETURNING *`,
      [id, code, req.user!.id],
    );
    if (upd.rows.length === 0) {
      return res.status(404).json({ error: `Engine ${code} is not provisioned for this institute.` });
    }

    await query(
      `UPDATE engine_entitlements SET status = 'NOT_PROVISIONED', updated_at = NOW()
       WHERE institution_id = $1 AND LOWER(product_code) = LOWER($2)`,
      [id, pCode],
    ).catch(() => {});

    await recordAuditEvent({
      actorId: req.user!.id,
      actorRole: 'SUPER_ADMIN',
      tenantId: id,
      objectType: 'INSTITUTION_ENGINES',
      action: 'ENGINE_ACCESS_REVOKED',
      reason,
      after: { engineCode: code, status: 'REVOKED' },
    });

    return res.json({ success: true, engineCode: code, status: 'REVOKED' });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Failed to revoke engine access' });
  }
});

/**
 * PATCH /api/v1/mira/admin/engines/:code/rename
 * Renames display name of an existing engine cleanly while preserving permanent internal IDs
 * (`code` and `internal_product_code`) and all existing module/question relationships.
 */
router.patch('/engines/:code/rename', async (req, res) => {
  const code = String(req.params.code || '').trim().toUpperCase();
  const { name, displayName, tagline, code: attemptedNewCode, internalProductCode } = req.body || {};

  if ((attemptedNewCode && String(attemptedNewCode).toUpperCase() !== code) || internalProductCode) {
    return res.status(400).json({
      error: 'ENGINE_ID_IMMUTABLE',
      message: 'Permanent internal engine IDs cannot be changed. Only the display name may be updated.',
    });
  }

  const nextName = String(displayName || name || '').trim();
  if (nextName.length < 2) {
    return res.status(400).json({ error: 'Engine display name must be at least 2 characters.' });
  }

  try {
    const beforeRes = await query(`SELECT * FROM mira_engines WHERE code = $1`, [code]);
    if (beforeRes.rows.length === 0) return res.status(404).json({ error: 'Engine not found' });
    const before = beforeRes.rows[0];

    const upd = await query(
      `UPDATE mira_engines
       SET name = $2,
           tagline = COALESCE($3, tagline),
           display_name_updated_at = NOW(),
           display_name_updated_by = $4,
           updated_at = NOW()
       WHERE code = $1
       RETURNING *`,
      [code, nextName, typeof tagline === 'string' && tagline.trim() ? tagline.trim() : null, req.user!.id],
    );

    if (before.internal_product_code) {
      await query(
        `UPDATE products SET name = $2 WHERE LOWER(code) = LOWER($1)`,
        [before.internal_product_code, `${nextName} (${code})`],
      ).catch(() => {});
    }

    await recordAuditEvent({
      actorId: req.user!.id,
      actorRole: 'SUPER_ADMIN',
      objectType: 'MIRA_ENGINE',
      action: 'ENGINE_DISPLAY_RENAMED',
      before: { code: before.code, internalProductCode: before.internal_product_code, name: before.name },
      after: { code: before.code, internalProductCode: before.internal_product_code, name: nextName },
    });

    return res.json({ success: true, engine: upd.rows[0] });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Failed to rename engine' });
  }
});

/**
 * GET /api/v1/mira/admin/modules-overview
 * Super Admin inspects all existing engines, modules (domains), and questions read-only.
 */
router.get('/modules-overview', async (req, res) => {
  const filterEngine = req.query.engineCode ? displayEngineCode(String(req.query.engineCode)) : null;
  try {
    const enginesRes = await query(`SELECT * FROM mira_engines ORDER BY sort_order ASC`);
    const result: any[] = [];

    for (const eng of enginesRes.rows) {
      if (filterEngine && eng.code !== filterEngine) continue;
      const pCode = eng.internal_product_code || mapInternalProductCode(eng.code);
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
          `SELECT id, code, domain_code, prompt, input_type, role, sort_order FROM questions WHERE methodology_version_id = $1 ORDER BY domain_code, sort_order ASC, code ASC`,
          [mvId],
        );
        questions = qRes.rows;
      } else if (pCode === 'iira' && fs.existsSync(path.join(IIRA_REG_DIR, 'dimensions.json'))) {
        const dims = JSON.parse(fs.readFileSync(path.join(IIRA_REG_DIR, 'dimensions.json'), 'utf8'));
        const qs = JSON.parse(fs.readFileSync(path.join(IIRA_REG_DIR, 'questions.json'), 'utf8'));
        modules = dims.map((d: any, i: number) => ({ id: d.dimensionId, code: d.dimensionId, name: d.title, sort_order: i + 1 }));
        questions = qs.map((q: any, i: number) => ({ id: q.questionId, code: q.questionId, domain_code: q.dimensionId, prompt: q.questionText, sort_order: i + 1 }));
      }

      result.push({
        engineCode: eng.code,
        internalProductCode: pCode,
        displayName: eng.name,
        readinessStatus: eng.readiness_status,
        methodologyVersion: mvRes.rows[0]?.version || null,
        modulesCount: modules.length,
        questionsCount: questions.length,
        modules,
        questions,
      });
    }

    return res.json({ engines: result });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Failed to load modules overview' });
  }
});

/**
 * GET /api/v1/mira/admin/users
 * View all institute users & platform users across institutes with assignment/submission counts.
 */
router.get('/users', async (req, res) => {
  const institutionId = req.query.institutionId ? String(req.query.institutionId) : null;
  const role = req.query.role ? String(req.query.role).toUpperCase() : null;
  try {
    const conds: string[] = [];
    const params: any[] = [];
    if (institutionId) {
      params.push(institutionId);
      conds.push(`u.institution_id = $${params.length}`);
    }
    if (role) {
      params.push(role);
      conds.push(`UPPER(u.role) = $${params.length}`);
    }
    const whereSql = conds.length ? `WHERE ${conds.join(' AND ')}` : '';
    const uRes = await query(
      `SELECT
         u.id, u.email, u.name, u.role, u.designation, u.department, u.role_label,
         u.phone, u.institution_id, COALESCE(u.account_status, 'ACTIVE') AS account_status,
         u.email_verified, u.last_login_at, u.created_at,
         i.name AS institution_name, i.institution_code,
         COALESCE(
           (SELECT json_agg(json_build_object('engineCode', ua.engine_code, 'modules', ua.module_codes_json, 'scopeMode', ua.question_scope_mode))
            FROM user_assignments ua WHERE ua.user_id = u.id AND ua.is_active = true),
           '[]'::json
         ) AS assignments,
         (SELECT COUNT(*)::int FROM submissions s WHERE s.user_id = u.id) AS submissions_count,
         (SELECT COUNT(*)::int FROM submissions s WHERE s.user_id = u.id AND s.status = 'APPROVED') AS approved_count
       FROM users u
       LEFT JOIN institutions i ON i.id = u.institution_id
       ${whereSql}
       ORDER BY u.created_at DESC
       LIMIT 300`,
      params,
    );
    return res.json({ users: uRes.rows });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Failed to load users' });
  }
});

/**
 * PATCH /api/v1/mira/admin/users/:userId/status
 */
router.patch('/users/:userId/status', async (req, res) => {
  const userId = String(req.params.userId);
  const status = String(req.body?.status || '').toUpperCase();
  if (!['ACTIVE', 'SUSPENDED'].includes(status)) {
    return res.status(400).json({ error: 'Status must be ACTIVE or SUSPENDED.' });
  }
  if (userId === req.user!.id && status === 'SUSPENDED') {
    return res.status(400).json({ error: 'Super Admin cannot suspend own account.' });
  }
  try {
    const upd = await query(
      `UPDATE users
       SET account_status = $2::varchar,
           deactivated_at = CASE WHEN $2::text = 'SUSPENDED' THEN NOW() ELSE NULL END,
           updated_at = NOW()
       WHERE id = $1
       RETURNING id, email, name, role, institution_id, account_status`,
      [userId, status],
    );
    if (upd.rows.length === 0) return res.status(404).json({ error: 'User not found' });
    await recordAuditEvent({
      actorId: req.user!.id,
      actorRole: 'SUPER_ADMIN',
      tenantId: upd.rows[0].institution_id,
      objectType: 'USER',
      objectId: userId,
      action: status === 'ACTIVE' ? 'USER_ACTIVATED' : 'USER_DEACTIVATED',
    });
    return res.json({ success: true, user: upd.rows[0] });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Failed to update user status' });
  }
});

/**
 * GET /api/v1/mira/admin/submissions
 * Super Admin inspects all submissions across all institutes (pending, approved, rejected, drafts).
 */
router.get('/submissions', async (req, res) => {
  const institutionId = req.query.institutionId ? String(req.query.institutionId) : null;
  const status = req.query.status ? String(req.query.status).toUpperCase() : null;
  const engineCode = req.query.engineCode ? displayEngineCode(String(req.query.engineCode)) : null;

  try {
    const conds: string[] = [];
    const params: any[] = [];
    if (institutionId) {
      params.push(institutionId);
      conds.push(`s.institution_id = $${params.length}`);
    }
    if (status) {
      params.push(status);
      conds.push(`s.status = $${params.length}`);
    }
    if (engineCode) {
      params.push(engineCode);
      conds.push(`UPPER(s.engine_code) = $${params.length}`);
    }
    const whereSql = conds.length ? `WHERE ${conds.join(' AND ')}` : '';
    const subRes = await query(
      `SELECT
         s.*,
         i.name AS institution_name, i.institution_code,
         u.name AS user_name, u.email AS user_email, u.designation, u.department,
         rev.name AS reviewer_name,
         (SELECT COUNT(*)::int FROM submission_answers sa WHERE sa.submission_id = s.id) AS answers_count
       FROM submissions s
       JOIN institutions i ON i.id = s.institution_id
       JOIN users u ON u.id = s.user_id
       LEFT JOIN users rev ON rev.id = s.reviewed_by
       ${whereSql}
       ORDER BY s.updated_at DESC
       LIMIT 250`,
      params,
    );
    return res.json({ submissions: subRes.rows });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Failed to load submissions' });
  }
});

/**
 * GET /api/v1/mira/admin/approved-records
 */
router.get('/approved-records', async (req, res) => {
  const institutionId = req.query.institutionId ? String(req.query.institutionId) : null;
  const engineCode = req.query.engineCode ? displayEngineCode(String(req.query.engineCode)) : null;
  try {
    const conds: string[] = [];
    const params: any[] = [];
    if (institutionId) {
      params.push(institutionId);
      conds.push(`ar.institution_id = $${params.length}`);
    }
    if (engineCode) {
      params.push(engineCode);
      conds.push(`UPPER(ar.engine_code) = $${params.length}`);
    }
    const whereSql = conds.length ? `WHERE ${conds.join(' AND ')}` : '';
    const recRes = await query(
      `SELECT
         ar.*,
         i.name AS institution_name, i.institution_code,
         sub_u.name AS submitted_by_name, sub_u.email AS submitted_by_email,
         app_u.name AS approved_by_name
       FROM approved_records ar
       JOIN institutions i ON i.id = ar.institution_id
       JOIN users sub_u ON sub_u.id = ar.submitted_by
       JOIN users app_u ON app_u.id = ar.approved_by
       ${whereSql}
       ORDER BY ar.published_at DESC
       LIMIT 300`,
      params,
    );
    return res.json({ records: recRes.rows });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Failed to load approved records' });
  }
});

/**
 * GET & PATCH /api/v1/mira/admin/permissions
 */
router.get('/permissions', async (_req, res) => {
  try {
    const pRes = await query(`SELECT * FROM role_permissions_matrix ORDER BY role_code, permission_key`);
    return res.json({ permissions: pRes.rows });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Failed to fetch permissions' });
  }
});

router.patch('/permissions/:id', async (req, res) => {
  const id = String(req.params.id);
  const { isEnabled } = req.body || {};
  try {
    const cur = await query(`SELECT * FROM role_permissions_matrix WHERE id = $1`, [id]);
    if (cur.rows.length === 0) return res.status(404).json({ error: 'Permission rule not found' });
    if (cur.rows[0].permission_key === 'SELF_APPROVE' && Boolean(isEnabled)) {
      return res.status(400).json({
        error: 'SELF_APPROVAL_POLICY_LOCKED',
        message: 'Role-based users are strictly forbidden from approving their own submissions.',
      });
    }
    const upd = await query(
      `UPDATE role_permissions_matrix SET is_enabled = $2, updated_by = $3, updated_at = NOW() WHERE id = $1 RETURNING *`,
      [id, Boolean(isEnabled), req.user!.id],
    );
    await recordAuditEvent({
      actorId: req.user!.id,
      actorRole: 'SUPER_ADMIN',
      objectType: 'ROLE_PERMISSION',
      objectId: id,
      action: 'GLOBAL_PERMISSION_UPDATED',
      after: { roleCode: upd.rows[0].role_code, permissionKey: upd.rows[0].permission_key, isEnabled: Boolean(isEnabled) },
    });
    return res.json({ permission: upd.rows[0] });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Failed to update permission' });
  }
});

/**
 * GET /api/v1/mira/admin/notifications
 */
router.get('/notifications', async (req, res) => {
  try {
    const nRes = await query(
      `SELECT * FROM mira_notifications ORDER BY created_at DESC LIMIT 100`,
    );
    return res.json({ notifications: nRes.rows });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Failed to fetch notifications' });
  }
});

export default router;
