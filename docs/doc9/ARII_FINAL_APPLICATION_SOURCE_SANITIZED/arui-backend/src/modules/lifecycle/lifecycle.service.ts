import { query, pool } from '../../db/index.js';

const DAY_MS = 86_400_000;
const dueAt = (date: Date, days: number) => new Date(date.getTime() + days * DAY_MS);
const isoDate = (date: Date) => date.toISOString().slice(0, 10);

export async function acceptBaselineAndSchedule(input: {
  institutionId: string; assessmentId: string; methodologyVersion: string;
  scoreRunId?: string | null; completedAt?: Date;
}) {
  const completedAt = input.completedAt ?? new Date();
  const due = dueAt(completedAt, 90);
  const reminder = dueAt(due, -15);
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const assessment = await client.query(
      `SELECT id FROM assessments WHERE id=$1 AND institution_id=$2 AND LOWER(product_code) IN ('arui','arii')`,
      [input.assessmentId, input.institutionId]);
    if (!assessment.rowCount) throw new Error('Assessment does not belong to this institution or is not an ARII assessment.');
    const existing = await client.query(
      `SELECT id FROM arii_assessment_cycles
       WHERE institution_id=$1 AND cycle_type='BASELINE'
       ORDER BY created_at DESC LIMIT 1`, [input.institutionId]);
    if (existing.rowCount) {
      await client.query('ROLLBACK');
      return { cycleId: existing.rows[0].id, created: false };
    }
    const inserted = await client.query(
      `INSERT INTO arii_assessment_cycles
       (institution_id,assessment_id,cycle_type,cycle_number,anchor_date,reminder_date,
        window_opens_at,window_closes_at,status,methodology_version,score_run_id,completed_at)
       VALUES ($1,$2,'BASELINE',0,$3,$4,$5,$6,'COMPLETED',$7,$8,$9)
       RETURNING id`,
      [input.institutionId,input.assessmentId,isoDate(completedAt),isoDate(reminder),
       due.toISOString(),dueAt(due,14).toISOString(),input.methodologyVersion,input.scoreRunId ?? null,completedAt]);
    await client.query(
      `INSERT INTO arii_assessment_cycles
       (institution_id,assessment_id,baseline_cycle_id,previous_cycle_id,cycle_type,cycle_number,
        anchor_date,reminder_date,window_opens_at,window_closes_at,status,methodology_version)
       VALUES ($1,$2,$3,$3,'Q1',1,$4,$5,$6,$7,'SCHEDULED',$8)`,
      [input.institutionId,input.assessmentId,inserted.rows[0].id,isoDate(completedAt),isoDate(reminder),
       due.toISOString(),dueAt(due,14).toISOString(),input.methodologyVersion]);
    await client.query('COMMIT');
    return { cycleId: inserted.rows[0].id, created: true };
  } catch (error) {
    await client.query('ROLLBACK'); throw error;
  } finally { client.release(); }
}

export async function createNextCycle(input: {
  institutionId: string; completedCycleId: string; completedAt?: Date;
  methodologyVersion: string; scoreRunId?: string | null; annual?: boolean;
}) {
  const completedAt = input.completedAt ?? new Date();
  const nextDue = dueAt(completedAt, 90);
  const reminder = dueAt(nextDue, -15);
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const previous = await client.query(
      `SELECT * FROM arii_assessment_cycles WHERE id=$1 AND institution_id=$2 FOR UPDATE`,
      [input.completedCycleId,input.institutionId]);
    if (!previous.rowCount) throw new Error('Previous cycle not found for this institution.');
    const prev = previous.rows[0];
    if (prev.status !== 'COMPLETED') throw new Error('Only a completed cycle can schedule its successor.');
    const nextNumber = Number(prev.cycle_number) + 1;
    const annual = input.annual || nextNumber % 5 === 0;
    const type = annual ? 'ANNUAL_RENEWAL' : `Q${((nextNumber - 1) % 5) + 1}`;
    const result = await client.query(
      `INSERT INTO arii_assessment_cycles
       (institution_id,assessment_id,baseline_cycle_id,previous_cycle_id,cycle_type,cycle_number,
        anchor_date,reminder_date,window_opens_at,window_closes_at,status,methodology_version,score_run_id)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'SCHEDULED',$11,$12)
       ON CONFLICT (institution_id,cycle_number,cycle_type) DO NOTHING RETURNING id`,
      [input.institutionId,prev.assessment_id,prev.baseline_cycle_id ?? prev.id,prev.id,type,nextNumber,
       isoDate(completedAt),isoDate(reminder),nextDue.toISOString(),dueAt(nextDue,14).toISOString(),
       input.methodologyVersion,input.scoreRunId ?? null]);
    await client.query('COMMIT');
    return { cycleId: result.rows[0]?.id ?? null, created: result.rowCount === 1, cycleType: type };
  } catch (error) { await client.query('ROLLBACK'); throw error; }
  finally { client.release(); }
}

