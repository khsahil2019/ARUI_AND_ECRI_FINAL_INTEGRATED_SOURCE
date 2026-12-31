import crypto from 'crypto';
import type { Request, Response } from 'express';
import { pool, query } from '../../db/index.js';
import { displayEngineCode, normalizeProductCode } from '../../engines/index.js';
import { recordAuditEvent } from './audit.service.js';
import {
  notifyInstituteAdminsNewSubmission,
  sendThreeLevelNotification,
  resolvePortalBaseUrl,
} from './email.service.js';

export const SCOPED_SUB_USER_ROLES = new Set(['ROLE_OWNER', 'CONTRIBUTOR']);

export function isScopedSubUser(role?: string | null): boolean {
  return SCOPED_SUB_USER_ROLES.has(String(role || '').toUpperCase());
}

export function extractDomainFromPromptId(promptId: string): string {
  const s = String(promptId || '').trim();
  const m1 = s.match(/^(D\d{1,2})-/i);
  if (m1) return m1[1].toUpperCase();
  const m2 = s.match(/^Q-(D\d{1,2})-/i);
  if (m2) return m2[1].toUpperCase();
  return 'ALL';
}

export interface UserEngineScope {
  hasAssignment: boolean;
  assignmentId: string | null;
  engineCode: string;
  questionScopeMode: 'ALL_IN_MODULES' | 'SPECIFIC_QUESTIONS';
  allowedModules: string[]; // empty means infer from assigned question domains only
  allowedQuestionCodes: Set<string> | null; // null means all questions in allowedModules
}

/**
 * Resolves a role-based user's authorized scope for a given institute & engine,
 * merging explicit `user_assignments`/`assignment_questions` with MIRA `question_assignments`.
 */
export async function getUserEngineScope(
  userId: string,
  institutionId: string,
  rawEngineCode: string,
): Promise<UserEngineScope> {
  const engineCode = displayEngineCode(rawEngineCode);
  const assignRes = await query(
    `SELECT * FROM user_assignments
     WHERE user_id = $1 AND institution_id = $2 AND UPPER(engine_code) = $3 AND is_active = true
     LIMIT 1`,
    [userId, institutionId, engineCode],
  );

  const allowedModulesSet = new Set<string>();
  const specificQSet = new Set<string>();
  let assignmentId: string | null = null;
  let questionScopeMode: 'ALL_IN_MODULES' | 'SPECIFIC_QUESTIONS' = 'ALL_IN_MODULES';
  let hasExplicitAssignment = false;

  if (assignRes.rows.length > 0) {
    const a = assignRes.rows[0];
    hasExplicitAssignment = true;
    assignmentId = a.id;
    questionScopeMode = a.question_scope_mode === 'SPECIFIC_QUESTIONS' ? 'SPECIFIC_QUESTIONS' : 'ALL_IN_MODULES';
    const mods = Array.isArray(a.module_codes_json) ? a.module_codes_json : [];
    for (const m of mods) {
      const mc = String(m || '').trim().toUpperCase();
      if (mc) allowedModulesSet.add(mc);
    }

    if (questionScopeMode === 'SPECIFIC_QUESTIONS') {
      const aqRes = await query(
        `SELECT module_code, question_code FROM assignment_questions
         WHERE assignment_id = $1 AND is_active = true`,
        [a.id],
      );
      for (const row of aqRes.rows) {
        if (row.module_code) allowedModulesSet.add(String(row.module_code).trim().toUpperCase());
        if (row.question_code) specificQSet.add(String(row.question_code).trim());
      }
    }
  }

  // Also honor active MIRA question_assignments / question_contributors if present for the user
  const miraQaRes = await query(
    `SELECT DISTINCT qa.dimension_code, qa.question_code
     FROM question_assignments qa
     LEFT JOIN question_contributors qc ON qc.assignment_id = qa.id AND qc.user_id = $1
     WHERE qa.institution_id = $2
       AND UPPER(qa.engine_code) = $3
       AND (qa.primary_owner_user_id = $1 OR qa.consolidation_owner_user_id = $1 OR qc.user_id = $1)`,
    [userId, institutionId, engineCode],
  );

  if (miraQaRes.rows.length > 0) {
    hasExplicitAssignment = true;
    if (!assignmentId && questionScopeMode === 'ALL_IN_MODULES' && allowedModulesSet.size === 0) {
      // MIRA question_assignments without module-wide assignment -> scope to assigned domains & questions
      questionScopeMode = 'SPECIFIC_QUESTIONS';
    }
    for (const r of miraQaRes.rows) {
      if (r.dimension_code) allowedModulesSet.add(String(r.dimension_code).trim().toUpperCase());
      if (questionScopeMode === 'SPECIFIC_QUESTIONS' && r.question_code) {
        specificQSet.add(String(r.question_code).trim());
      }
    }
  }

  return {
    hasAssignment: hasExplicitAssignment,
    assignmentId,
    engineCode,
    questionScopeMode,
    allowedModules: Array.from(allowedModulesSet),
    allowedQuestionCodes: questionScopeMode === 'SPECIFIC_QUESTIONS' ? specificQSet : null,
  };
}

