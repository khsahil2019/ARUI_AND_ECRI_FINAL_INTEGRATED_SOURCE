import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import multer from 'multer';
import { Router } from 'express';
import { query, pool } from '../../db/index.js';
import { authenticate, forbidMiraEmployeeMutation } from '../../middleware/auth.js';
import { createAndDispatchNotification, recordAuditEvent } from './audit.service.js';

const router = Router();
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const UPLOAD_DIR = path.resolve(process.cwd(), 'uploads/evidence');
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 25 * 1024 * 1024 } });

interface AssignmentAccessResult {
  allowed: boolean;
  isOwnerOrConsolidator: boolean;
  isContributor: boolean;
  isInstAdmin: boolean;
  assignment: any;
  contributorRecord: any | null;
}

async function resolveAssignmentAccess(
  assignmentId: string,
  req: any
): Promise<{ ok: true; access: AssignmentAccessResult } | { ok: false; status: number; error: string }> {
  if (!UUID_RE.test(assignmentId)) {
    return { ok: false, status: 404, error: 'Question assignment not found.' };
  }
  const user = req.user;
  const userInstId = user?.viewAs?.institutionId || user?.institutionId;
  if (!userInstId) {
    return { ok: false, status: 403, error: 'INSTITUTION_REQUIRED' };
  }

  const aRes = await query(`SELECT * FROM question_assignments WHERE id = $1`, [assignmentId]);
  if (aRes.rows.length === 0) {
    return { ok: false, status: 404, error: 'Question assignment not found.' };
  }
  const assignment = aRes.rows[0];

  if (assignment.institution_id !== userInstId) {
    return { ok: false, status: 403, error: 'FORBIDDEN: Cross-tenant assignment access denied.' };
  }

  const effectiveRole = String(user?.viewAs?.targetRole || user?.role || '').toUpperCase();
  const isInstAdmin = effectiveRole === 'INSTITUTION_ADMIN' || (user.role === 'SUPER_ADMIN' && !user?.viewAs?.userId);
  const effectiveUserId = user?.viewAs?.userId || user.id;

  const isOwnerOrConsolidator =
    assignment.primary_owner_user_id === effectiveUserId ||
    assignment.consolidation_owner_user_id === effectiveUserId;

  const contribRes = await query(
    `SELECT * FROM question_contributors WHERE assignment_id = $1 AND user_id = $2 LIMIT 1`,
    [assignmentId, effectiveUserId]
  );
  const contributorRecord = contribRes.rows[0] || null;
  const isContributor = Boolean(contributorRecord);

  // SHR-06: Contributor visibility restricted strictly to assigned questions
  if (!isOwnerOrConsolidator && !isContributor && !isInstAdmin) {
    return {
      ok: false,
      status: 403,
      error: 'QUESTION_SCOPE_FORBIDDEN: You do not have assignment scope for this institutional question (SHR-06).',
    };
  }

  return {
    ok: true,
    access: {
      allowed: true,
      isOwnerOrConsolidator,
      isContributor,
      isInstAdmin,
      assignment,
      contributorRecord,
    },
  };
}

function extractComparableValue(payload: any): { scalar: string | null; numeric: number | null } {
  if (!payload || typeof payload !== 'object') return { scalar: null, numeric: null };
  const numCandidate = payload.numericValue ?? payload.count ?? payload.value ?? payload.score;
  const numeric = typeof numCandidate === 'number' && !Number.isNaN(numCandidate)
    ? numCandidate
    : typeof numCandidate === 'string' && numCandidate.trim() !== '' && !Number.isNaN(Number(numCandidate))
      ? Number(numCandidate)
      : null;
  const sel = payload.selectedValue ?? payload.selectedOption ?? payload.answer ?? null;
  const scalar = sel !== null && sel !== undefined && String(sel).trim() !== '' ? String(sel).trim() : null;
  return { scalar, numeric };
}

