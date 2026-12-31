import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { Router } from 'express';
import { query } from '../../db/index.js';
import { authenticate, requireMiraStaff, requireSuperAdmin } from '../../middleware/auth.js';
import { calculateScoreRun } from '../scoring/engine.js';
import { calculateIIRAScoreRun } from '../scoring/iiraScoringEngine.js';
import { extractDocument } from '../ai/documentExtractor.js';
import { generateMiraComprehensivePdf, type MiraReportPdfData } from './miraPdfReport.js';
import { renderMiraPublicProfileHtml, type MiraPublicProfilePayload } from './miraPublicProfile.js';
import { createAndDispatchNotification, recordAuditEvent } from './audit.service.js';

const router = Router();
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const REPORTS_DIR = path.resolve(process.cwd(), 'uploads/reports');
if (!fs.existsSync(REPORTS_DIR)) fs.mkdirSync(REPORTS_DIR, { recursive: true });

function maturityBandLabel(score: number | null): string {
  if (score === null) return 'Pending Evaluation';
  if (score >= 85) return 'Level 5 · Adaptive Benchmark';
  if (score >= 70) return 'Level 4 · Integrated Capability';
  if (score >= 55) return 'Level 3 · Structured Framework';
  if (score >= 35) return 'Level 2 · Emerging Practice';
  if (score > 0) return 'Level 1 · Initial / Reactive';
  return 'Level 0 · Absent / Unverified';
}