/**
 * Checks whether a question prompt code (e.g. "D01-Q01" or "Q01") matches allowed question codes.
 */
export function isPromptCodeAllowed(
  promptCode: string,
  domainCode: string,
  allowedSet: Set<string>,
): boolean {
  if (allowedSet.size === 0) return false;
  const p = String(promptCode || '').trim();
  if (allowedSet.has(p)) return true;
  const dc = String(domainCode || '').trim().toUpperCase();
  const prefixed = p.startsWith(`${dc}-`) ? p : `${dc}-${p}`;
  const unprefixed = p.startsWith(`${dc}-`) ? p.slice(dc.length + 1) : p;
  return allowedSet.has(prefixed) || allowedSet.has(unprefixed);
}

/**
 * Server-side permission enforcement for Role-Based Users accessing existing engines.
 * No-op for SUPER_ADMIN, INSTITUTION_ADMIN, ASSESSOR, LEAD_AUDITOR.
 */
export async function checkRoleUserEngineAccess(input: {
  req: Request;
  res: Response;
  assessmentId: string;
  domainCode?: string;
  promptId?: string;
}): Promise<{ ok: true; scope: UserEngineScope | null; productCode: string; institutionId: string } | { ok: false }> {
  const { req, res, assessmentId, domainCode, promptId } = input;
  const user = req.user;
  if (!user) {
    res.status(401).json({ error: 'Authentication required' });
    return { ok: false };
  }

  const asmRes = await query(`SELECT product_code, institution_id FROM assessments WHERE id = $1`, [assessmentId]);
  if (asmRes.rows.length === 0) {
    res.status(404).json({ error: 'Assessment not found' });
    return { ok: false };
  }
  const productCode = String(asmRes.rows[0].product_code || 'arui').toLowerCase();
  const institutionId = String(asmRes.rows[0].institution_id);

  // Enforce institute active status for non-super-admin roles
  if (user.role.toUpperCase() !== 'SUPER_ADMIN') {
    const instStatusRes = await query(`SELECT lifecycle_status FROM institutions WHERE id = $1`, [institutionId]);
    const lStatus = String(instStatusRes.rows[0]?.lifecycle_status || 'ACTIVE').toUpperCase();
    if (lStatus === 'SUSPENDED' || lStatus === 'DEACTIVATED') {
      res.status(403).json({
        error: 'INSTITUTE_INACTIVE',
        message: 'This institute account has been deactivated by Super Admin.',
      });
      return { ok: false };
    }
  }

  if (!isScopedSubUser(user.role)) {
    return { ok: true, scope: null, productCode, institutionId };
  }

  if (!user.institutionId || user.institutionId !== institutionId) {
    res.status(403).json({ error: 'Forbidden: Cross-tenant access denied.' });
    return { ok: false };
  }

  const scope = await getUserEngineScope(user.id, institutionId, productCode);
  if (!scope.hasAssignment) {
    res.status(403).json({
      error: 'ENGINE_ASSIGNMENT_REQUIRED',
      message: `You do not have an active assignment for ${scope.engineCode} in this institute.`,
    });
    return { ok: false };
  }

  if (domainCode) {
    const dc = domainCode.trim().toUpperCase();
    if (scope.allowedModules.length > 0 && !scope.allowedModules.includes(dc)) {
      res.status(403).json({
        error: 'MODULE_ACCESS_FORBIDDEN',
        message: `Module ${dc} has not been assigned to your user account.`,
      });
      return { ok: false };
    }
  }

  if (promptId && scope.allowedQuestionCodes) {
    const dc = domainCode ? domainCode.trim().toUpperCase() : extractDomainFromPromptId(promptId);
    if (!isPromptCodeAllowed(promptId, dc, scope.allowedQuestionCodes)) {
      res.status(403).json({
        error: 'QUESTION_SCOPE_FORBIDDEN',
        message: `Question ${promptId} has not been assigned to your user account.`,
      });
      return { ok: false };
    }
  }

  return { ok: true, scope, productCode, institutionId };
}

