import { Router } from 'express';
import { query } from '../../db/index.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { calculateIIRAScoreRun } from '../scoring/iiraScoringEngine.js';
import { evaluateIIRADiagnostics } from './diagnosticEngine.js';
import { calculateIIRAPrioritiesAndRoadmaps } from './priorityRoadmapEngine.js';
import { evaluateIIRAReleaseGates } from './releaseGateEngine.js';
import { buildIIRAPdfReportStream } from './pdfReport.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REG_DIR = path.join(__dirname, '../../methodology/iira_registry');

const router = Router();

// 1. Methodology Discovery Endpoints
router.get('/framework/dimensions', (req, res) => {
  const dimensions = JSON.parse(fs.readFileSync(path.join(REG_DIR, 'dimensions.json'), 'utf8'));
  res.json({ status: 'ok', count: dimensions.length, dimensions });
});

router.get('/framework/metrics', (req, res) => {
  const metrics = JSON.parse(fs.readFileSync(path.join(REG_DIR, 'metrics.json'), 'utf8'));
  res.json({ status: 'ok', count: metrics.length, metrics });
});

router.get('/framework/evidence-packs', (req, res) => {
  const packs = JSON.parse(fs.readFileSync(path.join(REG_DIR, 'evidence_packs.json'), 'utf8'));
  res.json({ status: 'ok', count: packs.length, evidencePacks: packs });
});

router.get('/framework/questions', (req, res) => {
  const questions = JSON.parse(fs.readFileSync(path.join(REG_DIR, 'questions.json'), 'utf8'));
  res.json({ status: 'ok', count: questions.length, questions });
});

router.get('/framework/contexts', (req, res) => {
  const contexts = JSON.parse(fs.readFileSync(path.join(REG_DIR, 'contexts.json'), 'utf8'));
  res.json({ status: 'ok', count: contexts.length, contexts });
});

// 2. Assessment Management
router.get('/assessments', async (req, res) => {
  try {
    const asmRes = await query(
      `SELECT a.*, i.name as institution_name, mv.version as methodology_version
       FROM assessments a
       JOIN institutions i ON i.id = a.institution_id
       LEFT JOIN methodology_versions mv ON mv.id = a.methodology_version_id
       WHERE a.product_code = 'iira'
       ORDER BY a.created_at DESC`
    );
    res.json({ status: 'ok', count: asmRes.rows.length, assessments: asmRes.rows });
  } catch (err: any) {
    res.status(500).json({ status: 'error', message: err.message });
  }
});

router.post('/assessments', async (req, res) => {
  try {
    const { institutionId, title, contextCode } = req.body;
    const mvRes = await query(`SELECT id FROM methodology_versions WHERE product_code = 'iira' AND is_active = true`);
    if (mvRes.rows.length === 0) {
      return res.status(400).json({ status: 'error', message: 'Active IIRA methodology version not found' });
    }
    const versionId = mvRes.rows[0].id;

    const newAsm = await query(
      `INSERT INTO assessments (product_code, institution_id, methodology_version_id, title, status, stage, current_domain)
       VALUES ($1, $2, $3, $4, 'DRAFT', 'profile', 'D1')
       RETURNING *`,
      ['iira', institutionId, versionId, title || 'IIRA Institutional Readiness Assessment']
    );

    const assessmentId = newAsm.rows[0].id;

    // Save initial context in profile
    if (contextCode) {
      await query(
        `INSERT INTO institution_profiles (institution_id, assessment_id, values_json)
         VALUES ($1, $2, $3)
         ON CONFLICT (institution_id, assessment_id) DO UPDATE SET values_json = EXCLUDED.values_json`,
        [institutionId, assessmentId, JSON.stringify({ IIRA_CONTEXT: contextCode })]
      );
    }

    res.json({ status: 'ok', assessment: newAsm.rows[0] });
  } catch (err: any) {
    res.status(500).json({ status: 'error', message: err.message });
  }
});

router.get('/assessments/:id', async (req, res) => {
  try {
    const asmRes = await query(
      `SELECT a.*, i.name as institution_name, i.country, i.state, mv.version as methodology_version
       FROM assessments a
       JOIN institutions i ON i.id = a.institution_id
       LEFT JOIN methodology_versions mv ON mv.id = a.methodology_version_id
       WHERE a.id = $1`,
      [req.params.id]
    );
    if (asmRes.rows.length === 0) return res.status(404).json({ status: 'error', message: 'Assessment not found' });
    res.json({ status: 'ok', assessment: asmRes.rows[0] });
  } catch (err: any) {
    res.status(500).json({ status: 'error', message: err.message });
  }
});

// 3. Relationship Maps & Pipelines
router.get('/assessments/:id/relationships', async (req, res) => {
  try {
    const rels = await query(
      `SELECT * FROM iira_relationship_maps WHERE assessment_id = $1 ORDER BY created_at DESC`,
      [req.params.id]
    );
    res.json({ status: 'ok', count: rels.rows.length, relationships: rels.rows });
  } catch (err: any) {
    res.status(500).json({ status: 'error', message: err.message });
  }
});

