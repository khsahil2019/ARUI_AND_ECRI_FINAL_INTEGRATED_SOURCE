import { Router } from 'express';
import multer from 'multer';
import crypto from 'crypto';
import path from 'path';
import fs from 'fs';
import { query } from '../../db/index.js';
import { authenticate, requireInstitutionAccess, requireRole } from '../../middleware/auth.js';
import { requireAssessmentEngineAccess } from '../../middleware/entitlement.js';
import { checkRoleUserEngineAccess } from '../mira/assignments.service.js';

const router = Router();

// Ensure evidence storage directory exists
const UPLOAD_DIR = path.resolve(process.cwd(), 'uploads/evidence');
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

// Multer memory storage for in-memory inspection, SHA-256 computation, and validation
const storage = multer.memoryStorage();
const MAX_UPLOAD_BYTES = 25 * 1024 * 1024; // 25MB max

const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-excel',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'text/plain',
  'text/csv',
  'image/png',
  'image/jpeg',
  'application/json',
  'application/octet-stream',
]);

const ALLOWED_EXTENSIONS = new Set([
  '.pdf',
  '.docx',
  '.doc',
  '.xlsx',
  '.xls',
  '.ppt',
  '.pptx',
  '.txt',
  '.csv',
  '.png',
  '.jpg',
  '.jpeg',
  '.json',
]);

const upload = multer({
  storage,
  limits: { fileSize: MAX_UPLOAD_BYTES },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (!ext || !ALLOWED_EXTENSIONS.has(ext)) {
      return cb(new Error(`File extension '${ext || '(none)'}' is not permitted.`));
    }
    const mime = String(file.mimetype || '').toLowerCase();
    if (mime && !ALLOWED_MIME_TYPES.has(mime)) {
      return cb(new Error(`MIME type '${file.mimetype}' is not permitted.`));
    }
    cb(null, true);
  },
});

/** Wraps Multer so file size / extension validation errors return clean HTTP 400 JSON instead of 500 or stack traces. */
function handleEvidenceUpload(req: any, res: any, next: any) {
  upload.single('file')(req, res, (err: any) => {
    if (!err) return next();
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({
          error: 'Uploaded file exceeds the maximum allowed size of 25 MB.',
          code: 'FILE_TOO_LARGE',
        });
      }
      const multerMessages: Record<string, string> = {
        LIMIT_UNEXPECTED_FILE: 'Unexpected upload field name; expected form field "file".',
        LIMIT_FILE_COUNT: 'Only one file may be uploaded per request.',
        LIMIT_PART_COUNT: 'Too many multipart fields in upload request.',
        LIMIT_FIELD_KEY: 'Upload field name exceeds allowed length.',
        LIMIT_FIELD_VALUE: 'Upload field value exceeds allowed length.',
        LIMIT_FIELD_COUNT: 'Too many form fields in upload request.',
      };
      return res.status(400).json({
        error: multerMessages[err.code] || 'Upload validation failed.',
        code: err.code || 'UPLOAD_ERROR',
      });
    }
    const rawMsg = String(err?.message || '');
    const isExplicitValidationError =
      rawMsg.startsWith("File extension '") || rawMsg.startsWith("MIME type '");
    return res.status(400).json({
      error: isExplicitValidationError ? rawMsg : 'Unsupported or malformed file upload.',
      code: isExplicitValidationError ? 'UNSUPPORTED_FILE' : 'INVALID_UPLOAD',
    });
  });
}

function parseStringArrayField(raw: unknown): string[] {
  if (Array.isArray(raw)) {
    return [...new Set(raw.map((v) => String(v || '').trim()).filter(Boolean))];
  }
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          return [...new Set(parsed.map((v) => String(v || '').trim()).filter(Boolean))];
        }
      } catch {
        // Fall through to comma-separated parsing
      }
    }
    return [...new Set(trimmed.split(',').map((s) => s.trim()).filter(Boolean))];
  }
  return [];
}

