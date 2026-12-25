import { Router } from 'express';
import { buildAssessmentReportPayload } from './payload.js';
import { generateAssessmentPdfStream } from './pdf.js';
import { authenticate, authenticateReportAccess, requireInstitutionAccess } from '../../middleware/auth.js';
import { requireAssessmentEngineAccess } from '../../middleware/entitlement.js';

import { buildReportManifest } from './manifest.js';
import { buildAruiSampleManifest } from './aruiSampleManifest.js';
import {
  generateAruiExecutiveReport,
  generateAruiDetailedDiagnosticReport,
  generateAruiBoardScorecard,
  generateAruiEvidenceDossier,
  generateAruiTransformationReport,
  generateAruiTransformationRoadmap,
  generateAruiParentReport,
  generateAruiStudentReport,
  generateAruiEmployerReport,
} from './generateAllAruiReports.js';
import {
  generateEcriExecutiveReport,
  generateEcriDetailedDiagnosticReport,
  generateEcriBoardScorecard,
  generateEcriEvidenceDossier,
  generateEcriTransformationReport,
  generateEcriTransformationRoadmap,
  generateEcriParentReport,
  generateEcriStudentReport,
  generateEcriEmployerReport,
} from './generateAllEcriReports.js';
import { generateAruiPublicProfileHtml } from './aruiPublicProfile.js';
import path from 'path';
import {
  generateAudienceReportHtml,
  generateAudienceReportPdf,
  generateTransformationRoadmapHtml,
  generateTransformationRoadmapPdf,
  type AudienceKey
} from './audienceReports.js';
import {
  generateV2DiagnosticHtml,
  generateV2ExecutiveHtml,
  generateV2BoardHtml,
  generateV2EvidenceDossierHtml,
  generateV2TransformationReportHtml,
} from './v2ReportGenerators.js';
import { assertReportable } from './report-contract.js';
import { query } from '../../db/index.js';
import { buildContinuityReport } from '../arii/continuity.service.js';

const router = Router();
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function sendReportError(res: any, err: any, fallbackMessage: string) {
  if (err?.message === 'Assessment not found') {
    return res.status(404).json({ error: 'Assessment report not found' });
  }
  return res.status(500).json({ error: err?.message || fallbackMessage });
}

// Route: Get Sample Reports Manifest with verified physical page counts
router.get(['/arui/reports/manifest', '/api/v1/arui/reports/manifest', '/arii/reports/manifest', '/api/v1/arii/reports/manifest'], (req, res) => {
  const samplesDir = path.resolve(process.cwd(), '../university-insights-main/public/samples');
  return res.json(buildAruiSampleManifest(samplesDir));
});

router.get(['/reports/manifest', '/api/v1/reports/manifest'], (req, res) => {
  const samplesDir = path.resolve(process.cwd(), '../university-insights-main/public/samples');
  const manifest = buildReportManifest(samplesDir, 'Metropolitan Apex University');
  return res.json(manifest);
});

// Route: Get Assessment Report Payload (JSON)
router.get(
  ['/assessments/:id/report/preliminary', '/assessments/:id/report', '/assessments/:id/report/payload', '/reports/:id/json', '/reports/:id'],
  authenticateReportAccess,
  async (req, res) => {
    const id = req.params.id as string;
    try {
      const payload = await buildAssessmentReportPayload(id);
      return res.json(payload);
    } catch (err: any) {
      console.error('Error building report payload:', err);
      return res.status(500).json({ error: err.message || 'Failed to generate report payload' });
    }
  }
);

// Route: Stream Server-Generated Assessment Report PDF (Comprehensive or Executive)
router.get(
  ['/reports/:id/pdf', '/assessments/:id/report/preliminary.pdf', '/assessments/:id/report/pdf', '/assessments/:id/pdf'],
  authenticateReportAccess,
  async (req, res) => {
    const id = req.params.id as string;
    try {
      const payload = await buildAssessmentReportPayload(id);

      const sanitizedName = (payload.institution?.name || 'Institution').replace(/[^a-zA-Z0-9_-]/g, '_');
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader(
        'Content-Disposition',
        `inline; filename="${payload.report?.productCode === 'ecri' ? 'ECRI' : 'ARII'}_Assessment_Report_${sanitizedName}.pdf"`
      );

      generateAssessmentPdfStream(payload, res);
    } catch (err: any) {
      console.error('Error generating PDF report:', err);
      return res.status(500).json({ error: err.message || 'Failed to generate PDF' });
    }
  }
);