// 1. Trigger Post-Closure Assessment & Extraction Job (Level 5 — Section 12)
router.post('/cycles/:cycleId/assessment-jobs', authenticate, requireMiraStaff('TRIGGER_ASSESSMENT_JOBS'), async (req, res) => {
  const cycleId = String(req.params.cycleId || '');
  if (!UUID_RE.test(cycleId)) return res.status(404).json({ error: 'Cycle not found' });

  try {
    const cRes = await query(`SELECT * FROM mira_assessment_cycles WHERE id = $1`, [cycleId]);
    if (cRes.rows.length === 0) return res.status(404).json({ error: 'Assessment cycle not found' });
    const cycle = cRes.rows[0];

    if (req.user!.role === 'MIRA_EMPLOYEE' && !(req.user!.allocatedInstitutionIds || []).includes(cycle.institution_id)) {
      return res.status(403).json({ error: 'ALLOCATION_REQUIRED' });
    }

    if (!cycle.snapshot_id || !['CLOSURE_SUBMITTED', 'LOCKED', 'AI_PROCESSING', 'REPORT_READY', 'PUBLIC_APPROVED'].includes(cycle.status)) {
      return res.status(409).json({
        error: 'CLOSURE_SNAPSHOT_REQUIRED',
        message: 'Institutional process-closure declaration and immutable snapshot must be completed before running MIRA assessment processing.',
      });
    }

    const snapRes = await query(`SELECT * FROM assessment_snapshots WHERE id = $1`, [cycle.snapshot_id]);
    const snapshot = snapRes.rows[0];
    if (!snapshot) return res.status(404).json({ error: 'Snapshot not found' });

    const jobIns = await query(
      `INSERT INTO assessment_jobs (
         cycle_id, institution_id, snapshot_id, status, model_metadata_json, initiated_by, started_at
       )
       VALUES ($1,$2,$3,'RUNNING',$4,$5,NOW())
       RETURNING *`,
      [
        cycleId,
        cycle.institution_id,
        cycle.snapshot_id,
        JSON.stringify({ extractor: 'mira-deterministic-extractor-v1', scoringEngine: 'deterministic-versioned' }),
        req.user!.id,
      ]
    );
    const jobId = jobIns.rows[0].id as string;

    await query(`UPDATE mira_assessment_cycles SET status = 'AI_PROCESSING', updated_at = NOW() WHERE id = $1`, [cycleId]);

    const assignments: any[] = snapshot.assignments_json || [];
    const evidenceManifest: any[] = snapshot.evidence_manifest_json || [];
    const consolidated: any[] = snapshot.consolidated_responses_json || [];

    const consolidatedByAssign = new Map<string, any>();
    for (const c of consolidated) {
      if (c.is_latest) consolidatedByAssign.set(c.assignment_id, c);
    }

    let exceptionCount = 0;

    // Inspect evidence files & period/provenance rules (GAP-10; AI must not fabricate unverified facts)
    const linksByAssign = new Map<string, any[]>();
    for (const link of evidenceManifest) {
      if (!linksByAssign.has(link.assignment_id)) linksByAssign.set(link.assignment_id, []);
      linksByAssign.get(link.assignment_id)!.push(link);

      let extractionStatus = 'EXTRACTED';
      let exceptionReason: string | null = null;
      let extractedFields: Record<string, any> = {
        fileName: link.file_name,
        periodCovered: link.period_covered,
        sourceOrigin: link.source_origin,
      };

      const evItem = (await query(`SELECT * FROM evidence_items WHERE id = $1`, [link.evidence_id])).rows[0];
      if (!evItem || !evItem.file_path || !fs.existsSync(evItem.file_path)) {
        extractionStatus = 'UNREADABLE';
        exceptionReason = 'Documentary file missing or unreadable in object store.';
        exceptionCount++;
      } else {
        try {
          const buf = fs.readFileSync(evItem.file_path);
          const extInfo = await extractDocument(buf, evItem.mime_type || 'application/pdf', evItem.file_name);
          extractedFields.textLength = (extInfo?.text || '').length;
          if (!extInfo?.text || extInfo.text.trim().length < 10) {
            extractionStatus = 'UNREADABLE';
            exceptionReason = 'Document yielded insufficient readable text.';
            exceptionCount++;
          } else if (!evItem.period_covered || String(evItem.period_covered).trim().length < 3) {
            extractionStatus = 'MISSING_PERIOD';
            exceptionReason = 'Reporting period metadata missing from evidence provenance.';
            exceptionCount++;
          }
        } catch (err: any) {
          extractionStatus = 'UNREADABLE';
          exceptionReason = `Extraction error: ${err?.message || 'parse_failed'}`;
          exceptionCount++;
        }
      }

      const assignRow = assignments.find((a) => a.id === link.assignment_id);
      await query(
        `INSERT INTO extraction_results (
           job_id, cycle_id, institution_id, evidence_id, assignment_id,
           engine_code, metric_code, extraction_status, extracted_fields_json,
           confidence, exception_reason, model_version
         )
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,'mira-extractor-v1.1')`,
        [
          jobId,
          cycleId,
          cycle.institution_id,
          link.evidence_id,
          link.assignment_id,
          assignRow?.engine_code || 'ARII',
          assignRow?.metric_code || null,
          extractionStatus,
          JSON.stringify(extractedFields),
          extractionStatus === 'EXTRACTED' ? 0.94 : 0.35,
          exceptionReason,
        ]
      );
    }

    // Check unsupported claims (SUBMITTED response without ANY valid uploaded evidence link)
    for (const a of assignments) {
      const realLinks = (linksByAssign.get(a.id) || []).filter((l: any) => !l.is_unavailable_declaration);
      if (a.status === 'SUBMITTED' && realLinks.length === 0) {
        await query(
          `INSERT INTO extraction_results (
             job_id, cycle_id, institution_id, evidence_id, assignment_id,
             engine_code, metric_code, extraction_status, extracted_fields_json,
             confidence, exception_reason, model_version
           )
           VALUES ($1,$2,$3,NULL,$4,$5,$6,'UNSUPPORTED_CLAIM',$7,0.40,$8,'mira-extractor-v1.1')`,
          [
            jobId,
            cycleId,
            cycle.institution_id,
            a.id,
            a.engine_code,
            a.metric_code,
            JSON.stringify({ consolidatedPayload: consolidatedByAssign.get(a.id)?.response_payload_json || {} }),
            'Response submitted without supporting documentary evidence (claim not inferred as verified).',
          ]
        );
        exceptionCount++;
      }
    }

    // Run deterministic versioned scoring for provisioned engines
    const selectedEngines: string[] = Array.isArray(cycle.selected_engines_json) ? cycle.selected_engines_json : [];
    const linkedMap: Record<string, string> = cycle.linked_assessments_json || {};
    const engineScores: Record<string, any> = {};

    for (const engCode of selectedEngines) {
      const assessId = linkedMap[engCode];
      const engAssigns = assignments.filter((a) => a.engine_code === engCode);
      const totalQ = engAssigns.length;
      const completedQ = engAssigns.filter((a) => ['SUBMITTED', 'DECLARED_NOT_AVAILABLE', 'DECLARED_NO_FORMAL_DOCUMENT', 'NA_APPROVED'].includes(a.status)).length;
      const evidencedQ = engAssigns.filter((a) => (linksByAssign.get(a.id) || []).some((l: any) => !l.is_unavailable_declaration)).length;
      const unavailableQ = engAssigns.filter((a) => ['DECLARED_NOT_AVAILABLE', 'DECLARED_NO_FORMAL_DOCUMENT'].includes(a.status)).length;

      const responseCompletionPct = totalQ > 0 ? Math.round((completedQ / totalQ) * 100) : 0;
      // Section 11: Declared unavailable counts for completion, NOT evidence coverage
      const evidenceCoveragePct = totalQ > 0 ? Math.round((evidencedQ / totalQ) * 100) : 0;

      let assessedScore: number | null = null;
      let assessedDomainsCount = 0;
      let dimensionsBreakdown: any[] = [];
      let evidenceConfidence = 'limited';

      if (assessId && ['ARII', 'ECRI'].includes(engCode)) {
        const calc = await calculateScoreRun(assessId);
        assessedScore = calc.overallScore;
        assessedDomainsCount = calc.assessedDomainsCount;
        evidenceConfidence = calc.overallEvidenceConfidence;
        dimensionsBreakdown = Object.values(calc.domainResults || {}).map((d: any) => ({
          code: d.domainCode || d.code,
          name: d.domainName || d.name || d.domainCode,
          score: d.score !== null && d.score !== undefined ? Number(d.score) : null,
          assessedMetricsCount: d.assessedMetricsCount || 0,
          totalMetricsCount: d.totalMetricsCount || 0,
        }));
      } else if (assessId && engCode === 'IIRA') {
        const iiraRes = await calculateIIRAScoreRun(assessId);
        assessedScore = iiraRes.overallScore;
        const dimList = Object.values(iiraRes.dimensionResults || {});
        assessedDomainsCount = iiraRes.assessedDimensionsCount || dimList.length;
        evidenceConfidence = iiraRes.isProvisional ? 'limited' : 'strong';
        dimensionsBreakdown = dimList.map((d: any) => ({
          code: d.dimensionId,
          name: d.dimensionName,
          score: d.score,
          assessedMetricsCount: d.assessedMetricsCount || 0,
          totalMetricsCount: d.totalMetricsCount || 0,
        }));
      }

      engineScores[engCode] = {
        engineCode: engCode,
        assessedScore,
        assessedDomainsCount,
        responseCompletionPct,
        evidenceCoveragePct,
        unavailableDeclaredCount: unavailableQ,
        evidenceConfidence,
        dimensionsBreakdown,
      };
    }

    const totalQuestionsAll = assignments.length;
    const completedAll = assignments.filter((a) => ['SUBMITTED', 'DECLARED_NOT_AVAILABLE', 'DECLARED_NO_FORMAL_DOCUMENT', 'NA_APPROVED'].includes(a.status)).length;
    const evidencedAll = assignments.filter((a) => (linksByAssign.get(a.id) || []).some((l: any) => !l.is_unavailable_declaration)).length;

    const summary = {
      responseCompletionPct: totalQuestionsAll > 0 ? Math.round((completedAll / totalQuestionsAll) * 100) : 0,
      evidenceCoveragePct: totalQuestionsAll > 0 ? Math.round((evidencedAll / totalQuestionsAll) * 100) : 0,
      unavailableCount: assignments.filter((a) => ['DECLARED_NOT_AVAILABLE', 'DECLARED_NO_FORMAL_DOCUMENT'].includes(a.status)).length,
      exceptionCount,
      engineScores,
      processedAt: new Date().toISOString(),
    };

    const finalStatus = exceptionCount > 0 ? 'COMPLETED_WITH_EXCEPTIONS' : 'COMPLETED';
    const updJob = await query(
      `UPDATE assessment_jobs
       SET status = $2, summary_json = $3, completed_at = NOW(), updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [jobId, finalStatus, JSON.stringify(summary)]
    );

    await recordAuditEvent({
      actorId: req.user!.id,
      actorRole: req.user!.role,
      tenantId: cycle.institution_id,
      objectType: 'ASSESSMENT_JOB',
      objectId: jobId,
      action: 'ASSESSMENT_PROCESSING_COMPLETED',
      after: { status: finalStatus, exceptionCount, responseCompletionPct: summary.responseCompletionPct, evidenceCoveragePct: summary.evidenceCoveragePct },
    });

    return res.json({ job: updJob.rows[0], summary });
  } catch (err: any) {
    return res.status(500).json({ error: 'Assessment processing failed', message: err.message });
  }
});

// 2. Exception Queue Inspector & Resolution (Super Admin / Operations)
router.get('/extraction-results', authenticate, requireMiraStaff('TRIGGER_ASSESSMENT_JOBS'), async (req, res) => {
  try {
    const cycleId = req.query.cycleId ? String(req.query.cycleId) : null;
    const params: any[] = [];
    let where = '';
    if (cycleId && UUID_RE.test(cycleId)) {
      params.push(cycleId);
      where = `WHERE er.cycle_id = $1`;
    } else if (req.user!.role === 'MIRA_EMPLOYEE') {
      params.push(req.user!.allocatedInstitutionIds || []);
      where = `WHERE er.institution_id = ANY($1::uuid[])`;
    }

    const r = await query(
      `SELECT er.*, i.name AS institution_name, qa.question_code
       FROM extraction_results er
       JOIN institutions i ON i.id = er.institution_id
       LEFT JOIN question_assignments qa ON qa.id = er.assignment_id
       ${where}
       ORDER BY CASE WHEN er.extraction_status IN ('EXTRACTED','EXCEPTION_RESOLVED') THEN 1 ELSE 0 END, er.created_at DESC`,
      params
    );
    return res.json({ items: r.rows });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to load exception queue', message: err.message });
  }
});

router.patch('/extraction-results/:id/resolve', authenticate, requireMiraStaff('TRIGGER_ASSESSMENT_JOBS'), async (req, res) => {
  const id = String(req.params.id || '');
  const { resolutionNote } = req.body || {};
  if (!UUID_RE.test(id)) return res.status(404).json({ error: 'Extraction item not found' });
  if (!resolutionNote || String(resolutionNote).trim().length < 5) {
    return res.status(400).json({ error: 'Resolution note is required.' });
  }

  try {
    const upd = await query(
      `UPDATE extraction_results
       SET extraction_status = 'EXCEPTION_RESOLVED', resolution_note = $2, resolved_by = $3, resolved_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [id, resolutionNote.trim(), req.user!.id]
    );
    if (upd.rows.length === 0) return res.status(404).json({ error: 'Extraction item not found' });
    return res.json({ item: upd.rows[0] });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to resolve extraction exception', message: err.message });
  }
});

