import net from 'node:net';
import tls from 'node:tls';
import { query } from '../../db/index.js';
import { createAndDispatchNotification } from './audit.service.js';

export interface EmailSendResult {
  delivered: boolean;
  provider: 'RESEND' | 'SMTP' | 'LOCAL_OUTBOX';
  detail?: string;
}

function escapeHtml(text: string): string {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function stripHtml(html: string): string {
  return String(html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function resolvePortalBaseUrl(): string {
  const raw =
    process.env.APP_BASE_URL ||
    process.env.PORTAL_BASE_URL ||
    process.env.CORS_ORIGIN?.split(',')[0] ||
    'https://miraedu.org';
  return String(raw).trim().replace(/\/+$/, '');
}

/**
 * Dependency-free SMTP / STARTTLS / SMTPS mail sender using Node net/tls.
 * Activated only when SMTP_HOST and EMAIL_FROM/SMTP_FROM are set.
 */
async function sendViaSmtp(input: {
  to: string;
  from: string;
  subject: string;
  html: string;
  text: string;
}): Promise<void> {
  const host = String(process.env.SMTP_HOST || '').trim();
  const port = Number(process.env.SMTP_PORT || 587);
  const secure = String(process.env.SMTP_SECURE || '').toLowerCase() === 'true' || port === 465;
  const user = process.env.SMTP_USER?.trim() || '';
  const pass = process.env.SMTP_PASS?.trim() || '';

  if (!host) throw new Error('SMTP_HOST is not configured');

  let socket: net.Socket | tls.TLSSocket = secure
    ? tls.connect({ host, port, servername: host })
    : net.createConnection({ host, port });

  const readResponse = (): Promise<{ code: number; lines: string }> =>
    new Promise((resolve, reject) => {
      let buf = '';
      const onData = (chunk: Buffer) => {
        buf += chunk.toString('utf8');
        const lines = buf.split(/\r?\n/).filter(Boolean);
        if (lines.length === 0) return;
        const last = lines[lines.length - 1];
        if (/^\d{3}\s/.test(last)) {
          cleanup();
          resolve({ code: parseInt(last.slice(0, 3), 10), lines: buf });
        }
      };
      const onErr = (e: Error) => {
        cleanup();
        reject(e);
      };
      const timer = setTimeout(() => {
        cleanup();
        reject(new Error('SMTP timeout waiting for server response'));
      }, 15_000);
      const cleanup = () => {
        clearTimeout(timer);
        socket.off('data', onData);
        socket.off('error', onErr);
      };
      socket.on('data', onData);
      socket.on('error', onErr);
    });

  const sendCmd = async (cmd: string, expectedCodes: number[]): Promise<{ code: number; lines: string }> => {
    socket.write(`${cmd}\r\n`);
    const resp = await readResponse();
    if (!expectedCodes.includes(resp.code)) {
      throw new Error(`SMTP command failed (${cmd.split(' ')[0]}): ${resp.lines.trim()}`);
    }
    return resp;
  };

  try {
    const greet = await readResponse();
    if (greet.code !== 220) throw new Error(`Unexpected SMTP greeting: ${greet.lines}`);

    const ehloHost = 'miraedu.org';
    const ehloResp = await sendCmd(`EHLO ${ehloHost}`, [250]);

    if (!secure && /STARTTLS/i.test(ehloResp.lines)) {
      await sendCmd('STARTTLS', [220]);
      socket = await new Promise<tls.TLSSocket>((resolve, reject) => {
        const tlsSock = tls.connect(
          { socket: socket as net.Socket, servername: host },
          () => resolve(tlsSock),
        );
        tlsSock.once('error', reject);
      });
      await sendCmd(`EHLO ${ehloHost}`, [250]);
    }

    if (user && pass) {
      await sendCmd('AUTH LOGIN', [334]);
      await sendCmd(Buffer.from(user, 'utf8').toString('base64'), [334]);
      await sendCmd(Buffer.from(pass, 'utf8').toString('base64'), [235]);
    }

    const fromAddr = (input.from.match(/<([^>]+)>/)?.[1] || input.from).trim();
    const toAddr = input.to.trim();

    await sendCmd(`MAIL FROM:<${fromAddr}>`, [250]);
    await sendCmd(`RCPT TO:<${toAddr}>`, [250, 251]);
    await sendCmd('DATA', [354]);

    const boundary = `mira_bnd_${Date.now().toString(36)}`;
    const safeBody = (s: string) => s.replace(/^\./gm, '..');
    const rawMime = [
      `From: ${input.from}`,
      `To: ${toAddr}`,
      `Subject: ${input.subject}`,
      `MIME-Version: 1.0`,
      `Content-Type: multipart/alternative; boundary="${boundary}"`,
      ``,
      `--${boundary}`,
      `Content-Type: text/plain; charset=UTF-8`,
      ``,
      safeBody(input.text),
      ``,
      `--${boundary}`,
      `Content-Type: text/html; charset=UTF-8`,
      ``,
      safeBody(input.html),
      ``,
      `--${boundary}--`,
      `.`,
    ].join('\r\n');

    socket.write(`${rawMime}\r\n`);
    const dataResp = await readResponse();
    if (dataResp.code !== 250) {
      throw new Error(`SMTP DATA rejected: ${dataResp.lines}`);
    }
    await sendCmd('QUIT', [221]).catch(() => {});
  } finally {
    try {
      socket.destroy();
    } catch {}
  }
}

export async function dispatchTransactionalEmail(input: {
  recipientEmail: string;
  subject: string;
  htmlBody: string;
  textBody?: string;
}): Promise<EmailSendResult> {
  const from = process.env.EMAIL_FROM || process.env.SMTP_FROM || 'no-reply@miraedu.org';
  const resendKey = process.env.RESEND_API_KEY;
  const smtpHost = process.env.SMTP_HOST;
  const text = input.textBody || stripHtml(input.htmlBody);

  if (resendKey && (process.env.EMAIL_FROM || process.env.SMTP_FROM)) {
    try {
      const resp = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from,
          to: input.recipientEmail,
          subject: input.subject,
          html: input.htmlBody,
          text,
        }),
      });
      if (resp.ok) {
        return { delivered: true, provider: 'RESEND' };
      }
      return { delivered: false, provider: 'RESEND', detail: `HTTP ${resp.status}` };
    } catch (e: any) {
      return { delivered: false, provider: 'RESEND', detail: String(e?.message || e) };
    }
  }

  if (smtpHost) {
    try {
      await sendViaSmtp({
        to: input.recipientEmail,
        from,
        subject: input.subject,
        html: input.htmlBody,
        text,
      });
      return { delivered: true, provider: 'SMTP' };
    } catch (e: any) {
      return { delivered: false, provider: 'SMTP', detail: String(e?.message || e) };
    }
  }

  return { delivered: true, provider: 'LOCAL_OUTBOX', detail: 'logged_local_outbox' };
}