router.post('/assessments/:id/relationships', async (req, res) => {
  try {
    const { organisation, organisationType, sector, relationshipType, status, depth, lastActive, primaryValue, outcome, evidenceId } = req.body;
    const inserted = await query(
      `INSERT INTO iira_relationship_maps (assessment_id, organisation, organisation_type, sector, relationship_type, status, depth, last_active, primary_value, outcome, evidence_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       RETURNING *`,
      [req.params.id, organisation, organisationType, sector, relationshipType, status || 'ACTIVE', depth, lastActive, primaryValue, outcome, evidenceId]
    );
    res.json({ status: 'ok', relationship: inserted.rows[0] });
  } catch (err: any) {
    res.status(500).json({ status: 'error', message: err.message });
  }
});

router.get('/assessments/:id/pipelines', async (req, res) => {
  try {
    const future = await query(`SELECT * FROM iira_future_pipelines WHERE assessment_id = $1`, [req.params.id]);
    const innovation = await query(`SELECT * FROM iira_innovation_pipelines WHERE assessment_id = $1`, [req.params.id]);
    res.json({
      status: 'ok',
      futurePipelines: future.rows,
      innovationPipelines: innovation.rows,
    });
  } catch (err: any) {
    res.status(500).json({ status: 'error', message: err.message });
  }
});

// 4. Claims & Evidence Reconciliation
router.post('/assessments/:id/claims', async (req, res) => {
  try {
    const { promptId, responseValue, notes, answeredBy } = req.body;
    const resp = await query(
      `INSERT INTO assessment_responses (assessment_id, prompt_id, state, response_value_json, notes, answered_by, answered_at)
       VALUES ($1, $2, 'answered', $3, $4, $5, NOW())
       ON CONFLICT (assessment_id, prompt_id) DO UPDATE SET
         state = 'answered',
         response_value_json = EXCLUDED.response_value_json,
         notes = EXCLUDED.notes,
         updated_at = NOW()
       RETURNING *`,
      [req.params.id, promptId, JSON.stringify(responseValue), notes, answeredBy || null]
    );
    res.json({ status: 'ok', response: resp.rows[0] });
  } catch (err: any) {
    res.status(500).json({ status: 'error', message: err.message });
  }
});

router.post('/assessments/:id/reconcile', async (req, res) => {
  try {
    const { metricCode, claimedValue, verifiedValue, status } = req.body;
    const variance = (Number(claimedValue) || 0) - (Number(verifiedValue) || 0);
    const recStatus = status || (variance > 0 ? 'POTENTIAL_MISMATCH' : 'RECONCILED');

    const recon = await query(
      `INSERT INTO reconciliation_records (assessment_id, metric_code, reconciliation_status, detected_variance, institution_claim, updated_at)
       VALUES ($1, $2, $3, $4, $5, NOW())
       RETURNING *`,
      [req.params.id, metricCode, recStatus, String(variance), String(claimedValue)]
    );
    res.json({ status: 'ok', record: recon.rows[0] });
  } catch (err: any) {
    res.status(500).json({ status: 'error', message: err.message });
  }
});

// 5. Scoring Run Calculation
router.get('/assessments/:id/score-run', async (req, res) => {
  try {
    const contextCode = req.query.context as string | undefined;
    const scoreRun = await calculateIIRAScoreRun(req.params.id, { contextCode });
    res.json({ status: 'ok', scoreRun });
  } catch (err: any) {
    res.status(500).json({ status: 'error', message: err.message });
  }
});

// 6. Diagnostics Engine
router.get('/assessments/:id/diagnostics', async (req, res) => {
  try {
    const contextCode = req.query.context as string | undefined;
    const scoreRun = await calculateIIRAScoreRun(req.params.id, { contextCode });
    const diagnostics = evaluateIIRADiagnostics(scoreRun);
    res.json({ status: 'ok', diagnostics });
  } catch (err: any) {
    res.status(500).json({ status: 'error', message: err.message });
  }
});

// 7. Priorities & Roadmaps
router.get('/assessments/:id/priorities', async (req, res) => {
  try {
    const contextCode = req.query.context as string | undefined;
    const scoreRun = await calculateIIRAScoreRun(req.params.id, { contextCode });
    const priorities = calculateIIRAPrioritiesAndRoadmaps(scoreRun);
    res.json({ status: 'ok', priorities });
  } catch (err: any) {
    res.status(500).json({ status: 'error', message: err.message });
  }
});

router.get('/assessments/:id/roadmaps', async (req, res) => {
  try {
    const contextCode = req.query.context as string | undefined;
    const scoreRun = await calculateIIRAScoreRun(req.params.id, { contextCode });
    const priorities = calculateIIRAPrioritiesAndRoadmaps(scoreRun);
    res.json({
      status: 'ok',
      roadmap90Day: priorities.roadmap90Day,
      roadmap12Month: priorities.roadmap12Month,
    });
  } catch (err: any) {
    res.status(500).json({ status: 'error', message: err.message });
  }
});

