import { PoolClient } from 'pg';
import { query, pool } from '../../db/index.js';

const DAY_MS = 86_400_000;
const DEFAULT_TIMEZONE = 'Asia/Kolkata';

const dueAt = (date: Date, days: number) => new Date(date.getTime() + days * DAY_MS);

export type LifecycleEventKey =
  | 'REMINDER'
  | 'WINDOW_OPEN'
  | 'WINDOW_CLOSING'
  | 'OVERDUE'
  | 'SUBMISSION_RECEIVED'
  | 'REVIEW_REQUESTED'
  | 'ASSESSMENT_COMPLETED'
  | 'ANNUAL_RENEWAL';

interface SchedulerTelemetry {
  lastSchedulerRunAt: string | null;
  lastSchedulerError: string | null;
  lastSchedulerProcessed: number;
  lastEmailFlushAt: string | null;
  lastEmailFlushError: string | null;
  lastEmailSentCount: number;
}

const telemetry: SchedulerTelemetry = {
  lastSchedulerRunAt: null,
  lastSchedulerError: null,
  lastSchedulerProcessed: 0,
  lastEmailFlushAt: null,
  lastEmailFlushError: null,
  lastEmailSentCount: 0,
};

export function isoDateInTimezone(date: Date, timezone = DEFAULT_TIMEZONE): string {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: timezone || DEFAULT_TIMEZONE,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(date);
  } catch {
    return date.toISOString().slice(0, 10);
  }
}

export function parseDateColumn(value: Date | string | null | undefined, timezone = DEFAULT_TIMEZONE): string {
  if (!value) return '';
  if (value instanceof Date) {
    return isoDateInTimezone(value, timezone);
  }
  const str = String(value).trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(str)) {
    return str.slice(0, 10);
  }
  const parsed = new Date(str);
  return Number.isNaN(parsed.getTime()) ? '' : isoDateInTimezone(parsed, timezone);
}

