import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { query, pool } from '../../db/index.js';
import { getJwtSecret } from '../../middleware/auth.js';
import { recordAuditEvent, createAndDispatchNotification } from './audit.service.js';
import { EntitlementService } from '../entitlements/service.js';

export function hashInviteToken(rawToken: string): string {
  return crypto.createHash('sha256').update(String(rawToken || '')).digest('hex');
}

export interface CreateInvitationInput {
  institutionId?: string | null;
  userId?: string | null;
  email: string;
  fullName: string;
  designation?: string | null;
  phone?: string | null;
  inviteType: 'INSTITUTION_ADMIN' | 'ROLE_OWNER' | 'MIRA_EMPLOYEE' | 'SUPER_ADMIN';
  invitedBy: string;
  expiresHours?: number;
  metadata?: Record<string, any>;
}

export async function createSingleUseInvitation(input: CreateInvitationInput): Promise<{
  invitationId: string;
  rawToken: string;
  activationPath: string;
  expiresAt: string;
}> {
  const email = input.email.trim().toLowerCase();
  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashInviteToken(rawToken);
  const expiresHours = Math.max(1, Math.min(24 * 14, input.expiresHours ?? 72));
  const expiresAt = new Date(Date.now() + expiresHours * 3600 * 1000).toISOString();

  // Revoke prior unused active invitations of the same inviteType + email + institution
  await query(
    `UPDATE mira_invitations
     SET delivery_status = 'REVOKED', updated_at = NOW()
     WHERE LOWER(email) = LOWER($1)
       AND COALESCE(institution_id::text, '') = COALESCE($2::text, '')
       AND invite_type = $3
       AND used_at IS NULL
       AND delivery_status IN ('INVITED','DELIVERED')`,
    [email, input.institutionId || null, input.inviteType]
  );

  const insRes = await query(
    `INSERT INTO mira_invitations (
       institution_id, user_id, email, full_name, designation, phone,
       invite_type, token_hash, delivery_status, expires_at, invited_by, metadata_json
     )
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,'DELIVERED',$9,$10,$11)
     RETURNING id`,
    [
      input.institutionId || null,
      input.userId || null,
      email,
      input.fullName.trim(),
      input.designation || null,
      input.phone || null,
      input.inviteType,
      tokenHash,
      expiresAt,
      input.invitedBy,
      JSON.stringify(input.metadata || {}),
    ]
  );

  const invitationId = insRes.rows[0].id as string;
  const activationPath = `/mira/activate/${rawToken}`;

  if (input.userId) {
    await createAndDispatchNotification({
      institutionId: input.institutionId || null,
      userId: input.userId,
      recipientEmail: email,
      eventType: 'MIRA_INVITATION',
      severity: 'ACTION_REQUIRED',
      title: 'Activate Your MIRA Institutional Account',
      body: `You have been invited as ${input.fullName} (${input.designation || input.inviteType}). Open the single-use activation link within ${expiresHours} hours to verify your email and set your credentials. No plaintext password was issued.`,
      actionUrl: activationPath,
      templateName: 'mira_single_use_activation_invite',
    });
  }

  await recordAuditEvent({
    actorId: input.invitedBy,
    tenantId: input.institutionId || null,
    objectType: 'INVITATION',
    objectId: invitationId,
    action: 'INVITATION_ISSUED',
    after: { email, inviteType: input.inviteType, expiresAt },
  });

  return { invitationId, rawToken, activationPath, expiresAt };
}

export async function previewInvitationToken(rawToken: string) {
  const tokenHash = hashInviteToken(rawToken);
  const res = await query(
    `SELECT i.*, inst.name AS institution_name, inst.institution_code
     FROM mira_invitations i
     LEFT JOIN institutions inst ON inst.id = i.institution_id
     WHERE i.token_hash = $1
     LIMIT 1`,
    [tokenHash]
  );
  if (res.rows.length === 0) {
    return { valid: false, reason: 'NOT_FOUND', message: 'Activation token is invalid.' };
  }
  const row = res.rows[0];
  if (row.used_at) {
    return { valid: false, reason: 'ALREADY_USED', message: 'This single-use activation link has already been used.' };
  }
  if (row.delivery_status === 'REVOKED') {
    return { valid: false, reason: 'REVOKED', message: 'This activation invitation was superseded or revoked.' };
  }
  if (new Date(row.expires_at) < new Date()) {
    await query(`UPDATE mira_invitations SET delivery_status = 'EXPIRED', updated_at = NOW() WHERE id = $1`, [row.id]);
    return { valid: false, reason: 'EXPIRED', message: 'This single-use activation link has expired. Request a new invitation.' };
  }

  return {
    valid: true,
    invitation: {
      id: row.id,
      email: row.email,
      fullName: row.full_name,
      designation: row.designation,
      inviteType: row.invite_type,
      institutionId: row.institution_id,
      institutionName: row.institution_name,
      institutionCode: row.institution_code,
      expiresAt: row.expires_at,
    },
  };
}

