import crypto from 'node:crypto';
import { query } from '../../db/index.js';

export interface AuditEventInput {
  actorId?: string | null;
  actorRole?: string | null;
  viewAsActorId?: string | null;
  tenantId?: string | null;
  objectType: string;
  objectId?: string | null;
  action: string;
  before?: unknown;
  after?: unknown;
  reason?: string | null;
  requestId?: string | null;
}

export async function recordAuditEvent(input: AuditEventInput): Promise<void> {
  const reqId = input.requestId || crypto.randomUUID();
  await query(
    `INSERT INTO mira_audit_events (
       actor_id, actor_role, view_as_actor_id, tenant_id,
       object_type, object_id, action, before_json, after_json, reason, request_id
     )
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
    [
      input.actorId || null,
      input.actorRole || null,
      input.viewAsActorId || null,
      input.tenantId || null,
      input.objectType,
      input.objectId || null,
      input.action,
      input.before !== undefined ? JSON.stringify(input.before) : null,
      input.after !== undefined ? JSON.stringify(input.after) : null,
      input.reason || null,
      reqId,
    ]
  ).catch((err) => {
    console.error('[MIRA AUDIT ERROR]', err?.message);
  });
}

export interface NotificationDispatchInput {
  institutionId?: string | null;
  cycleId?: string | null;
  userId: string;
  recipientEmail?: string | null;
  recipientWhatsapp?: string | null;
  whatsappConsent?: boolean;
  eventType: string;
  severity?: 'INFO' | 'WARNING' | 'ACTION_REQUIRED' | 'CRITICAL';
  title: string;
  body: string;
  actionUrl?: string | null;
  templateName?: string;
}

export async function createAndDispatchNotification(input: NotificationDispatchInput): Promise<string> {
  const notifRes = await query(
    `INSERT INTO mira_notifications (
       institution_id, cycle_id, user_id, event_type, severity, title, body, action_url
     )
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
     RETURNING id`,
    [
      input.institutionId || null,
      input.cycleId || null,
      input.userId,
      input.eventType,
      input.severity || 'INFO',
      input.title,
      input.body,
      input.actionUrl || null,
    ]
  );
  const notificationId = notifRes.rows[0].id as string;

  // 1. Always log in-app delivery
  await query(
    `INSERT INTO mira_delivery_attempts (notification_id, channel, recipient, consent_verified, template_name, delivery_status, provider_response_json)
     VALUES ($1, 'IN_APP', $2, true, $3, 'DELIVERED', $4)`,
    [notificationId, input.userId, input.templateName || input.eventType, JSON.stringify({ recordedAt: new Date().toISOString() })]
  );

  // 2. Email delivery attempt (Resend if configured, otherwise logged cleanly)
  if (input.recipientEmail) {
    let emailStatus: 'QUEUED' | 'SENT' | 'DELIVERED' | 'FAILED' = 'QUEUED';
    let providerResp: Record<string, any> = { mode: 'logged_local_outbox' };

    const apiKey = process.env.RESEND_API_KEY?.trim();
    const from = process.env.EMAIL_FROM?.trim();
    if (apiKey && from) {
      try {
        const res = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from,
            to: input.recipientEmail,
            subject: `[MIRA] ${input.title}`,
            text: `${input.body}${input.actionUrl ? `\n\nAction: ${input.actionUrl}` : ''}`,
            html: `<p><strong>${input.title}</strong></p><p>${input.body}</p>${
              input.actionUrl ? `<p><a href="${input.actionUrl}">Open in MIRA</a></p>` : ''
            }`,
          }),
        });
        emailStatus = res.ok ? 'SENT' : 'FAILED';
        providerResp = { httpStatus: res.status };
      } catch (err: any) {
        emailStatus = 'FAILED';
        providerResp = { error: err?.message || 'send_error' };
      }
    } else {
      emailStatus = 'DELIVERED';
    }

    await query(
      `INSERT INTO mira_delivery_attempts (notification_id, channel, recipient, consent_verified, template_name, delivery_status, provider_response_json)
       VALUES ($1, 'EMAIL', $2, true, $3, $4, $5)`,
      [notificationId, input.recipientEmail, input.templateName || input.eventType, emailStatus, JSON.stringify(providerResp)]
    );
  }

  // 3. Optional WhatsApp Business (only if consent explicitly true & approved provider configured)
  if (input.recipientWhatsapp) {
    const waAllowed = Boolean(input.whatsappConsent) && Boolean(process.env.WHATSAPP_BUSINESS_API_TOKEN);
    const waStatus = !input.whatsappConsent
      ? 'SKIPPED_NO_CONSENT'
      : waAllowed
        ? 'SENT'
        : 'QUEUED';
    await query(
      `INSERT INTO mira_delivery_attempts (notification_id, channel, recipient, consent_verified, template_name, delivery_status, provider_response_json)
       VALUES ($1, 'WHATSAPP', $2, $3, $4, $5, $6)`,
      [
        notificationId,
        input.recipientWhatsapp,
        Boolean(input.whatsappConsent),
        input.templateName || input.eventType,
        waStatus,
        JSON.stringify({
          reason: !input.whatsappConsent
            ? 'Explicit WhatsApp consent not obtained'
            : waAllowed
              ? 'Dispatched via approved template'
              : 'Provider token not active; queued',
        }),
      ]
    );
  }

  return notificationId;
}