/**
 * Saves a role-based user's draft response ONLY to `submissions` + `submission_answers`,
 * strictly preserving isolation from final approved `assessment_responses` and `approved_records`.
 */
export async function upsertRoleUserDraftAnswer(input: {
  institutionId: string;
  assessmentId: string;
  assignmentId?: string | null;
  userId: string;
  engineCode: string;
  moduleCode: string;
  promptId: string;
  state: string;
  value: unknown;
  structuredPayload?: unknown;
  notes?: string | null;
}) {
  const engineCode = displayEngineCode(input.engineCode);
  const moduleCode = String(input.moduleCode || extractDomainFromPromptId(input.promptId) || 'ALL').toUpperCase();

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Look for an active submission for this user+engine+module (preferring editable states)
    const subRes = await client.query(
      `SELECT * FROM submissions
       WHERE institution_id = $1 AND user_id = $2 AND UPPER(engine_code) = $3 AND UPPER(module_code) = $4
       ORDER BY created_at DESC LIMIT 1 FOR UPDATE`,
      [input.institutionId, input.userId, engineCode, moduleCode],
    );

    let submission = subRes.rows[0];
    if (submission && ['SUBMITTED', 'UNDER_REVIEW', 'RESUBMITTED'].includes(submission.status)) {
      await client.query('ROLLBACK');
      const err: any = new Error('Submission is currently pending Institute review and cannot be edited unless corrections are requested.');
      err.statusCode = 409;
      err.code = 'SUBMISSION_PENDING_REVIEW';
      throw err;
    }

    if (!submission || submission.status === 'APPROVED') {
      const nextVersion = submission ? Number(submission.version) + 1 : 1;
      const ins = await client.query(
        `INSERT INTO submissions (
           institution_id, assessment_id, assignment_id, user_id, engine_code, module_code, version, status
         ) VALUES ($1,$2,$3,$4,$5,$6,$7,'DRAFT')
         RETURNING *`,
        [
          input.institutionId,
          input.assessmentId,
          input.assignmentId || null,
          input.userId,
          engineCode,
          moduleCode,
          nextVersion,
        ],
      );
      submission = ins.rows[0];
    } else if (['CHANGES_REQUESTED', 'REJECTED'].includes(submission.status)) {
      // Keep status in CHANGES_REQUESTED/REJECTED until user explicitly resubmits, just update timestamp
      await client.query(`UPDATE submissions SET updated_at = NOW() WHERE id = $1`, [submission.id]);
    }

    const ansRes = await client.query(
      `INSERT INTO submission_answers (
         submission_id, institution_id, assessment_id, user_id, engine_code, module_code,
         prompt_id, state, response_value_json, structured_payload_json, notes, submission_version, updated_at
       )
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10::jsonb,$11,$12,NOW())
       ON CONFLICT (submission_id, prompt_id) DO UPDATE SET
         state = EXCLUDED.state,
         response_value_json = EXCLUDED.response_value_json,
         structured_payload_json = COALESCE(EXCLUDED.structured_payload_json, submission_answers.structured_payload_json),
         notes = EXCLUDED.notes,
         submission_version = EXCLUDED.submission_version,
         updated_at = NOW()
       RETURNING *`,
      [
        submission.id,
        input.institutionId,
        input.assessmentId,
        input.userId,
        engineCode,
        moduleCode,
        input.promptId,
        input.state,
        JSON.stringify(input.value !== undefined ? input.value : null),
        JSON.stringify(input.structuredPayload !== undefined ? input.structuredPayload : null),
        input.notes || null,
        submission.version,
      ],
    );

    await client.query('COMMIT');
    return { submission, answer: ansRes.rows[0] };
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}

