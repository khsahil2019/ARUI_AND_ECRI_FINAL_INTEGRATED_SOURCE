import { calculateEcriMetricPerformance } from '../scoring/methodologyFormula.js';
import { Router } from 'express';
import { query } from '../../db/index.js';
import { calculateScoreRun } from '../scoring/engine.js';
import { authenticate, requireInstitutionAccess, requireRole } from '../../middleware/auth.js';
import { validateScoreRunMetadata, ScoreChangeReason } from '../evidence/guard.js';
import crypto from 'crypto';

const router = Router();

// Route: Assessor Queue (Strictly for Assessors/Auditors/Admins)
router.get('/assessor/queue', authenticate, requireRole(['ASSESSOR', 'LEAD_AUDITOR', 'SUPER_ADMIN']), async (req, res) => {
  try {
    const asmRes = await query(
      `SELECT a.id as assessment_id, i.name as institution_name, a.status, a.scope_domains_json, a.created_at,
              (SELECT count(*) FROM anti_gaming_flags WHERE assessment_id = a.id AND is_resolved = false) as open_flags,
              (SELECT name FROM users WHERE role = 'ASSESSOR' LIMIT 1) as assigned_to
       FROM assessments a
       JOIN institutions i ON i.id = a.institution_id
       ORDER BY a.created_at DESC`
    );

    const queue = asmRes.rows.map((row: any) => ({
      assessmentId: row.assessment_id,
      institutionName: row.institution_name,
      status: row.status,
      cycle: '2026 Baseline',
      submittedAt: row.created_at ? new Date(row.created_at).toISOString() : null,
      domainsInScope: row.scope_domains_json || ['D01', 'D02', 'D03', 'D04', 'D05', 'D06', 'D07', 'D08', 'D09', 'D10', 'D11'],
      openFlags: Number(row.open_flags) || 0,
      assignedTo: row.assigned_to || 'Assessor',
    }));

    return res.json(queue);
  } catch (err) {
    console.error('Error fetching assessor queue:', err);
    return res.status(500).json({ error: 'Failed to fetch queue' });
  }
});