function buildHtmlCard(title: string, greeting: string, paragraphs: string[], cta?: { label: string; url: string }) {
  return `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 620px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 10px; overflow: hidden;">
      <div style="background: #0f4c5c; color: #ffffff; padding: 20px 24px;">
        <div style="font-size: 11px; letter-spacing: 1.5px; text-transform: uppercase; opacity: 0.8;">MIRA Institutional Assessment Platform</div>
        <h2 style="margin: 6px 0 0; font-size: 20px;">${escapeHtml(title)}</h2>
      </div>
      <div style="padding: 24px; color: #1e293b; font-size: 14px; line-height: 1.6;">
        <p>${escapeHtml(greeting)}</p>
        ${paragraphs.map((p) => `<p>${p}</p>`).join('')}
        ${
          cta
            ? `<p style="margin: 24px 0;"><a href="${escapeHtml(cta.url)}" style="background: #0f4c5c; color: #ffffff; padding: 12px 20px; border-radius: 6px; text-decoration: none; font-weight: 600; display: inline-block;">${escapeHtml(cta.label)}</a></p>`
            : ''
        }
        <p style="font-size: 12px; color: #64748b; margin-top: 24px; border-top: 1px solid #e2e8f0; padding-top: 12px;">
          Security notice: MIRA never sends plaintext passwords in emails. Activation links are single-use and time-limited.
        </p>
      </div>
    </div>
  `;
}

export async function sendThreeLevelNotification(input: {
  institutionId?: string | null;
  recipientUserId: string;
  recipientEmail?: string | null;
  category:
    | 'INSTITUTE_ACTIVATION'
    | 'USER_WELCOME_ACTIVATION'
    | 'NEW_ASSIGNMENT'
    | 'SUBMISSION_CONFIRMATION'
    | 'NEW_SUBMISSION_ALERT'
    | 'CORRECTION_REQUEST'
    | 'REJECTION_NOTICE'
    | 'APPROVAL_CONFIRMATION';
  title: string;
  body: string;
  htmlBody?: string;
  entityType?: string;
  entityId?: string | null;
  actionUrl?: string;
}): Promise<string> {
  const notifId = await createAndDispatchNotification({
    institutionId: input.institutionId || null,
    userId: input.recipientUserId,
    recipientEmail: input.recipientEmail || null,
    eventType: input.category,
    severity: ['REJECTION_NOTICE', 'CORRECTION_REQUEST'].includes(input.category) ? 'ACTION_REQUIRED' : 'INFO',
    title: input.title,
    body: input.body,
    actionUrl: input.actionUrl || '/mira/workspace',
    templateName: input.category.toLowerCase(),
  });

  await query(
    `UPDATE mira_notifications SET category = $2, entity_type = $3, entity_id = $4 WHERE id = $1`,
    [notifId, input.category, input.entityType || null, input.entityId || null],
  ).catch(() => {});

  // If SMTP is configured and HTML email requested, also perform SMTP transport attempt
  if (input.recipientEmail && input.htmlBody && process.env.SMTP_HOST && !process.env.RESEND_API_KEY) {
    const emailRes = await dispatchTransactionalEmail({
      recipientEmail: input.recipientEmail,
      subject: input.title,
      htmlBody: input.htmlBody,
      textBody: input.body,
    });
    await query(
      `INSERT INTO mira_delivery_attempts (notification_id, channel, recipient, template_name, delivery_status, provider_response_json, attempted_at)
       VALUES ($1, 'EMAIL', $2, $3, $4, $5::jsonb, NOW())`,
      [
        notifId,
        input.recipientEmail,
        input.category.toLowerCase(),
        emailRes.delivered ? 'DELIVERED' : 'FAILED',
        JSON.stringify({ category: input.category, provider: emailRes.provider, detail: emailRes.detail || null }),
      ],
    ).catch(() => {});
  }

  return notifId;
}