// Helper: Generate report artifacts from completed assessment job
async function executeReportGeneration(jobId: string, cycleId: string, actorId: string) {
  await query(`UPDATE report_jobs SET status = 'RUNNING', started_at = NOW(), updated_at = NOW() WHERE id = $1`, [jobId]);

  const cRes = await query(`SELECT * FROM mira_assessment_cycles WHERE id = $1`, [cycleId]);
  const cycle = cRes.rows[0];
  const inst = (await query(`SELECT * FROM institutions WHERE id = $1`, [cycle.institution_id])).rows[0];
  const snap = (await query(`SELECT * FROM assessment_snapshots WHERE id = $1`, [cycle.snapshot_id])).rows[0];
  const assessJob = (await query(`SELECT * FROM assessment_jobs WHERE cycle_id = $1 ORDER BY created_at DESC LIMIT 1`, [cycleId])).rows[0];
  const rJob = (await query(`SELECT * FROM report_jobs WHERE id = $1`, [jobId])).rows[0];

  const summary = assessJob?.summary_json || {};
  const engineScoresMap: Record<string, any> = summary.engineScores || {};
  const enginesRows = (await query(`SELECT code, name FROM mira_engines WHERE code = ANY($1::text[]) ORDER BY sort_order`, [cycle.selected_engines_json || []])).rows;
  const engineNameMap = new Map<string, string>(enginesRows.map((e: any) => [e.code, e.name]));

  const numericScores = Object.values(engineScoresMap)
    .map((e: any) => e.assessedScore)
    .filter((v): v is number => typeof v === 'number' && !Number.isNaN(v));
  const avgScore = numericScores.length > 0
    ? Number((numericScores.reduce((a, b) => a + b, 0) / numericScores.length).toFixed(2))
    : null;

  const priorCycles = (await query(
    `SELECT c.id, c.cycle_code, c.quarter_stage, c.closed_at,
            (SELECT summary_json FROM assessment_jobs aj WHERE aj.cycle_id = c.id ORDER BY aj.created_at DESC LIMIT 1) AS job_summary
     FROM mira_assessment_cycles c
     WHERE c.institution_id = $1 AND c.cycle_number <= $2
     ORDER BY c.cycle_number ASC`,
    [cycle.institution_id, cycle.cycle_number]
  )).rows;

  const quarterlyTimeline = priorCycles.map((pc: any) => {
    const sMap = pc.job_summary?.engineScores || {};
    const vals = Object.values(sMap).map((x: any) => x.assessedScore).filter((v): v is number => typeof v === 'number');
    const pcAvg = vals.length > 0 ? Number((vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1)) : null;
    return {
      quarterStage: pc.quarter_stage,
      cycleCode: pc.cycle_code,
      averageScore: pcAvg,
      date: pc.closed_at || new Date().toISOString(),
      summary: `${Object.keys(sMap).length} engine(s) evaluated · ${pc.job_summary?.evidenceCoveragePct ?? 0}% verified evidence coverage.`,
    };
  });

  const engineCards = Object.entries(engineScoresMap).map(([code, data]: [string, any]) => ({
    engineCode: code,
    engineName: engineNameMap.get(code) || code,
    score: data.assessedScore,
    maturityBand: maturityBandLabel(data.assessedScore),
    meaning:
      data.assessedScore !== null
        ? `Scored across ${data.assessedDomainsCount} dimensions with ${data.evidenceCoveragePct}% documentary evidence coverage (${data.evidenceConfidence} confidence).`
        : `Captured ${data.responseCompletionPct}% institutional responses; awaiting formal deterministic metric scoring.`,
    assessedDate: cycle.closed_at || new Date().toISOString(),
    evidenceCoveragePct: Number(data.evidenceCoveragePct || 0),
    confidenceLabel: String(data.evidenceConfidence || 'limited'),
  }));

  const publicSlugBase = `${String(inst.slug || 'institution').slice(0, 40)}-${cycle.cycle_code.toLowerCase().replace(/[^a-z0-9-]+/g, '-')}`;
  const publicSlug = publicSlugBase;

  const payload: MiraReportPdfData = {
    reportCode: rJob.report_code,
    generatedAt: new Date().toISOString(),
    exceptionCount: Number(summary.exceptionCount || 0),
    unavailableCount: Number(summary.unavailableCount || 0),
    institution: {
      id: inst.id,
      name: inst.name,
      institutionCode: inst.institution_code || 'MIRA-INST',
      institutionType: inst.institution_type || 'Higher Education Institution',
      location: inst.location || 'India',
      website: inst.website || null,
    },
    cycle: {
      id: cycle.id,
      cycleCode: cycle.cycle_code,
      cycleTitle: cycle.cycle_title,
      quarterStage: cycle.quarter_stage,
      closedAt: cycle.closed_at || new Date().toISOString(),
      snapshotHash: snap?.snapshot_hash || 'snapshot-pending',
    },
    overallSummary: {
      averageScore: avgScore,
      enginesCount: engineCards.length,
      evidenceCoveragePct: Number(summary.evidenceCoveragePct || 0),
      responseCompletionPct: Number(summary.responseCompletionPct || 0),
      confidenceLabel: Number(summary.evidenceCoveragePct || 0) >= 70 ? 'Strong' : Number(summary.evidenceCoveragePct || 0) >= 40 ? 'Moderate' : 'Developing',
    },
    engineCards,
    stakeholderInterpretations: {
      students: `Indicates active institutional measurement of learning systems, academic safeguards, and student capability support across ${engineCards.map((e) => e.engineCode).join(', ')}.`,
      parents: `Demonstrates transparent governance and structured improvement tracking across student development and institutional readiness (composite ${avgScore !== null ? `${avgScore}/100` : 'recorded'}).`,
      employers: `Shows institutional processes for capability building and industry alignment without guaranteeing individual graduate competence.`,
      leadership: `Provides accountable cross-department ownership across ${cycle.selected_engines_json?.length || 1} provisioned engine(s), highlighting evidence-verified priorities over self-reported assumptions.`,
      facultyAndStaff: `Clarifies shared departmental responsibilities across academic governance, teaching-learning systems, and evidence stewardship.`,
      otherStakeholders: `Publishes balanced, evidence-linked progress while explicitly separating planned transformation from verified outcomes.`,
    },
    strengths: engineCards
      .filter((e) => e.score !== null && e.score >= 50)
      .map((e) => ({ engine: e.engineCode, area: `${e.engineName} capability foundations evidenced`, evidenceCount: Math.max(1, Math.round(e.evidenceCoveragePct / 15)) })),
    improvementPriorities: [
      ...engineCards
        .filter((e) => e.evidenceCoveragePct < 80)
        .map((e) => ({
          engine: e.engineCode,
          priority: `Strengthen verified primary documentary evidence beyond ${e.evidenceCoveragePct}% coverage`,
          statusNote: 'Planned transformation priority (not yet achieved outcome)',
        })),
    ],
    quarterlyTimeline,
    limitations: [
      'MIRA assessments measure institutional capability systems and verified evidence at closure snapshot time; MIRA is not statutory accreditation and does not guarantee NAAC/NIRF grades.',
      'Declared Not Available items are disclosed as transparent operational gaps and contribute zero documentary evidence weight.',
    ],
    methodologyNote: 'Versioned deterministic scoring + AI-assisted documentary extraction preserving full source provenance.',
    publishedAt: new Date().toISOString(),
    publicSlug,
    embedUrl: `/mira/public/${publicSlug}?embed=1`,
    engineBreakdowns: Object.entries(engineScoresMap).map(([code, data]: [string, any]) => ({
      engineCode: code,
      engineName: engineNameMap.get(code) || code,
      overallScore: data.assessedScore,
      assessedDomainsCount: data.assessedDomainsCount || 0,
      evidenceConfidence: data.evidenceConfidence || 'limited',
      dimensions: data.dimensionsBreakdown || [],
    })),
    disclosedGaps: [],
  };

  const pdfPath = path.join(REPORTS_DIR, `${rJob.report_code}.pdf`);
  const { pageCount } = await generateMiraComprehensivePdf(payload, pdfPath);
  const html = renderMiraPublicProfileHtml(payload);

  const profRes = await query(
    `INSERT INTO public_profiles (
       cycle_id, institution_id, public_slug, embed_token, publication_status, profile_payload_json, rendered_html
     )
     VALUES ($1,$2,$3,$4,'DRAFT_PENDING_APPROVAL',$5,$6)
     ON CONFLICT (cycle_id) DO UPDATE SET
       profile_payload_json = EXCLUDED.profile_payload_json,
       rendered_html = EXCLUDED.rendered_html,
       updated_at = NOW()
     RETURNING id`,
    [
      cycleId,
      cycle.institution_id,
      publicSlug,
      crypto.randomBytes(16).toString('hex'),
      JSON.stringify(payload),
      html,
    ]
  );

  await query(
    `UPDATE report_jobs
     SET status = 'COMPLETED', pdf_file_path = $2, pdf_page_count = $3,
         html_profile_id = $4, payload_json = $5, completed_at = NOW(), updated_at = NOW()
     WHERE id = $1`,
    [jobId, pdfPath, pageCount, profRes.rows[0].id, JSON.stringify(payload)]
  );

  await query(`UPDATE mira_assessment_cycles SET status = 'REPORT_READY', updated_at = NOW() WHERE id = $1`, [cycleId]);

  const instAdmins = await query(
    `SELECT id, email FROM users WHERE institution_id = $1 AND role = 'INSTITUTION_ADMIN'`,
    [cycle.institution_id]
  );
  for (const adm of instAdmins.rows) {
    await createAndDispatchNotification({
      institutionId: cycle.institution_id,
      cycleId,
      userId: adm.id,
      recipientEmail: adm.email,
      eventType: 'REPORT_AND_PUBLIC_PROFILE_READY',
      severity: 'ACTION_REQUIRED',
      title: `Assessment Report Ready & Public Profile Pending Approval (${cycle.cycle_code})`,
      body: `Detailed multi-engine PDF report (${pageCount} pages) and Public HTML Profile draft are ready. Please review and approve public content before public release (Section 14).`,
      actionUrl: `/mira/institution`,
    });
  }

  await recordAuditEvent({
    actorId,
    tenantId: cycle.institution_id,
    objectType: 'REPORT_JOB',
    objectId: jobId,
    action: 'REPORT_JOB_COMPLETED',
    after: { pdfPath, pageCount, publicProfileId: profRes.rows[0].id, publicSlug },
  });
}

