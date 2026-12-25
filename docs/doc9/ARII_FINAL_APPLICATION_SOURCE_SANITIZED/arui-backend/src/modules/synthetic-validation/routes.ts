import { Router } from 'express';
import fs from 'fs';
import path from 'path';
import { query } from '../../db/index.js';

const router = Router();
const SUITE_OUTPUT_DIR = path.resolve(process.cwd(), 'synthetic_validation/output');
const SUITE_DATA_DIR = path.resolve(process.cwd(), 'synthetic_validation/data');

function readJsonSafe(dir: string, filename: string) {
  try {
    const fullPath = path.join(dir, filename);
    if (fs.existsSync(fullPath)) {
      return JSON.parse(fs.readFileSync(fullPath, 'utf8'));
    }
  } catch (err) {
    console.error(`Error reading json ${filename}:`, err);
  }
  return null;
}

// 25 Context Field Definitions
const PROFILE_FIELDS = [
  { id: 'IP01', label: 'Institution Name', group: 'Demographics' },
  { id: 'IP02', label: 'Institution Type', group: 'Demographics' },
  { id: 'IP03', label: 'Governance / Mandate Type', group: 'Demographics' },
  { id: 'IP04', label: 'Annual Operating Budget (Crores)', group: 'Financial Scale' },
  { id: 'IP05', label: 'State / Territory', group: 'Location' },
  { id: 'IP06', label: 'Location Classification', group: 'Location' },
  { id: 'IP07', label: 'City / District', group: 'Location' },
  { id: 'IP08', label: 'Total Student Headcount', group: 'Academic Scale' },
  { id: 'IP09', label: 'Total Full-Time Faculty', group: 'Academic Scale' },
  { id: 'IP10', label: 'Active Degree Programmes', group: 'Academic Scale' },
  { id: 'IP11', label: 'Primary Discipline Focus', group: 'Disciplines' },
  { id: 'IP12', label: 'Undergraduate Programmes', group: 'Academic Scale' },
  { id: 'IP13', label: 'Doctoral / Research Programmes', group: 'Research' },
  { id: 'IP14', label: 'High-Exposure Disciplines', group: 'Disciplines' },
  { id: 'IP15', label: 'Research Intensity (Level 1–5)', group: 'Research' },
  { id: 'IP16', label: 'Research & Innovation Funding (Crores)', group: 'Financial Scale' },
  { id: 'IP17', label: 'Scenario Classification', group: 'Synthetic Scenario' },
  { id: 'IP18', label: 'Data Provenance Marker', group: 'Synthetic Scenario' },
  { id: 'IP19', label: 'Industry & Corporate Engagement', group: 'Ecosystem' },
  { id: 'IP20', label: 'Innovation & Incubation Depth', group: 'Ecosystem' },
  { id: 'IP21', label: 'Research Active Faculty Headcount', group: 'Research' },
  { id: 'IP22', label: 'Professional / Regulated Programmes', group: 'Academic Scale' },
  { id: 'IP23', label: 'Statutory Mandate Scope', group: 'Governance' },
  { id: 'IP24', label: 'Jurisdictional State', group: 'Location' },
  { id: 'IP25', label: 'International Student / Faculty Exposure', group: 'International' },
];