async function detectAndFlagConflicts(assignmentId: string, institutionId: string, actorId: string) {
  const contribsRes = await query(
    `SELECT qct.*, u.name AS contributor_name, u.email AS contributor_email
     FROM question_contributions qct
     JOIN users u ON u.id = qct.contributor_user_id
     WHERE qct.assignment_id = $1
       AND qct.is_latest = true
       AND qct.is_draft = false
       AND qct.response_state IN ('SUBMITTED','IN_PROGRESS')
     ORDER BY qct.submitted_at ASC`,
    [assignmentId]
  );

  if (contribsRes.rows.length < 2) return null;

  const extracted = contribsRes.rows.map((r: any) => ({
    row: r,
    comp: extractComparableValue(r.structured_values_json),
  }));

  const distinctNums = new Set(
    extracted.map((e) => e.comp.numeric).filter((v): v is number => v !== null)
  );
  const distinctScalars = new Set(
    extracted.map((e) => e.comp.scalar).filter((v): v is string => v !== null)
  );
  const distinctPeriods = new Set(
    extracted
      .map((e) => String(e.row.structured_values_json?.reportingPeriod || '').trim())
      .filter(Boolean)
  );

  const hasConflict = distinctNums.size > 1 || distinctScalars.size > 1 || distinctPeriods.size > 1;
  if (!hasConflict) return null;

  const details = extracted
    .map(
      (e) =>
        `${e.row.contributor_name} (${e.row.response_part}): ${
          e.comp.numeric !== null
            ? `value=${e.comp.numeric}`
            : e.comp.scalar
              ? `choice=${e.comp.scalar}`
              : 'structured input'
        }`
    )
    .join(' vs ');

  const summary = `Conflicting contributor submissions detected — ${details}. Preserved separately without silent overwrite (SHR-09).`;

  await query(
    `UPDATE question_assignments
     SET conflict_flag = true,
         conflict_summary = $2,
         status = 'CLARIFICATION_REQUIRED',
         updated_at = NOW()
     WHERE id = $1`,
    [assignmentId, summary]
  );

  const existingClar = await query(
    `SELECT id FROM clarifications WHERE assignment_id = $1 AND clarification_type = 'CONFLICT' AND status IN ('OPEN','RESPONDED') LIMIT 1`,
    [assignmentId]
  );

  if (existingClar.rows.length === 0) {
    const assignRow = (await query(`SELECT consolidation_owner_user_id, primary_owner_user_id, cycle_id, question_code FROM question_assignments WHERE id = $1`, [assignmentId])).rows[0];
    const recipientId = assignRow?.consolidation_owner_user_id || assignRow?.primary_owner_user_id || actorId;

    await query(
      `INSERT INTO clarifications (
         assignment_id, institution_id, raised_by, recipient_user_id,
         clarification_type, query_text, status, history_json
       )
       VALUES ($1,$2,$3,$4,'CONFLICT',$5,'OPEN',$6)`,
      [
        assignmentId,
        institutionId,
        actorId,
        recipientId,
        summary,
        JSON.stringify([{ actorId, action: 'AUTO_CONFLICT_DETECTED', text: summary, timestamp: new Date().toISOString() }]),
      ]
    );

    if (recipientId) {
      const recUser = (await query(`SELECT id, email FROM users WHERE id = $1`, [recipientId])).rows[0];
      if (recUser) {
        await createAndDispatchNotification({
          institutionId,
          cycleId: assignRow?.cycle_id || null,
          userId: recUser.id,
          recipientEmail: recUser.email,
          eventType: 'CONFLICT_CLARIFICATION_REQUIRED',
          severity: 'CRITICAL',
          title: `Conflict Detected on Question ${assignRow?.question_code || ''}`,
          body: summary,
          actionUrl: `/mira/workspace`,
        });
      }
    }
  }

  return summary;
}

// 1. Role-Owner / Contributor Task Overview (SHR-02 Multi-role unified workspace)
router.get('/overview', authenticate, async (req, res) => {
  const user = req.user!;
  const instId = user.viewAs?.institutionId || user.institutionId;
  const targetUserId = user.viewAs?.userId || user.id;

  if (!instId) {
    return res.status(403).json({ error: 'INSTITUTION_REQUIRED' });
  }

  try {
    const [instRes, rolesRes, cyclesRes, assignmentsRes, clarificationsRes, notificationsRes] = await Promise.all([
      query(`SELECT id, name, institution_code, location FROM institutions WHERE id = $1`, [instId]),
      query(
        `SELECT m.id, m.custom_designation, m.office_department, r.role_key, r.role_title, r.engine_code, r.responsibility_scope
         FROM institution_role_memberships m
         JOIN institutional_roles r ON r.id = m.institutional_role_id
         WHERE m.user_id = $1 AND m.institution_id = $2 AND m.is_active = true
         ORDER BY r.engine_code, r.role_title`,
        [targetUserId, instId]
      ),
      query(`SELECT * FROM mira_assessment_cycles WHERE institution_id = $1 ORDER BY created_at DESC LIMIT 5`, [instId]),
      query(
        `SELECT qa.*,
                qc.id AS contributor_record_id,
                qc.contribution_scope AS my_contribution_scope,
                qc.status AS my_contributor_status,
                qc.due_at AS my_due_at,
                (qa.primary_owner_user_id = $1 OR qa.consolidation_owner_user_id = $1) AS am_i_consolidator,
                EXISTS(SELECT 1 FROM consolidated_responses cr WHERE cr.assignment_id = qa.id AND cr.is_latest = true) AS has_consolidated
         FROM question_assignments qa
         LEFT JOIN question_contributors qc ON qc.assignment_id = qa.id AND qc.user_id = $1
         WHERE qa.institution_id = $2
           AND (
             qa.primary_owner_user_id = $1
             OR qa.consolidation_owner_user_id = $1
             OR qc.user_id IS NOT NULL
           )
         ORDER BY qa.due_at ASC NULLS LAST, qa.engine_code ASC, qa.question_code ASC`,
        [targetUserId, instId]
      ),
      query(
        `SELECT c.*, qa.question_code, qa.engine_code
         FROM clarifications c
         JOIN question_assignments qa ON qa.id = c.assignment_id
         WHERE c.institution_id = $1
           AND c.status IN ('OPEN','RESPONDED')
           AND (
             c.recipient_user_id = $2
             OR qa.primary_owner_user_id = $2
             OR qa.consolidation_owner_user_id = $2
             OR EXISTS(SELECT 1 FROM question_contributors qc WHERE qc.assignment_id = qa.id AND qc.user_id = $2)
           )
         ORDER BY c.created_at DESC`,
        [instId, targetUserId]
      ),
      query(
        `SELECT * FROM mira_notifications WHERE user_id = $1 ORDER BY created_at DESC LIMIT 30`,
        [targetUserId]
      ),
    ]);

    return res.json({
      institution: instRes.rows[0] || null,
      heldRoles: rolesRes.rows,
      activeCycles: cyclesRes.rows,
      tasks: assignmentsRes.rows,
      clarifications: clarificationsRes.rows,
      notifications: notificationsRes.rows,
      viewAs: user.viewAs || null,
    });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to load workspace overview', message: err.message });
  }
});

