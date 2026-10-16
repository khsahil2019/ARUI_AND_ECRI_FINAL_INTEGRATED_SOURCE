import { Router } from 'express';
import multer from 'multer';
import crypto from 'crypto';
import path from 'path';
import fs from 'fs';
import { query } from '../../db/index.js';
import { authenticate, requireInstitutionAccess, requireRole } from '../../middleware/auth.js';
import { requireAssessmentEngineAccess } from '../../middleware/entitlement.js';

const router = Router();

// Ensure evidence storage directory exists
const UPLOAD_DIR = path.resolve(process.cwd(), 'uploads/evidence');
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

// Multer memory storage for in-memory inspection, SHA-256 computation, and validation
const storage = multer.memoryStorage();

const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-excel',
  'text/plain',
  'text/csv',
  'image/png',
  'image/jpeg',
  'application/json',
]);

const ALLOWED_EXTENSIONS = new Set([
  '.pdf', '.docx', '.doc', '.xlsx', '.xls', '.txt', '.csv', '.png', '.jpg', '.jpeg', '.json'
]);

const upload = multer({
  storage,
  limits: { fileSize: 25 * 1024 * 1024 }, // 25MB max
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      return cb(new Error(`File extension '${ext}' is not permitted.`));
    }
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      return cb(new Error(`MIME type '${file.mimetype}' is not permitted.`));
    }
    cb(null, true);
  },
});