router.get(
  ['/assessments/:id/reports/executive.pdf', '/assessments/:id/reports/executive'],
  authenticateReportAccess,
  async (req, res) => {
    try {
      const payload = await buildAssessmentReportPayload(req.params.id as string);
      if (!req.path.endsWith('.pdf') && String(req.query.format || '').toLowerCase() === 'html') {
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        return res.send(generateV2ExecutiveHtml(payload));
      }
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', 'inline; filename="ARII_Executive_Intelligence_Report.pdf"');
      generateAruiExecutiveReport(payload, res);
    } catch (err: any) {
      return sendReportError(res, err, 'Failed to generate Executive report');
    }
  }
);

router.get(
  ['/assessments/:id/reports/diagnostic.pdf', '/assessments/:id/reports/diagnostic'],
  authenticateReportAccess,
  async (req, res) => {
    try {
      const payload = await buildAssessmentReportPayload(req.params.id as string);
      if (!req.path.endsWith('.pdf') && String(req.query.format || '').toLowerCase() === 'html') {
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        return res.send(generateV2DiagnosticHtml(payload));
      }
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', 'inline; filename="ARII_Detailed_Metric_Diagnostic.pdf"');
      generateAruiDetailedDiagnosticReport(payload, res);
    } catch (err: any) {
      return sendReportError(res, err, 'Failed to generate Diagnostic report');
    }
  }
);

router.get(
  ['/assessments/:id/reports/board.pdf', '/assessments/:id/reports/board'],
  authenticateReportAccess,
  async (req, res) => {
    try {
      const payload = await buildAssessmentReportPayload(req.params.id as string);
      if (!req.path.endsWith('.pdf') && String(req.query.format || '').toLowerCase() === 'html') {
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        return res.send(generateV2BoardHtml(payload));
      }
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', 'inline; filename="ARII_Board_Scorecard.pdf"');
      generateAruiBoardScorecard(payload, res);
    } catch (err: any) {
      return sendReportError(res, err, 'Failed to generate Board Scorecard');
    }
  }
);

router.get(
  ['/assessments/:id/reports/dossier.pdf', '/assessments/:id/reports/dossier'],
  authenticateReportAccess,
  async (req, res) => {
    try {
      const payload = await buildAssessmentReportPayload(req.params.id as string);
      if (!req.path.endsWith('.pdf') && String(req.query.format || '').toLowerCase() === 'html') {
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        return res.send(generateV2EvidenceDossierHtml(payload));
      }
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', 'inline; filename="ARII_Evidence_Integrity_Dossier.pdf"');
      generateAruiEvidenceDossier(payload, res);
    } catch (err: any) {
      return sendReportError(res, err, 'Failed to generate Evidence Dossier');
    }
  }
);

router.get(
  ['/assessments/:id/reports/roadmap.pdf', '/assessments/:id/reports/roadmap'],
  authenticateReportAccess,
  async (req, res) => {
    try {
      const payload = await buildAssessmentReportPayload(req.params.id as string);
      if (!req.path.endsWith('.pdf') && String(req.query.format || '').toLowerCase() === 'html') {
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        return res.send(generateTransformationRoadmapHtml(payload));
      }
      const isEcri = payload.report?.productCode === 'ecri';
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `inline; filename="${isEcri ? 'ECRI' : 'ARII'}_Transformation_Roadmap.pdf"`);
      return isEcri ? generateEcriTransformationRoadmap(payload, res) : generateAruiTransformationRoadmap(payload, res);
    } catch (err: any) {
      return sendReportError(res, err, 'Failed to generate Transformation Roadmap');
    }
  }
);