// 3. Admin-Triggered "Generate Assessment Report" Job (Section 13)
router.post('/cycles/:cycleId/report-jobs', authenticate, requireMiraStaff('VIEW_REPORTS'), async (req, res) => {
  const cycleId = String(req.params.cycleId || '');
  if (!UUID_RE.test(cycleId)) return res.status(404).json({ error: 'Cycle not found' });

  try {
    const cRes = await query(`SELECT * FROM mira_assessment_cycles WHERE id = $1`, [cycleId]);
    if (cRes.rows.length === 0) return res.status(404).json({ error: 'Cycle not found' });
    const cycle = cRes.rows[0];

    if (req.user!.role === 'MIRA_EMPLOYEE' && !(req.user!.allocatedInstitutionIds || []).includes(cycle.institution_id)) {
      return res.status(403).json({ error: 'ALLOCATION_REQUIRED' });
    }

    if (!cycle.snapshot_id) {
      return res.status(409).json({ error: 'CLOSURE_SNAPSHOT_REQUIRED: Institution must close submission before generating report.' });
    }

    const reportCode = `MIRA-${cycle.cycle_code}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const jobIns = await query(
      `INSERT INTO report_jobs (cycle_id, institution_id, status, report_code, initiated_by)
       VALUES ($1,$2,'QUEUED',$3,$4)
       RETURNING *`,
      [cycleId, cycle.institution_id, reportCode, req.user!.id]
    );
    const jobId = jobIns.rows[0].id;

    try {
      await executeReportGeneration(jobId, cycleId, req.user!.id);
    } catch (genErr: any) {
      await query(
        `UPDATE report_jobs SET status = 'FAILED', error_message = $2, updated_at = NOW() WHERE id = $1`,
        [jobId, genErr?.message || 'report_generation_failed']
      );
      const failedRow = (await query(`SELECT * FROM report_jobs WHERE id = $1`, [jobId])).rows[0];
      return res.status(500).json({ error: 'Report generation failed (retry available)', job: failedRow });
    }

    const completedJob = (await query(`SELECT * FROM report_jobs WHERE id = $1`, [jobId])).rows[0];
    const pubProf = (await query(`SELECT id, public_slug, publication_status FROM public_profiles WHERE cycle_id = $1`, [cycleId])).rows[0];

    return res.status(201).json({
      reportJob: completedJob,
      publicProfile: pubProf,
      pdfDownloadUrl: `/api/mira/report-jobs/${jobId}/pdf`,
    });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to start report job', message: err.message });
  }
});

// Retry failed Report Job
router.post('/report-jobs/:jobId/retry', authenticate, requireMiraStaff('VIEW_REPORTS'), async (req, res) => {
  const jobId = String(req.params.jobId || '');
  if (!UUID_RE.test(jobId)) return res.status(404).json({ error: 'Report job not found' });

  try {
    const jRes = await query(`SELECT * FROM report_jobs WHERE id = $1`, [jobId]);
    if (jRes.rows.length === 0) return res.status(404).json({ error: 'Report job not found' });
    const job = jRes.rows[0];

    await query(`UPDATE report_jobs SET retry_count = retry_count + 1, error_message = NULL WHERE id = $1`, [jobId]);
    await executeReportGeneration(jobId, job.cycle_id, req.user!.id);
    const updated = (await query(`SELECT * FROM report_jobs WHERE id = $1`, [jobId])).rows[0];
    return res.json({ reportJob: updated });
  } catch (err: any) {
    await query(`UPDATE report_jobs SET status = 'FAILED', error_message = $2 WHERE id = $1`, [jobId, err?.message || 'retry_failed']);
    return res.status(500).json({ error: 'Retry failed', message: err.message });
  }
});

// Download Generated Multi-Engine PDF Report
router.get('/report-jobs/:jobId/pdf', authenticate, async (req, res) => {
  const jobId = String(req.params.jobId || '');
  if (!UUID_RE.test(jobId)) return res.status(404).json({ error: 'Report not found' });

  try {
    const jRes = await query(`SELECT * FROM report_jobs WHERE id = $1`, [jobId]);
    if (jRes.rows.length === 0) return res.status(404).json({ error: 'Report not found' });
    const job = jRes.rows[0];

    const u = req.user!;
    const isSuper = u.role === 'SUPER_ADMIN';
    const isAllocEmp = u.role === 'MIRA_EMPLOYEE' && (u.allocatedInstitutionIds || []).includes(job.institution_id);
    const isTenant = u.institutionId === job.institution_id;
    if (!isSuper && !isAllocEmp && !isTenant) {
      return res.status(403).json({ error: 'FORBIDDEN: Report access denied.' });
    }

    if (!job.pdf_file_path || !fs.existsSync(job.pdf_file_path)) {
      return res.status(404).json({ error: 'Generated PDF artifact not found.' });
    }

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${job.report_code}.pdf"`);
    return res.sendFile(job.pdf_file_path);
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to stream PDF report', message: err.message });
  }
});