export async function notifyRoleUserWelcomeActivation(input: {
  institutionId: string;
  institutionName: string;
  userId: string;
  userName: string;
  userEmail: string;
  designation?: string | null;
  department?: string | null;
  engineCode: string;
  engineName?: string | null;
  moduleCodes: string[];
  activationPath: string;
}) {
  const baseUrl = resolvePortalBaseUrl();
  const activationUrl = `${baseUrl}${input.activationPath}`;
  const portalUrl = `${baseUrl}/mira/login`;
  const mods = input.moduleCodes.length > 0 ? input.moduleCodes.join(', ') : 'Assigned Engine Modules';

  const body = `Welcome to ${input.institutionName} on MIRA. Portal URL: ${portalUrl}. Assigned Engine: ${input.engineName || input.engineCode} (${input.engineCode}). Assigned Modules: ${mods}. Activate your account once here: ${activationUrl}`;
  const htmlBody = buildHtmlCard(
    `Welcome to ${input.institutionName} — Activate Your Account`,
    `Hello ${input.userName},`,
    [
      `You have been granted role-based access at <strong>${escapeHtml(input.institutionName)}</strong>${input.designation ? ` (${escapeHtml(input.designation)}${input.department ? `, ${escapeHtml(input.department)}` : ''})` : ''}.`,
      `<strong>Login Portal:</strong> <a href="${escapeHtml(portalUrl)}">${escapeHtml(portalUrl)}</a><br/><strong>Assigned Engine:</strong> ${escapeHtml(input.engineName || input.engineCode)} (${escapeHtml(input.engineCode)})<br/><strong>Assigned Modules:</strong> ${escapeHtml(mods)}`,
      `Click below to set your private password and activate your single-use account:`,
    ],
    { label: 'Activate Account', url: activationUrl },
  );

  return sendThreeLevelNotification({
    institutionId: input.institutionId,
    recipientUserId: input.userId,
    recipientEmail: input.userEmail,
    category: 'USER_WELCOME_ACTIVATION',
    title: `Account Activation · ${input.institutionName} (${input.engineCode})`,
    body,
    htmlBody,
    entityType: 'USER',
    entityId: input.userId,
    actionUrl: input.activationPath,
  });
}

export async function notifyInstituteAdminsNewSubmission(input: {
  institutionId: string;
  institutionName: string;
  submissionId: string;
  submitterName: string;
  submitterEmail: string;
  engineCode: string;
  moduleCode: string;
  version: number;
  isResubmission: boolean;
}) {
  const adminsRes = await query(
    `SELECT id, name, email FROM users WHERE institution_id = $1 AND role = 'INSTITUTION_ADMIN' AND COALESCE(account_status, 'ACTIVE') <> 'SUSPENDED'`,
    [input.institutionId],
  );

  const verb = input.isResubmission ? 'resubmitted' : 'submitted';
  const title = `${input.isResubmission ? 'Resubmission' : 'New Submission'} for Approval · ${input.engineCode} (${input.moduleCode})`;
  const body = `${input.submitterName} (${input.submitterEmail}) has ${verb} module ${input.moduleCode} in ${input.engineCode} (v${input.version}) for ${input.institutionName} review & approval.`;
  const baseUrl = resolvePortalBaseUrl();
  const reviewUrl = `${baseUrl}/mira/institution`;

  for (const admin of adminsRes.rows) {
    await sendThreeLevelNotification({
      institutionId: input.institutionId,
      recipientUserId: admin.id,
      recipientEmail: admin.email,
      category: 'NEW_SUBMISSION_ALERT',
      title,
      body,
      htmlBody: buildHtmlCard(
        title,
        `Hello ${admin.name},`,
        [
          `<strong>${escapeHtml(input.submitterName)}</strong> has ${verb} responses for <strong>${escapeHtml(input.engineCode)} · ${escapeHtml(input.moduleCode)}</strong> (Version ${input.version}).`,
          `Review the answers and choose Approve, Reject, or Request Corrections inside the Institute Review Dashboard.`,
        ],
        { label: 'Review Submission', url: reviewUrl },
      ),
      entityType: 'SUBMISSION',
      entityId: input.submissionId,
      actionUrl: '/mira/institution',
    });
  }
}