// Route: Standalone Public Institutional HTML Profile (Explicitly designated unauthenticated public endpoint)
router.get(
  ['/assessments/:id/profile/html', '/assessments/:id/public-profile'],
  async (req, res) => {
    const id = String(req.params.id || '');
    if (!UUID_RE.test(id)) {
      return res.status(404).send('<h3>Institutional public profile not found</h3>');
    }
    try {
      const existsRes = await query(`SELECT id FROM assessments WHERE id = $1`, [id]);
      if (existsRes.rows.length === 0) {
        return res.status(404).send('<h3>Institutional public profile not found</h3>');
      }
      const payload = await buildAssessmentReportPayload(id);
      const html = generateAruiPublicProfileHtml(payload);
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      return res.send(html);
    } catch (err: any) {
      if (err?.message === 'Assessment not found') {
        return res.status(404).send('<h3>Institutional public profile not found</h3>');
      }
      return res.status(500).send('<h3>Error loading institutional public profile</h3>');
    }
  }
);


router.get('/assessments/:id/transformation/roadmap.html', authenticateReportAccess, async (req, res) => {
  try {
    const payload = await buildAssessmentReportPayload(req.params.id as string);
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Content-Disposition', `inline; filename="${payload.report?.productCode === 'ecri' ? 'ECRI' : 'ARII'}_Transformation_Roadmap.html"`);
    return res.send(generateTransformationRoadmapHtml(payload));
  } catch (err: any) { return sendReportError(res, err, 'Could not generate transformation roadmap'); }
});

// Unified production report endpoint: GET /api/assessments/:id/reports/:reportType?format=html|pdf
router.get(
  ['/assessments/:id/reports/:reportType', '/api/assessments/:id/reports/:reportType'],
  authenticateReportAccess,
  async (req, res) => {
    const id = String(req.params.id);
    const rawReportType = String(req.params.reportType || '').toLowerCase();
    const extMatch = rawReportType.match(/\.(pdf|html)$/i);
    const reportType = rawReportType.replace(/\.(pdf|html)$/i, '');
    const format = String(
      req.query.format ||
        extMatch?.[1]?.toLowerCase() ||
        (req.headers.accept?.includes('text/html') ? 'html' : 'pdf')
    ).toLowerCase();
    
    try {
      const payload = await buildAssessmentReportPayload(id);
      const isEcri = payload.report?.productCode === 'ecri';
      const brand = isEcri ? 'ECRI' : 'ARII';

      if (format === 'html') {
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        if (reportType === 'parents' || reportType === 'parent') {
          return res.send(generateAudienceReportHtml(payload, 'parents'));
        }
        if (reportType === 'students' || reportType === 'student') {
          return res.send(generateAudienceReportHtml(payload, 'students'));
        }
        if (reportType === 'employers' || reportType === 'employer') {
          return res.send(generateAudienceReportHtml(payload, 'employers'));
        }
        if (reportType === 'roadmap' || reportType === 'transformation-roadmap') {
          return res.send(generateTransformationRoadmapHtml(payload));
        }
        if (reportType === 'diagnostic' || reportType === 'detailed') {
          return res.send(generateV2DiagnosticHtml(payload));
        }
        if (reportType === 'executive') {
          return res.send(generateV2ExecutiveHtml(payload));
        }
        if (reportType === 'board') {
          return res.send(generateV2BoardHtml(payload));
        }
        if (reportType === 'evidence' || reportType === 'dossier') {
          return res.send(generateV2EvidenceDossierHtml(payload));
        }
        if (reportType === 'transformation') {
          return res.send(generateV2TransformationReportHtml(payload));
        }
        if (reportType === 'public-profile' || reportType === 'profile') {
          return res.send(generateAruiPublicProfileHtml(payload));
        }
        return res.send(generateV2DiagnosticHtml(payload));
      }

      // PDF format
      res.setHeader('Content-Type', 'application/pdf');
      if (reportType === 'parents' || reportType === 'parent') {
        res.setHeader('Content-Disposition', `inline; filename="${brand}_Parents_Perspective.pdf"`);
        return isEcri ? generateEcriParentReport(payload, res) : generateAruiParentReport(payload, res);
      }
      if (reportType === 'students' || reportType === 'student') {
        res.setHeader('Content-Disposition', `inline; filename="${brand}_Students_Perspective.pdf"`);
        return isEcri ? generateEcriStudentReport(payload, res) : generateAruiStudentReport(payload, res);
      }
      if (reportType === 'employers' || reportType === 'employer') {
        res.setHeader('Content-Disposition', `inline; filename="${brand}_Employers_Perspective.pdf"`);
        return isEcri ? generateEcriEmployerReport(payload, res) : generateAruiEmployerReport(payload, res);
      }
      if (reportType === 'roadmap' || reportType === 'transformation-roadmap') {
        res.setHeader('Content-Disposition', `inline; filename="${brand}_Transformation_Roadmap.pdf"`);
        return isEcri ? generateEcriTransformationRoadmap(payload, res) : generateAruiTransformationRoadmap(payload, res);
      }
      if (reportType === 'executive') {
        res.setHeader('Content-Disposition', `inline; filename="${brand}_Executive_Intelligence_Report.pdf"`);
        return isEcri ? generateEcriExecutiveReport(payload, res) : generateAruiExecutiveReport(payload, res);
      }
      if (reportType === 'diagnostic' || reportType === 'detailed') {
        res.setHeader('Content-Disposition', `inline; filename="${brand}_Detailed_Metric_Diagnostic.pdf"`);
        return isEcri ? generateEcriDetailedDiagnosticReport(payload, res) : generateAruiDetailedDiagnosticReport(payload, res);
      }
      if (reportType === 'board') {
        res.setHeader('Content-Disposition', `inline; filename="${brand}_Board_Scorecard.pdf"`);
        return isEcri ? generateEcriBoardScorecard(payload, res) : generateAruiBoardScorecard(payload, res);
      }
      if (reportType === 'evidence' || reportType === 'dossier') {
        res.setHeader('Content-Disposition', `inline; filename="${brand}_Evidence_Integrity_Dossier.pdf"`);
        return isEcri ? generateEcriEvidenceDossier(payload, res) : generateAruiEvidenceDossier(payload, res);
      }
      if (reportType === 'transformation') {
        res.setHeader('Content-Disposition', `inline; filename="${brand}_Transformation_Report.pdf"`);
        return isEcri ? generateEcriTransformationReport(payload, res) : generateAruiTransformationReport(payload, res);
      }

      const sanitizedName = (payload.institution?.name || 'Institution').replace(/[^a-zA-Z0-9_-]/g, '_');
      res.setHeader('Content-Disposition', `inline; filename="${brand}_Assessment_Report_${sanitizedName}.pdf"`);
      return generateAssessmentPdfStream(payload, res);
    } catch (err: any) {
      console.error(`Error generating report ${reportType}:`, err);
      return sendReportError(res, err, `Failed to generate ${reportType} report`);
    }
  }
);