export function formatReadableDate(value: Date | string, timezone = DEFAULT_TIMEZONE): string {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  try {
    return date.toLocaleDateString('en-IN', {
      timeZone: timezone || DEFAULT_TIMEZONE,
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return date.toISOString().slice(0, 10);
  }
}

export function validateAppBaseUrl(raw = process.env.APP_BASE_URL): string {
  if (!raw || !raw.trim()) return '';
  try {
    const parsed = new URL(raw.trim());
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      return '';
    }
    return parsed.origin + parsed.pathname.replace(/\/+$/, '');
  } catch {
    return '';
  }
}

function escapeHtml(text: string): string {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function resolveCycleTypeForNumber(cycleNumber: number, annual = false, rebaseline = false): string {
  if (rebaseline) return 'FULL_REBASELINE';
  if (cycleNumber === 0) return 'BASELINE';
  if (annual || cycleNumber % 5 === 0) return 'ANNUAL_RENEWAL';
  return `Q${((cycleNumber - 1) % 5) + 1}`;
}

export async function acceptBaselineAndSchedule(input: {
  institutionId: string;
  assessmentId: string;
  methodologyVersion: string;
  scoreRunId?: string | null;
  completedAt?: Date;
  acceptedBy?: string | null;
  requireAuthoritativeApproval?: boolean;
}) {
  const completedAt = input.completedAt ?? new Date();
  const due = dueAt(completedAt, 90);
  const reminder = dueAt(due, -15);
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const assessment = await client.query(
      `SELECT a.id, a.status, a.product_code, a.accepted_score_run_id, COALESCE(i.timezone, 'Asia/Kolkata') AS timezone
       FROM assessments a
       JOIN institutions i ON i.id = a.institution_id
       WHERE a.id=$1 AND a.institution_id=$2 AND LOWER(COALESCE(a.product_code, 'arui')) IN ('arui','arii')
       FOR UPDATE OF a`,
      [input.assessmentId, input.institutionId]
    );
    if (!assessment.rowCount) {
      throw new Error('Assessment does not belong to this institution or is not an ARII assessment.');
    }

    const asm = assessment.rows[0];
    const timezone = asm.timezone || DEFAULT_TIMEZONE;

    if (input.requireAuthoritativeApproval) {
      if (!input.acceptedBy) {
        throw new Error('Authoritative reviewer identity is required to accept the baseline.');
      }
      if (!input.scoreRunId) {
        throw new Error('A score run ID must be frozen and linked before baseline acceptance.');
      }
    }

    if (input.scoreRunId) {
      const sr = await client.query(
        `SELECT id, is_locked, score_status FROM score_runs WHERE id=$1 AND assessment_id=$2 FOR UPDATE`,
        [input.scoreRunId, input.assessmentId]
      );
      if (!sr.rowCount) {
        throw new Error('Specified score run does not belong to this assessment.');
      }
      await client.query(
        `UPDATE score_runs
         SET score_status = 'ACCEPTED',
             is_locked = true,
             locked_at = COALESCE(locked_at, NOW()),
             authoritative_by = COALESCE($2, authoritative_by),
             authoritative_at = COALESCE(authoritative_at, NOW())
         WHERE id = $1`,
        [input.scoreRunId, input.acceptedBy ?? null]
      );
    }

    const existing = await client.query(
      `SELECT id FROM arii_assessment_cycles
       WHERE institution_id=$1 AND cycle_type='BASELINE' AND cycle_number=0
       ORDER BY created_at DESC LIMIT 1`,
      [input.institutionId]
    );

    if (existing.rowCount) {
      const existingCycleId = existing.rows[0].id;
      await client.query(
        `UPDATE assessments
         SET baseline_cycle_id = COALESCE(baseline_cycle_id, $2),
             accepted_score_run_id = COALESCE($3, accepted_score_run_id),
             accepted_at = COALESCE(accepted_at, $4),
             accepted_by = COALESCE($5, accepted_by),
             status = CASE WHEN status = 'REPORT_PUBLISHED' THEN 'REPORT_PUBLISHED' ELSE 'LOCKED' END,
             updated_at = NOW()
         WHERE id = $1`,
        [input.assessmentId, existingCycleId, input.scoreRunId ?? null, completedAt, input.acceptedBy ?? null]
      );
      await client.query('COMMIT');
      return { cycleId: existingCycleId, created: false };
    }

    const anchorStr = isoDateInTimezone(completedAt, timezone);
    const reminderStr = isoDateInTimezone(reminder, timezone);

    const inserted = await client.query(
      `INSERT INTO arii_assessment_cycles
       (institution_id,assessment_id,cycle_type,cycle_number,anchor_date,reminder_date,
        window_opens_at,window_closes_at,status,methodology_version,score_run_id,created_by,completed_at,timezone)
       VALUES ($1,$2,'BASELINE',0,$3,$4,$5,$6,'COMPLETED',$7,$8,$9,$10,$11)
       RETURNING *`,
      [
        input.institutionId,
        input.assessmentId,
        anchorStr,
        reminderStr,
        completedAt.toISOString(),
        dueAt(completedAt, 14).toISOString(),
        input.methodologyVersion,
        input.scoreRunId ?? null,
        input.acceptedBy ?? null,
        completedAt,
        timezone,
      ]
    );
    const baselineCycle = inserted.rows[0];

    const q1Res = await client.query(
      `INSERT INTO arii_assessment_cycles
       (institution_id,assessment_id,baseline_cycle_id,previous_cycle_id,cycle_type,cycle_number,
        anchor_date,reminder_date,window_opens_at,window_closes_at,status,methodology_version,created_by,timezone)
       VALUES ($1,$2,$3,$3,'Q1',1,$4,$5,$6,$7,'SCHEDULED',$8,$9,$10)
       RETURNING *`,
      [
        input.institutionId,
        input.assessmentId,
        baselineCycle.id,
        anchorStr,
        reminderStr,
        due.toISOString(),
        dueAt(due, 14).toISOString(),
        input.methodologyVersion,
        input.acceptedBy ?? null,
        timezone,
      ]
    );

    await client.query(
      `UPDATE assessments
       SET baseline_cycle_id = $2,
           accepted_score_run_id = COALESCE($3, accepted_score_run_id),
           accepted_at = $4,
           accepted_by = COALESCE($5, accepted_by),
           status = CASE WHEN status = 'REPORT_PUBLISHED' THEN 'REPORT_PUBLISHED' ELSE 'LOCKED' END,
           updated_at = NOW()
       WHERE id = $1`,
      [input.assessmentId, baselineCycle.id, input.scoreRunId ?? null, completedAt, input.acceptedBy ?? null]
    );

    if (input.scoreRunId) {
      await client.query(
        `UPDATE score_runs SET cycle_id = COALESCE(cycle_id, $2) WHERE id = $1`,
        [input.scoreRunId, baselineCycle.id]
      );
    }

    await enqueueNoticeForRecipients(client, baselineCycle, 'ASSESSMENT_COMPLETED');

    await client.query(
      `INSERT INTO audit_logs (institution_id, assessment_id, user_id, action, entity_type, entity_id, details_json)
       VALUES ($1, $2, $3, 'ARII_BASELINE_ACCEPTED', 'arii_assessment_cycles', $4, $5::jsonb)`,
      [
        input.institutionId,
        input.assessmentId,
        input.acceptedBy ?? null,
        baselineCycle.id,
        JSON.stringify({
          baselineCycleId: baselineCycle.id,
          q1CycleId: q1Res.rows[0]?.id,
          scoreRunId: input.scoreRunId ?? null,
          methodologyVersion: input.methodologyVersion,
        }),
      ]
    );

    await client.query('COMMIT');
    return { cycleId: baselineCycle.id, nextCycleId: q1Res.rows[0]?.id ?? null, created: true };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

export async function createNextCycleWithClient(
  client: PoolClient,
  input: {
    institutionId: string;
    completedCycleId: string;
    completedAt?: Date;
    methodologyVersion: string;
    scoreRunId?: string | null;
    annual?: boolean;
    rebaseline?: boolean;
    actorId?: string | null;
  }
) {
  const completedAt = input.completedAt ?? new Date();
  const nextDue = dueAt(completedAt, 90);
  const reminder = dueAt(nextDue, -15);

  const previous = await client.query(
    `SELECT c.*, COALESCE(c.timezone, i.timezone, 'Asia/Kolkata') AS resolved_timezone
     FROM arii_assessment_cycles c
     JOIN institutions i ON i.id = c.institution_id
     WHERE c.id=$1 AND c.institution_id=$2 FOR UPDATE OF c`,
    [input.completedCycleId, input.institutionId]
  );
  if (!previous.rowCount) {
    throw new Error('Previous cycle not found for this institution.');
  }
  const prev = previous.rows[0];
  if (prev.status !== 'COMPLETED') {
    throw new Error('Only a completed cycle can schedule its successor.');
  }

  const timezone = prev.resolved_timezone || DEFAULT_TIMEZONE;
  const nextNumber = Number(prev.cycle_number) + 1;
  const type = resolveCycleTypeForNumber(nextNumber, Boolean(input.annual), Boolean(input.rebaseline));

  const result = await client.query(
    `INSERT INTO arii_assessment_cycles
     (institution_id,assessment_id,baseline_cycle_id,previous_cycle_id,cycle_type,cycle_number,
      anchor_date,reminder_date,window_opens_at,window_closes_at,status,methodology_version,score_run_id,created_by,timezone)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'SCHEDULED',$11,$12,$13,$14)
     ON CONFLICT (institution_id,cycle_number,cycle_type) DO NOTHING
     RETURNING *`,
    [
      input.institutionId,
      prev.assessment_id,
      type === 'FULL_REBASELINE' ? null : (prev.baseline_cycle_id ?? prev.id),
      prev.id,
      type,
      nextNumber,
      isoDateInTimezone(completedAt, timezone),
      isoDateInTimezone(reminder, timezone),
      nextDue.toISOString(),
      dueAt(nextDue, 14).toISOString(),
      input.methodologyVersion,
      input.scoreRunId ?? null,
      input.actorId ?? null,
      timezone,
    ]
  );

  const nextCycle = result.rows[0] ?? null;
  if (nextCycle) {
    // Seed carry-forward continuity baselines from prior cycle metric states (or accepted baseline metrics)
    await seedCarryForwardMetricStates(client, prev.id, nextCycle.id, type === 'FULL_REBASELINE');
  }

  return {
    cycleId: nextCycle?.id ?? null,
    cycle: nextCycle,
    created: result.rowCount === 1,
    cycleType: type,
    cycleNumber: nextNumber,
  };
}

async function seedCarryForwardMetricStates(
  client: PoolClient,
  previousCycleId: string,
  nextCycleId: string,
  isFullRebaseline: boolean
) {
  const prevStates = await client.query(
    `SELECT metric_code, continuity_state, current_score, prior_score, rationale, evidence_refs, plateau_classification
     FROM arii_cycle_metric_states WHERE cycle_id=$1`,
    [previousCycleId]
  );
  if (!prevStates.rowCount) return;

  for (const row of prevStates.rows) {
    const nextState = isFullRebaseline
      ? 'FULL_REBASELINE'
      : row.continuity_state === 'NOT_APPLICABLE'
        ? 'NOT_APPLICABLE'
        : row.continuity_state === 'DEFERRED_NOT_OBSERVABLE'
          ? 'DEFERRED_NOT_OBSERVABLE'
          : 'REAFFIRMED';

    await client.query(
      `INSERT INTO arii_cycle_metric_states
       (cycle_id, prior_cycle_id, metric_code, continuity_state, prior_score, current_score, rationale, evidence_refs)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb)
       ON CONFLICT (cycle_id, metric_code) DO NOTHING`,
      [
        nextCycleId,
        previousCycleId,
        row.metric_code,
        nextState,
        row.current_score ?? row.prior_score ?? null,
        nextState === 'REAFFIRMED' ? (row.current_score ?? row.prior_score ?? null) : null,
        isFullRebaseline
          ? 'Scheduled for fresh re-baseline verification.'
          : 'Carried forward from prior approved cycle pending review triggers.',
        JSON.stringify(row.evidence_refs ?? []),
      ]
    );
  }
}

export async function createNextCycle(input: {
  institutionId: string;
  completedCycleId: string;
  completedAt?: Date;
  methodologyVersion: string;
  scoreRunId?: string | null;
  annual?: boolean;
  rebaseline?: boolean;
  actorId?: string | null;
}) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const out = await createNextCycleWithClient(client, input);
    await client.query('COMMIT');
    return out;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

export async function completeCycleAndScheduleNext(input: {
  institutionId: string;
  cycleId: string;
  completedAt?: Date;
  methodologyVersion?: string;
  scoreRunId?: string | null;
  annual?: boolean;
  rebaseline?: boolean;
  actorId?: string | null;
}) {
  const completedAt = input.completedAt ?? new Date();
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const completedRes = await client.query(
      `UPDATE arii_assessment_cycles
       SET status = 'COMPLETED',
           completed_at = $3,
           score_run_id = COALESCE($4, score_run_id),
           updated_at = NOW()
       WHERE id = $1
         AND institution_id = $2
         AND status IN ('OPEN','IN_PROGRESS','SUBMITTED','UNDER_REVIEW','OVERDUE')
       RETURNING *`,
      [input.cycleId, input.institutionId, completedAt, input.scoreRunId ?? null]
    );
    if (!completedRes.rowCount) {
      throw new Error('Cycle cannot be completed in its current state');
    }
    const completed = completedRes.rows[0];

    if (input.scoreRunId) {
      await client.query(
        `UPDATE score_runs
         SET score_status = 'ACCEPTED',
             is_locked = true,
             locked_at = COALESCE(locked_at, NOW()),
             cycle_id = $2,
             authoritative_by = COALESCE($3, authoritative_by),
             authoritative_at = COALESCE(authoritative_at, NOW())
         WHERE id = $1 AND assessment_id = $4`,
        [input.scoreRunId, completed.id, input.actorId ?? null, completed.assessment_id]
      );
    }

    const nextCycle = await createNextCycleWithClient(client, {
      institutionId: input.institutionId,
      completedCycleId: completed.id,
      completedAt,
      methodologyVersion: input.methodologyVersion || completed.methodology_version,
      scoreRunId: input.scoreRunId ?? completed.score_run_id ?? null,
      annual: input.annual,
      rebaseline: input.rebaseline,
      actorId: input.actorId ?? null,
    });

    await enqueueNoticeForRecipients(client, completed, 'ASSESSMENT_COMPLETED');

    await client.query(
      `INSERT INTO audit_logs (institution_id, assessment_id, user_id, action, entity_type, entity_id, details_json)
       VALUES ($1, $2, $3, 'ARII_CYCLE_COMPLETED', 'arii_assessment_cycles', $4, $5::jsonb)`,
      [
        input.institutionId,
        completed.assessment_id,
        input.actorId ?? null,
        completed.id,
        JSON.stringify({
          completedCycleType: completed.cycle_type,
          completedCycleNumber: completed.cycle_number,
          nextCycleId: nextCycle.cycleId,
          nextCycleType: nextCycle.cycleType,
          scoreRunId: input.scoreRunId ?? completed.score_run_id ?? null,
        }),
      ]
    );

    await client.query('COMMIT');
    return { cycle: completed, nextCycle };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

export async function notifySubmissionForReview(input: {
  institutionId: string;
  assessmentId: string;
  cycleId?: string | null;
  actorId?: string | null;
}) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    let cycleRow: any = null;
    if (input.cycleId) {
      const cRes = await client.query(
        `UPDATE arii_assessment_cycles
         SET status = CASE WHEN status IN ('SCHEDULED','REMINDER_SENT','OPEN','IN_PROGRESS','OVERDUE') THEN 'SUBMITTED' ELSE status END,
             updated_at = NOW()
         WHERE id = $1 AND institution_id = $2
         RETURNING *`,
        [input.cycleId, input.institutionId]
      );
      cycleRow = cRes.rows[0] ?? null;
    }

    const fakeCycle = cycleRow || {
      id: input.cycleId ?? null,
      institution_id: input.institutionId,
      assessment_id: input.assessmentId,
      cycle_type: 'BASELINE',
      window_opens_at: new Date().toISOString(),
      window_closes_at: dueAt(new Date(), 14).toISOString(),
      timezone: DEFAULT_TIMEZONE,
    };

    await enqueueNoticeForRecipients(client, fakeCycle, 'SUBMISSION_RECEIVED');
    await enqueueNoticeForRecipients(client, fakeCycle, 'REVIEW_REQUESTED');

    await client.query('COMMIT');
    return { notified: true, cycleId: fakeCycle.id };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

function buildNoticeCopy(cycle: any, event: LifecycleEventKey) {
  const tz = cycle.timezone || DEFAULT_TIMEZONE;
  const openLabel = formatReadableDate(cycle.window_opens_at || new Date(), tz);
  const closeLabel = formatReadableDate(cycle.window_closes_at || dueAt(new Date(), 14), tz);

  switch (event) {
    case 'WINDOW_OPEN':
      return {
        severity: 'ACTION',
        title: `ARII ${cycle.cycle_type} assessment window is open`,
        body: `Your ${cycle.cycle_type} review window is now open (closes ${closeLabel}). Sign in to update institutional changes, adaptive probes, and supporting evidence.`,
        actionPath: '/arii/assessment',
      };
    case 'WINDOW_CLOSING':
      return {
        severity: 'WARNING',
        title: `ARII ${cycle.cycle_type} window closing soon`,
        body: `Your ${cycle.cycle_type} assessment window closes on ${closeLabel}. Please complete pending responses and submit for verification.`,
        actionPath: '/arii/assessment',
      };
    case 'OVERDUE':
      return {
        severity: 'CRITICAL',
        title: `ARII ${cycle.cycle_type} assessment window overdue`,
        body: `Your scheduled ${cycle.cycle_type} window closed on ${closeLabel} and is now marked overdue. Contact your assessor or submit outstanding updates promptly.`,
        actionPath: '/arii/assessment',
      };
    case 'SUBMISSION_RECEIVED':
      return {
        severity: 'INFO',
        title: `ARII ${cycle.cycle_type} submission received`,
        body: `Institutional responses and evidence for ${cycle.cycle_type} have been submitted. Authoritative baseline or cycle acceptance occurs only after assessor verification.`,
        actionPath: '/arii/overview',
      };
    case 'REVIEW_REQUESTED':
      return {
        severity: 'ACTION',
        title: `Assessor verification requested (${cycle.cycle_type})`,
        body: `An institution has submitted its ${cycle.cycle_type} ARII responses and evidence package for assessor review and M/I/O adjudication.`,
        actionPath: cycle.assessment_id ? `/assessor/${cycle.assessment_id}` : '/assessor',
      };
    case 'ASSESSMENT_COMPLETED':
      return {
        severity: 'SUCCESS',
        title: `ARII ${cycle.cycle_type} cycle approved & completed`,
        body: `Your ${cycle.cycle_type} assessment has been verified and locked by the assessor team, and your next scheduled review window has been created.`,
        actionPath: '/arii/overview',
      };
    case 'ANNUAL_RENEWAL':
      return {
        severity: 'ACTION',
        title: `Annual ARII continuity renewal approaching`,
        body: `Your Annual Renewal cycle (${openLabel} – ${closeLabel}) will verify year-on-year metric continuity, plateau diagnostics, and carry-forward evidence.`,
        actionPath: '/arii/transformation',
      };
    case 'REMINDER':
    default:
      return {
        severity: 'INFO',
        title: `Your next ARII ${cycle.cycle_type} assessment is approaching`,
        body: `Your ${cycle.cycle_type} assessment is scheduled to open on ${openLabel}. Please prepare updated institutional indicators and supporting evidence.`,
        actionPath: '/arii/assessment',
      };
  }
}

export async function enqueueNotice(
  cycle: any,
  event: LifecycleEventKey,
  channel: 'IN_APP' | 'EMAIL',
  recipient?: string,
  dbClient?: PoolClient
) {
  const exec = dbClient ? dbClient.query.bind(dbClient) : query;
  const copy = buildNoticeCopy(cycle, event);
  const scopeId = cycle.id || cycle.assessment_id || cycle.institution_id;
  const emailKeySuffix = recipient ? `:${recipient.toLowerCase()}` : '';
  const key = `${scopeId}:${event}:${channel}${emailKeySuffix}`;

  if (channel === 'IN_APP') {
    await exec(
      `INSERT INTO arii_in_app_notifications
         (institution_id, cycle_id, event_key, severity, title, body, action_url, idempotency_key)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       ON CONFLICT (idempotency_key) DO NOTHING`,
      [
        cycle.institution_id,
        cycle.id ?? null,
        event,
        copy.severity,
        copy.title,
        copy.body,
        copy.actionPath,
        key,
      ]
    );
    return;
  }

  if (recipient) {
    const baseUrl = validateAppBaseUrl(process.env.APP_BASE_URL);
    const fullLink = baseUrl ? `${baseUrl}${copy.actionPath}` : copy.actionPath;
    const replyTo = process.env.EMAIL_REPLY_TO?.trim() || null;
    const textBody = `${copy.title}\n\n${copy.body}\n\nOpen ARII: ${fullLink}`;
    const html = [
      `<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #071b31; line-height: 1.5;">`,
      `<h2 style="margin: 0 0 12px 0; color: #071b31;">${escapeHtml(copy.title)}</h2>`,
      `<p style="margin: 0 0 16px 0;">${escapeHtml(copy.body)}</p>`,
      `<p style="margin: 0;"><a href="${escapeHtml(fullLink)}" style="display:inline-block;padding:10px 16px;background:#e87524;color:#ffffff;text-decoration:none;border-radius:6px;font-weight:600;">Open ARII Portal</a></p>`,
      `</div>`,
    ].join('');

    await exec(
      `INSERT INTO arii_email_outbox
         (institution_id, cycle_id, event_key, recipient_email, reply_to, subject, text_body, html_body, idempotency_key)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       ON CONFLICT (idempotency_key) DO NOTHING`,
      [
        cycle.institution_id,
        cycle.id ?? null,
        event,
        recipient,
        replyTo,
        copy.title,
        textBody,
        html,
        key,
      ]
    );
  }
}

async function enqueueNoticeForRecipients(
  client: PoolClient,
  cycle: any,
  event: LifecycleEventKey
) {
  await enqueueNotice(cycle, event, 'IN_APP', undefined, client);

  const roles =
    event === 'REVIEW_REQUESTED'
      ? `LOWER(role) IN ('assessor','lead_auditor','super_admin')`
      : `LOWER(role) IN ('institution_admin','super_admin') AND institution_id = $1`;

  const recipients =
    event === 'REVIEW_REQUESTED'
      ? await client.query(`SELECT DISTINCT email FROM users WHERE ${roles} AND email IS NOT NULL`)
      : await client.query(`SELECT DISTINCT email FROM users WHERE ${roles} AND email IS NOT NULL`, [
          cycle.institution_id,
        ]);

  for (const row of recipients.rows) {
    if (row.email) {
      await enqueueNotice(cycle, event, 'EMAIL', row.email, client);
    }
  }
}

export async function runLifecycleScheduler(now = new Date()) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const lock = await client.query(`SELECT pg_try_advisory_xact_lock(741992026) AS locked`);
    if (!lock.rows[0]?.locked) {
      await client.query('ROLLBACK');
      return { locked: false, processed: 0 };
    }

    const due = await client.query(
      `SELECT c.*, COALESCE(c.timezone, i.timezone, 'Asia/Kolkata') AS timezone, i.name AS institution_name
       FROM arii_assessment_cycles c
       JOIN institutions i ON i.id = c.institution_id
       WHERE c.status IN ('SCHEDULED','REMINDER_SENT','OPEN','IN_PROGRESS')
       ORDER BY c.window_opens_at ASC
       LIMIT 200
       FOR UPDATE OF c SKIP LOCKED`
    );

    let processed = 0;
    for (const cycle of due.rows) {
      const tz = cycle.timezone || DEFAULT_TIMEZONE;
      const todayInTz = isoDateInTimezone(now, tz);
      const reminderStr = parseDateColumn(cycle.reminder_date, tz);
      const opensAt = new Date(cycle.window_opens_at);
      const closesAt = new Date(cycle.window_closes_at);
      const closingWarningAt = dueAt(closesAt, -3);

      // 1. T-15 Reminder window
      if (reminderStr && todayInTz >= reminderStr && now < opensAt && cycle.status === 'SCHEDULED') {
        const noticeType: LifecycleEventKey = cycle.cycle_type === 'ANNUAL_RENEWAL' ? 'ANNUAL_RENEWAL' : 'REMINDER';
        await enqueueNoticeForRecipients(client, cycle, noticeType);
        await client.query(
          `UPDATE arii_assessment_cycles SET status = 'REMINDER_SENT', updated_at = NOW() WHERE id = $1`,
          [cycle.id]
        );
        processed++;
      }

      // 2. Window Open transition
      if (now >= opensAt && now <= closesAt && ['SCHEDULED', 'REMINDER_SENT'].includes(cycle.status)) {
        await enqueueNoticeForRecipients(client, cycle, 'WINDOW_OPEN');
        if (cycle.cycle_type === 'ANNUAL_RENEWAL') {
          await enqueueNoticeForRecipients(client, cycle, 'ANNUAL_RENEWAL');
        }
        await client.query(
          `UPDATE arii_assessment_cycles SET status = 'OPEN', updated_at = NOW() WHERE id = $1`,
          [cycle.id]
        );
        processed++;
      }

      // 3. Window closing soon (within 3 days of window_closes_at)
      if (now >= closingWarningAt && now <= closesAt && ['OPEN', 'IN_PROGRESS'].includes(cycle.status)) {
        await enqueueNoticeForRecipients(client, cycle, 'WINDOW_CLOSING');
        processed++;
      }

      // 4. Overdue transition after window_closes_at
      if (now > closesAt && ['SCHEDULED', 'REMINDER_SENT', 'OPEN', 'IN_PROGRESS'].includes(cycle.status)) {
        await enqueueNoticeForRecipients(client, cycle, 'OVERDUE');
        await client.query(
          `UPDATE arii_assessment_cycles SET status = 'OVERDUE', updated_at = NOW() WHERE id = $1`,
          [cycle.id]
        );
        processed++;
      }
    }

    await client.query('COMMIT');
    telemetry.lastSchedulerRunAt = new Date().toISOString();
    telemetry.lastSchedulerError = null;
    telemetry.lastSchedulerProcessed = processed;
    return { locked: true, processed };
  } catch (error: any) {
    await client.query('ROLLBACK');
    telemetry.lastSchedulerRunAt = new Date().toISOString();
    telemetry.lastSchedulerError = String(error?.message || error).slice(0, 500);
    throw error;
  } finally {
    client.release();
  }
}

export type FetchLike = typeof fetch;

export async function sendPendingLifecycleEmails(fetchImpl: FetchLike = fetch) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!apiKey || !from) {
    telemetry.lastEmailFlushAt = new Date().toISOString();
    return { sent: 0, skipped: true, reason: 'RESEND_API_KEY or EMAIL_FROM not configured' };
  }

  const claimed = await query(
    `WITH picked AS (
       SELECT id FROM arii_email_outbox
       WHERE status IN ('PENDING','FAILED')
         AND attempts < 5
         AND next_attempt_at <= NOW()
       ORDER BY created_at ASC
       LIMIT 30
       FOR UPDATE SKIP LOCKED
     )
     UPDATE arii_email_outbox e
     SET status = 'PROCESSING',
         attempts = e.attempts + 1,
         updated_at = NOW()
     FROM picked
     WHERE e.id = picked.id
     RETURNING e.*`
  );

  let sent = 0;
  let failed = 0;
  const replyToDefault = process.env.EMAIL_REPLY_TO?.trim() || undefined;

  for (const item of claimed.rows) {
    try {
      const payload: Record<string, any> = {
        from,
        to: item.recipient_email,
        subject: item.subject,
        html: item.html_body,
        text: item.text_body || String(item.html_body).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(),
      };
      const effectiveReplyTo = item.reply_to || replyToDefault;
      if (effectiveReplyTo) {
        payload.reply_to = effectiveReplyTo;
      }

      const response = await fetchImpl('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`Email provider returned ${response.status}: ${(await response.text()).slice(0, 500)}`);
      }

      await query(
        `UPDATE arii_email_outbox SET status = 'SENT', sent_at = NOW(), last_error = NULL, updated_at = NOW() WHERE id = $1`,
        [item.id]
      );
      sent++;
    } catch (error: any) {
      failed++;
      const delay = [5, 15, 60, 240, 720][Math.min(Number(item.attempts) - 1, 4)];
      await query(
        `UPDATE arii_email_outbox
         SET status = 'FAILED',
             next_attempt_at = NOW() + ($2::text || ' minutes')::interval,
             last_error = $3,
             updated_at = NOW()
         WHERE id = $1`,
        [item.id, delay, String(error?.message ?? error).slice(0, 1500)]
      );
      telemetry.lastEmailFlushError = String(error?.message ?? error).slice(0, 500);
    }
  }

  telemetry.lastEmailFlushAt = new Date().toISOString();
  telemetry.lastEmailSentCount = sent;
  if (failed === 0) telemetry.lastEmailFlushError = null;
  return { sent, failed, skipped: false };
}

export async function getLifecycleSchedulerHealth() {
  const countsRes = await query(
    `SELECT
       COUNT(*) FILTER (WHERE status = 'PENDING') AS pending_emails,
       COUNT(*) FILTER (WHERE status = 'FAILED' AND attempts < 5) AS retrying_emails,
       COUNT(*) FILTER (WHERE status = 'FAILED' AND attempts >= 5) AS dead_letter_emails,
       COUNT(*) FILTER (WHERE status = 'SENT') AS sent_emails
     FROM arii_email_outbox`
  );
  const cyclesRes = await query(
    `SELECT
       COUNT(*) FILTER (WHERE status IN ('OPEN','IN_PROGRESS','REMINDER_SENT')) AS active_cycles,
       COUNT(*) FILTER (WHERE status = 'OVERDUE') AS overdue_cycles
     FROM arii_assessment_cycles`
  );
  return {
    ...telemetry,
    emailConfigured: Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM),
    outbox: countsRes.rows[0] || {},
    cycles: cyclesRes.rows[0] || {},
  };
}