export async function getUserDraftAnswersMap(
  userId: string,
  institutionId: string,
  assessmentId: string,
): Promise<Map<string, any>> {
  const res = await query(
    `SELECT sa.* FROM submission_answers sa
     JOIN submissions s ON s.id = sa.submission_id
     WHERE sa.user_id = $1 AND sa.institution_id = $2 AND sa.assessment_id = $3
     ORDER BY s.version DESC, sa.updated_at DESC`,
    [userId, institutionId, assessmentId],
  );
  const map = new Map<string, any>();
  for (const row of res.rows) {
    if (!map.has(row.prompt_id)) {
      map.set(row.prompt_id, row);
    }
  }
  return map;
}

export async function submitModuleForApproval(input: {
  institutionId: string;
  userId: string;
  userRole: string;
  submissionId?: string | null;
  engineCode?: string | null;
  moduleCode?: string | null;
  notes?: string | null;
}) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    let subRes;
    if (input.submissionId) {
      subRes = await client.query(
        `SELECT * FROM submissions WHERE id = $1 AND institution_id = $2 AND user_id = $3 FOR UPDATE`,
        [input.submissionId, input.institutionId, input.userId],
      );
    } else {
      const eng = displayEngineCode(input.engineCode || 'ARII');
      const mod = String(input.moduleCode || 'ALL').toUpperCase();
      subRes = await client.query(
        `SELECT * FROM submissions
         WHERE institution_id = $1 AND user_id = $2 AND UPPER(engine_code) = $3 AND UPPER(module_code) = $4
         ORDER BY created_at DESC LIMIT 1 FOR UPDATE`,
        [input.institutionId, input.userId, eng, mod],
      );
    }

    if (subRes.rows.length === 0) {
      await client.query('ROLLBACK');
      throw Object.assign(new Error('No saved draft found to submit. Please fill and save at least one response first.'), {
        statusCode: 400,
        code: 'NO_DRAFT_FOUND',
      });
    }

    const sub = subRes.rows[0];
    if (sub.status === 'APPROVED') {
      await client.query('ROLLBACK');
      throw Object.assign(new Error('This submission version has already been approved and published.'), {
        statusCode: 409,
        code: 'ALREADY_APPROVED',
      });
    }
    if (['SUBMITTED', 'UNDER_REVIEW', 'RESUBMITTED'].includes(sub.status)) {
      await client.query('ROLLBACK');
      throw Object.assign(new Error('Submission is already awaiting Institute review.'), {
        statusCode: 409,
        code: 'ALREADY_SUBMITTED',
      });
    }

    const ansRes = await client.query(
      `SELECT prompt_id, module_code, state, response_value_json, structured_payload_json, notes
       FROM submission_answers WHERE submission_id = $1 ORDER BY prompt_id ASC`,
      [sub.id],
    );
    if (ansRes.rows.length === 0) {
      await client.query('ROLLBACK');
      throw Object.assign(new Error('Cannot submit an empty form. Save at least one question response first.'), {
        statusCode: 400,
        code: 'EMPTY_SUBMISSION',
      });
    }

    const isResubmission = ['CHANGES_REQUESTED', 'REJECTED'].includes(sub.status);
    const nextVersion = isResubmission ? Number(sub.version) + 1 : Number(sub.version);
    const nextStatus = isResubmission ? 'RESUBMITTED' : 'SUBMITTED';

    await client.query(
      `UPDATE submission_answers SET submission_version = $2, updated_at = NOW() WHERE submission_id = $1`,
      [sub.id, nextVersion],
    );

    const upd = await client.query(
      `UPDATE submissions
       SET status = $2,
           version = $3,
           submitted_at = NOW(),
           latest_remarks = COALESCE($4, latest_remarks),
           updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [sub.id, nextStatus, nextVersion, input.notes || null],
    );

    await client.query(
      `INSERT INTO approval_history (
         submission_id, institution_id, submission_version, action, actor_user_id, actor_role, remarks, snapshot_answers_json
       )
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8::jsonb)`,
      [
        sub.id,
        input.institutionId,
        nextVersion,
        nextStatus,
        input.userId,
        input.userRole.toUpperCase(),
        input.notes || (isResubmission ? 'Corrected & resubmitted for Institute approval.' : 'Submitted for Institute approval.'),
        JSON.stringify(ansRes.rows),
      ],
    );

    await client.query('COMMIT');

    const userRow = (await query(`SELECT id, name, email FROM users WHERE id = $1`, [input.userId])).rows[0];
    const instRow = (await query(`SELECT id, name FROM institutions WHERE id = $1`, [input.institutionId])).rows[0];

    await recordAuditEvent({
      actorId: input.userId,
      actorRole: input.userRole.toUpperCase(),
      tenantId: input.institutionId,
      objectType: 'SUBMISSION',
      objectId: sub.id,
      action: isResubmission ? 'SUBMISSION_RESUBMITTED' : 'SUBMISSION_SUBMITTED',
      after: { engineCode: sub.engine_code, moduleCode: sub.module_code, version: nextVersion, answerCount: ansRes.rows.length },
    });

    if (userRow) {
      await sendThreeLevelNotification({
        institutionId: input.institutionId,
        recipientUserId: userRow.id,
        recipientEmail: userRow.email,
        category: 'SUBMISSION_CONFIRMATION',
        title: `Submission Received · ${sub.engine_code} (${sub.module_code})`,
        body: `Your submission for ${sub.engine_code} · Module ${sub.module_code} (v${nextVersion}) has been submitted to ${instRow?.name || 'your Institute'} for approval.`,
        entityType: 'SUBMISSION',
        entityId: sub.id,
        actionUrl: '/mira/workspace',
      }).catch(() => {});

      await notifyInstituteAdminsNewSubmission({
        institutionId: input.institutionId,
        institutionName: instRow?.name || 'Institute',
        submissionId: sub.id,
        submitterName: userRow.name,
        submitterEmail: userRow.email,
        engineCode: sub.engine_code,
        moduleCode: sub.module_code,
        version: nextVersion,
        isResubmission,
      }).catch(() => {});
    }

    return upd.rows[0];
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}

/**
 * Authoritative Institute Review & Approval Transaction:
 * - Blocks self-approval (user cannot approve their own submission).
 * - Blocks cross-institute access.
 * - Requires reason/remarks for REJECT and REQUEST_CORRECTIONS.
 * - Publishes approved data into `approved_records` and `assessment_responses`
 *   atomically ONCE per `(submission_id, version)` inside a transaction.
 */
export async function reviewAndPublishSubmission(input: {
  institutionId: string;
  reviewerId: string;
  reviewerRole: string;
  submissionId: string;
  decision: 'UNDER_REVIEW' | 'APPROVE' | 'REJECT' | 'REQUEST_CORRECTIONS';
  remarks?: string | null;
}) {
  const decision = String(input.decision || '').toUpperCase();
  const remarks = input.remarks ? String(input.remarks).trim() : '';

  if ((decision === 'REJECT' || decision === 'REQUEST_CORRECTIONS') && !remarks) {
    throw Object.assign(
      new Error(
        decision === 'REJECT'
          ? 'A rejection reason is mandatory.'
          : 'Correction remarks are mandatory when requesting changes.',
      ),
      { statusCode: 400, code: 'REMARKS_REQUIRED' },
    );
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const subRes = await client.query(
      `SELECT * FROM submissions WHERE id = $1 FOR UPDATE`,
      [input.submissionId],
    );
    if (subRes.rows.length === 0) {
      await client.query('ROLLBACK');
      throw Object.assign(new Error('Submission not found'), { statusCode: 404, code: 'NOT_FOUND' });
    }

    const sub = subRes.rows[0];
    if (sub.institution_id !== input.institutionId) {
      await client.query('ROLLBACK');
      throw Object.assign(new Error('Forbidden: submission belongs to a different institute.'), {
        statusCode: 403,
        code: 'CROSS_TENANT_FORBIDDEN',
      });
    }

    if (sub.user_id === input.reviewerId) {
      await client.query('ROLLBACK');
      throw Object.assign(new Error('Users cannot approve or adjudicate their own submissions.'), {
        statusCode: 403,
        code: 'SELF_APPROVAL_FORBIDDEN',
      });
    }

    if (sub.status === 'APPROVED') {
      await client.query('ROLLBACK');
      throw Object.assign(new Error('Duplicate approval blocked: this submission is already approved and published.'), {
        statusCode: 409,
        code: 'ALREADY_APPROVED',
      });
    }

    if (decision === 'UNDER_REVIEW') {
      if (!['SUBMITTED', 'RESUBMITTED'].includes(sub.status)) {
        await client.query('ROLLBACK');
        throw Object.assign(new Error(`Cannot transition submission from ${sub.status} to UNDER_REVIEW.`), {
          statusCode: 409,
          code: 'INVALID_STATUS_TRANSITION',
        });
      }
      const upd = await client.query(
        `UPDATE submissions SET status = 'UNDER_REVIEW', reviewed_at = NOW(), reviewed_by = $2, updated_at = NOW() WHERE id = $1 RETURNING *`,
        [sub.id, input.reviewerId],
      );
      await client.query(
        `INSERT INTO approval_history (submission_id, institution_id, submission_version, action, actor_user_id, actor_role, remarks)
         VALUES ($1,$2,$3,'UNDER_REVIEW',$4,$5,$6)`,
        [sub.id, input.institutionId, sub.version, input.reviewerId, input.reviewerRole, remarks || 'Marked Under Review by Institute.'],
      );
      await client.query('COMMIT');
      return { submission: upd.rows[0], publishedCount: 0 };
    }

    if (!['SUBMITTED', 'UNDER_REVIEW', 'RESUBMITTED'].includes(sub.status)) {
      await client.query('ROLLBACK');
      throw Object.assign(new Error(`Submission in status '${sub.status}' must be submitted before review.`), {
        statusCode: 409,
        code: 'INVALID_STATUS_TRANSITION',
      });
    }

    const ansRes = await client.query(
      `SELECT * FROM submission_answers WHERE submission_id = $1 ORDER BY prompt_id ASC`,
      [sub.id],
    );

    let publishedCount = 0;
    let nextStatus: 'APPROVED' | 'REJECTED' | 'CHANGES_REQUESTED' = 'CHANGES_REQUESTED';

    if (decision === 'APPROVE') {
      // Single-publish guard per (submission_id, submission_version)
      const pubCheck = await client.query(
        `SELECT 1 FROM approved_records WHERE submission_id = $1 AND submission_version = $2 LIMIT 1`,
        [sub.id, sub.version],
      );
      if (pubCheck.rows.length > 0) {
        await client.query('ROLLBACK');
        throw Object.assign(new Error('Duplicate publishing blocked for this submission version.'), {
          statusCode: 409,
          code: 'DUPLICATE_PUBLISH_BLOCKED',
        });
      }

      nextStatus = 'APPROVED';
      const upd = await client.query(
        `UPDATE submissions
         SET status = 'APPROVED',
             reviewed_at = NOW(),
             reviewed_by = $2,
             approved_at = NOW(),
             approved_by = $2,
             published_at = NOW(),
             latest_remarks = COALESCE(NULLIF($3, ''), latest_remarks),
             updated_at = NOW()
         WHERE id = $1
         RETURNING *`,
        [sub.id, input.reviewerId, remarks],
      );

      for (const ans of ansRes.rows) {
        await client.query(
          `INSERT INTO approved_records (
             submission_id, submission_version, institution_id, assessment_id, engine_code, module_code,
             prompt_id, submitted_by, approved_by, approved_state, approved_value_json,
             approved_structured_payload_json, approved_notes, approval_remarks, published_at
           )
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,NOW())`,
          [
            sub.id,
            sub.version,
            input.institutionId,
            sub.assessment_id,
            sub.engine_code,
            ans.module_code,
            ans.prompt_id,
            sub.user_id,
            input.reviewerId,
            ans.state,
            JSON.stringify(ans.response_value_json ?? null),
            JSON.stringify(ans.structured_payload_json ?? null),
            ans.notes || null,
            remarks || 'Approved by Institute',
          ],
        );

        if (sub.assessment_id) {
          await client.query(
            `INSERT INTO assessment_responses (
               assessment_id, prompt_id, state, response_value_json, structured_payload_json,
               notes, answered_by, answered_at, approved_submission_id, approved_by, approved_at, updated_at
             )
             VALUES ($1,$2,$3,$4,$5,$6,$7,NOW(),$8,$9,NOW(),NOW())
             ON CONFLICT (assessment_id, prompt_id) DO UPDATE SET
               state = EXCLUDED.state,
               response_value_json = EXCLUDED.response_value_json,
               structured_payload_json = COALESCE(EXCLUDED.structured_payload_json, assessment_responses.structured_payload_json),
               notes = EXCLUDED.notes,
               answered_by = EXCLUDED.answered_by,
               answered_at = NOW(),
               approved_submission_id = EXCLUDED.approved_submission_id,
               approved_by = EXCLUDED.approved_by,
               approved_at = NOW(),
               updated_at = NOW()`,
            [
              sub.assessment_id,
              ans.prompt_id,
              ans.state,
              JSON.stringify(ans.response_value_json ?? null),
              JSON.stringify(ans.structured_payload_json ?? null),
              ans.notes || null,
              sub.user_id,
              sub.id,
              input.reviewerId,
            ],
          );
        }
        publishedCount++;
      }

      await client.query(
        `INSERT INTO approval_history (
           submission_id, institution_id, submission_version, action, actor_user_id, actor_role, remarks, snapshot_answers_json
         )
         VALUES ($1,$2,$3,'APPROVED',$4,$5,$6,$7::jsonb)`,
        [sub.id, input.institutionId, sub.version, input.reviewerId, input.reviewerRole, remarks || 'Approved and published.', JSON.stringify(ansRes.rows)],
      );

      await client.query('COMMIT');

      const submitter = (await query(`SELECT id, name, email FROM users WHERE id = $1`, [sub.user_id])).rows[0];
      await recordAuditEvent({
        actorId: input.reviewerId,
        actorRole: input.reviewerRole,
        tenantId: input.institutionId,
        objectType: 'SUBMISSION',
        objectId: sub.id,
        action: 'SUBMISSION_APPROVED_AND_PUBLISHED',
        reason: remarks || 'Approved',
        after: { version: sub.version, publishedCount, engineCode: sub.engine_code, moduleCode: sub.module_code },
      });

      if (submitter) {
        await sendThreeLevelNotification({
          institutionId: input.institutionId,
          recipientUserId: submitter.id,
          recipientEmail: submitter.email,
          category: 'APPROVAL_CONFIRMATION',
          title: `Approved · ${sub.engine_code} (${sub.module_code})`,
          body: `Your submission (v${sub.version}) for ${sub.engine_code} · Module ${sub.module_code} was APPROVED and published${remarks ? ` (Remarks: ${remarks})` : ''}.`,
          entityType: 'SUBMISSION',
          entityId: sub.id,
          actionUrl: '/mira/workspace',
        }).catch(() => {});
      }

      return { submission: upd.rows[0], publishedCount };
    }

    // REJECT or REQUEST_CORRECTIONS
    nextStatus = decision === 'REJECT' ? 'REJECTED' : 'CHANGES_REQUESTED';
    const upd = await client.query(
      `UPDATE submissions
       SET status = $2,
           reviewed_at = NOW(),
           reviewed_by = $3,
           latest_remarks = $4,
           updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [sub.id, nextStatus, input.reviewerId, remarks],
    );

    await client.query(
      `INSERT INTO approval_history (
         submission_id, institution_id, submission_version, action, actor_user_id, actor_role, remarks, snapshot_answers_json
       )
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8::jsonb)`,
      [sub.id, input.institutionId, sub.version, nextStatus, input.reviewerId, input.reviewerRole, remarks, JSON.stringify(ansRes.rows)],
    );

    await client.query('COMMIT');

    const submitter = (await query(`SELECT id, name, email FROM users WHERE id = $1`, [sub.user_id])).rows[0];
    await recordAuditEvent({
      actorId: input.reviewerId,
      actorRole: input.reviewerRole,
      tenantId: input.institutionId,
      objectType: 'SUBMISSION',
      objectId: sub.id,
      action: decision === 'REJECT' ? 'SUBMISSION_REJECTED' : 'SUBMISSION_CHANGES_REQUESTED',
      reason: remarks,
      after: { version: sub.version, status: nextStatus, engineCode: sub.engine_code, moduleCode: sub.module_code },
    });

    if (submitter) {
      await sendThreeLevelNotification({
        institutionId: input.institutionId,
        recipientUserId: submitter.id,
        recipientEmail: submitter.email,
        category: decision === 'REJECT' ? 'REJECTION_NOTICE' : 'CORRECTION_REQUEST',
        title: `${decision === 'REJECT' ? 'Rejected' : 'Corrections Requested'} · ${sub.engine_code} (${sub.module_code})`,
        body: `Your submission (v${sub.version}) for ${sub.engine_code} · Module ${sub.module_code} was marked ${nextStatus}. Institute Remarks: ${remarks}`,
        entityType: 'SUBMISSION',
        entityId: sub.id,
        actionUrl: '/mira/workspace',
      }).catch(() => {});
    }

    return { submission: upd.rows[0], publishedCount: 0 };
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}