// 2. Load Question Task Detail (Strict Question-Scope Security SHR-06 + Evidence Reuse Hints)
router.get('/assignments/:id', authenticate, async (req, res) => {
  const assignmentId = String(req.params.id || '');
  const resolved = await resolveAssignmentAccess(assignmentId, req);
  if (!resolved.ok) return res.status(resolved.status).json({ error: resolved.error });

  const { access } = resolved;
  const a = access.assignment;
  const effectiveUserId = req.user!.viewAs?.userId || req.user!.id;

  try {
    const [qMetaRes, respHintRes, myContribRes, contributorsRes, allContribsRes, consRes, evLinksRes, clarificationsRes, reuseHintsRes] = await Promise.all([
      a.question_id
        ? query(`SELECT * FROM questions WHERE id = $1`, [a.question_id])
        : Promise.resolve({ rows: [] as any[] }),
      query(
        `SELECT * FROM mira_responsibility_mappings WHERE engine_code = $1 AND metric_code = $2 LIMIT 1`,
        [a.engine_code, a.metric_code]
      ),
      query(
        `SELECT * FROM question_contributions WHERE assignment_id = $1 AND contributor_user_id = $2 ORDER BY version DESC`,
        [assignmentId, effectiveUserId]
      ),
      query(
        `SELECT qc.*, u.name AS user_name, u.email AS user_email, r.role_title
         FROM question_contributors qc
         JOIN users u ON u.id = qc.user_id
         LEFT JOIN institutional_roles r ON r.id = qc.institutional_role_id
         WHERE qc.assignment_id = $1 ORDER BY qc.created_at ASC`,
        [assignmentId]
      ),
      access.isOwnerOrConsolidator || access.isInstAdmin
        ? query(
            `SELECT qct.*, u.name AS contributor_name, u.email AS contributor_email, r.role_title
             FROM question_contributions qct
             JOIN users u ON u.id = qct.contributor_user_id
             LEFT JOIN institutional_roles r ON r.id = qct.institutional_role_id
             WHERE qct.assignment_id = $1 AND qct.is_latest = true
             ORDER BY qct.submitted_at DESC NULLS LAST`,
            [assignmentId]
          )
        : Promise.resolve({ rows: [] as any[] }),
      query(
        `SELECT cr.*, u.name AS consolidated_by_name
         FROM consolidated_responses cr
         JOIN users u ON u.id = cr.consolidated_by
         WHERE cr.assignment_id = $1 ORDER BY cr.version DESC`,
        [assignmentId]
      ),
      query(
        `SELECT rel.*, ei.title, ei.file_name, ei.mime_type, ei.file_size, ei.file_hash,
                ei.period_covered, ei.source_origin, ei.population_scope, u.name AS uploader_name, u.email AS uploader_email
         FROM response_evidence_links rel
         JOIN evidence_items ei ON ei.id = rel.evidence_id
         JOIN users u ON u.id = rel.uploader_user_id
         WHERE rel.assignment_id = $1
         ORDER BY rel.created_at DESC`,
        [assignmentId]
      ),
      query(
        `SELECT c.*, rb.name AS raised_by_name, ru.name AS recipient_name
         FROM clarifications c
         LEFT JOIN users rb ON rb.id = c.raised_by
         LEFT JOIN users ru ON ru.id = c.recipient_user_id
         WHERE c.assignment_id = $1 ORDER BY c.created_at DESC`,
        [assignmentId]
      ),
      // Valid existing institution evidence that matches metric/engine for safe reuse
      query(
        `SELECT ei.id, ei.title, ei.file_name, ei.period_covered, ei.source_origin, ei.expires_at,
                qa.engine_code AS from_engine, qa.question_code AS from_question
         FROM evidence_items ei
         JOIN response_evidence_links rel ON rel.evidence_id = ei.id
         JOIN question_assignments qa ON qa.id = rel.assignment_id
         WHERE rel.institution_id = $1
           AND rel.is_unavailable_declaration = false
           AND (ei.expires_at IS NULL OR ei.expires_at > NOW())
           AND qa.id <> $2
         ORDER BY ei.created_at DESC LIMIT 20`,
        [a.institution_id, assignmentId]
      ),
    ]);

    return res.json({
      assignment: a,
      questionMeta: qMetaRes.rows[0] || null,
      responsibilityGuidance: respHintRes.rows[0] || null,
      permissions: {
        isOwnerOrConsolidator: access.isOwnerOrConsolidator,
        isContributor: access.isContributor,
        isInstAdmin: access.isInstAdmin,
        myScope: access.contributorRecord?.contribution_scope || null,
      },
      myContributions: myContribRes.rows,
      contributors: contributorsRes.rows,
      allLatestContributions: allContribsRes.rows,
      consolidatedHistory: consRes.rows,
      evidenceLinks: evLinksRes.rows,
      clarifications: clarificationsRes.rows,
      reusableEvidenceCandidates: reuseHintsRes.rows,
    });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to load assignment detail', message: err.message });
  }
});