// GET /api/v1/synthetic-validation/summary
router.get(['/summary', '/'], (req, res) => {
  const assertions = readJsonSafe(SUITE_OUTPUT_DIR, 'synthetic_assertion_results.json');
  const verification = readJsonSafe(SUITE_OUTPUT_DIR, 'verification_summary.json');
  const runSummary = readJsonSafe(SUITE_OUTPUT_DIR, 'run_summary.json');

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
  const runSummary = readJsonSafe(SUITE_OUTPUT_DIR, 'run_summary.json');
  const institutionsDef = readJsonSafe(SUITE_DATA_DIR, 'institutions.json') || [];

  if (!runSummary) {
    return res.status(404).json({ error: 'Run summary not found' });
  }

  // Create lookup for institution metadata
  const metaMap = new Map<string, any>();
  for (const inst of institutionsDef) {
    metaMap.set(inst.code, inst);
  }

  // Group assessments by institution
  const map = new Map<string, any>();
  for (const row of runSummary.assessmentResults || []) {
    if (!map.has(row.institutionCode)) {
      const meta = metaMap.get(row.institutionCode) || {};
      map.set(row.institutionCode, {
        code: row.institutionCode,
        number: meta.number,
        name: row.institutionName,
        category: row.category,
        city: meta.city || 'India',
        state: meta.state || '',
        students: meta.students,
        faculty: meta.faculty,
        funding: meta.annual_funding_crore,
        profileDescription: meta.profile_description,
        domainTruthScores: meta.domain_truth_scores,
        expectedBehaviours: meta.expected_behaviours,
        assessments: [],
      });
    }
    map.get(row.institutionCode).assessments.push({
      engine: row.engine,
      assessmentId: row.assessmentId,
      metricCount: row.metricCount,
      answeredQuestions: row.answered,
      evidenceFiles: row.evidenceFiles,
      missingPlaceholders: row.missingEvidencePlaceholders,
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

// GET /api/v1/synthetic-validation/institutions/:code
router.get('/institutions/:code', async (req, res) => {
  const code = req.params.code.toUpperCase();
  const institutionsDef = readJsonSafe(SUITE_DATA_DIR, 'institutions.json') || [];
  const manifestDef = readJsonSafe(SUITE_DATA_DIR, 'evidence_manifest.json') || [];

  const meta = institutionsDef.find((i: any) => i.code === code);
  if (!meta) {
    return res.status(404).json({ error: `Institution ${code} not found in synthetic suite.` });
  }

  try {
    // 1. Fetch institution from database
    const instRes = await query(
      `SELECT * FROM institutions WHERE slug = $1`,
      [meta.slug]
    );
    const dbInst = instRes.rows[0];
    if (!dbInst) {
      return res.status(404).json({ error: `Institution ${code} not found in staging database. Run seed first.` });
    }

    // 2. Fetch institution profile (25 fields)
    const profRes = await query(
      `SELECT values_json FROM institution_profiles WHERE institution_id = $1 ORDER BY updated_at DESC LIMIT 1`,
      [dbInst.id]
    );
    const rawProfile = profRes.rows[0]?.values_json || {};

    const profileLabeled = PROFILE_FIELDS.map((f) => ({
      id: f.id,
      label: f.label,
      group: f.group,
      value: rawProfile[f.id] ?? rawProfile[f.id.toLowerCase()] ?? null,
    }));

    // 3. Fetch both assessments (ARUI & ECRI)
    const asmsRes = await query(
      `SELECT a.id, a.product_code, a.title, a.status, a.created_at,
              sr.id as score_run_id, sr.overall_score, sr.domain_results_json, sr.metric_results_json, sr.context_results_json,
              rep.id as report_id
       FROM assessments a
       LEFT JOIN score_runs sr ON sr.assessment_id = a.id AND sr.is_locked = true
       LEFT JOIN reports rep ON rep.assessment_id = a.id AND rep.report_type = 'SYNTHETIC_VALIDATION_REPORT'
       WHERE a.institution_id = $1
       ORDER BY a.product_code`,
      [dbInst.id]
    );

    // 4. Fetch evidence items
    const evRes = await query(
      `SELECT e.id, e.assessment_id, a.product_code, e.title, e.description, e.file_name, e.file_path, e.file_size, e.mime_type, e.file_hash, e.evidence_level, e.status, e.source_origin, e.period_covered,
              er.level as reviewed_level, er.temporal_validity_status, er.authenticity_status, er.comments
       FROM evidence_items e
       JOIN assessments a ON a.id = e.assessment_id
       LEFT JOIN evidence_reviews er ON er.evidence_id = e.id
       WHERE a.institution_id = $1
       ORDER BY e.created_at ASC`,
      [dbInst.id]
    );

    // 5. Fetch reconciliation records (contradictions)
    const reconRes = await query(
      `SELECT rr.*, a.product_code
       FROM reconciliation_records rr
       JOIN assessments a ON a.id = rr.assessment_id
       WHERE a.institution_id = $1
       ORDER BY rr.created_at DESC`,
      [dbInst.id]
    );

    // 6. Fetch anti-gaming flags
    const flagsRes = await query(
      `SELECT af.*, a.product_code
       FROM anti_gaming_flags af
       JOIN assessments a ON a.id = af.assessment_id
       WHERE a.institution_id = $1
       ORDER BY af.created_at DESC`,
      [dbInst.id]
    );

    // 7. Missing placeholders from manifest
    const missingPlaceholders = manifestDef.filter(
      (m: any) => m.institution_code === code && m.is_missing_placeholder
    );

    return res.json({
      code,
      meta,
      institution: {
        id: dbInst.id,
        name: dbInst.name,
        slug: dbInst.slug,
        city: meta.city,
        state: dbInst.state,
        district: dbInst.district,
        category: meta.category,
        profileDescription: meta.profile_description,
        profileValues: rawProfile,
        profileFields: profileLabeled,
      },
      assessments: asmsRes.rows.map((r: any) => ({
        id: r.id,
        engine: r.product_code,
        title: r.title,
        status: r.status,
        scoreRunId: r.score_run_id,
        overallScore: r.overall_score,
        domainResults: r.domain_results_json || {},
        metricCount: Object.keys(r.metric_results_json || {}).length,
        reportId: r.report_id,
        reportJsonUrl: `/api/v1/assessments/${r.id}/report`,
        reportPdfUrl: `/api/v1/assessments/${r.id}/report/pdf`,
      })),
      evidence: {
        totalUploaded: evRes.rows.length,
        items: evRes.rows,
        missingPlaceholders,
      },
      reconciliationRecords: reconRes.rows,
      antiGamingFlags: flagsRes.rows,
    });
  } catch (err: any) {
    console.error(`Error fetching synthetic institution ${code}:`, err);
    return res.status(500).json({ error: err.message || 'Database error' });
  }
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