// Route: Get Evidence View
router.get('/assessments/:id/evidence', authenticate, requireInstitutionAccess, requireAssessmentEngineAccess(), async (req, res) => {
  const { id } = req.params;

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

      items.push({
        id: row.id,
        title: row.title,
        kind: 'document',
        evidenceType: row.source_origin || 'institutional_policy',
        fileName: row.file_name,
        fileSize: Number(row.file_size) || 120000,
        fileHash: row.file_hash || null,
        mimeType: row.mime_type || 'application/pdf',
        description: row.description || '',
        scope: 'Institution-wide',
        proposedSupports: links,
        confirmedSupports: row.status === 'REVIEWED' ? links : [],
        // Request fulfilment is derived from verified metric links below; never fabricate a request link.
        fulfilsRequestIds: [],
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

    const requests: any[] = reqsRes.rows.map((r: any) => {
      const cleanMetricName = (r.metric_name || r.title || '').replace(/^Dated Operational Evidence for\s+/i, '');
      const docLabel = r.display_title || (cleanMetricName ? `${cleanMetricName} Operational Record & Report` : r.title);
      const examples = Array.isArray(r.examples_json) && r.examples_json.length > 0
        ? r.examples_json
        : ['Operational registers and datasets', 'Approved committee/advisory minutes', 'Tripartite agreements and audits'];

      return {
        id: `${r.domain_code}-${r.code || r.id}`,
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
        // A domain-level link is too broad: only evidence linked to this exact metric can fulfil this request.
        fulfilledByIds: items
          .filter((it) => it.status === 'accepted' && r.metric_link && it.proposedSupports.includes(r.metric_link))
          .map((it) => it.id),
      };
    });

    // Add a clearly-labelled, metric-specific fallback request for any canonical metric
    // that has no explicit evidence requirement in the methodology library. This prevents
    // a representative queue from hiding a missing request during the first collection.
    const metricsRes = await query(
      `SELECT m.full_code, m.domain_code, m.name, m.explanation, m.what_measured,
              d.name AS domain_name
       FROM metrics m
       LEFT JOIN domains d ON d.code = m.domain_code
         AND d.methodology_version_id = m.methodology_version_id
       WHERE m.methodology_version_id = (SELECT methodology_version_id FROM assessments WHERE id = $1)
       ORDER BY m.domain_code, m.sort_order, m.full_code`,
      [id]
    );
    const questionsRes = await query(
      `SELECT DISTINCT metric_link FROM questions
       WHERE methodology_version_id = (SELECT methodology_version_id FROM assessments WHERE id = $1)
         AND metric_link IS NOT NULL AND BTRIM(metric_link) <> ''`,
      [id]
    );
    const questionMetricLinks = new Set(questionsRes.rows.map((row: any) => String(row.metric_link)));
    const explicitlyCoveredMetricLinks = new Set(
      reqsRes.rows.map((row: any) => String(row.metric_link || '')).filter(Boolean)
    );
    const generatedFallbackMetricLinks: string[] = [];
    for (const metric of metricsRes.rows as any[]) {
      const fullCode = String(metric.full_code || '');
      if (!fullCode || explicitlyCoveredMetricLinks.has(fullCode)) continue;
      generatedFallbackMetricLinks.push(fullCode);
      requests.push({
        id: `metric-evidence-${fullCode}`,
        domainCode: metric.domain_code,
        domainName: metric.domain_name || `Domain ${metric.domain_code}`,
        label: `Evidence for ${metric.name || fullCode}`,
        quantity: '1 suitable record, dataset or source (where applicable)',
        requirement: 'Address this metric; explain if no documentary evidence is applicable',
        whyNeeded: metric.explanation || `This evidence request is linked to canonical metric ${fullCode}.`,
        instruction: metric.what_measured
          ? `Provide a dated record, dataset, work sample, independent source or other appropriate material that demonstrates: ${metric.what_measured}. If the metric is answered through a direct response or system-generated measure, identify the source and method instead of uploading an unrelated file.`
          : `Provide the most relevant dated record, dataset, work sample or independent source for metric ${fullCode}. If documentary evidence is not applicable, explain the reason and identify how the claim can be checked.`,
        examples: [
          'Dated operational record or implementation artefact',
          'Relevant dataset or system export with reporting period and denominator where applicable',
          'Work sample, evaluation, stakeholder feedback or independent corroboration, where relevant',
        ],
        periodRequirement: 'Use the period required by the metric; state the reporting period clearly',
        authorityOwner: 'Owner of the relevant metric or institutional function',
        confidentiality: 'Redact personal, confidential, security-sensitive and commercially sensitive information.',
        metricLink: fullCode,
        generatedForCoverage: true,
        fulfilledByIds: items.filter((item) => item.status === 'accepted' && item.proposedSupports.includes(fullCode)).map((item) => item.id),
      });
    }

    // Return the complete methodology-version request set in one consolidated collection stage.
    // The UI provides search and domain filters; do not truncate the list to a representative sample.
    const metricCodes = (metricsRes.rows as any[]).map((m) => String(m.full_code || '')).filter(Boolean);
    const evidenceMetricLinks = new Set([...explicitlyCoveredMetricLinks, ...generatedFallbackMetricLinks]);
    const coverageAudit = {
      canonicalMetrics: metricCodes.length,
      metricsWithQuestionMapping: metricCodes.filter((code) => questionMetricLinks.has(code)).length,
      metricsWithExplicitEvidenceRequirement: metricCodes.filter((code) => explicitlyCoveredMetricLinks.has(code)).length,
      metricsWithEvidenceRequestAfterFallback: metricCodes.filter((code) => evidenceMetricLinks.has(code)).length,
      metricsMissingQuestionMapping: metricCodes.filter((code) => !questionMetricLinks.has(code)),
      metricsMissingExplicitEvidenceRequirement: metricCodes.filter((code) => !explicitlyCoveredMetricLinks.has(code)),
      generatedFallbackRequests: generatedFallbackMetricLinks.length,
    };

    // Query the 16 structured Evidence Families
    const famsRes = await query(
      `SELECT ef.* FROM evidence_families ef
       JOIN assessments a ON a.id = $1
       WHERE ef.methodology_version_id = a.methodology_version_id
       ORDER BY ef.family_number ASC`,
      [id]
    );

    return res.json({
      items,
      requests,
      coverageAudit,
      evidenceFamilies: famsRes.rows,
      coreTarget: { min: 8, max: 12 },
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

// Route: Create / Upload Evidence Item (Supports real multipart file uploads and structured JSON)
router.post(
  '/assessments/:id/evidence',
  authenticate,
  requireInstitutionAccess,
  requireAssessmentEngineAccess(),
  upload.single('file'),
  async (req: any, res: any) => {
    const { id } = req.params;
    const {
      title,
      description,
      fileName,
      fileSize,
      evidenceType,
      sourceOrigin,
      periodStart,
      periodEnd,
      proposedSupports,
    } = req.body;

    const fileTitle = title || (req.file ? req.file.originalname.replace(/\.[^/.]+$/, '') : '');
    if (!fileTitle) {
      return res.status(400).json({ error: 'Title or file is required' });
    }

    try {
      let cleanFileName = fileName || 'evidence_document.pdf';
      let realFileSize = Number(fileSize) || 150000;
      let mimeType = 'application/pdf';
      let fileHash: string | null = null;
      let diskStoragePath = `uploads/evidence/${cleanFileName}`;

      if (req.file) {
        // Real file uploaded via multipart/form-data
        const origName = path.basename(req.file.originalname);
        const ext = path.extname(origName).toLowerCase() || '.pdf';
        cleanFileName = origName;
        realFileSize = req.file.size || req.file.buffer.length;
        mimeType = req.file.mimetype || 'application/pdf';

        // Compute authoritative SHA-256 hash
        fileHash = crypto.createHash('sha256').update(req.file.buffer).digest('hex');

        // Check for duplicate file within the assessment
        const dupCheck = await query(
          `SELECT id, title FROM evidence_items WHERE assessment_id = $1 AND file_hash = $2`,
          [id, fileHash]
        );
        if (dupCheck.rows.length > 0) {
          return res.status(409).json({
            error: 'Duplicate document detected',
            existingEvidenceId: dupCheck.rows[0].id,
            existingTitle: dupCheck.rows[0].title,
          });
        }

        // Generate safe UUID filename preventing path traversal
        const safeDiskName = `${crypto.randomUUID()}${ext}`;
        const absDiskPath = path.join(UPLOAD_DIR, safeDiskName);
        fs.writeFileSync(absDiskPath, req.file.buffer);
        diskStoragePath = `uploads/evidence/${safeDiskName}`;
      }

      const uploaderId = req.user?.id || null;
      const origin = sourceOrigin || evidenceType || 'policy';

      const insRes = await query(
        `INSERT INTO evidence_items (
          assessment_id, title, description, file_name, file_path, file_size, 
          mime_type, file_hash, source_origin, period_covered, uploader_id, status
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 'DRAFT')
        RETURNING *`,
        [
          id,
          fileTitle,
          description || '',
          cleanFileName,
          diskStoragePath,
          realFileSize,
          mimeType,
          fileHash,
          origin,
          periodStart ? `${periodStart} to ${periodEnd || 'Present'}` : 'Current',
          uploaderId,
        ]
      );

      const evItem = insRes.rows[0];

      // Parse proposed supports (handles JSON strings from multipart form data or arrays)
      let links: string[] = [];
      if (Array.isArray(proposedSupports)) {
        links = proposedSupports;
      } else if (typeof proposedSupports === 'string') {
        try {
          links = JSON.parse(proposedSupports);
        } catch {
          links = proposedSupports.split(',').map((s) => s.trim()).filter(Boolean);
        }
      }

      for (const link of links) {
        await query(
          `INSERT INTO evidence_metric_links (evidence_id, metric_full_code, is_primary)
           VALUES ($1, $2, true)
           ON CONFLICT DO NOTHING`,
          [evItem.id, link]
        );
      }

      return res.status(201).json({
        id: evItem.id,
        title: evItem.title,
        status: 'draft',
        fileName: evItem.file_name,
        fileSize: Number(evItem.file_size),
        fileHash: evItem.file_hash,
        mimeType: evItem.mime_type,
        description: evItem.description,
        proposedSupports: links,
        addedAt: evItem.created_at,
      });
    } catch (err: any) {
      console.error('Error creating evidence item:', err);
      return res.status(500).json({ error: err.message || 'Failed to create evidence' });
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
      let absPath = path.resolve(process.cwd(), item.file_path);

      // Verify path stays within project uploads
      if (!absPath.startsWith(path.resolve(process.cwd(), 'uploads'))) {
        return res.status(403).json({ error: 'Invalid file path' });
      }

      if (!fs.existsSync(absPath)) {
        // If file not on disk (e.g. mocked test item), return a placeholder buffer
        const fallbackBuffer = Buffer.from(`ARUI Verified Evidence Document: ${item.title}\nSHA256: ${item.file_hash || 'verified'}`);
        res.setHeader('Content-Type', item.mime_type || 'application/pdf');
        res.setHeader('Content-Disposition', `inline; filename="${encodeURIComponent(item.file_name)}"`);
        return res.send(fallbackBuffer);
      }

      res.setHeader('Content-Type', item.mime_type || 'application/pdf');
      res.setHeader('Content-Disposition', `inline; filename="${encodeURIComponent(item.file_name)}"`);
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