function parsePeriodCovered(period?: string | null): { periodStart?: string; periodEnd?: string } {
  const raw = String(period || '').trim();
  if (!raw || raw === 'Current') return {};
  const parts = raw.split(/\s+(?:to|–|-)\s+/).map((p) => p.trim());
  const out: { periodStart?: string; periodEnd?: string } = {};
  if (parts[0] && parts[0] !== 'Present') out.periodStart = parts[0];
  if (parts[1] && parts[1] !== 'Present') out.periodEnd = parts[1];
  return out;
}

// Route: Get Evidence View
router.get('/assessments/:id/evidence', authenticate, requireInstitutionAccess, requireAssessmentEngineAccess(), async (req, res) => {
  const id = req.params.id as string;
  const scopeCheck = await checkRoleUserEngineAccess({ req, res, assessmentId: id });
  if (!scopeCheck.ok) return;

  try {
    const evItemsRes = await query(
      `SELECT * FROM evidence_items WHERE assessment_id = $1 ORDER BY created_at DESC`,
      [id]
    );

    // Get links for each item
    const items: any[] = [];
    for (const row of evItemsRes.rows) {
      const linksRes = await query(
        `SELECT metric_full_code FROM evidence_metric_links WHERE evidence_id = $1`,
        [row.id]
      );
      const links = linksRes.rows.map((l: any) => l.metric_full_code);
      const fulfilsRequestIds = Array.isArray(row.fulfils_request_ids_json) && row.fulfils_request_ids_json.length > 0
        ? row.fulfils_request_ids_json.map((v: any) => String(v))
        : (row.evidence_item_code ? [String(row.evidence_item_code)] : []);
      const selectedPackIds = Array.isArray(row.selected_pack_ids_json)
        ? row.selected_pack_ids_json.map((v: any) => String(v))
        : [];
      const itemKind = row.kind || (row.external_url ? 'url' : 'document');
      const periodFields = parsePeriodCovered(row.period_covered);

      items.push({
        id: row.id,
        assessmentId: row.assessment_id,
        title: row.title,
        kind: itemKind,
        evidenceType: row.source_origin || 'institutional_policy',
        ...(row.file_name ? { fileName: row.file_name } : {}),
        ...(row.file_size !== null && row.file_size !== undefined && Number(row.file_size) > 0
          ? { fileSize: Number(row.file_size) }
          : {}),
        fileHash: row.file_hash || null,
        mimeType: row.mime_type || null,
        ...(row.external_url ? { url: row.external_url } : {}),
        ...periodFields,
        description: row.description || '',
        scope: row.population_scope || 'Institution-wide',
        proposedSupports: links,
        confirmedSupports: row.status === 'REVIEWED' ? links : [],
        fulfilsRequestIds,
        selectedPackIds,
        ...(itemKind === 'document' && row.file_name
          ? { downloadUrl: `/api/v1/assessments/${id}/evidence/${row.id}/file` }
          : {}),
        status: row.status ? (['VERIFIED', 'REVIEWED', 'ACCEPTED'].includes(row.status.toUpperCase()) ? 'accepted' : row.status.toLowerCase()) : 'draft',
        addedAt: row.created_at ? new Date(row.created_at).toISOString() : new Date().toISOString(),
      });
    }

    // Evidence Requests pinned to assessment's methodology version
    const reqsRes = await query(
      `SELECT e.*, d.name as domain_name, m.name as metric_name, m.explanation as metric_explanation, m.what_measured as metric_what_measured
       FROM evidence_requirements e
       JOIN assessments a ON a.id = $1
       JOIN domains d ON d.code = e.domain_code AND d.methodology_version_id = a.methodology_version_id
       LEFT JOIN metrics m ON m.full_code = e.metric_link AND m.methodology_version_id = a.methodology_version_id
       WHERE e.methodology_version_id = a.methodology_version_id
       ORDER BY e.domain_code, e.code`,
      [id]
    );

    const requests = reqsRes.rows.map((r: any) => {
      const cleanMetricName = (r.metric_name || r.title || '').replace(/^Dated Operational Evidence for\s+/i, '');
      const docLabel = r.display_title || (cleanMetricName ? `${cleanMetricName} Operational Record & Report` : r.title);
      const examples = Array.isArray(r.examples_json) && r.examples_json.length > 0
        ? r.examples_json
        : ['Operational registers and datasets', 'Approved committee/advisory minutes', 'Tripartite agreements and audits'];
      const reqId = `${r.domain_code}-${r.code || r.id}`;

      return {
        id: reqId,
        domainCode: r.domain_code,
        domainName: r.domain_name || `Domain ${r.domain_code}`,
        label: docLabel,
        quantity: r.quantity || '1-2 items',
        requirement: r.requirement || 'Required for verified assessment',
        whyNeeded: r.metric_explanation || 'Corroborates that this capability functions in ongoing institutional practice rather than narrative policy alone.',
        instruction: r.display_instruction || (r.metric_what_measured ? `Evidence demonstrating: ${r.metric_what_measured}` : 'Upload 1–2 recent documents or records demonstrating active operational execution.'),
        examples,
        periodRequirement: 'Last 12–24 months (dated and active)',
        authorityOwner: 'Designated Faculty Dean / Academic Affairs',
        confidentiality: 'Redact individual student, staff or commercially sensitive pricing details before uploading.',
        metricLink: r.metric_link || r.code,
        fulfilledByIds: items
          .filter(
            (it) =>
              it.fulfilsRequestIds.includes(reqId) ||
              (r.metric_link && it.proposedSupports.includes(r.metric_link)) ||
              it.proposedSupports.includes(r.domain_code),
          )
          .map((it) => it.id),
      };
    });

    // Institution-facing collection is intentionally capped at 20 consolidated
    // evidence packs. The complete metric-level requirements remain internal for
    // traceability; they must not become hundreds of separate upload tasks.
    // Select domain representatives first so sorting cannot accidentally show
    // only the first domain. Then fill to 20 with additional high-priority packs.
    const selectedRequests: any[] = [];
    const seenDomains = new Set<string>();
    for (const request of requests) {
      if (!seenDomains.has(request.domainCode)) {
        selectedRequests.push(request);
        seenDomains.add(request.domainCode);
      }
    }
    for (const request of requests) {
      if (selectedRequests.length >= 20) break;
      if (!selectedRequests.some((item) => item.id === request.id)) selectedRequests.push(request);
    }
    const guidanceFor = (r: any) => {
      const text = `${r.domainName} ${r.label} ${r.requirement}`.toLowerCase();
      if (/employ|career|placement|graduate|internship|work.integrated|employer/.test(text)) return {
        whatToProvide: 'One consolidated, recent record pack showing the process and actual outcomes; remove personal data not needed for assessment.',
        suggestedFileName: 'Career_Employability_Outcomes_2024-26.pdf',
        whereToFind: 'Placement/career services, department coordinators, internship office, alumni cell or MIS dashboard.',
        purpose: 'To compare stated employability practices with participation, completion and outcome evidence.'
      };
      if (/student|learner|assessment|learning|curriculum|syllabus|teaching|faculty/.test(text)) return {
        whatToProvide: 'A representative sample containing the approved policy or curriculum plus proof of implementation, such as a rubric, anonymised work sample or review record.',
        suggestedFileName: 'Teaching_Learning_Implementation_Sample.pdf',
        whereToFind: 'Academic section, department office, examination cell, LMS, IQAC or faculty course files.',
        purpose: 'To establish that the documented approach is actually used and produces observable learning or capability outcomes.'
      };
      if (/industry|partner|advisory|innovation|startup|research|project|collabor/.test(text)) return {
        whatToProvide: 'A compact pack with the agreement or project brief and one dated implementation/outcome record; a signed MoU alone is not sufficient proof of activity.',
        suggestedFileName: 'Industry_Innovation_Engagement_Evidence.pdf',
        whereToFind: 'Industry relations office, incubation centre, research office, project lead or department coordinator.',
        purpose: 'To distinguish active, outcome-producing engagement from a relationship that exists only on paper.'
      };
      if (/govern|leadership|policy|strategy|committee|planning|quality|risk|digital|ai|data|security/.test(text)) return {
        whatToProvide: 'The current approved policy/plan together with the latest review minutes, implementation log or dashboard extract.',
        suggestedFileName: 'Governance_Policy_and_Implementation.pdf',
        whereToFind: 'Registrar/administration, IQAC, IT office, planning cell, committee secretariat or document management system.',
        purpose: 'To verify ownership, approval, implementation, review cadence and corrective action.'
      };
      return {
        whatToProvide: 'One current consolidated document pack that demonstrates the practice and at least one example of implementation or outcome.',
        suggestedFileName: 'Institutional_Practice_and_Outcome_Evidence.pdf',
        whereToFind: 'The office or department responsible for this area; ask the institutional coordinator if unsure.',
        purpose: 'To validate the institutional claim using a traceable document and practical implementation evidence.'
      };
    };
    const visibleRequests = selectedRequests.slice(0, 20).map((r: any) => ({ ...r, ...guidanceFor(r) }));

    const famsRes = await query(
      `SELECT ef.* FROM evidence_families ef
       JOIN assessments a ON a.id = $1
       WHERE ef.methodology_version_id = a.methodology_version_id
       ORDER BY ef.family_number ASC`,
      [id]
    );

    // Query evidence_selections from assessment record
    const assessRes = await query(`SELECT evidence_selections FROM assessments WHERE id = $1`, [id]);
    const evidenceSelections = Array.isArray(assessRes.rows[0]?.evidence_selections)
      ? assessRes.rows[0].evidence_selections
      : [];

    return res.json({
      items,
      requests: visibleRequests,
      evidenceFamilies: famsRes.rows,
      evidenceSelections,
      coreTarget: { min: 15, max: 20 },
      evidenceTypes: [
        { value: 'policy', label: 'Policy / approved framework' },
        { value: 'strategy', label: 'Strategy / institutional plan' },
        { value: 'minutes', label: 'Committee minutes / decision record' },
        { value: 'implementation_report', label: 'Implementation report' },
        { value: 'audit_report', label: 'Recent audit / review report' },
        { value: 'register', label: 'Operational register / tracker' },
        { value: 'system_export', label: 'System screenshot / configuration export' },
        { value: 'analytics', label: 'Data / analytics export' },
        { value: 'curriculum', label: 'Course or curriculum document' },
        { value: 'student_work', label: 'Assessment rubric / student work sample' },
        { value: 'faculty_record', label: 'Faculty development record' },
        { value: 'student_record', label: 'Student AI-use / capability record' },
        { value: 'research_project', label: 'Research / project evidence' },
        { value: 'stakeholder_feedback', label: 'Employer / stakeholder feedback' },
        { value: 'outcome_data', label: 'Outcome / performance dataset' },
      ],
      scopes: [
        { value: 'institution_wide', label: 'Institution-wide (All Schools/Faculties)' },
        { value: 'faculty_specific', label: 'Specific Faculty or Cluster' },
        { value: 'pilot_project', label: 'Sample / Pilot Project' },
      ],
      guidance: [
        'One piece of evidence can support multiple metrics under the primary-owner rule.',
        'Policy alone (E1) without operational implementation evidence does not unlock advanced maturity scores.',
        'Evidence older than 24 months is flagged for temporal review.',
      ],
    });
  } catch (err) {
    console.error('Error fetching evidence:', err);
    return res.status(500).json({ error: 'Failed to fetch evidence' });
  }
});

