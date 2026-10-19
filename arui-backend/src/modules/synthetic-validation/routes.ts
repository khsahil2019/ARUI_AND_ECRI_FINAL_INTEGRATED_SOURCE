import { Router } from 'express';
import fs from 'fs';
import path from 'path';

const router = Router();
const SUITE_OUTPUT_DIR = path.resolve(process.cwd(), 'synthetic_validation/output');

function readJsonSafe(filename: string) {
  try {
    const fullPath = path.join(SUITE_OUTPUT_DIR, filename);
    if (fs.existsSync(fullPath)) {
      return JSON.parse(fs.readFileSync(fullPath, 'utf8'));
    }
  } catch (err) {
    console.error(`Error reading synthetic output ${filename}:`, err);
  }
  return null;
}

// GET /api/v1/synthetic-validation/summary
router.get(['/summary', '/'], (req, res) => {
  const assertions = readJsonSafe('synthetic_assertion_results.json');
  const verification = readJsonSafe('verification_summary.json');
  const runSummary = readJsonSafe('run_summary.json');

  if (!assertions && !runSummary) {
    return res.status(404).json({
      error: 'Synthetic validation suite results not found. Please run the suite first.',
    });
  }

  return res.json({
    status: 'ok',
    suite: 'ARUI/IAR + ECRI Synthetic Validation Suite v1',
    releaseGatePassed: assertions?.releaseGatePassed ?? false,
    generatedAt: assertions?.generatedAt || runSummary?.generatedAt,
    assertionChecks: assertions?.checks || [],
    verificationSummary: verification,
    assessmentResults: runSummary?.assessmentResults || [],
  });
});

// GET /api/v1/synthetic-validation/institutions
router.get('/institutions', (req, res) => {
  const runSummary = readJsonSafe('run_summary.json');
  if (!runSummary) {
    return res.status(404).json({ error: 'Run summary not found' });
  }

  // Group by institution
  const map = new Map<string, any>();
  for (const row of runSummary.assessmentResults || []) {
    if (!map.has(row.institutionCode)) {
      map.set(row.institutionCode, {
        code: row.institutionCode,
        name: row.institutionName,
        category: row.category,
        assessments: [],
      });
    }
    map.get(row.institutionCode).assessments.push({
      engine: row.engine,
      assessmentId: row.assessmentId,
      metricCount: row.metricCount,
      answeredQuestions: row.answered,
      evidenceFiles: row.evidenceFiles,
      guardedScore: row.guardedOverallScore,
      defaultScore: row.defaultOverallScore,
      guardFlags: row.guardFlags,
      heldMetrics: row.heldMetrics,
      confidence: row.overallEvidenceConfidence,
      reportPayloadPath: row.reportPayloadPath,
      expected: row.expected,
    });
  }

  return res.json(Array.from(map.values()));
});

// GET /api/v1/synthetic-validation/reports/:code/:engine
router.get('/reports/:code/:engine', (req, res) => {
  const { code, engine } = req.params;
  const fileName = `${code.toUpperCase()}_${engine.toLowerCase()}_report.json`;
  const reportPath = path.join(SUITE_OUTPUT_DIR, 'report_payloads', fileName);

  if (!fs.existsSync(reportPath)) {
    return res.status(404).json({ error: `Report snapshot not found for ${code} ${engine}` });
  }

  try {
    const payload = JSON.parse(fs.readFileSync(reportPath, 'utf8'));
    return res.json(payload);
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Failed to read report snapshot' });
  }
});

export default router;