// 3. Contributor Input: Save Draft OR Attributable Submit OR Unavailable / N/A Request (SHR-07, SHR-09, SHR-10)
router.post('/assignments/:id/contribute', authenticate, forbidMiraEmployeeMutation, async (req, res) => {
  const assignmentId = String(req.params.id || '');
  const resolved = await resolveAssignmentAccess(assignmentId, req);
  if (!resolved.ok) return res.status(resolved.status).json({ error: resolved.error });

  const { access } = resolved;
  const a = access.assignment;
  if (a.is_locked) {
    return res.status(409).json({ error: 'ASSIGNMENT_LOCKED: Question is locked inside closed cycle snapshot.' });
  }

  const {
    action = 'SAVE_DRAFT',
    responsePart,
    structuredValues = {},
    notes,
    declarationText,
    naRationale,
  } = req.body || {};

  const upperAction = String(action).toUpperCase();
  const statusMap: Record<string, string> = {
    SAVE_DRAFT: 'IN_PROGRESS',
    SUBMIT: 'SUBMITTED',
    DECLARE_NOT_AVAILABLE: 'DECLARED_NOT_AVAILABLE',
    DECLARE_NO_FORMAL_DOCUMENT: 'DECLARED_NO_FORMAL_DOCUMENT',
    REQUEST_NA: 'NA_REQUESTED',
  };
  const nextState = statusMap[upperAction];
  if (!nextState) {
    return res.status(400).json({ error: 'Invalid contribution action.' });
  }

  const isFinal = upperAction !== 'SAVE_DRAFT';
  if (isFinal && upperAction !== 'REQUEST_NA' && (!declarationText || String(declarationText).trim().length < 5)) {
    return res.status(400).json({
      error: 'DECLARATION_REQUIRED: Contributor must affirm their own attributable contribution (SHR-10).',
    });
  }
  if (upperAction === 'REQUEST_NA' && (!naRationale || String(naRationale).trim().length < 5)) {
    return res.status(400).json({ error: 'Applicability rationale is required when requesting N/A.' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    let declarationId: string | null = null;
    if (isFinal) {
      const decType =
        upperAction === 'DECLARE_NOT_AVAILABLE' || upperAction === 'DECLARE_NO_FORMAL_DOCUMENT'
          ? 'UNAVAILABLE_INFO'
          : 'CONTRIBUTION';
      const dIns = await client.query(
        `INSERT INTO declarations (institution_id, cycle_id, subject_type, subject_id, declaration_text, actor_user_id, actor_role)
         VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING id`,
        [
          a.institution_id,
          a.cycle_id,
          decType,
          assignmentId,
          (declarationText || naRationale || 'Contributor submission').trim(),
          req.user!.id,
          req.user!.role,
        ]
      );
      declarationId = dIns.rows[0].id;
    }

    const verRes = await client.query(
      `SELECT COALESCE(MAX(version), 0)::int AS max_ver FROM question_contributions WHERE assignment_id = $1 AND contributor_user_id = $2`,
      [assignmentId, req.user!.id]
    );
    const nextVersion = (verRes.rows[0]?.max_ver || 0) + 1;

    await client.query(
      `UPDATE question_contributions SET is_latest = false WHERE assignment_id = $1 AND contributor_user_id = $2`,
      [assignmentId, req.user!.id]
    );

    const contribIns = await client.query(
      `INSERT INTO question_contributions (
         assignment_id, institution_id, contributor_user_id, institutional_role_id,
         response_part, response_state, structured_values_json, notes,
         version, is_latest, is_draft, submitted_at, declaration_id
       )
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,true,$10,$11,$12)
       RETURNING *`,
      [
        assignmentId,
        a.institution_id,
        req.user!.id,
        access.contributorRecord?.institutional_role_id || a.primary_role_id || null,
        responsePart || access.contributorRecord?.contribution_scope || 'Assigned Responsibility Part',
        nextState,
        JSON.stringify(structuredValues || {}),
        notes || naRationale || null,
        nextVersion,
        !isFinal,
        isFinal ? new Date().toISOString() : null,
        declarationId,
      ]
    );

    if (access.contributorRecord) {
      await client.query(
        `UPDATE question_contributors
         SET status = $2,
             last_saved_at = NOW(),
             submitted_at = CASE WHEN $3 = true THEN NOW() ELSE submitted_at END,
             updated_at = NOW()
         WHERE id = $1`,
        [access.contributorRecord.id, nextState, isFinal]
      );
    }

    // Update assignment status unless single-owner already submitted consolidated directly
    if (a.collaboration_mode === 'SINGLE_OWNER' && access.isOwnerOrConsolidator) {
      await client.query(
        `UPDATE question_assignments
         SET status = $2,
             na_request_rationale = COALESCE($3, na_request_rationale),
             updated_at = NOW()
         WHERE id = $1`,
        [assignmentId, nextState, upperAction === 'REQUEST_NA' ? naRationale : null]
      );
      if (isFinal && upperAction === 'SUBMIT') {
        await client.query(`UPDATE consolidated_responses SET is_latest = false WHERE assignment_id = $1`, [assignmentId]);
        const cVerRes = await client.query(`SELECT COALESCE(MAX(version), 0)::int AS max_ver FROM consolidated_responses WHERE assignment_id = $1`, [assignmentId]);
        await client.query(
          `INSERT INTO consolidated_responses (
             assignment_id, institution_id, consolidated_by, response_state,
             response_payload_json, coordination_notes, contributor_ids_json, version, is_latest, declaration_id
           )
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,true,$9)`,
          [
            assignmentId,
            a.institution_id,
            req.user!.id,
            nextState,
            JSON.stringify(structuredValues || {}),
            notes || 'Single-owner submission',
            JSON.stringify([req.user!.id]),
            (cVerRes.rows[0]?.max_ver || 0) + 1,
            declarationId,
          ]
        );
        if (a.assessment_id) {
          await client.query(
            `INSERT INTO assessment_responses (assessment_id, prompt_id, state, response_value_json, structured_payload_json, notes, answered_by, answered_at)
             VALUES ($1,$2,'answered',$3,$4,$5,$6,NOW())
             ON CONFLICT (assessment_id, prompt_id) DO UPDATE SET
               state = 'answered', response_value_json = EXCLUDED.response_value_json,
               structured_payload_json = EXCLUDED.structured_payload_json, notes = EXCLUDED.notes,
               answered_by = EXCLUDED.answered_by, answered_at = NOW(), updated_at = NOW()`,
            [a.assessment_id, a.question_code.replace(/^(ARII|ECRI|IIRA)-/, ''), JSON.stringify(structuredValues?.selectedValue || structuredValues), JSON.stringify(structuredValues || {}), notes || null, req.user!.id]
          );
        }
      }
    } else if (!['CLARIFICATION_REQUIRED', 'NA_APPROVED'].includes(a.status)) {
      await client.query(
        `UPDATE question_assignments SET status = 'IN_PROGRESS', updated_at = NOW() WHERE id = $1`,
        [assignmentId]
      );
    }

    await client.query('COMMIT');

    // Run automated conflict detector across contributors when final contribution arrives
    let detectedConflict: string | null = null;
    if (isFinal) {
      detectedConflict = await detectAndFlagConflicts(assignmentId, a.institution_id, req.user!.id);
    }

    await recordAuditEvent({
      actorId: req.user!.id,
      actorRole: req.user!.role,
      tenantId: a.institution_id,
      objectType: 'QUESTION_CONTRIBUTION',
      objectId: contribIns.rows[0].id,
      action: isFinal ? `CONTRIBUTION_${nextState}` : 'CONTRIBUTION_DRAFT_SAVED',
      after: { assignmentId, version: nextVersion, detectedConflict },
    });

    return res.json({
      contribution: contribIns.rows[0],
      declarationId,
      detectedConflict,
    });
  } catch (err: any) {
    await client.query('ROLLBACK').catch(() => {});
    return res.status(500).json({ error: 'Failed to save contribution', message: err.message });
  } finally {
    client.release();
  }
});

// 4. Primary Response Owner / Consolidator Final Consolidation (SHR-05, SHR-09, SHR-10)
router.post('/assignments/:id/consolidate', authenticate, forbidMiraEmployeeMutation, async (req, res) => {
  const assignmentId = String(req.params.id || '');
  const resolved = await resolveAssignmentAccess(assignmentId, req);
  if (!resolved.ok) return res.status(resolved.status).json({ error: resolved.error });

  const { access } = resolved;
  const a = access.assignment;
  if (!access.isOwnerOrConsolidator && !access.isInstAdmin) {
    return res.status(403).json({
      error: 'CONSOLIDATION_OWNER_REQUIRED',
      message: 'Only the nominated primary/consolidation owner (or Institutional Admin) may consolidate responses.',
    });
  }
  if (a.is_locked) {
    return res.status(409).json({ error: 'ASSIGNMENT_LOCKED: Question is locked inside closed cycle snapshot.' });
  }

  const { responsePayload = {}, coordinationNotes, conflictResolutionNotes, declarationText, responseState = 'SUBMITTED' } = req.body || {};
  if (!declarationText || String(declarationText).trim().length < 8) {
    return res.status(400).json({ error: 'Consolidation coordination declaration text is required (SHR-10).' });
  }

  try {
    if (a.conflict_flag && (!conflictResolutionNotes || String(conflictResolutionNotes).trim().length < 5)) {
      return res.status(409).json({
        error: 'CONFLICT_RESOLUTION_REQUIRED',
        message: 'Conflicting contributor inputs exist. Provide explicit conflictResolutionNotes documenting how the conflict was reconciled before consolidation (SHR-09).',
        conflictSummary: a.conflict_summary,
      });
    }

    const contribsRes = await query(
      `SELECT DISTINCT contributor_user_id FROM question_contributions WHERE assignment_id = $1 AND is_latest = true`,
      [assignmentId]
    );
    const contributorIds = contribsRes.rows.map((r: any) => r.contributor_user_id);

    const declIns = await query(
      `INSERT INTO declarations (institution_id, cycle_id, subject_type, subject_id, declaration_text, actor_user_id, actor_role)
       VALUES ($1,$2,'CONSOLIDATION',$3,$4,$5,$6) RETURNING id`,
      [a.institution_id, a.cycle_id, assignmentId, declarationText.trim(), req.user!.id, req.user!.role]
    );

    const verRes = await query(`SELECT COALESCE(MAX(version), 0)::int AS max_ver FROM consolidated_responses WHERE assignment_id = $1`, [assignmentId]);
    const nextVer = (verRes.rows[0]?.max_ver || 0) + 1;

    await query(`UPDATE consolidated_responses SET is_latest = false WHERE assignment_id = $1`, [assignmentId]);
    const consIns = await query(
      `INSERT INTO consolidated_responses (
         assignment_id, institution_id, consolidated_by, response_state,
         response_payload_json, coordination_notes, conflict_resolution_notes,
         contributor_ids_json, version, is_latest, declaration_id
       )
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,true,$10)
       RETURNING *`,
      [
        assignmentId,
        a.institution_id,
        req.user!.id,
        responseState,
        JSON.stringify(responsePayload),
        coordinationNotes || null,
        conflictResolutionNotes || null,
        JSON.stringify(contributorIds),
        nextVer,
        declIns.rows[0].id,
      ]
    );

    await query(
      `UPDATE question_assignments
       SET status = $2, conflict_flag = false, updated_at = NOW()
       WHERE id = $1`,
      [assignmentId, responseState]
    );

    if (conflictResolutionNotes) {
      await query(
        `UPDATE clarifications
         SET status = 'RESOLVED', response_text = $2, resolved_by = $3, resolved_at = NOW(), updated_at = NOW()
         WHERE assignment_id = $1 AND status IN ('OPEN','RESPONDED')`,
        [assignmentId, conflictResolutionNotes, req.user!.id]
      );
    }

    // Propagate single consolidated answer to legacy underlying engine table without losing contributor attribution
    if (a.assessment_id) {
      await query(
        `INSERT INTO assessment_responses (assessment_id, prompt_id, state, response_value_json, structured_payload_json, notes, answered_by, answered_at)
         VALUES ($1,$2,'answered',$3,$4,$5,$6,NOW())
         ON CONFLICT (assessment_id, prompt_id) DO UPDATE SET
           state = 'answered', response_value_json = EXCLUDED.response_value_json,
           structured_payload_json = EXCLUDED.structured_payload_json, notes = EXCLUDED.notes,
           answered_by = EXCLUDED.answered_by, answered_at = NOW(), updated_at = NOW()`,
        [a.assessment_id, a.question_code.replace(/^(ARII|ECRI|IIRA)-/, ''), JSON.stringify(responsePayload?.selectedValue || responsePayload), JSON.stringify(responsePayload), coordinationNotes || null, req.user!.id]
      );
    }

    await recordAuditEvent({
      actorId: req.user!.id,
      actorRole: req.user!.role,
      tenantId: a.institution_id,
      objectType: 'CONSOLIDATED_RESPONSE',
      objectId: consIns.rows[0].id,
      action: 'RESPONSE_CONSOLIDATED',
      after: { assignmentId, version: nextVer, attributedContributors: contributorIds },
    });

    return res.json({ consolidatedResponse: consIns.rows[0] });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to consolidate question response', message: err.message });
  }
});

// 5. Upload or Reuse Evidence with Uploader & Period Provenance (SHR-08; non-evidence declarations give 0 coverage)
router.post('/assignments/:id/evidence', authenticate, forbidMiraEmployeeMutation, upload.single('file'), async (req, res) => {
  const assignmentId = String(req.params.id || '');
  const resolved = await resolveAssignmentAccess(assignmentId, req);
  if (!resolved.ok) return res.status(resolved.status).json({ error: resolved.error });

  const { access } = resolved;
  const a = access.assignment;
  if (a.is_locked) return res.status(409).json({ error: 'ASSIGNMENT_LOCKED' });

  const { existingEvidenceId, title, periodCovered, sourceOrigin, populationScope, reuseBasis, relevanceNote, expiresAt } = req.body || {};

  try {
    let evidenceId = existingEvidenceId ? String(existingEvidenceId) : '';

    if (req.file) {
      const fileHash = crypto.createHash('sha256').update(req.file.buffer).digest('hex');
      const safeName = `${Date.now()}-${path.basename(req.file.originalname).replace(/[^a-zA-Z0-9._-]/g, '_')}`;
      const absPath = path.join(UPLOAD_DIR, safeName);
      fs.writeFileSync(absPath, req.file.buffer);

      // Ensure an assessment_id anchor exists in DB
      let anchorAssessmentId = a.assessment_id;
      if (!anchorAssessmentId) {
        const anyA = await query(`SELECT id FROM assessments WHERE institution_id = $1 LIMIT 1`, [a.institution_id]);
        anchorAssessmentId = anyA.rows[0]?.id;
      }
      if (!anchorAssessmentId) {
        return res.status(400).json({ error: 'No assessment container exists for file storage.' });
      }

      const evIns = await query(
        `INSERT INTO evidence_items (
           assessment_id, title, file_name, file_path, file_size, mime_type, file_hash,
           evidence_level, status, period_covered, source_origin, population_scope,
           expires_at, uploader_id
         )
         VALUES ($1,$2,$3,$4,$5,$6,$7,'E2','SUBMITTED',$8,$9,$10,$11,$12)
         RETURNING id`,
        [
          anchorAssessmentId,
          (title || req.file.originalname).trim(),
          req.file.originalname,
          absPath,
          req.file.size,
          req.file.mimetype || 'application/octet-stream',
          fileHash,
          periodCovered || '2026-2027',
          sourceOrigin || 'Departmental Primary Record',
          populationScope || 'Institution-wide',
          expiresAt ? new Date(expiresAt).toISOString() : null,
          req.user!.id,
        ]
      );
      evidenceId = evIns.rows[0].id;
    } else if (!UUID_RE.test(evidenceId)) {
      return res.status(400).json({ error: 'Either a file upload or a valid existingEvidenceId for approved reuse is required.' });
    } else {
      // Cross-tenant security check on reused evidence
      const evCheck = await query(
        `SELECT ei.id, asm.institution_id FROM evidence_items ei JOIN assessments asm ON asm.id = ei.assessment_id WHERE ei.id = $1`,
        [evidenceId]
      );
      if (evCheck.rows.length === 0 || evCheck.rows[0].institution_id !== a.institution_id) {
        return res.status(403).json({ error: 'FORBIDDEN: Reused evidence must belong to this institution.' });
      }
    }

    const linkIns = await query(
      `INSERT INTO response_evidence_links (
         institution_id, assignment_id, evidence_id, uploader_user_id,
         relevance_note, reporting_period, reuse_basis, is_unavailable_declaration
       )
       VALUES ($1,$2,$3,$4,$5,$6,$7,false)
       RETURNING *`,
      [
        a.institution_id,
        assignmentId,
        evidenceId,
        req.user!.id,
        relevanceNote || null,
        periodCovered || '2026-2027',
        reuseBasis || (existingEvidenceId ? 'Cross-engine/quarter approved provenance reuse' : 'Direct upload'),
      ]
    );

    const covRes = await query(
      `SELECT COUNT(*)::int AS cnt FROM response_evidence_links WHERE assignment_id = $1 AND is_unavailable_declaration = false`,
      [assignmentId]
    );
    await query(
      `UPDATE question_assignments SET evidence_coverage_count = $2, updated_at = NOW() WHERE id = $1`,
      [assignmentId, covRes.rows[0].cnt]
    );

    await recordAuditEvent({
      actorId: req.user!.id,
      actorRole: req.user!.role,
      tenantId: a.institution_id,
      objectType: 'EVIDENCE_LINK',
      objectId: linkIns.rows[0].id,
      action: existingEvidenceId ? 'EVIDENCE_REUSED' : 'EVIDENCE_UPLOADED',
      after: { assignmentId, evidenceId, periodCovered, sourceOrigin },
    });

    return res.status(201).json({ link: linkIns.rows[0], evidenceCoverageCount: covRes.rows[0].cnt });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to attach evidence', message: err.message });
  }
});

// 6. Clarification Loop & History (SHR-09)
router.post('/assignments/:id/clarifications', authenticate, forbidMiraEmployeeMutation, async (req, res) => {
  const assignmentId = String(req.params.id || '');
  const resolved = await resolveAssignmentAccess(assignmentId, req);
  if (!resolved.ok) return res.status(resolved.status).json({ error: resolved.error });

  const { access } = resolved;
  const a = access.assignment;
  const { recipientUserId, queryText, clarificationType = 'AMBIGUITY' } = req.body || {};
  if (!queryText || String(queryText).trim().length < 5) {
    return res.status(400).json({ error: 'Clarification queryText is required.' });
  }

  try {
    const recId = recipientUserId && UUID_RE.test(recipientUserId) ? recipientUserId : a.primary_owner_user_id;
    const hist = [{ actorId: req.user!.id, action: 'OPENED', text: queryText.trim(), timestamp: new Date().toISOString() }];
    const ins = await query(
      `INSERT INTO clarifications (
         assignment_id, institution_id, raised_by, recipient_user_id,
         clarification_type, query_text, status, history_json
       )
       VALUES ($1,$2,$3,$4,$5,$6,'OPEN',$7)
       RETURNING *`,
      [assignmentId, a.institution_id, req.user!.id, recId || null, clarificationType, queryText.trim(), JSON.stringify(hist)]
    );

    await query(`UPDATE question_assignments SET status = 'CLARIFICATION_REQUIRED', updated_at = NOW() WHERE id = $1`, [assignmentId]);

    if (recId) {
      const recUser = (await query(`SELECT id, email FROM users WHERE id = $1`, [recId])).rows[0];
      if (recUser) {
        await createAndDispatchNotification({
          institutionId: a.institution_id,
          cycleId: a.cycle_id,
          userId: recUser.id,
          recipientEmail: recUser.email,
          eventType: 'CLARIFICATION_REQUESTED',
          severity: 'ACTION_REQUIRED',
          title: `Clarification Requested (${a.question_code})`,
          body: queryText.trim(),
          actionUrl: '/mira/workspace',
        });
      }
    }

    return res.status(201).json({ clarification: ins.rows[0] });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to raise clarification', message: err.message });
  }
});

router.post('/clarifications/:cid/respond', authenticate, forbidMiraEmployeeMutation, async (req, res) => {
  const cid = String(req.params.cid || '');
  const { responseText, resolveNow = false } = req.body || {};
  if (!UUID_RE.test(cid)) return res.status(404).json({ error: 'Clarification not found' });
  if (!responseText || String(responseText).trim().length < 3) {
    return res.status(400).json({ error: 'Clarification responseText is required.' });
  }

  try {
    const cRes = await query(`SELECT * FROM clarifications WHERE id = $1`, [cid]);
    if (cRes.rows.length === 0) return res.status(404).json({ error: 'Clarification not found' });
    const cRow = cRes.rows[0];

    const resolved = await resolveAssignmentAccess(cRow.assignment_id, req);
    if (!resolved.ok) return res.status(resolved.status).json({ error: resolved.error });

    const history = Array.isArray(cRow.history_json) ? [...cRow.history_json] : [];
    history.push({
      actorId: req.user!.id,
      actorName: req.user!.name,
      action: resolveNow ? 'RESOLVED' : 'RESPONDED',
      text: responseText.trim(),
      timestamp: new Date().toISOString(),
    });

    const nextStatus = resolveNow ? 'RESOLVED' : 'RESPONDED';
    const upd = await query(
      `UPDATE clarifications
       SET response_text = $2,
           status = $3,
           responded_by = $4,
           responded_at = NOW(),
           resolved_by = CASE WHEN $5 = true THEN $4 ELSE resolved_by END,
           resolved_at = CASE WHEN $5 = true THEN NOW() ELSE resolved_at END,
           history_json = $6,
           updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [cid, responseText.trim(), nextStatus, req.user!.id, Boolean(resolveNow), JSON.stringify(history)]
    );

    if (resolveNow) {
      await query(
        `UPDATE question_assignments SET status = 'IN_PROGRESS', conflict_flag = false, updated_at = NOW() WHERE id = $1 AND status = 'CLARIFICATION_REQUIRED'`,
        [cRow.assignment_id]
      );
    }

    await recordAuditEvent({
      actorId: req.user!.id,
      actorRole: req.user!.role,
      tenantId: cRow.institution_id,
      objectType: 'CLARIFICATION',
      objectId: cid,
      action: `CLARIFICATION_${nextStatus}`,
      after: { responseText: responseText.trim() },
    });

    return res.json({ clarification: upd.rows[0] });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to respond to clarification', message: err.message });
  }
});

// Mark notifications read
router.post('/notifications/:nid/read', authenticate, async (req, res) => {
  const nid = String(req.params.nid || '');
  if (!UUID_RE.test(nid)) return res.status(404).json({ error: 'Notification not found' });
  await query(`UPDATE mira_notifications SET read_at = NOW() WHERE id = $1 AND user_id = $2`, [nid, req.user!.id]);
  return res.json({ success: true });
});

export default router;