// Audience reports are derived from the same canonical assessment payload. They are private
// assessment outputs; use the authenticated report-access middleware, not the public profile route.
const audienceKeys: AudienceKey[] = ['parents', 'students', 'employers'];
for (const audience of audienceKeys) {
  router.get(`/assessments/:id/audience/${audience}.html`, authenticateReportAccess, async (req, res) => {
    try {
      const payload = await buildAssessmentReportPayload(req.params.id as string);
      const brand = payload.report?.productCode === 'ecri' ? 'ECRI' : 'ARII';
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.setHeader('Content-Disposition', `inline; filename="${brand}_${audience}_perspective.html"`);
      return res.send(generateAudienceReportHtml(payload, audience));
    } catch (err: any) {
      return res.status(500).json({ error: err.message || 'Could not generate audience report' });
    }
  });
  router.get(`/assessments/:id/audience/${audience}.pdf`, authenticateReportAccess, async (req, res) => {
    try {
      const payload = await buildAssessmentReportPayload(req.params.id as string);
      const isEcri = payload.report?.productCode === 'ecri';
      const brand = isEcri ? 'ECRI' : 'ARII';
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `inline; filename="${brand}_${audience}_perspective.pdf"`);
      if (audience === 'parents') return isEcri ? generateEcriParentReport(payload, res) : generateAruiParentReport(payload, res);
      if (audience === 'students') return isEcri ? generateEcriStudentReport(payload, res) : generateAruiStudentReport(payload, res);
      if (audience === 'employers') return isEcri ? generateEcriEmployerReport(payload, res) : generateAruiEmployerReport(payload, res);
    } catch (err: any) {
      return res.status(500).json({ error: err.message || 'Could not generate audience report' });
    }
  });
}