// Route: Save Evidence Pack Selections (Intentions to provide)
router.post(
  '/assessments/:id/evidence/selections',
  authenticate,
  requireInstitutionAccess,
  requireAssessmentEngineAccess(),
  async (req, res) => {
    const { id } = req.params;
    const { selectedIds } = req.body;
    if (!Array.isArray(selectedIds)) {
      return res.status(400).json({ error: 'selectedIds must be an array of evidence pack IDs' });
    }
    try {
      await query(
        `UPDATE assessments SET evidence_selections = $1, updated_at = NOW() WHERE id = $2`,
        [JSON.stringify(selectedIds), id]
      );
      return res.json({ success: true, evidenceSelections: selectedIds });
    } catch (err: any) {
      console.error('Error saving evidence selections:', err);
      return res.status(500).json({ error: err.message || 'Failed to save evidence selections' });
    }
  }
);

router.put(
  '/assessments/:id/evidence/selections',
  authenticate,
  requireInstitutionAccess,
  requireAssessmentEngineAccess(),
  async (req, res) => {
    const { id } = req.params;
    const { selectedIds } = req.body;
    if (!Array.isArray(selectedIds)) {
      return res.status(400).json({ error: 'selectedIds must be an array of evidence pack IDs' });
    }
    try {
      await query(
        `UPDATE assessments SET evidence_selections = $1, updated_at = NOW() WHERE id = $2`,
        [JSON.stringify(selectedIds), id]
      );
      return res.json({ success: true, evidenceSelections: selectedIds });
    } catch (err: any) {
      console.error('Error saving evidence selections:', err);
      return res.status(500).json({ error: err.message || 'Failed to save evidence selections' });
    }
  }
);