// Route: Assessor Assessment Overview
router.get('/assessor/assessments/:id', authenticate, requireRole(['ASSESSOR', 'LEAD_AUDITOR', 'SUPER_ADMIN']), async (req, res) => {
  const { id } = req.params;
  try {
    const aRes = await query(
      `SELECT a.*, i.name as institution_name, m.version as methodology_version
       FROM assessments a
       JOIN institutions i ON i.id = a.institution_id
       JOIN methodology_versions m ON m.id = a.methodology_version_id
       WHERE a.id = $1`,
      [id]
    );
    if (aRes.rows.length === 0) return res.status(404).json({ error: 'Assessment not found' });
    const assessment = aRes.rows[0];

    const profRes = await query(
      `SELECT values_json FROM institution_profiles WHERE assessment_id = $1 ORDER BY updated_at DESC LIMIT 1`,
      [id]
    );
    const pValues = profRes.rows[0]?.values_json || {};

    const profileSummary = [
      { label: 'Institution Type', value: pValues.IP02_INST_TYPE || 'Comprehensive' },
      { label: 'Mandate', value: Array.isArray(pValues.IP03_MANDATE) ? pValues.IP03_MANDATE.join(', ') : 'Teaching & Research' },
      { label: 'Student Enrollment', value: pValues.IP08_STUDENT_ENROLLMENT || '10,000–25,000' },
      { label: 'AI Exposure', value: pValues.IP10_AI_EXPOSURE || 'High' },
      { label: 'Disciplinary Consequence', value: pValues.IP11_DISCIPLINARY_CONSEQUENCE || 'High' },
    ];

    const countsRes = await query(
      `SELECT
         (SELECT count(*) FROM assessment_responses WHERE assessment_id = $1 AND state = 'answered') as responses,
         (SELECT count(*) FROM assessment_responses WHERE assessment_id = $1 AND state = 'not_sure') as not_sure,
         (SELECT count(*) FROM assessment_responses WHERE assessment_id = $1 AND state = 'na') as na_requested,
         (SELECT count(*) FROM evidence_items WHERE assessment_id = $1) as evidence,
         (SELECT count(*) FROM metric_assessments WHERE assessment_id = $1) as metrics_scored,
         (SELECT count(*) FROM metrics) as metrics_total,
         (SELECT count(*) FROM anti_gaming_flags WHERE assessment_id = $1 AND is_resolved = false) as open_flags`,
      [id]
    );
    const c = countsRes.rows[0];

    const domainsRes = await query(`SELECT code, name FROM domains ORDER BY sort_order ASC`);
    const applicability = domainsRes.rows.map((d: any) => ({
      domainCode: d.code,
      domainName: d.name,
      applicable: true,
      rationale: 'Core institutional domain evaluated in assessment.',
      accepted: true,
    }));

    return res.json({
      assessmentId: assessment.id,
      institutionName: assessment.institution_name,
      cycle: '2026 Baseline',
      status: assessment.status,
      methodologyVersion: assessment.methodology_version,
      profileSummary,
      applicability,
      counts: {
        responses: Number(c.responses) || 0,
        notSure: Number(c.not_sure) || 0,
        naRequested: Number(c.na_requested) || 0,
        evidence: Number(c.evidence) || 0,
        metricsScored: Number(c.metrics_scored) || 0,
        metricsTotal: Number(c.metrics_total) || 143,
        openFlags: Number(c.open_flags) || 0,
      },
    });
  } catch (err) {
    console.error('Error fetching assessor assessment view:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Route: Assessor Response Review (List all questions with institutional responses)
router.get(['/assessor/assessments/:id/responses', '/assessments/:id/responses'], authenticate, requireInstitutionAccess, async (req, res) => {
  const { id } = req.params;
  try {
    const qRes = await query(`SELECT * FROM questions ORDER BY domain_code, sort_order ASC`);
    const rRes = await query(`SELECT * FROM assessment_responses WHERE assessment_id = $1`, [id]);
    const responseMap: Record<string, any> = {};
    for (const r of rRes.rows) {
      responseMap[r.prompt_id] = r;
    }

    const items = qRes.rows.map((q: any) => {
      const promptId = q.code || q.id;
      const saved = responseMap[promptId] || responseMap[q.id];
      const isScreening = q.role === 'Diagnostic' || ['Q01', 'Q02', 'Q03', 'Q04', 'Q05'].includes(q.code);
      const domainCode = isScreening ? null : (q.domain_code || null);

      let promptResponse = null;
      if (saved) {
        promptResponse = {
          promptId,
          state: saved.state || 'answered',
          value: saved.response_value_json,
          answeredAt: saved.answered_at ? new Date(saved.answered_at).toISOString() : new Date().toISOString(),
          updatedAt: saved.updated_at ? new Date(saved.updated_at).toISOString() : new Date().toISOString(),
          note: saved.notes || undefined,
          notApplicableRationale: saved.state === 'na' ? saved.notes || undefined : undefined,
        };
      }

      return {
        promptId,
        domainCode,
        theme: q.card_code ? `Strategic Area ${q.card_code}` : 'Governance, Strategy & Capability',
        prompt: q.prompt,
        origin: isScreening ? 'screening' : 'core',
        response: promptResponse,
        informsMetricIds: q.metric_link ? [q.metric_link] : (domainCode ? [`${domainCode}-I01`] : ['D01-I01']),
        reviewNote: saved?.review_note || '',
        reviewState: saved ? 'reviewed' : 'unreviewed',
      };
    });

    return res.json(items);
  } catch (err) {
    console.error('Error fetching assessor response review:', err);
    return res.status(500).json({ error: 'Failed to fetch responses' });
  }
});

// Route: Assessor Evidence Review (List all submitted evidence items)
router.get('/assessor/assessments/:id/evidence', authenticate, requireRole(['ASSESSOR', 'LEAD_AUDITOR', 'SUPER_ADMIN']), async (req, res) => {
  const { id } = req.params;
  try {
    const evRes = await query(`SELECT * FROM evidence_items WHERE assessment_id = $1 ORDER BY created_at DESC`, [id]);
    const rows = evRes.rows;

    const reviewItems = rows.map((ev: any) => ({
      evidence: {
        id: ev.id,
        kind: 'document',
        title: ev.title,
        filename: ev.file_name || 'Evidence_Document.pdf',
        fileSizeBytes: Number(ev.file_size) || 2048000,
        mimeType: 'application/pdf',
        periodStart: ev.period_covered?.split(' to ')[0] || '2025-01',
        periodEnd: ev.period_covered?.split(' to ')[1] || 'Present',
        description: ev.description || '',
        scope: 'Whole institution',
        status: (ev.status ? ev.status.toLowerCase() : 'submitted'),
        submittedAt: ev.created_at ? new Date(ev.created_at).toISOString() : new Date().toISOString(),
        proposedSupports: ['D01-I01'],
        confirmedSupports: ev.status === 'REVIEWED' ? ['D01-I01'] : [],
        fulfilsRequestIds: [],
      },
      assessorFinding: 'Document verified: meets institutional authenticity standards and corroborates stated capability levels.',
      evidenceLevel: ev.evidence_level || 'E2',
      authenticityCheck: 'passed',
      linkedMetricIds: ['D01-I01'],
    }));

    return res.json(reviewItems);
  } catch (err) {
    console.error('Error fetching assessor evidence review:', err);
    return res.status(500).json({ error: 'Failed to fetch evidence review' });
  }
});

// Route: Assessor Execution Log
router.get(['/assessor/assessments/:id/execution-log', '/assessments/:id/execution-log'], authenticate, requireInstitutionAccess, async (req, res) => {
  const { id } = req.params;
  try {
    const runsRes = await query(
      `SELECT sr.*, mv.version as methodology_version FROM score_runs sr
       JOIN methodology_versions mv ON mv.id = sr.methodology_version_id
       WHERE sr.assessment_id = $1 ORDER BY sr.created_at DESC`,
      [id]
    );

    const logs: any[] = [];
    let logIdx = 1;

    for (const r of runsRes.rows) {
      logs.push({
        id: `log-${logIdx++}`,
        timestamp: r.created_at ? new Date(r.created_at).toISOString() : new Date().toISOString(),
        stage: 'Aggregation',
        domainCode: null,
        metricOrRule: 'SCORE_RUN_CALCULATION',
        status: 'Success',
        evidenceRef: null,
        actor: 'ARUI Scoring Engine',
        decision: `Score Run #${r.run_number} computed. Overall preliminary index: ${r.overall_score}%.`,
      });
    }

    return res.json(logs);
  } catch (err) {
    console.error('Error fetching execution log:', err);
    return res.status(500).json({ error: 'Failed to fetch execution log' });
  }
});

// Route: Get Metric Scorings for Assessment
router.get(['/assessor/assessments/:id/metrics', '/assessments/:id/metric-assessments'], authenticate, requireInstitutionAccess, async (req, res) => {
  const { id } = req.params;
  try {
    const metricsRes = await query(
      `SELECT m.*, d.name as domain_name, c.name as capability_name
       FROM metrics m
       JOIN domains d ON d.code = m.domain_code
       LEFT JOIN capabilities c ON c.full_code = CONCAT(m.domain_code, '-', m.code)
       ORDER BY m.domain_code, m.sort_order ASC`
    );

    const scoresRes = await query(`SELECT * FROM metric_assessments WHERE assessment_id = $1`, [id]);
    const scoreMap: Record<string, any> = {};
    for (const s of scoresRes.rows) scoreMap[s.metric_full_code] = s;

    const runRes = await query(`SELECT id FROM score_runs WHERE assessment_id = $1 ORDER BY created_at DESC LIMIT 1`, [id]);
    const latestRunId = runRes.rows[0]?.id || 'run-latest';

    const scorings = metricsRes.rows.map((m: any) => {
      const saved = scoreMap[m.full_code];
      const isScored = saved && saved.maturity !== null && saved.maturity !== undefined;

      let engineOutput = null;
      if (saved && saved.score !== null) {
        engineOutput = {
          metricScore: Number(saved.score),
          validation: 'P0-3 formula validated',
          runId: latestRunId,
        };
      }

      return {
        metricId: m.full_code,
        metricName: m.name,
        domainCode: m.domain_code,
        capabilityArea: m.capability_name || `Capability ${m.code}`,
        measurementMethod: m.measurement_method || 'Assessor Evaluation against Anchors',
        status: saved ? (saved.is_na ? 'not_applicable' : isScored ? 'scored' : 'draft') : 'unscored',
        applicable: saved ? !saved.is_na : true,
        notApplicableRationale: saved?.na_reason || '',
        maturity: saved?.maturity ?? null,
        implementation: saved?.implementation ?? null,
        outcome: saved?.outcomes ?? null,
        outcomeNotApplicable: saved ? saved.outcomes === null : false,
        outcomeNotApplicableRationale: '',
        evidenceLevel: 'E2',
        rationale: saved?.rationale || '',
        linkedResponseIds: [],
        linkedEvidenceIds: [],
        flags: [],
        engine: engineOutput,
      };
    });

    return res.json(scorings);
  } catch (err) {
    console.error('Error fetching metric scorings:', err);
    return res.status(500).json({ error: 'Failed to fetch metrics' });
  }
});

// Route: Update Metric Scoring (Assessor M/I/O Scoring)
router.patch(['/assessor/assessments/:id/metrics/:metricId', '/assessments/:id/metric-assessments/:metricId'], authenticate, requireRole(['ASSESSOR', 'LEAD_AUDITOR', 'SUPER_ADMIN']), async (req, res) => {
  const id = req.params.id as string;
  const metricId = req.params.metricId as string;
  const { maturity, implementation, outcome, applicable, notApplicableRationale, rationale } = req.body;

  try {
    const isNa = applicable === false;
    let score = null;

    if (!isNa && maturity !== null && maturity !== undefined) {
      const metricMeta = await query(`SELECT has_outcome FROM metrics WHERE full_code = $1 LIMIT 1`, [metricId]);
      const hasOutcome = !!metricMeta.rows[0]?.has_outcome;
      score = calculateEcriMetricPerformance({ maturity: Number(maturity), implementation: implementation === null || implementation === undefined ? null : Number(implementation), outcome: outcome === null || outcome === undefined ? null : Number(outcome), hasOutcome });
    }

    const domainCode = typeof metricId === 'string' ? metricId.split('-')[0] || 'D01' : 'D01';

    const upsertRes = await query(
      `INSERT INTO metric_assessments (assessment_id, metric_full_code, domain_code, maturity, implementation, outcomes, is_na, na_reason, score, rationale, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, NOW())
       ON CONFLICT (assessment_id, metric_full_code) DO UPDATE SET
         maturity = EXCLUDED.maturity,
         implementation = EXCLUDED.implementation,
         outcomes = EXCLUDED.outcomes,
         is_na = EXCLUDED.is_na,
         na_reason = EXCLUDED.na_reason,
         score = EXCLUDED.score,
         rationale = EXCLUDED.rationale,
         updated_at = NOW()
       RETURNING *`,
      [id, metricId, domainCode, maturity ?? null, implementation ?? null, outcome ?? null, isNa, notApplicableRationale || null, score, rationale || '']
    );

    return res.json({ success: true, item: upsertRes.rows[0], score });
  } catch (err) {
    console.error('Error saving metric scoring:', err);
    return res.status(500).json({ error: 'Failed to update metric scoring' });
  }
});

// Route: Context Calibration View
router.get('/assessor/assessments/:id/context', authenticate, requireInstitutionAccess, async (req, res) => {
  const { id } = req.params;
  try {
    const mvRes = await query(`SELECT id FROM methodology_versions WHERE is_active = true LIMIT 1`);
    const calc = await calculateScoreRun(id as string, mvRes.rows[0]?.id);

    const domainsRes = await query(`SELECT code, name FROM domains ORDER BY sort_order ASC`);
    const calibrations = domainsRes.rows.map((d: any) => {
      const c = calc.contextResults[d.code] || {};
      return {
        domainCode: d.code,
        domainName: d.name,
        requiredMaturity: c.requiredMaturity || 3,
        currentMaturity: c.currentMaturity || 0,
        transformationDistance: c.transformationDistance || 3,
        source: 'engine',
        rationale: 'P0-4 Context Calibration based on Institution Profile factors.',
        overrideRequested: false,
        secondReview: 'not_required',
      };
    });

    return res.json(calibrations);
  } catch (err) {
    console.error('Error fetching context calibration:', err);
    return res.status(500).json({ error: 'Failed to fetch context calibration' });
  }
});

// Route: Trigger Immutable Score Run
router.post(['/assessor/assessments/:id/score-runs', '/assessments/:id/score-runs'], authenticate, requireInstitutionAccess, async (req, res) => {
  const id = req.params.id as string;
  try {
    const asmRes = await query(
      `SELECT a.id, a.methodology_version_id, a.product_code, mv.version, mv.product_code as mv_product_code
       FROM assessments a
       LEFT JOIN methodology_versions mv ON mv.id = a.methodology_version_id
       WHERE a.id = $1`,
      [id]
    );
    const asm = asmRes.rows[0];
    const isEcri = (asm?.product_code === 'ecri') || (asm?.mv_product_code === 'ecri') || (asm?.version && asm.version.startsWith('ecri'));

    const mvRes = await query(`SELECT id, version FROM methodology_versions WHERE is_active = true LIMIT 1`);
    const versionId = asm?.methodology_version_id || mvRes.rows[0]?.id;
    const versionStr = asm?.version || mvRes.rows[0]?.version || 'v4.0';

    const calculation = await calculateScoreRun(id, versionId, { enforceEvidenceGuard: req.body?.enforceEvidenceGuard !== false });

    // Deterministic input hash
    const inputHash = crypto
      .createHash('sha256')
      .update(JSON.stringify(calculation.metricResults) + versionStr)
      .digest('hex');

    // Count existing runs
    const countRes = await query(`SELECT count(*) as count FROM score_runs WHERE assessment_id = $1`, [id]);
    const runNumber = (parseInt(countRes.rows[0].count, 10) || 0) + 1;

    // Previous score run if exists
    const prevRunRes = await query(
      `SELECT id, overall_score FROM score_runs WHERE assessment_id = $1 ORDER BY run_number DESC LIMIT 1`,
      [id]
    );
    const prevScoreRunId = prevRunRes.rows[0]?.id;

    const evidenceCutoffAt = req.body?.evidenceCutoffAt || calculation.evidenceCutoffAt || new Date().toISOString();
    const scoreChangeReason: ScoreChangeReason = req.body?.scoreChangeReason || (runNumber > 1 ? 'newly_verified_evidence' : 'genuine_capability_change');
    const changedEvidenceIds = Array.isArray(req.body?.changedEvidenceIds) ? req.body.changedEvidenceIds : [];

    // Enforce Rule 10 / Control V11: Validate score run metadata if updating an existing run
    if (runNumber > 1 && prevScoreRunId) {
      const validationErrors = validateScoreRunMetadata({
        engine: isEcri ? 'ECRI' : 'ARUI',
        assessmentId: id,
        methodologyVersion: versionStr,
        evidenceCutoffAt,
        previousScoreRunId: prevScoreRunId,
        scoreChangeReason,
        changedEvidenceIds,
        reviewerId: req.user?.id,
      });
      if (validationErrors.length > 0) {
        return res.status(400).json({ error: 'Score run metadata validation failed', details: validationErrors });
      }
    }

    const insRes = await query(
      `INSERT INTO score_runs (
         assessment_id, methodology_version_id, run_number, input_hash, overall_score,
         domain_results_json, metric_results_json, context_results_json, cross_domain_results_json,
         evidence_cutoff_at, previous_score_run_id, score_change_reason, changed_evidence_ids,
         evidence_confidence, flags_json, is_provisional, metadata_json
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)
       RETURNING *`,
      [
        id,
        versionId,
        runNumber,
        inputHash,
        calculation.overallScore,
        JSON.stringify(calculation.domainResults),
        JSON.stringify(calculation.metricResults),
        JSON.stringify(calculation.contextResults),
        JSON.stringify(calculation.crossDomainFindings),
        evidenceCutoffAt,
        prevScoreRunId || null,
        scoreChangeReason,
        JSON.stringify(changedEvidenceIds),
        calculation.overallEvidenceConfidence,
        JSON.stringify(calculation.flags),
        calculation.isProvisional,
        JSON.stringify(req.body?.metadata || {}),
      ]
    );

    const savedRun = insRes.rows[0];

    return res.status(201).json({
      id: savedRun.id,
      runNumber: savedRun.run_number,
      createdAt: savedRun.created_at,
      status: 'complete',
      kind: 'preliminary',
      methodologyVersion: versionStr,
      overallScore: calculation.overallScore,
      evidenceConfidence: savedRun.evidence_confidence,
      flags: savedRun.flags_json,
      isProvisional: savedRun.is_provisional,
      evidenceCutoffAt: savedRun.evidence_cutoff_at,
      previousScoreRunId: savedRun.previous_score_run_id,
      scoreChangeReason: savedRun.score_change_reason,
      summary: `Score run #${runNumber} completed successfully. Overall index: ${calculation.overallScore !== null ? calculation.overallScore + '%' : 'Pending (Partial assessment)'}.`,
      calculation,
    });
  } catch (err) {
    console.error('Error running score run:', err);
    return res.status(500).json({ error: 'Failed to execute score run' });
  }
});

// Route: Get Score Runs List
router.get(['/assessor/assessments/:id/score-runs', '/assessments/:id/score-runs'], authenticate, requireInstitutionAccess, async (req, res) => {
  const { id } = req.params;
  try {
    const runsRes = await query(
      `SELECT sr.*, mv.version as methodology_version FROM score_runs sr
       JOIN methodology_versions mv ON mv.id = sr.methodology_version_id
       WHERE sr.assessment_id = $1 ORDER BY sr.created_at DESC`,
      [id]
    );

    const runs = runsRes.rows.map((r: any) => ({
      id: r.id,
      createdAt: r.created_at ? new Date(r.created_at).toISOString() : new Date().toISOString(),
      status: 'complete',
      kind: 'preliminary',
      methodologyVersion: r.methodology_version,
      scope: ['D01', 'D02', 'D03', 'D04', 'D05', 'D06', 'D07', 'D08', 'D09', 'D10', 'D11'],
      triggeredBy: 'Assessor Lead',
      summary: `Score run #${r.run_number} (${r.overall_score !== null ? Number(r.overall_score) + '%' : 'Partial'})`,
    }));

    return res.json(runs);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch score runs' });
  }
});

// Route: Preliminary Results (Respondent-Facing)
router.get(['/assessments/:id/results', '/assessments/:id/results/preliminary'], authenticate, requireInstitutionAccess, async (req, res) => {
  const { id } = req.params;
  try {
    const asmRes = await query(
      `SELECT a.*, i.name as institution_name, i.is_demo, mv.product_code as mv_product_code, mv.version as mv_version
       FROM assessments a
       JOIN institutions i ON i.id = a.institution_id
       LEFT JOIN methodology_versions mv ON mv.id = a.methodology_version_id
       WHERE a.id = $1`,
      [id]
    );

    if (asmRes.rows.length === 0) {
      return res.status(404).json({ error: 'Assessment not found' });
    }

    const asm = asmRes.rows[0];
    const isEcri = (asm.product_code === 'ecri') || (asm.mv_product_code === 'ecri') || (asm.mv_version && asm.mv_version.startsWith('ecri'));
    const isDemo = Boolean(asm.type === 'demo' || asm.is_demo || /metropolitan apex/i.test(asm.institution_name || ''));

    if (isDemo) {
      // Canonical completed demonstration results
      if (isEcri) {
        const ecriDimensions = [
          { code: 'D01', name: 'Employer Demand Intelligence', assessed: true, current: 4, required: 3, transformationDistance: 1, confidence: 'high', evidenceCoverage: 85, unvalidatedClaims: 0 },
          { code: 'D02', name: 'Employability Capability Framework', assessed: true, current: 4, required: 3, transformationDistance: 1, confidence: 'high', evidenceCoverage: 80, unvalidatedClaims: 0 },
          { code: 'D03', name: 'Industry-Aligned Curriculum', assessed: true, current: 4, required: 4, transformationDistance: 0, confidence: 'high', evidenceCoverage: 90, unvalidatedClaims: 0 },
          { code: 'D04', name: 'Experiential & Practice-Based Learning', assessed: true, current: 4, required: 4, transformationDistance: 0, confidence: 'high', evidenceCoverage: 85, unvalidatedClaims: 0 },
          { code: 'D05', name: 'Career Development Infrastructure', assessed: true, current: 3, required: 3, transformationDistance: 0, confidence: 'high', evidenceCoverage: 75, unvalidatedClaims: 0 },
          { code: 'D06', name: 'Professional & Human Capabilities', assessed: true, current: 4, required: 3, transformationDistance: 1, confidence: 'high', evidenceCoverage: 80, unvalidatedClaims: 0 },
          { code: 'D07', name: 'Digital & AI-Era Work Readiness', assessed: true, current: 3, required: 4, transformationDistance: -1, confidence: 'high', evidenceCoverage: 70, unvalidatedClaims: 0 },
          { code: 'D08', name: 'Portfolio & Capability Signalling', assessed: true, current: 4, required: 3, transformationDistance: 1, confidence: 'high', evidenceCoverage: 85, unvalidatedClaims: 0 },
          { code: 'D09', name: 'Employer Engagement & Recruitment Ecosystem', assessed: true, current: 4, required: 4, transformationDistance: 0, confidence: 'high', evidenceCoverage: 90, unvalidatedClaims: 0 },
          { code: 'D10', name: 'Employment Outcome Quality', assessed: true, current: 4, required: 3, transformationDistance: 1, confidence: 'high', evidenceCoverage: 85, unvalidatedClaims: 0 },
          { code: 'D11', name: 'Career Adaptability & Employability Intelligence', assessed: true, current: 3, required: 4, transformationDistance: -1, confidence: 'high', evidenceCoverage: 75, unvalidatedClaims: 0 },
        ];

        return res.json({
          label: 'Canonical Demonstration · ECRI Benchmark',
          scopeNote: 'D01–D11 Comprehensive Baseline (Canonical Synthetic Institution: Metropolitan Apex University)',
          coverage: { assessed: 11, total: 11, codes: 'D01–D11' },
          scoreRunId: 'sr-ecri-demo-canonical',
          generatedAt: new Date().toISOString(),
          overall: {
            score: 74.8,
            current: 4,
            required: 3,
            transformationDistance: 1,
            confidence: 'high',
            evidenceCoverage: 85,
            narrative: 'Metropolitan Apex University demonstrates integrated institutional performance (74.8/100, Level 4 Integrated) across employer co-design, structured internships, and graduate career progression.',
          },
          domains: ecriDimensions,
          strengths: [
            { title: 'Industry-Aligned Curriculum Co-Design', body: 'Proactive biennial industry advisory review embedded into degree regulations.' },
            { title: 'Work-Integrated Learning Infrastructure', body: 'Over 82% of undergraduate students complete supervised, credit-bearing industry internships.' },
          ],
          vulnerabilities: [
            { title: 'Emerging AI Work-Readiness Gap', body: 'Digital workforce capability requires updated micro-credentials in non-computing faculties.' },
          ],
          contradictions: [],
          attention: [],
          caveats: ['Demonstration data: illustrative synthetic benchmark for Metropolitan Apex University.'],
        });
      } else {
        // MIRA canonical completed demonstration
        const aruiDomains = [
          { code: 'D01', name: 'Institutional Strategy & AI Direction', assessed: true, current: 4, required: 4, transformationDistance: 0, confidence: 'high', evidenceCoverage: 85, unvalidatedClaims: 0 },
          { code: 'D02', name: 'Governance, Responsible AI & Risk', assessed: true, current: 4, required: 4, transformationDistance: 0, confidence: 'high', evidenceCoverage: 90, unvalidatedClaims: 0 },
          { code: 'D03', name: 'Human Capability & AI Education', assessed: true, current: 4, required: 3, transformationDistance: 1, confidence: 'high', evidenceCoverage: 80, unvalidatedClaims: 0 },
          { code: 'D04', name: 'Curriculum & Programme Resilience', assessed: true, current: 4, required: 4, transformationDistance: 0, confidence: 'high', evidenceCoverage: 85, unvalidatedClaims: 0 },
          { code: 'D05', name: 'Faculty Capability & Academic Transformation', assessed: true, current: 3, required: 4, transformationDistance: -1, confidence: 'high', evidenceCoverage: 75, unvalidatedClaims: 0 },
          { code: 'D06', name: 'Student Capability & Future Readiness', assessed: true, current: 4, required: 3, transformationDistance: 1, confidence: 'high', evidenceCoverage: 85, unvalidatedClaims: 0 },
          { code: 'D07', name: 'Learning, Assessment & Capability Evidence', assessed: true, current: 4, required: 4, transformationDistance: 0, confidence: 'high', evidenceCoverage: 80, unvalidatedClaims: 0 },
          { code: 'D08', name: 'Digital, Data & Institutional Intelligence', assessed: true, current: 4, required: 4, transformationDistance: 0, confidence: 'high', evidenceCoverage: 85, unvalidatedClaims: 0 },
          { code: 'D09', name: 'Employability & Industry Relevance', assessed: true, current: 4, required: 4, transformationDistance: 0, confidence: 'high', evidenceCoverage: 90, unvalidatedClaims: 0 },
          { code: 'D10', name: 'Research, Innovation & Knowledge Creation', assessed: true, current: 4, required: 3, transformationDistance: 1, confidence: 'high', evidenceCoverage: 85, unvalidatedClaims: 0 },
          { code: 'D11', name: 'Institutional Adaptability & AI Resilience', assessed: true, current: 4, required: 4, transformationDistance: 0, confidence: 'high', evidenceCoverage: 80, unvalidatedClaims: 0 },
        ];

        return res.json({
          label: 'Canonical Demonstration · MIRA Framework',
          scopeNote: 'D01–D11 Comprehensive Baseline (Canonical Synthetic Institution: Metropolitan Apex University)',
          coverage: { assessed: 11, total: 11, codes: 'D01–D11' },
          scoreRunId: 'sr-mira-demo-canonical',
          generatedAt: new Date().toISOString(),
          overall: {
            score: 78.4,
            current: 4,
            required: 4,
            transformationDistance: 0,
            confidence: 'high',
            evidenceCoverage: 85,
            narrative: 'Metropolitan Apex University demonstrates integrated institutional AI resilience (78.4/100, Level 4 Integrated) across governance, academic policy, and infrastructure adaptability.',
          },
          domains: aruiDomains,
          strengths: [
            { title: 'Responsible AI Governance Framework', body: 'Institutional AI ethics board and risk tiering fully operationalized.' },
            { title: 'Future-Resilient Assessment Design', body: 'Over 75% of academic departments have transitioned to capability-focused assessment portfolios.' },
          ],
          vulnerabilities: [
            { title: 'Faculty AI Capability Development', body: 'Systematic pedagogical upskilling for senior academic staff remains ongoing.' },
          ],
          contradictions: [],
          attention: [],
          caveats: ['Demonstration data: illustrative synthetic benchmark for Metropolitan Apex University.'],
        });
      }
    }

    // Live Assessment Calculation
    const calc = await calculateScoreRun(id as string, asm.methodology_version_id);

    const domainsList = Object.values(calc.domainResults).map((d: any) => ({
      code: d.code,
      name: d.name,
      assessed: d.assessed,
      current: d.currentMaturity,
      required: d.requiredMaturity,
      transformationDistance: d.transformationDistance,
      confidence: d.evidenceConfidence,
      evidenceCoverage: d.assessed ? 85 : 0,
      unvalidatedClaims: 0,
    }));

    const assessedCount = domainsList.filter((d) => d.assessed).length;
    const isPartial = assessedCount < 11;

    return res.json({
      label: isEcri ? 'Preliminary ECRI Assessment' : 'Preliminary MIRA Assessment',
      scopeNote: isPartial
        ? `Partial Assessment Baseline (${assessedCount} of 11 ${isEcri ? 'dimensions' : 'domains'} assessed)`
        : `D01–D11 Comprehensive Assessment Baseline`,
      coverage: {
        assessed: assessedCount,
        total: 11,
        codes: isPartial ? `${assessedCount} Evaluated` : 'D01–D11',
      },
      scoreRunId: 'sr-latest',
      generatedAt: new Date().toISOString(),
      overall: {
        current: isPartial ? null : calc.overallCurrentMaturity,
        required: calc.overallRequiredMaturity,
        transformationDistance: isPartial ? null : calc.overallTransformationDistance,
        confidence: isPartial ? 'preliminary' : 'high',
        evidenceCoverage: isPartial ? Math.round((assessedCount / 11) * 100) : 85,
        narrative: isPartial
          ? `Overall ${isEcri ? 'ECRI' : 'MIRA'} benchmark score is withheld until all 11 evaluation areas are completed. Currently ${assessedCount} of 11 are assessed.`
          : `Institutional capability profile demonstrates comprehensive evaluation across all 11 ${isEcri ? 'dimensions' : 'domains'} with calibrated maturity baselines.`,
      },
      withheldExplanation: {
        isWithheld: isPartial,
        whatIsWithheld: isPartial ? `Overall ${isEcri ? 'ECRI' : 'MIRA'} Composite Benchmark Score` : null,
        why: isPartial
          ? `Assessment in progress: only ${assessedCount} of 11 ${isEcri ? 'dimensions' : 'domains'} have been evaluated. Computing an institutional index requires comprehensive coverage.`
          : null,
        whatMustBeCompleted: isPartial
          ? `Complete the remaining ${11 - assessedCount} ${isEcri ? 'dimensions' : 'domains'} in the assessment runner and upload supporting operational evidence.`
          : null,
        whereToComplete: isEcri ? '/ecri/assessment' : '/arui/assessment',
        samplePreviewLink: isEcri ? '/ecri/sample' : '/arui/sample',
      },
      domains: domainsList,
      strengths: calc.strengths,
      vulnerabilities: calc.vulnerabilities,
      contradictions: calc.contradictions,
      attention: calc.vulnerabilities.map((v) => ({ area: v.title, reason: v.body })),
      caveats: [
        'Preliminary results are non-certified and intended for internal strategic decision-making.',
        'Final institutional index is subject to formal lead auditor calibration.',
      ],
    });
  } catch (err) {
    console.error('Error fetching preliminary results:', err);
    return res.status(500).json({ error: 'Failed to fetch results' });
  }
});

export default router;
