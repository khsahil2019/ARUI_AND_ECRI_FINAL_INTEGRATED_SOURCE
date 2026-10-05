import { Router } from 'express';
import { buildAssessmentReportPayload } from './payload.js';
import { generateAssessmentPdfStream } from './pdf.js';
import { authenticate, requireInstitutionAccess } from '../../middleware/auth.js';
import { requireAssessmentEngineAccess } from '../../middleware/entitlement.js';

import { buildReportManifest } from './manifest.js';
import { buildAruiSampleManifest } from './aruiSampleManifest.js';
import {
  generateAruiExecutiveReport,
  generateAruiDetailedDiagnosticReport,
  generateAruiBoardScorecard,
  generateAruiEvidenceDossier,
  generateAruiTransformationRoadmap,
} from './generateAllAruiReports.js';
import { generateAruiPublicProfileHtml } from './aruiPublicProfile.js';
import path from 'path';

const router = Router();

// Route: Get Sample Reports Manifest with verified physical page counts
router.get(['/arui/reports/manifest', '/api/v1/arui/reports/manifest'], (req, res) => {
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
  authenticate,
  requireInstitutionAccess,
  requireAssessmentEngineAccess(),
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
  authenticate,
  requireInstitutionAccess,
  requireAssessmentEngineAccess(),
  async (req, res) => {
    const id = req.params.id as string;
    try {
      const payload = await buildAssessmentReportPayload(id);

      const sanitizedName = (payload.institution?.name || 'Institution').replace(/[^a-zA-Z0-9_-]/g, '_');
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader(
        'Content-Disposition',
        `inline; filename="${payload.report?.productCode === 'ecri' ? 'ECRI' : 'ARUI'}_Assessment_Report_${sanitizedName}.pdf"`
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
  authenticate,
  requireInstitutionAccess,
  requireAssessmentEngineAccess(),
  async (req, res) => {
    try {
      const payload = await buildAssessmentReportPayload(req.params.id as string);
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', 'inline; filename="ARUI_Executive_Intelligence_Report.pdf"');
      generateAruiExecutiveReport(payload, res);
    } catch (err: any) {
      return res.status(500).json({ error: err.message || 'Failed to generate Executive report' });
    }
  }
);

router.get(
  ['/assessments/:id/reports/diagnostic.pdf', '/assessments/:id/reports/diagnostic'],
  authenticate,
  requireInstitutionAccess,
  requireAssessmentEngineAccess(),
  async (req, res) => {
    try {
      const payload = await buildAssessmentReportPayload(req.params.id as string);
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', 'inline; filename="ARUI_Detailed_143_Metric_Diagnostic.pdf"');
      generateAruiDetailedDiagnosticReport(payload, res);
    } catch (err: any) {
      return res.status(500).json({ error: err.message || 'Failed to generate Diagnostic report' });
    }
  }
);

router.get(
  ['/assessments/:id/reports/board.pdf', '/assessments/:id/reports/board'],
  authenticate,
  requireInstitutionAccess,
  requireAssessmentEngineAccess(),
  async (req, res) => {
    try {
      const payload = await buildAssessmentReportPayload(req.params.id as string);
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', 'inline; filename="ARUI_Board_Scorecard.pdf"');
      generateAruiBoardScorecard(payload, res);
    } catch (err: any) {
      return res.status(500).json({ error: err.message || 'Failed to generate Board Scorecard' });
    }
  }
);

router.get(
  ['/assessments/:id/reports/dossier.pdf', '/assessments/:id/reports/dossier'],
  authenticate,
  requireInstitutionAccess,
  requireAssessmentEngineAccess(),
  async (req, res) => {
    try {
      const payload = await buildAssessmentReportPayload(req.params.id as string);
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', 'inline; filename="ARUI_Evidence_Integrity_Dossier.pdf"');
      generateAruiEvidenceDossier(payload, res);
    } catch (err: any) {
      return res.status(500).json({ error: err.message || 'Failed to generate Evidence Dossier' });
    }
  }
);

router.get(
  ['/assessments/:id/reports/roadmap.pdf', '/assessments/:id/reports/roadmap'],
  authenticate,
  requireInstitutionAccess,
  requireAssessmentEngineAccess(),
  async (req, res) => {
    try {
      const payload = await buildAssessmentReportPayload(req.params.id as string);
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', 'inline; filename="ARUI_Transformation_Roadmap.pdf"');
      generateAruiTransformationRoadmap(payload, res);
    } catch (err: any) {
      return res.status(500).json({ error: err.message || 'Failed to generate Transformation Roadmap' });
    }
  }
);

// Route: Standalone Public Institutional HTML Profile (Point 35)

router.get(
  ['/assessments/:id/profile/html', '/assessments/:id/public-profile'],
  async (req, res) => {
    try {
      const payload = await buildAssessmentReportPayload(req.params.id as string);
      const html = generateAruiPublicProfileHtml(payload);
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      return res.send(html);
    } catch (err: any) {
      return res.status(500).send('<h3>Error loading institutional public profile</h3>');
    }
  }
);

export default router;