// Quarterly transformation lifecycle. The baseline score run is locked and referenced by each
// cycle; each new cycle gets its own row and does not overwrite historical runs.
router.get('/assessments/:id/transformation/delta', authenticateReportAccess, async (req, res) => {
  try {
    const runs = await query(`SELECT id, run_number, overall_score, domain_results_json, metric_results_json, created_at FROM score_runs WHERE assessment_id=$1 ORDER BY run_number DESC, created_at DESC LIMIT 2`, [req.params.id]);
    if (runs.rows.length < 2) return res.json({ available: false, message: 'A baseline and at least one subsequent score run are required before a transformation delta can be calculated.', runs: runs.rows });
    const current = runs.rows[0]; const previous = runs.rows[1];
    const oldDomains = previous.domain_results_json || {}; const newDomains = current.domain_results_json || {};
    const domainEntries = (obj: any) => Array.isArray(obj) ? obj.map((d: any) => [d.code || d.domainCode, d]) : Object.entries(obj);
    const oldMap = new Map(domainEntries(oldDomains) as any); const newMap = new Map(domainEntries(newDomains) as any);
    const domainDelta = [...new Set([...oldMap.keys(), ...newMap.keys()])].map((key: any) => {
      const a: any = oldMap.get(key) || {}; const b: any = newMap.get(key) || {};
      const before = Number(a.domainScore ?? a.score); const after = Number(b.domainScore ?? b.score);
      return { code: key, name: b.name || a.name || key, before: Number.isFinite(before) ? before : null, after: Number.isFinite(after) ? after : null, delta: Number.isFinite(before) && Number.isFinite(after) ? Number((after-before).toFixed(2)) : null };
    });
    const oldMetrics = previous.metric_results_json || {}; const newMetrics = current.metric_results_json || {};
    const metricKeys = new Set([...Object.keys(oldMetrics), ...Object.keys(newMetrics)]);
    const metricDelta = [...metricKeys].map(key => { const a: any = oldMetrics[key] || {}; const b: any = newMetrics[key] || {}; const before = Number(a.score ?? a.maturity); const after = Number(b.score ?? b.maturity); return { metricCode: key, before: Number.isFinite(before) ? before : null, after: Number.isFinite(after) ? after : null, delta: Number.isFinite(before) && Number.isFinite(after) ? Number((after-before).toFixed(2)) : null }; }).filter(m => m.delta !== null && m.delta !== 0);
    return res.json({ available: true, previousRun: { id: previous.id, runNumber: previous.run_number, score: previous.overall_score, createdAt: previous.created_at }, currentRun: { id: current.id, runNumber: current.run_number, score: current.overall_score, createdAt: current.created_at }, overallDelta: previous.overall_score === null || current.overall_score === null ? null : Number((Number(current.overall_score)-Number(previous.overall_score)).toFixed(2)), domainDelta, changedMetrics: metricDelta, note: 'A score change is a diagnostic signal, not proof by itself that an intervention caused the change. Review methodology version, evidence confidence, changed evidence and outcome measures before attributing impact.' });
  } catch (err: any) { return res.status(500).json({ error: err.message || 'Could not calculate transformation delta' }); }
});

router.get('/assessments/:id/transformation/cycles', authenticateReportAccess, async (req, res) => {
  try {
    const assessmentId = req.params.id as string;
    const cycles = await query('SELECT * FROM assessment_reassessment_cycles WHERE assessment_id=$1 ORDER BY cycle_number DESC', [assessmentId]);
    const actions = await query('SELECT * FROM transformation_actions WHERE assessment_id=$1 ORDER BY created_at DESC', [assessmentId]);
    return res.json({ cycles: cycles.rows, actions: actions.rows });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Could not load transformation cycles' });
  }
});