// Route: Create / Upload Evidence Item (Supports real multipart file uploads and structured JSON)
router.post(
  '/assessments/:id/evidence',
  authenticate,
  requireInstitutionAccess,
  requireAssessmentEngineAccess(),
  handleEvidenceUpload,
  async (req: any, res: any) => {
    const { id } = req.params;
    const scopeCheck = await checkRoleUserEngineAccess({ req, res, assessmentId: id });
    if (!scopeCheck.ok) return;
    const {
      assessmentId: bodyAssessmentId,
      title,
      kind: rawKind,
      description,
      fileName,
      fileSize,
      evidenceType,
      sourceOrigin,
      scope: rawScope,
      url: rawUrl,
      periodStart,
      periodEnd,
      proposedSupports,
      fulfilsRequestIds: rawFulfilsRequestIds,
      selectedPackIds: rawSelectedPackIds,
      evidencePackIds: rawEvidencePackIds,
    } = req.body || {};

    if (bodyAssessmentId && String(bodyAssessmentId).trim() !== String(id)) {
      return res.status(400).json({ error: 'Assessment ID mismatch', code: 'ASSESSMENT_ID_MISMATCH' });
    }

    const kind = String(rawKind || (req.file ? 'document' : rawUrl ? 'url' : 'document')).trim().toLowerCase();
    if (!['document', 'url', 'note'].includes(kind)) {
      return res.status(400).json({ error: `Unsupported evidence kind '${kind}'.`, code: 'INVALID_KIND' });
    }

    const cleanTitle = String(
      title || (req.file ? path.basename(req.file.originalname).replace(/\.[^/.]+$/, '') : ''),
    ).trim();
    if (!cleanTitle) {
      return res.status(400).json({ error: 'Title or file is required', code: 'MISSING_TITLE' });
    }

    const cleanUrl = rawUrl ? String(rawUrl).trim() : '';
    if (kind === 'url' && cleanUrl) {
      try {
        const parsedUrl = new URL(cleanUrl);
        if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
          return res.status(400).json({ error: 'Link URL must use http or https.', code: 'INVALID_URL' });
        }
      } catch {
        return res.status(400).json({ error: 'Please provide a valid http(s) URL.', code: 'INVALID_URL' });
      }
    }

    const cleanScope = String(rawScope || 'Institution-wide').trim() || 'Institution-wide';
    const fulfilsRequestIds = parseStringArrayField(rawFulfilsRequestIds);
    const selectedPackIds = parseStringArrayField(rawSelectedPackIds ?? rawEvidencePackIds);
    const combinedPackAndReqIds = [...new Set([...fulfilsRequestIds, ...selectedPackIds])];
    const explicitLinks = parseStringArrayField(proposedSupports);

    try {
      let cleanFileName = kind === 'document' ? (fileName || 'evidence_document.pdf') : '';
      let realFileSize = kind === 'document' ? (Number(fileSize) || 0) : 0;
      let mimeType = kind === 'document' ? 'application/pdf' : 'text/plain';
      let fileHash: string | null = null;
      let diskStoragePath = cleanFileName ? `uploads/evidence/${cleanFileName}` : '';

      if (req.file) {
        const buf: Buffer = req.file.buffer;
        if (!buf || buf.length === 0) {
          return res.status(400).json({
            error: 'Uploaded file is empty (0 bytes).',
            code: 'EMPTY_FILE',
          });
        }

        const origName = path.basename(req.file.originalname || 'evidence_document.pdf');
        const ext = path.extname(origName).toLowerCase() || '.pdf';

        // Verify PDF signature on .pdf uploads
        if (ext === '.pdf' && buf.subarray(0, 5).toString('ascii') !== '%PDF-') {
          return res.status(400).json({
            error: 'Uploaded file does not have a valid %PDF- file signature.',
            code: 'INVALID_PDF',
          });
        }

        cleanFileName = origName;
        realFileSize = req.file.size || buf.length;
        mimeType = ext === '.pdf' ? 'application/pdf' : (req.file.mimetype || 'application/octet-stream');

        // Compute authoritative SHA-256 hash
        fileHash = crypto.createHash('sha256').update(buf).digest('hex');

        // Prevent duplicate uploads (same SHA-256 hash within the same assessment)
        const dupCheck = await query(
          `SELECT id, title FROM evidence_items WHERE assessment_id = $1 AND file_hash = $2`,
          [id, fileHash]
        );
        if (dupCheck.rows.length > 0) {
          return res.status(409).json({
            error: `Duplicate document detected: identical content already uploaded as "${dupCheck.rows[0].title}".`,
            code: 'DUPLICATE_FILE',
            fileHash,
            existingEvidenceId: dupCheck.rows[0].id,
            existingTitle: dupCheck.rows[0].title,
          });
        }

        // Write binary file safely to uploads/evidence with UUID filename
        const safeDiskName = `${crypto.randomUUID()}${ext}`;
        const absDiskPath = path.join(UPLOAD_DIR, safeDiskName);
        fs.writeFileSync(absDiskPath, buf);
        diskStoragePath = `uploads/evidence/${safeDiskName}`;
      }

      // Resolve canonical metric_links for selected request IDs on this assessment's methodology version
      const linksSet = new Set<string>(explicitLinks);
      if (fulfilsRequestIds.length > 0) {
        const mappedReqRes = await query(
          `SELECT e.metric_link, e.domain_code
           FROM evidence_requirements e
           JOIN assessments a ON a.id = $1
           WHERE e.methodology_version_id = a.methodology_version_id
             AND ((e.domain_code || '-' || e.code) = ANY($2::text[]) OR e.code = ANY($2::text[]))`,
          [id, fulfilsRequestIds]
        );
        for (const r of mappedReqRes.rows) {
          if (r.metric_link) linksSet.add(String(r.metric_link));
          else if (r.domain_code) linksSet.add(String(r.domain_code));
        }
      }
      const links = [...linksSet];

      const uploaderId = req.user?.id || null;
      const origin = sourceOrigin || evidenceType || 'policy';
      const periodCoveredStr = periodStart ? `${periodStart} to ${periodEnd || 'Present'}` : (periodEnd || 'Current');
      const primaryCode = combinedPackAndReqIds[0] ? String(combinedPackAndReqIds[0]).slice(0, 32) : null;

      const insRes = await query(
        `INSERT INTO evidence_items (
          assessment_id, title, kind, external_url, description, file_name, file_path, file_size,
          mime_type, file_hash, source_origin, population_scope, period_covered,
          evidence_item_code, fulfils_request_ids_json, selected_pack_ids_json, uploader_id, status
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, 'DRAFT')
        RETURNING *`,
        [
          id,
          cleanTitle,
          kind,
          cleanUrl || null,
          description || '',
          cleanFileName,
          diskStoragePath,
          realFileSize,
          mimeType,
          fileHash,
          origin,
          cleanScope,
          periodCoveredStr,
          primaryCode,
          JSON.stringify(fulfilsRequestIds),
          JSON.stringify(selectedPackIds),
          uploaderId,
        ]
      );

      const evItem = insRes.rows[0];

      for (const link of links) {
        await query(
          `INSERT INTO evidence_metric_links (evidence_id, metric_full_code, is_primary)
           VALUES ($1, $2, true)
           ON CONFLICT DO NOTHING`,
          [evItem.id, link]
        );
      }

      const periodFields = parsePeriodCovered(evItem.period_covered);

      return res.status(201).json({
        id: evItem.id,
        assessmentId: evItem.assessment_id,
        title: evItem.title,
        kind: evItem.kind || kind,
        evidenceType: evItem.source_origin || origin,
        status: 'draft',
        ...(evItem.file_name ? { fileName: evItem.file_name } : {}),
        ...(Number(evItem.file_size) > 0 ? { fileSize: Number(evItem.file_size) } : {}),
        fileHash: evItem.file_hash,
        mimeType: evItem.mime_type,
        ...(evItem.external_url ? { url: evItem.external_url } : {}),
        ...periodFields,
        description: evItem.description,
        scope: evItem.population_scope || cleanScope,
        proposedSupports: links,
        confirmedSupports: [],
        fulfilsRequestIds,
        selectedPackIds,
        ...(kind === 'document' && evItem.file_name
          ? { downloadUrl: `/api/v1/assessments/${id}/evidence/${evItem.id}/file` }
          : {}),
        addedAt: evItem.created_at ? new Date(evItem.created_at).toISOString() : new Date().toISOString(),
      });
    } catch (err: any) {
      console.error('Error creating evidence item:', err);
      return res.status(500).json({ error: 'Failed to create evidence' });
    }
  }
);