// List Institution or Admin Report Jobs
router.get('/cycles/:cycleId/report-jobs', authenticate, async (req, res) => {
  const cycleId = String(req.params.cycleId || '');
  if (!UUID_RE.test(cycleId)) return res.status(404).json({ error: 'Cycle not found' });
  try {
    const cRes = await query(`SELECT institution_id FROM mira_assessment_cycles WHERE id = $1`, [cycleId]);
    if (cRes.rows.length === 0) return res.status(404).json({ error: 'Cycle not found' });
    const instId = cRes.rows[0].institution_id;
    const u = req.user!;
    const isSuper = u.role === 'SUPER_ADMIN';
    const isAllocEmp = u.role === 'MIRA_EMPLOYEE' && (u.allocatedInstitutionIds || []).includes(instId);
    const isTenant = (u.viewAs?.institutionId || u.institutionId) === instId;
    if (!isSuper && !isAllocEmp && !isTenant) {
      return res.status(403).json({ error: 'FORBIDDEN' });
    }
    const jobs = await query(`SELECT id, cycle_id, status, report_code, pdf_page_count, retry_count, error_message, completed_at, created_at FROM report_jobs WHERE cycle_id = $1 ORDER BY created_at DESC`, [cycleId]);
    const pub = await query(`SELECT id, public_slug, publication_status, published_at FROM public_profiles WHERE cycle_id = $1`, [cycleId]);
    return res.json({ reportJobs: jobs.rows, publicProfile: pub.rows[0] || null });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to list report jobs', message: err.message });
  }
});