async function enqueueNotice(cycle: any, event: 'REMINDER'|'WINDOW_OPEN', channel: 'IN_APP'|'EMAIL', recipient?: string) {
  const due = new Date(cycle.window_opens_at).toLocaleDateString('en-IN',{timeZone:'Asia/Kolkata'});
  const isOpen = event === 'WINDOW_OPEN';
  const title = isOpen ? 'Your ARII quarterly assessment window is open' : 'Your next ARII assessment is approaching';
  const body = isOpen
    ? `Your ${cycle.cycle_type} assessment window is now open. Please sign in to complete the scheduled institutional review.`
    : `Your ${cycle.cycle_type} assessment is due to open on ${due}. Please prepare updated institutional information and supporting evidence.`;
  const key = `${cycle.id}:${event}:${channel}`;
  if (channel === 'IN_APP') {
    await query(
      `INSERT INTO arii_in_app_notifications(institution_id,cycle_id,event_key,title,body,action_url,idempotency_key)
       VALUES($1,$2,$3,$4,$5,'/arii/assessment',$6) ON CONFLICT(idempotency_key) DO NOTHING`,
      [cycle.institution_id,cycle.id,event,title,body,key]);
  } else if (recipient) {
    const html = `<p>${body.replace(/&/g,'&amp;').replace(/</g,'&lt;')}</p><p><a href="${process.env.APP_BASE_URL || ''}/arii/assessment">Open ARII assessment</a></p>`;
    await query(
      `INSERT INTO arii_email_outbox(institution_id,cycle_id,event_key,recipient_email,subject,html_body,idempotency_key)
       VALUES($1,$2,$3,$4,$5,$6,$7) ON CONFLICT(idempotency_key) DO NOTHING`,
      [cycle.institution_id,cycle.id,event,recipient,title,html,key]);
  }
}

export async function runLifecycleScheduler(now = new Date()) {
  // A transaction-scoped advisory lock prevents duplicate work across app replicas.
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const lock = await client.query(`SELECT pg_try_advisory_xact_lock(741992026) AS locked`);
    if (!lock.rows[0]?.locked) { await client.query('ROLLBACK'); return { locked: false, processed: 0 }; }
    const due = await client.query(
      `SELECT c.*, i.name AS institution_name
       FROM arii_assessment_cycles c JOIN institutions i ON i.id=c.institution_id
       WHERE c.status IN ('SCHEDULED','REMINDER_SENT','OPEN','IN_PROGRESS')
         AND c.reminder_date <= ($1::timestamptz)::date
         AND c.window_opens_at <= $1 + interval '15 days'
       ORDER BY c.window_opens_at LIMIT 200 FOR UPDATE OF c SKIP LOCKED`,
      [now.toISOString()]);
    let processed = 0;
    for (const cycle of due.rows) {
      const reminderAt = new Date(cycle.reminder_date + 'T00:00:00Z');
      const opensAt = new Date(cycle.window_opens_at);
      if (now >= reminderAt && now < opensAt && cycle.status === 'SCHEDULED') {
        await enqueueNotice(cycle,'REMINDER','IN_APP');
        const recipients = await client.query(
          `SELECT email FROM users WHERE institution_id=$1 AND LOWER(role) IN ('institution_admin','super_admin') AND email IS NOT NULL`,
          [cycle.institution_id]);
        for (const row of recipients.rows) await enqueueNotice(cycle,'REMINDER','EMAIL',row.email);
        await client.query(`UPDATE arii_assessment_cycles SET status='REMINDER_SENT',updated_at=NOW() WHERE id=$1`,[cycle.id]);
        processed++;
      }
      if (now >= opensAt && ['SCHEDULED','REMINDER_SENT'].includes(cycle.status)) {
        await enqueueNotice(cycle,'WINDOW_OPEN','IN_APP');
        const recipients = await client.query(
          `SELECT email FROM users WHERE institution_id=$1 AND LOWER(role) IN ('institution_admin','super_admin') AND email IS NOT NULL`,
          [cycle.institution_id]);
        for (const row of recipients.rows) await enqueueNotice(cycle,'WINDOW_OPEN','EMAIL',row.email);
        await client.query(`UPDATE arii_assessment_cycles SET status='OPEN',updated_at=NOW() WHERE id=$1`,[cycle.id]);
        processed++;
      }
    }
    await client.query('COMMIT');
    return { locked: true, processed };
  } catch (error) { await client.query('ROLLBACK'); throw error; }
  finally { client.release(); }
}

export async function sendPendingLifecycleEmails() {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!apiKey || !from) return { sent: 0, skipped: true, reason: 'RESEND_API_KEY or EMAIL_FROM not configured' };
  const claimed = await query(
    `WITH picked AS (
       SELECT id FROM arii_email_outbox WHERE status IN ('PENDING','FAILED')
       AND attempts < 5 AND next_attempt_at <= NOW()
       ORDER BY created_at LIMIT 30 FOR UPDATE SKIP LOCKED
     )
     UPDATE arii_email_outbox e SET status='PROCESSING',attempts=e.attempts+1,updated_at=NOW()
     FROM picked WHERE e.id=picked.id RETURNING e.*`);
  let sent=0;
  for (const item of claimed.rows) {
    try {
      const response = await fetch('https://api.resend.com/emails',{
        method:'POST',headers:{Authorization:`Bearer ${apiKey}`,'Content-Type':'application/json'},
        body:JSON.stringify({from,to:item.recipient_email,subject:item.subject,html:item.html_body})
      });
      if (!response.ok) throw new Error(`Email provider returned ${response.status}: ${(await response.text()).slice(0,500)}`);
      await query(`UPDATE arii_email_outbox SET status='SENT',sent_at=NOW(),last_error=NULL,updated_at=NOW() WHERE id=$1`,[item.id]);
      sent++;
    } catch (error:any) {
      const delay=[5,15,60,240,720][Math.min(Number(item.attempts)-1,4)];
      await query(`UPDATE arii_email_outbox SET status='FAILED',next_attempt_at=NOW()+($2::text||' minutes')::interval,last_error=$3,updated_at=NOW() WHERE id=$1`,
        [item.id,delay,String(error?.message ?? error).slice(0,1500)]);
    }
  }
  return {sent,skipped:false};
}