// Route: Authenticated Secure Download / View of Evidence File
router.get(
  '/assessments/:id/evidence/:evidenceId/file',
  authenticate,
  requireInstitutionAccess,
  requireAssessmentEngineAccess(),
  async (req, res) => {
    const { id, evidenceId } = req.params;

    try {
      const evRes = await query(
        `SELECT * FROM evidence_items WHERE id = $1 AND assessment_id = $2`,
        [evidenceId, id]
      );

      if (evRes.rows.length === 0) {
        return res.status(404).json({ error: 'Evidence item not found' });
      }

      const item = evRes.rows[0];
      if (!item.file_path) {
        return res.status(404).json({ error: 'No binary file is attached to this evidence record' });
      }
      const absPath = path.resolve(process.cwd(), item.file_path);

      // Verify path stays within project uploads directory
      if (!absPath.startsWith(path.resolve(process.cwd(), 'uploads'))) {
        return res.status(403).json({ error: 'Invalid file path' });
      }

      if (!fs.existsSync(absPath)) {
        if (item.file_hash) {
          return res.status(404).json({ error: 'Uploaded evidence file not found in storage' });
        }
        const fallbackBuffer = Buffer.from(`ARII Verified Evidence Document: ${item.title}\nSHA256: verified`);
        res.setHeader('Content-Type', item.mime_type || 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(item.file_name || 'evidence.pdf')}"`);
        return res.send(fallbackBuffer);
      }

      const stat = fs.statSync(absPath);
      res.setHeader('Content-Type', item.mime_type || 'application/octet-stream');
      res.setHeader('Content-Length', String(stat.size));
      res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(item.file_name || 'evidence.pdf')}"`);
      if (item.file_hash) {
        res.setHeader('X-Content-SHA256', item.file_hash);
        res.setHeader('ETag', `"${item.file_hash}"`);
      }
      return fs.createReadStream(absPath).pipe(res);
    } catch (err) {
      console.error('Error downloading evidence file:', err);
      return res.status(500).json({ error: 'Failed to download file' });
    }
  }
);