router.post('/assessments/:id/transformation/cycles', authenticateReportAccess, async (req, res) => {
  try {
    const assessmentId = req.params.id as string;
    const latest = await query('SELECT id, run_number FROM score_runs WHERE assessment_id=$1 ORDER BY run_number DESC, created_at DESC LIMIT 1', [assessmentId]);
    if (!latest.rows.length) return res.status(409).json({ error: 'A score run is required before a baseline or quarterly cycle can be started.' });
    const baselineId = latest.rows[0].id;
    await query('UPDATE score_runs SET is_locked=true, locked_at=COALESCE(locked_at,NOW()) WHERE id=$1', [baselineId]);
    const cycleCount = await query('SELECT COUNT(*)::int AS n FROM assessment_reassessment_cycles WHERE assessment_id=$1', [assessmentId]);
    const cycleNumber = Number(cycleCount.rows[0]?.n || 0) + 1;
    const result = await query(`INSERT INTO assessment_reassessment_cycles (assessment_id, cycle_number, baseline_score_run_id, started_at, due_at, status, notes) VALUES ($1,$2,$3,NOW(),NOW() + INTERVAL '3 months','ACTIVE',$4) RETURNING *`, [assessmentId, cycleNumber, baselineId, typeof req.body?.notes === 'string' ? req.body.notes.slice(0,2000) : null]);
    return res.status(201).json(result.rows[0]);
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Could not start transformation cycle' });
  }
});

router.post('/assessments/:id/transformation/actions', authenticateReportAccess, async (req, res) => {
  try {
    const assessmentId = req.params.id as string;
    const { cycleId, title, rationale, ownerRole, dueDate, successMeasure, consultancySupport } = req.body || {};
    if (typeof title !== 'string' || title.trim().length < 4) return res.status(400).json({ error: 'Action title must be at least 4 characters.' });
    if (dueDate && (typeof dueDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dueDate))) return res.status(400).json({ error: 'Due date must use YYYY-MM-DD format.' });
    if (cycleId) {
      const cycle = await query('SELECT id FROM assessment_reassessment_cycles WHERE id=$1 AND assessment_id=$2', [cycleId, assessmentId]);
      if (!cycle.rows.length) return res.status(400).json({ error: 'Cycle does not belong to this assessment.' });
    }
    const result = await query(`INSERT INTO transformation_actions (assessment_id, cycle_id, title, rationale, owner_role, due_date, success_measure, consultancy_support, status) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,'NOT_STARTED') RETURNING *`, [assessmentId, cycleId || null, title.trim().slice(0,300), typeof rationale === 'string' ? rationale.slice(0,3000) : null, typeof ownerRole === 'string' ? ownerRole.slice(0,200) : null, dueDate || null, typeof successMeasure === 'string' ? successMeasure.slice(0,1000) : null, typeof consultancySupport === 'string' ? consultancySupport.slice(0,2000) : null]);
    return res.status(201).json(result.rows[0]);
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Could not create transformation action' });
  }
});

router.patch('/assessments/:id/transformation/actions/:actionId', authenticateReportAccess, async (req, res) => {
  try {
    const { status, progressNote, successMeasure, ownerRole, dueDate } = req.body || {};
    const allowed = ['NOT_STARTED','IN_PROGRESS','BLOCKED','COMPLETED','CANCELLED'];
    if (status !== undefined && !allowed.includes(status)) return res.status(400).json({ error: 'Invalid action status.' });
    const result = await query(`UPDATE transformation_actions SET status=COALESCE($3,status), progress_note=COALESCE($4,progress_note), success_measure=COALESCE($5,success_measure), owner_role=COALESCE($6,owner_role), due_date=COALESCE($7,due_date), updated_at=NOW() WHERE assessment_id=$1 AND id=$2 RETURNING *`, [req.params.id, req.params.actionId, status || null, typeof progressNote === 'string' ? progressNote.slice(0,3000) : null, typeof successMeasure === 'string' ? successMeasure.slice(0,1000) : null, typeof ownerRole === 'string' ? ownerRole.slice(0,200) : null, dueDate || null]);
    if (!result.rows.length) return res.status(404).json({ error: 'Transformation action not found.' });
    return res.json(result.rows[0]);
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Could not update transformation action' });
  }
});

// Year-on-Year Longitudinal Continuity & Annual Renewal Report (P0-10)
router.get('/assessments/:id/continuity-report', authenticateReportAccess, async (req, res) => {
  try {
    const assessmentId = req.params.id as string;
    const aRes = await query(`SELECT institution_id FROM assessments WHERE id = $1`, [assessmentId]);
    if (!aRes.rowCount) return res.status(404).json({ error: 'Assessment not found' });
    const report = await buildContinuityReport(aRes.rows[0].institution_id, assessmentId);
    return res.json(report);
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Failed to build continuity report' });
  }
});

export default router;
