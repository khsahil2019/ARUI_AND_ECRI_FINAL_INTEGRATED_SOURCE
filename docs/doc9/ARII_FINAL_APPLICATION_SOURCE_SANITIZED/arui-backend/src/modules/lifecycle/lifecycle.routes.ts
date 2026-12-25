import { Router } from 'express';
import { authenticate } from '../../middleware/auth.js';
import { query } from '../../db/index.js';
import fs from 'node:fs';
import path from 'node:path';
import { acceptBaselineAndSchedule, createNextCycle } from './lifecycle.service.js';

const router = Router();
router.use(authenticate);

function institutionId(req:any) {
  return req.user?.institutionId || null;
}

router.get('/cycles', async (req:any,res) => {
  const institution = institutionId(req);
  if (!institution) return res.status(403).json({error:'Institution access required'});
  const result = await query(
    `SELECT id,assessment_id,cycle_type,cycle_number,anchor_date,reminder_date,
      window_opens_at,window_closes_at,status,methodology_version,completed_at
     FROM arii_assessment_cycles WHERE institution_id=$1 ORDER BY cycle_number,created_at`,
    [institution]);
  res.json({cycles:result.rows});
});

router.get('/notifications', async (req:any,res) => {
  const institution = institutionId(req);
  if (!institution) return res.status(403).json({error:'Institution access required'});
  const result = await query(
    `SELECT id,event_key,title,body,action_url,read_at,created_at
     FROM arii_in_app_notifications WHERE institution_id=$1
     ORDER BY created_at DESC LIMIT 50`,[institution]);
  res.json({notifications:result.rows});
});

router.post('/notifications/:id/read', async (req:any,res) => {
  const institution = institutionId(req);
  if (!institution) return res.status(403).json({error:'Institution access required'});
  const result = await query(
    `UPDATE arii_in_app_notifications SET read_at=NOW()
     WHERE id=$1 AND institution_id=$2 RETURNING id`,[req.params.id,institution]);
  if (!result.rowCount) return res.status(404).json({error:'Notification not found'});
  res.json({success:true});
});

router.post('/cycles/baseline/accept', async (req:any,res) => {
  const institution = institutionId(req);
  if (!institution) return res.status(403).json({error:'Institution access required'});
  const {assessmentId,methodologyVersion,scoreRunId,completedAt}=req.body||{};
  if (!assessmentId || !methodologyVersion) return res.status(400).json({error:'assessmentId and methodologyVersion are required'});
  try {
    const result = await acceptBaselineAndSchedule({
      institutionId:institution,assessmentId,methodologyVersion,scoreRunId,
      completedAt:completedAt ? new Date(completedAt) : new Date()
    });
    res.status(result.created?201:200).json(result);
  } catch (error:any) { res.status(400).json({error:error.message || 'Could not accept baseline'}); }
});

router.post('/cycles/:id/complete', async (req:any,res) => {
  const institution = institutionId(req);
  if (!institution) return res.status(403).json({error:'Institution access required'});
  const result = await query(
    `UPDATE arii_assessment_cycles SET status='COMPLETED',completed_at=NOW(),updated_at=NOW()
     WHERE id=$1 AND institution_id=$2 AND status IN ('OPEN','IN_PROGRESS','SUBMITTED','UNDER_REVIEW')
     RETURNING *`,[req.params.id,institution]);
  if (!result.rowCount) return res.status(409).json({error:'Cycle cannot be completed in its current state'});
  const completed = result.rows[0];
  const next = await createNextCycle({
    institutionId: institution,
    completedCycleId: completed.id,
    methodologyVersion: completed.methodology_version,
    scoreRunId: completed.score_run_id ?? null
  });
  res.json({cycle:completed,nextCycle:next});
});

router.post('/cycles/:id/schedule-next', async (req:any,res) => {
  const institution = institutionId(req);
  if (!institution) return res.status(403).json({error:'Institution access required'});
  const {methodologyVersion,scoreRunId,annual}=req.body||{};
  if (!methodologyVersion) return res.status(400).json({error:'methodologyVersion is required'});
  try {
    const result=await createNextCycle({
      institutionId:institution,completedCycleId:req.params.id,methodologyVersion,scoreRunId,annual:Boolean(annual)
    });
    res.status(result.created?201:200).json(result);
  } catch (error:any) { res.status(400).json({error:error.message || 'Could not schedule next cycle'}); }
});