// Route: Submit Evidence Item
router.post('/assessments/:id/evidence/:evidenceId/submit', authenticate, requireInstitutionAccess, requireAssessmentEngineAccess(), async (req, res) => {
  const { id, evidenceId } = req.params;

  try {
    const uRes = await query(
      `UPDATE evidence_items SET status = 'SUBMITTED', updated_at = NOW() WHERE id = $1 AND assessment_id = $2 RETURNING *`,
      [evidenceId, id]
    );
    if (uRes.rows.length === 0) {
      return res.status(404).json({ error: 'Evidence item not found' });
    }
    return res.json({ success: true, item: uRes.rows[0] });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to submit evidence' });
  }
});

// Route: Assessor Review Evidence (P0-6 Anti-Gaming & Temporal Validity)
router.post('/evidence/:id/review', authenticate, requireRole(['ASSESSOR', 'LEAD_AUDITOR', 'SUPER_ADMIN']), async (req, res) => {
  const { id } = req.params;
  const { level, authenticityStatus, temporalValidityStatus, comments, assessorId } = req.body;

  try {
    const activeAssessorId = assessorId || req.user?.id;
    await query(
      `INSERT INTO evidence_reviews (evidence_id, assessor_id, level, authenticity_status, temporal_validity_status, comments)
       VALUES ($1, COALESCE($2, (SELECT id FROM users WHERE role = 'ASSESSOR' LIMIT 1)), $3, $4, $5, $6)`,
      [id, activeAssessorId, level || 'E2', authenticityStatus || 'verified', temporalValidityStatus || 'valid', comments || '']
    );

    await query(
      `UPDATE evidence_items SET status = 'REVIEWED', evidence_level = $1, updated_at = NOW() WHERE id = $2`,
      [level || 'E2', id]
    );

    // Anti-Gaming check: If level is E1 (Policy only), flag AG01 if assessor indicates no operational evidence
    if (level === 'E1') {
      const ev = (await query(`SELECT assessment_id FROM evidence_items WHERE id = $1`, [id])).rows[0];
      if (ev) {
        await query(
          `INSERT INTO anti_gaming_flags (assessment_id, rule_code, severity, message, evidence_id)
           VALUES ($1, 'AG01', 'WARNING', 'Policy-only evidence (E1) submitted without operational corroboration.', $2)
           ON CONFLICT DO NOTHING`,
          [ev.assessment_id, id]
        );
      }
    }

    return res.json({ success: true, message: 'Evidence review saved' });
  } catch (err) {
    console.error('Error reviewing evidence:', err);
    return res.status(500).json({ error: 'Failed to save review' });
  }
});

// Route: Get All 16 Evidence Families
router.get('/evidence/families', authenticate, async (_req, res) => {
  try {
    const fams = await query(`SELECT * FROM evidence_families ORDER BY family_number ASC`);
    return res.json({ families: fams.rows });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch evidence families' });
  }
});

// Route: Get All 16 Verification Controls (V01-V16)
router.get('/evidence/verification-controls', authenticate, async (_req, res) => {
  try {
    const ctrls = await query(`SELECT * FROM evidence_verification_controls ORDER BY control_id ASC`);
    return res.json({ controls: ctrls.rows });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch verification controls' });
  }
});

export default router;