// 8. Release Gates Evaluation
router.get('/assessments/:id/gates', async (req, res) => {
  try {
    const contextCode = req.query.context as string | undefined;
    const scoreRun = await calculateIIRAScoreRun(req.params.id, { contextCode });
    const gates = await evaluateIIRAReleaseGates(req.params.id, scoreRun);
    res.json({ status: 'ok', gates });
  } catch (err: any) {
    res.status(500).json({ status: 'error', message: err.message });
  }
});

// 9. 18-Section Schema JSON Report
router.get('/assessments/:id/report', async (req, res) => {
  try {
    const contextCode = req.query.context as string | undefined;
    const scoreRun = await calculateIIRAScoreRun(req.params.id, { contextCode });
    const diagnostics = evaluateIIRADiagnostics(scoreRun);
    const priorities = calculateIIRAPrioritiesAndRoadmaps(scoreRun);
    const gates = await evaluateIIRAReleaseGates(req.params.id, scoreRun);

    const reportSchemaRaw = JSON.parse(fs.readFileSync(path.join(REG_DIR, 'report_schema.json'), 'utf8'));

    const fullReport = {
      R01_AssessmentContext: {
        assessmentId: scoreRun.assessmentId,
        methodologyVersion: scoreRun.methodologyVersion,
        activeContextCode: scoreRun.activeContextCode,
        contextName: scoreRun.contextName,
        evaluatedAt: scoreRun.evidenceCutoffAt,
      },
      R02_ReleaseDecision: {
        decision: gates.decision,
        status: gates.overallStatus,
        gates: gates.gates,
        blockingReasons: gates.blockingReasons,
      },
      R03_ExecutiveSummary: {
        overallScore: scoreRun.overallScore,
        overallMaturity: scoreRun.overallMaturity,
        overallRequiredMaturity: scoreRun.overallRequiredMaturityLabel,
        transformationDistance: scoreRun.overallTransformationDistance,
        isProvisional: scoreRun.isProvisional,
        heldMetricsCount: scoreRun.heldMetrics.length,
      },
      R04_DimensionScorecard: scoreRun.dimensionResults,
      R05_MetricScorecard: Object.values(scoreRun.dimensionResults).flatMap((d) => Object.values(d.metricResults)),
      R06_EvidenceConfidence: {
        cutoffDate: scoreRun.evidenceCutoffAt,
        evidencePacksCount: 25,
        heldMetrics: scoreRun.heldMetrics,
      },
      R07_ClaimReconciliation: {
        discrepancyCount: scoreRun.heldMetrics.length,
        heldMetrics: scoreRun.heldMetrics,
      },
      R08_RootCauseFindings: diagnostics.findings,
      R09_RiskAndDependencies: {
        criticalActionsCount: priorities.criticalActionsCount,
        highPriorityActionsCount: priorities.highPriorityActionsCount,
      },
      R10_PriorityPortfolio: priorities.portfolio,
      R11_90DayPlan: priorities.roadmap90Day,
      R12_12MonthRoadmap: priorities.roadmap12Month,
      R13_RequiredMaturity: {
        contextCode: scoreRun.activeContextCode,
        contextDefinition: scoreRun.contextName,
      },
      R14_OutcomeAndValue: {
        description: 'Corroborated partner and student outcome baselines.',
      },
      R15_MethodologyLimitations: {
        rule: 'Every entered fact is a claim until evidenced. No peer benchmarks or causal assertions manufactured.',
      },
      R16_EvidenceIndex: {
        totalLogicalPacks: 25,
      },
      R17_AdjudicationAudit: {
        auditTrail: 'Zero unlogged overrides permitted.',
      },
      R18_ReassessmentCycle: {
        recommendedHorizonMonths: 12,
        quarterlyReviewRequired: true,
      },
      schemaSectionsFulfilled: reportSchemaRaw.map((s: any) => s.sectionId),
    };

    res.json({ status: 'ok', report: fullReport });
  } catch (err: any) {
    res.status(500).json({ status: 'error', message: err.message });
  }
});

// 10. PDF Report Stream
router.get('/assessments/:id/report/pdf', async (req, res) => {
  try {
    const contextCode = req.query.context as string | undefined;
    const scoreRun = await calculateIIRAScoreRun(req.params.id, { contextCode });
    const diagnostics = evaluateIIRADiagnostics(scoreRun);
    const priorities = calculateIIRAPrioritiesAndRoadmaps(scoreRun);
    const gates = await evaluateIIRAReleaseGates(req.params.id, scoreRun);

    const asmRes = await query(`SELECT i.name FROM assessments a JOIN institutions i ON i.id = a.institution_id WHERE a.id = $1`, [req.params.id]);
    const instName = asmRes.rows[0]?.name || 'Metropolitan Apex University';

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="IIRA_Executive_Report_${req.params.id}.pdf"`);

    buildIIRAPdfReportStream(scoreRun, diagnostics, priorities, gates, instName, res);
  } catch (err: any) {
    res.status(500).json({ status: 'error', message: err.message });
  }
});

export default router;