router.get('/methodology/assessment-map', (_req,res) => {
  const base = path.resolve(process.cwd(),'src/methodology/registry');
  const read = (name:string) => {
    const p=path.join(base,name);
    if (!fs.existsSync(p)) throw new Error(`Missing ARII registry: ${name}`);
    return JSON.parse(fs.readFileSync(p,'utf8'));
  };
  try {
    res.json({
      questionMetricMap:read('arii_question_metric_map.json'),
      completeMetricQuestionMap:read('arii_complete_metric_question_map.json'),
      metricEvidence:read('arii_metric_evidence_specifications.json'),
      metricCoverageReconciliation:read('arii_metric_coverage_reconciliation.json'),
      quarterRules:read('arii_quarter_rules.json'),
      continuityTriggers:read('arii_continuity_triggers.json'),
      annualRenewalRules:read('arii_annual_renewal_rules.json'),
      p0_11MetricPrompts:read('pl_question_bank_v2.json')
    });
  } catch (error:any) { res.status(503).json({error:error.message}); }
});

router.get('/methodology/longitudinal-rules', (_req,res) => {
  const p = path.resolve(process.cwd(),'src/methodology/registry/arii_longitudinal_rules.json');
  if (!fs.existsSync(p)) return res.status(503).json({error:'ARII longitudinal rules registry is not installed'});
  res.json(JSON.parse(fs.readFileSync(p,'utf8')));
});

router.get('/cycles/:id/adaptive-probes', async (req:any,res) => {
  const institution = institutionId(req);
  if (!institution) return res.status(403).json({error:'Institution access required'});
  const cycle = await query(
    `SELECT id,cycle_type,status FROM arii_assessment_cycles WHERE id=$1 AND institution_id=$2`,
    [req.params.id,institution]);
  if (!cycle.rowCount) return res.status(404).json({error:'Cycle not found'});
  const p = path.resolve(process.cwd(),'src/methodology/registry/pl_question_bank_v2.json');
  if (!fs.existsSync(p)) return res.status(503).json({error:'P0-11 metric prompt registry is not installed'});
  const all = JSON.parse(fs.readFileSync(p,'utf8'));
  const metrics = String(req.query.metricCodes || '').split(',').map((x:string)=>x.trim()).filter(Boolean);
  const trigger = String(req.query.trigger || '').toUpperCase();
  const allowed = new Set(['WEAK_EVIDENCE','EXPIRED_EVIDENCE','CONTRADICTION','MATERIAL_CHANGE','RISK','ACTION_MILESTONE','PLATEAU','OUTCOME_VALIDATION']);
  if (!allowed.has(trigger)) return res.status(400).json({error:'A valid P0-11 trigger is required'});
  const selected = all.filter((x:any)=>!metrics.length || metrics.includes(x.fullCode) || metrics.includes(x.metricCode));
  res.json({cycle:cycle.rows[0],trigger,adaptive:true,baselineQuestionCount:63,metricPromptCount:selected.length,
    prompts:selected.map((x:any)=>({domainCode:x.domainCode,metricCode:x.fullCode,metricName:x.metricName,
      question:x.plainLanguageQuestion,clarification:x.clarification,evidenceRequest:x.evidenceRequest,
      publicUrlGuidance:x.publicUrlGuidance,periodGuidance:x.periodGuidance}))});
});

router.post('/cycles/:id/metric-state', async (req:any,res) => {
  const institution = institutionId(req);
  if (!institution) return res.status(403).json({error:'Institution access required'});
  const {metricCode,continuityState,priorScore,currentScore,rationale,evidenceRefs=[]}=req.body||{};
  const valid = ['REAFFIRMED','REASSESSED','RECALIBRATED','NOT_COMPARABLE','DEFERRED_NOT_OBSERVABLE','NOT_APPLICABLE','FULL_REBASELINE'];
  if (!metricCode || !valid.includes(continuityState)) return res.status(400).json({error:'metricCode and a valid continuityState are required'});
  const cycle = await query(`SELECT id FROM arii_assessment_cycles WHERE id=$1 AND institution_id=$2`,[req.params.id,institution]);
  if (!cycle.rowCount) return res.status(404).json({error:'Cycle not found'});
  const result = await query(
    `INSERT INTO arii_cycle_metric_states(cycle_id,metric_code,continuity_state,prior_score,current_score,rationale,evidence_refs,reviewed_by,reviewed_at)
     VALUES($1,$2,$3,$4,$5,$6,$7::jsonb,$8,NOW())
     ON CONFLICT(cycle_id,metric_code) DO UPDATE SET continuity_state=EXCLUDED.continuity_state,
       prior_score=EXCLUDED.prior_score,current_score=EXCLUDED.current_score,rationale=EXCLUDED.rationale,
       evidence_refs=EXCLUDED.evidence_refs,reviewed_by=EXCLUDED.reviewed_by,reviewed_at=NOW()
     RETURNING *`,
    [req.params.id,metricCode,continuityState,priorScore??null,currentScore??null,rationale??null,
     JSON.stringify(evidenceRefs),req.user?.id??null]);
  res.json({metricState:result.rows[0]});
});

export default router;