// 4. Institution-Approved Public HTML Profile Endpoints (Section 14)
router.get('/public/profiles/:slug', async (req, res) => {
  const slug = String(req.params.slug || '').trim();
  const format = String(req.query.format || 'json').toLowerCase();
  const preview = String(req.query.preview || '') === '1';

  try {
    const pRes = await query(`SELECT * FROM public_profiles WHERE public_slug = $1 LIMIT 1`, [slug]);
    if (pRes.rows.length === 0) {
      return res.status(404).json({ error: 'Public institutional profile not found.' });
    }
    const profile = pRes.rows[0];

    if (profile.publication_status !== 'PUBLISHED' && !preview) {
      return res.status(403).json({
        error: 'PUBLIC_PROFILE_NOT_APPROVED',
        publicationStatus: profile.publication_status,
        message: 'This institutional profile has not been approved for public release by the institution yet (Section 14).',
      });
    }

    if (preview && profile.publication_status !== 'PUBLISHED') {
      // Preview strictly requires authenticated institution or MIRA admin header
      return authenticate(req, res, () => {
        const u = req.user!;
        const allowed =
          u.role === 'SUPER_ADMIN' ||
          u.institutionId === profile.institution_id ||
          (u.role === 'MIRA_EMPLOYEE' && (u.allocatedInstitutionIds || []).includes(profile.institution_id));
        if (!allowed) return res.status(403).json({ error: 'PUBLIC_PROFILE_NOT_APPROVED' });
        if (format === 'html') {
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          return res.send(profile.rendered_html || '<p>Draft profile ready.</p>');
        }
        return res.json({ profile: profile.profile_payload_json, publicationStatus: profile.publication_status, publishedAt: profile.published_at });
      });
    }

    if (format === 'html') {
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      return res.send(profile.rendered_html || '<p>Profile available.</p>');
    }
    return res.json({
      profile: profile.profile_payload_json,
      publicationStatus: profile.publication_status,
      publishedAt: profile.published_at,
    });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to load public profile', message: err.message });
  }
});