export async function acceptInvitationToken(params: {
  rawToken: string;
  password: string;
  phone?: string;
  whatsappNumber?: string;
  whatsappConsent?: boolean;
}) {
  if (typeof params.password !== 'string' || params.password.length < 8) {
    const err: any = new Error('Password must be at least 8 characters long.');
    err.status = 400;
    throw err;
  }

  const tokenHash = hashInviteToken(params.rawToken);
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const invRes = await client.query(
      `SELECT * FROM mira_invitations WHERE token_hash = $1 FOR UPDATE`,
      [tokenHash]
    );
    if (invRes.rows.length === 0) {
      await client.query('ROLLBACK');
      const err: any = new Error('Invalid activation link.');
      err.status = 404;
      throw err;
    }
    const inv = invRes.rows[0];
    if (inv.used_at) {
      await client.query('ROLLBACK');
      const err: any = new Error('INVITATION_ALREADY_USED: This single-use activation link has already been redeemed.');
      err.status = 410;
      throw err;
    }
    if (inv.delivery_status === 'REVOKED' || new Date(inv.expires_at) < new Date()) {
      await client.query(`UPDATE mira_invitations SET delivery_status = 'EXPIRED', updated_at = NOW() WHERE id = $1`, [inv.id]);
      await client.query('COMMIT');
      const err: any = new Error('INVITATION_EXPIRED: Activation link has expired or been revoked.');
      err.status = 410;
      throw err;
    }

    const passHash = await bcrypt.hash(params.password, 10);
    const targetRole =
      inv.invite_type === 'MIRA_EMPLOYEE'
        ? 'MIRA_EMPLOYEE'
        : inv.invite_type === 'SUPER_ADMIN'
          ? 'SUPER_ADMIN'
          : inv.invite_type === 'INSTITUTION_ADMIN'
            ? 'INSTITUTION_ADMIN'
            : 'ROLE_OWNER';

    // Email-deduplicated upsert (SHR-02)
    const existingUserRes = await client.query(
      `SELECT id, role, institution_id FROM users WHERE LOWER(email) = LOWER($1) LIMIT 1`,
      [inv.email]
    );

    let userId: string;
    if (existingUserRes.rows.length > 0) {
      userId = existingUserRes.rows[0].id;
      const resolvedRole =
        existingUserRes.rows[0].role === 'INSTITUTION_ADMIN' ? 'INSTITUTION_ADMIN' : targetRole;
      await client.query(
        `UPDATE users
         SET password_hash = $2,
             name = COALESCE(NULLIF($3, ''), name),
             designation = COALESCE($4, designation),
             phone = COALESCE($5, phone),
             whatsapp_number = COALESCE($6, whatsapp_number),
             whatsapp_consent = COALESCE($7, whatsapp_consent),
             email_verified = true,
             account_status = 'ACTIVE',
             activated_at = COALESCE(activated_at, NOW()),
             last_login_at = NOW(),
             role = $8,
             institution_id = COALESCE(institution_id, $9),
             updated_at = NOW()
         WHERE id = $1`,
        [
          userId,
          passHash,
          inv.full_name,
          inv.designation || null,
          params.phone || inv.phone || null,
          params.whatsappNumber || null,
          typeof params.whatsappConsent === 'boolean' ? params.whatsappConsent : false,
          resolvedRole,
          inv.institution_id || null,
        ]
      );
    } else {
      const insUser = await client.query(
        `INSERT INTO users (
           institution_id, email, password_hash, name, role, designation, phone,
           whatsapp_number, whatsapp_consent, email_verified, account_status, activated_at, last_login_at
         )
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,true,'ACTIVE',NOW(),NOW())
         RETURNING id`,
        [
          inv.institution_id || null,
          inv.email.toLowerCase(),
          passHash,
          inv.full_name,
          targetRole,
          inv.designation || null,
          params.phone || inv.phone || null,
          params.whatsappNumber || null,
          Boolean(params.whatsappConsent),
        ]
      );
      userId = insUser.rows[0].id;
    }

    await client.query(
      `UPDATE mira_invitations
       SET used_at = NOW(), accepted_user_id = $2, user_id = $2, delivery_status = 'ACKNOWLEDGED', updated_at = NOW()
       WHERE id = $1`,
      [inv.id, userId]
    );

    if (inv.institution_id) {
      await client.query(
        `UPDATE institutions
         SET lifecycle_status = 'ACTIVE', updated_at = NOW()
         WHERE id = $1 AND lifecycle_status IN ('DRAFT','INVITED')`,
        [inv.institution_id]
      );
    }

    await client.query('COMMIT');

    await recordAuditEvent({
      actorId: userId,
      actorRole: targetRole,
      tenantId: inv.institution_id || null,
      objectType: 'INVITATION',
      objectId: inv.id,
      action: 'INVITATION_ACCEPTED',
      after: { email: inv.email, inviteType: inv.invite_type },
    });

    const userRow = (await query(`SELECT * FROM users WHERE id = $1`, [userId])).rows[0];
    const instRow = userRow.institution_id
      ? (await query(`SELECT id, name, institution_code FROM institutions WHERE id = $1`, [userRow.institution_id])).rows[0]
      : null;
    const entitlements = userRow.institution_id
      ? await EntitlementService.getEngineEntitlementsMap(userRow.institution_id)
      : {};

    const token = jwt.sign(
      {
        id: userRow.id,
        email: userRow.email,
        name: userRow.name,
        role: String(userRow.role).toUpperCase(),
        institutionId: userRow.institution_id,
      },
      getJwtSecret(),
      { expiresIn: '7d' }
    );

    return {
      token,
      user: {
        id: userRow.id,
        email: userRow.email,
        name: userRow.name,
        role: String(userRow.role).toLowerCase(),
        designation: userRow.designation,
        phone: userRow.phone,
        emailVerified: true,
      },
      institution: instRow
        ? { id: instRow.id, name: instRow.name, institutionCode: instRow.institution_code }
        : null,
      engineEntitlements: entitlements,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    };
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}