// Super Admin: Monitoring Queue for All AI & Report Jobs
router.get('/admin/jobs', authenticate, requireSuperAdmin, async (_req, res) => {
  try {
    const [assessJobs, reportJobs, profiles] = await Promise.all([
      query(`SELECT aj.*, i.name AS institution_name, c.cycle_code FROM assessment_jobs aj JOIN institutions i ON i.id = aj.institution_id JOIN mira_assessment_cycles c ON c.id = aj.cycle_id ORDER BY aj.created_at DESC LIMIT 50`),
      query(`SELECT rj.*, i.name AS institution_name, c.cycle_code FROM report_jobs rj JOIN institutions i ON i.id = rj.institution_id JOIN mira_assessment_cycles c ON c.id = rj.cycle_id ORDER BY rj.created_at DESC LIMIT 50`),
      query(`SELECT pp.id, pp.public_slug, pp.publication_status, pp.published_at, i.name AS institution_name, c.cycle_code FROM public_profiles pp JOIN institutions i ON i.id = pp.institution_id JOIN mira_assessment_cycles c ON c.id = pp.cycle_id ORDER BY pp.updated_at DESC LIMIT 50`),
    ]);
    return res.json({ assessmentJobs: assessJobs.rows, reportJobs: reportJobs.rows, publicProfiles: profiles.rows });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to load platform jobs', message: err.message });
  }
});

export default router;
