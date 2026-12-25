import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { fileURLToPath } from 'node:url';
import { query, pool } from '../../src/db/index.js';
import { calculateScoreRun } from '../../src/modules/scoring/engine.js';
import { buildAssessmentReportPayload } from '../../src/modules/reports/payload.js';
const __filename=fileURLToPath(import.meta.url); const __dirname=path.dirname(__filename);
const SUITE_DIR=path.resolve(__dirname,'..'); const OUT_DIR=path.join(SUITE_DIR,'output'); const UPLOAD_DIR=path.resolve(process.cwd(),'uploads','evidence');
const RESET=process.argv.includes('--reset');
const INSTITUTIONS:any[]=JSON.parse(fs.readFileSync(path.join(SUITE_DIR,'data/institutions.json'),'utf8'));
const EVIDENCE:any[]=JSON.parse(fs.readFileSync(path.join(SUITE_DIR,'data/evidence_manifest.json'),'utf8'));
const EXPECTED_METRIC_COUNTS:Record<string,number>={arui:143,ecri:132};
const stableHash=(v:unknown)=>crypto.createHash('sha256').update(JSON.stringify(v)).digest('hex');
const fileHash=(p:string)=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const clamp=(n:number,min=0,max=5)=>Math.max(min,Math.min(max,n));
function deterministic(seed:string,max:number){return crypto.createHash('sha256').update(seed).digest().readUInt32BE(0)%max;}
function promptIdFor(q:any){const code=String(q.code||q.id||'');const domain=String(q.domain_code||'');return domain&&code&&!code.startsWith(domain)?`${domain}-${code}`:code;}
function responseState(inst:any,engine:string,idx:number){const missRate=0.08+(deterministic(`${inst.code}:${engine}:miss`,24)/100);const roll=deterministic(`${inst.code}:${engine}:${idx}:state`,1000)/1000;if(roll<missRate*0.5)return'not_answered';if(roll<missRate)return'not_sure';if(roll<missRate+0.025)return'not_applicable_requested';return'answered';}
function responseValue(q:any,inst:any,engine:string){const d=Number(String(q.domain_code).slice(1))-1;const maturity=clamp(Number(inst.domain_truth_scores[d]||3)+deterministic(`${inst.code}:${engine}:${q.code}`,3)-1);const options=Array.isArray(q.options_json)?q.options_json:[];let choice:any=`opt_${maturity}`;if(options.length){const target=options.find((o:any)=>Number(o.value)===maturity)||options[Math.min(options.length-1,Math.max(0,5-maturity))];choice=target?.code||target?.id||target?.value||choice;}return{choice,maturityLevel:maturity,syntheticScenario:true,scenarioCode:inst.code};}
function profileValues(i:any){return{IP01:'synthetic_validation',IP02:i.institution_type,IP03:i.institution_type==='MBA'?'professional':'comprehensive',IP04:i.annual_funding_crore,IP05:i.state,IP06:i.location_factor,IP07:i.city,IP08:i.students,IP09:i.faculty,IP10:i.programmes,IP11:'engineering_management',IP12:i.programmes,IP13:i.doctoral_programmes,IP14:i.institution_type==='MBA'?['professional']:['engineering_cs','stem'],IP15:i.research_intensity,IP16:i.annual_funding_crore,IP17:i.category,IP18:'synthetic',IP19:i.domain_truth_scores[7]>=4?'extensive':i.domain_truth_scores[7]>=3?'moderate':'limited',IP20:i.domain_truth_scores[9]>=4?'advanced':i.domain_truth_scores[9]>=3?'emerging':'limited',IP21:i.faculty,IP22:i.programmes,IP23:i.institution_type==='MBA'?'professional':'comprehensive',IP24:i.state,IP25:i.international_exposure,synthetic:true,scenarioCode:i.code,profileDescription:i.profile_description};}
function metricRatings(inst:any,engine:string,m:any,index:number){const d=Number(String(m.domain_code).replace('D',''))-1;const truth=Number(inst.domain_truth_scores[d]||3);let maturity=clamp(truth+deterministic(`${inst.code}:${engine}:${m.full_code}:m`,3)-1);let implementation=clamp(truth+deterministic(`${inst.code}:${engine}:${m.full_code}:i`,3)-1);if(inst.category==='Policy-rich / implementation-poor'){maturity=clamp(Math.max(maturity,3+deterministic(`${m.full_code}:policy`,3)));implementation=clamp(Math.min(2,implementation));}if(inst.category==='Adversarial / anti-gaming'&&index%13===0){maturity=5;implementation=4;}const hasOutcome=engine==='arui'&&m.has_outcome!==false;const outcomes=hasOutcome&&deterministic(`${inst.code}:${m.full_code}:outcome`,5)!==0?clamp(truth+deterministic(`${m.full_code}:o`,3)-1):null;return{maturity,implementation,outcomes};}
async function main(){
 fs.mkdirSync(OUT_DIR,{recursive:true});fs.mkdirSync(UPLOAD_DIR,{recursive:true});
 const vr=await query(`SELECT id,product_code,version FROM methodology_versions WHERE is_active=true AND product_code IN ('arui','ecri') ORDER BY product_code,created_at DESC`);const versions:Record<string,any>={};for(const r of vr.rows)if(!versions[r.product_code])versions[r.product_code]=r;
 for(const e of ['arui','ecri'])if(!versions[e])throw new Error(`No active methodology version for ${e}; run npm run seed first.`);
 const metrics:Record<string,any[]>={},questions:Record<string,any[]>={};
 for(const e of ['arui','ecri']){const mr=await query(`SELECT * FROM metrics WHERE methodology_version_id=$1 ORDER BY domain_code,sort_order`,[versions[e].id]);metrics[e]=mr.rows;if(mr.rows.length!==EXPECTED_METRIC_COUNTS[e])throw new Error(`${e} registry count ${mr.rows.length}; expected ${EXPECTED_METRIC_COUNTS[e]}.`);questions[e]=(await query(`SELECT * FROM questions WHERE methodology_version_id=$1 ORDER BY domain_code,sort_order`,[versions[e].id])).rows;}

 const aruiRegistry = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../../src/methodology/registry/metrics.json'), 'utf8'));
 const ecriRegistry = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../../src/methodology/ecri_registry/metrics.json'), 'utf8'));

 if (metrics['arui'].length !== 143 || aruiRegistry.length !== 143) {
   throw new Error(`ARUI registry mismatch: DB has ${metrics['arui'].length}, source file has ${aruiRegistry.length}; expected exactly 143.`);
 }
 if (metrics['ecri'].length !== 132 || ecriRegistry.length !== 132) {
   throw new Error(`ECRI registry mismatch: DB has ${metrics['ecri'].length}, source file has ${ecriRegistry.length}; expected exactly 132.`);
 }

 for (const reg of aruiRegistry) {
   const dbM = metrics['arui'].find((m: any) => m.full_code === reg.fullCode);
   if (!dbM) throw new Error(`ARUI registry mismatch: Metric ${reg.fullCode} missing in database!`);
   if (dbM.name !== reg.name) throw new Error(`ARUI registry mismatch: Name mismatch for ${reg.fullCode} (DB: '${dbM.name}' vs Reg: '${reg.name}')`);
 }

 for (const reg of ecriRegistry) {
   const dbM = metrics['ecri'].find((m: any) => m.full_code === reg.fullCode);
   if (!dbM) throw new Error(`ECRI registry mismatch: Metric ${reg.fullCode} missing in database!`);
   if (dbM.name !== reg.name) throw new Error(`ECRI registry mismatch: Name mismatch for ${reg.fullCode} (DB: '${dbM.name}' vs Reg: '${reg.name}')`);
   if (dbM.full_code.includes('-M')) throw new Error(`Legacy database detected with ECRI D01-Mxx outputs! Do not reuse legacy database.`);
 }
 console.log('✓ Canonical registry identity verified: Exactly 143 ARUI metrics and 132 ECRI metrics match database IDs and names.');

 for (const ev of EVIDENCE) {
   const canonicalCodes = new Set(metrics[ev.engine].map((m: any) => m.full_code));
   for (const lm of (ev.linked_metrics || [])) {
     if (!canonicalCodes.has(lm.code)) {
       throw new Error(`Preflight assertion failed: Manifest metric reference '${lm.code}' (${ev.engine}) does not exist in active canonical registry!`);
     }
   }
 }
 console.log('✓ Manifest metric references verified against canonical registries.');

 if(RESET){console.log('RESET: deleting only synthetic-v3-% institutions and cascading test data.');await query(`DELETE FROM institutions WHERE slug LIKE 'synthetic-v3-%'`);}else{const ex=await query(`SELECT count(*)::int n FROM institutions WHERE slug LIKE 'synthetic-v3-%'`);if(Number(ex.rows[0].n)>0)throw new Error('Synthetic suite already exists. Use --reset only on disposable staging.');}
 const unusableRandomPassword=crypto.randomBytes(32).toString('hex');const syntheticAssessorHash=await bcrypt.hash(unusableRandomPassword,10);const ur=await query(`INSERT INTO users (institution_id,email,password_hash,name,role) VALUES (NULL,'synthetic-validation-assessor@invalid.example',$1,'Synthetic Validation Assessor','LEAD_AUDITOR') ON CONFLICT(email) DO UPDATE SET name=EXCLUDED.name,role=EXCLUDED.role RETURNING id`,[syntheticAssessorHash]);const assessorId=ur.rows[0].id;
 const evMap=new Map<string,any[]>();for(const e of EVIDENCE){const k=`${e.institution_code}:${e.engine}`;if(!evMap.has(k))evMap.set(k,[]);evMap.get(k)!.push(e);}
 const results:any[]=[];
 for(const inst of INSTITUTIONS){const ir=await query(`INSERT INTO institutions(name,slug,country,state,district) VALUES($1,$2,'India',$3,$4) RETURNING id`,[inst.name,inst.slug,inst.state,inst.district]);const institutionId=ir.rows[0].id;
  for(const engine of ['arui','ecri']){const ver=versions[engine];const ar=await query(`INSERT INTO assessments(product_code,institution_id,methodology_version_id,title,status,stage,scope_domains_json) VALUES($1,$2,$3,$4,'ASSESSOR_REVIEW','evidence',$5::jsonb) RETURNING id`,[engine,institutionId,ver.id,`SYNTHETIC VALIDATION — ${inst.code} — ${engine.toUpperCase()}`,JSON.stringify(Array.from({length:11},(_,i)=>`D${String(i+1).padStart(2,'0')}`))]);const aid=ar.rows[0].id;
   await query(`INSERT INTO institution_profiles(institution_id,assessment_id,status,values_json,completeness_score) VALUES($1,$2,'complete',$3::jsonb,100)`,[institutionId,aid,JSON.stringify(profileValues(inst))]);
   let answered=0,notSure=0,notAnswered=0,naRequested=0;const qs=questions[engine];
   for(let qi=0;qi<qs.length;qi++){const q=qs[qi],state=responseState(inst,engine,qi),pid=promptIdFor(q);let val:any=null;if(state==='answered'){val=responseValue(q,inst,engine);answered++;}else if(state==='not_sure'){val={choice:'uncertain',syntheticScenario:true};notSure++;}else if(state==='not_applicable_requested'){val={choice:'not_applicable',reason:'Synthetic scenario; applicability requires assessor review.',syntheticScenario:true};naRequested++;}else notAnswered++;await query(`INSERT INTO assessment_responses(assessment_id,prompt_id,state,response_value_json,notes,answered_at,updated_at) VALUES($1,$2,$3,$4,$5,$6,NOW())`,[aid,pid,state,val?JSON.stringify(val):null,state==='not_answered'?'Intentionally unanswered synthetic response':state==='not_sure'?'Intentionally uncertain synthetic response':state==='not_applicable_requested'?'N/A request requires review':null,state==='answered'?new Date():null]);}
   const defs=(await query(`SELECT * FROM institutional_data_definitions WHERE methodology_version_id=$1 ORDER BY domain_code,sort_order`,[ver.id])).rows;let idataMissing=0;
   for(const def of defs){const missing=deterministic(`${inst.code}:${engine}:${def.code}:idata`,100)<15;let value:number|null=null;const label=String(def.label||'').toLowerCase();if(!missing){if(label.includes('student')||label.includes('enrol'))value=inst.students;else if(label.includes('faculty')||label.includes('teacher'))value=inst.faculty;else if(label.includes('fund')||label.includes('budget')||label.includes('expenditure'))value=inst.annual_funding_crore;else if(label.includes('programme')||label.includes('program'))value=inst.programmes;else if(label.includes('placement')||label.includes('employ'))value=Math.round(inst.students*(inst.domain_truth_scores[8]/5)*0.55);else value=Number((deterministic(`${inst.code}:${def.code}:val`,1000)/10).toFixed(1));}else idataMissing++;await query(`INSERT INTO assessment_institutional_data(assessment_id,item_code,domain_code,state,value,notes) VALUES($1,$2,$3,$4,$5,$6) ON CONFLICT(assessment_id,item_code) DO UPDATE SET state=EXCLUDED.state,value=EXCLUDED.value,notes=EXCLUDED.notes`,[aid,def.code,def.domain_code,missing?'not_provided':'provided',value,missing?'Intentionally missing synthetic input':`Synthetic value for ${inst.code}`]);}
   const ms=metrics[engine];for(let mi=0;mi<ms.length;mi++){const m=ms[mi],r=metricRatings(inst,engine,m,mi);await query(`INSERT INTO metric_assessments(assessment_id,metric_full_code,domain_code,maturity,implementation,outcomes,is_na,na_reason,score,rationale) VALUES($1,$2,$3,$4,$5,$6,false,NULL,NULL,$7)`,[aid,m.full_code,m.domain_code,r.maturity,r.implementation,r.outcomes,`SYNTHETIC ground-truth assessor input; domain target=${inst.domain_truth_scores[Number(String(m.domain_code).slice(1))-1]}. Review reconciliation records for intentionally conflicting claims.`]);}
   let evidenceFiles=0,missingEvidence=0,evidenceLinks=0,reconciliationCount=0;const evs=evMap.get(`${inst.code}:${engine}`)||[];
   for(const ev of evs){if(ev.is_missing_placeholder){missingEvidence++;continue;}const src=path.join(SUITE_DIR,ev.relative_path);if(!fs.existsSync(src))throw new Error(`Missing evidence file ${src}`);const safeName=`synthetic-v3-${inst.number}-${engine}-${ev.artifact_number}-${ev.file_name}`;const target=path.join(UPLOAD_DIR,safeName);fs.copyFileSync(src,target);const digest=fileHash(target);const ei=await query(`INSERT INTO evidence_items(assessment_id,title,description,file_name,file_path,file_size,mime_type,file_hash,evidence_level,status,period_covered,source_origin) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) RETURNING id`,[aid,ev.title,`${ev.quality_notes} SYNTHETIC ONLY.`,safeName,`uploads/evidence/${safeName}`,fs.statSync(target).size,ev.mime_type,digest,ev.evidence_level,ev.status,ev.period_covered,ev.source_origin]);const eid=ei.rows[0].id;evidenceFiles++;
    for(let li=0;li<(ev.linked_metrics||[]).length;li++){const code=ev.linked_metrics[li].code;if(!ms.some((m:any)=>m.full_code===code))continue;await query(`INSERT INTO evidence_metric_links(evidence_id,metric_full_code,is_primary,notes) VALUES($1,$2,$3,$4) ON CONFLICT DO NOTHING`,[eid,code,li===0,ev.reused?'Intentional multi-metric reuse; not independent corroboration.':`Synthetic link from ${ev.quality} artifact.`]);evidenceLinks++;}
    const temporal=ev.stale?'expired':'valid';const authenticity=ev.contradiction?'conflicting_dates':(['weak_source','narrative'].includes(ev.quality)?'unverified':'verified');await query(`INSERT INTO evidence_reviews(evidence_id,assessor_id,level,authenticity_status,temporal_validity_status,comments) VALUES($1,$2,$3,$4,$5,$6)`,[eid,assessorId,ev.evidence_level,authenticity,temporal,`Synthetic validation review: ${ev.quality}; not real verification.`]);
     if(ev.contradiction){
       for(const lm of (ev.linked_metrics||[])){
         await query(`INSERT INTO reconciliation_records(assessment_id,metric_code,question_id,institution_claim,evidence_id,evidence_file_name,extracted_facts,extracted_values,extraction_confidence,reconciliation_status,detected_variance,reconciliation_explanation) VALUES($1,$2,NULL,$3,$4,$5,$6::jsonb,$7::jsonb,0.65,'POTENTIAL_MISMATCH',$8,$9)`,[aid,lm.code,ev.quality==='inflated_claim'?'Reported placement rate is 96%.':'Narrative states 92% placement.',eid,safeName,JSON.stringify([{fact:'Synthetic contradiction intentionally inserted',quality:ev.quality}]),JSON.stringify({numerator:ev.quality==='inflated_claim'?38:41,denominator:ev.quality==='inflated_claim'?140:120,headlineRate:ev.quality==='inflated_claim'?96:92}),ev.quality==='inflated_claim'?'Headline rate does not reconcile to numerator/denominator.':'Narrative and underlying values conflict.','Expected synthetic reconciliation case; claim must not be treated as verified.']);
         reconciliationCount++;
         await query(`INSERT INTO anti_gaming_flags(assessment_id,rule_code,severity,message,evidence_id,metric_full_code) VALUES($1,$2,'WARNING',$3,$4,$5)`,[aid,ev.quality==='inflated_claim'?'AG-DENOMINATOR':'AG-CONTRADICTION',`Synthetic test: ${ev.quality} evidence requires reconciliation.`,eid,lm.code]);
       }
     }
    }
    if (engine === 'ecri') {
      const expectedEcriLinks = evs.reduce((acc: number, e: any) => acc + (e.linked_metrics || []).length, 0);
      if (expectedEcriLinks > 0 && evidenceLinks === 0) {
        throw new Error(`CRITICAL PREFLIGHT FAILURE: Zero ECRI evidence-links recorded for ${inst.code} when manifest specifies ${expectedEcriLinks} valid metric links.`);
      }
    }
   const guarded=await calculateScoreRun(aid,ver.id,{enforceEvidenceGuard:true});const defaultCalc=await calculateScoreRun(aid,ver.id);const inputHash=stableHash({inst:inst.code,engine,version:ver.version,responses:answered,metrics:ms.length,evidence:evidenceFiles,links:evidenceLinks});const rn=Number((await query(`SELECT COALESCE(MAX(run_number),0)::int n FROM score_runs WHERE assessment_id=$1`,[aid])).rows[0].n)+1;
   const sr=await query(`INSERT INTO score_runs(assessment_id,methodology_version_id,run_number,is_locked,locked_at,input_hash,overall_score,domain_results_json,metric_results_json,context_results_json,cross_domain_results_json) VALUES($1,$2,$3,true,NOW(),$4,$5,$6::jsonb,$7::jsonb,$8::jsonb,$9::jsonb) RETURNING id`,[aid,ver.id,rn,inputHash,guarded.overallScore,JSON.stringify(guarded.domainResults),JSON.stringify(guarded.metricResults),JSON.stringify(guarded.contextResults),JSON.stringify(guarded.crossDomainFindings||[])]);
   const reportPayload=await buildAssessmentReportPayload(aid);reportPayload.syntheticValidation={isSynthetic:true,scenarioCode:inst.code,guardedScore:guarded.overallScore,defaultScore:defaultCalc.overallScore,guardedFlags:guarded.flags,heldMetrics:guarded.heldMetrics};const rp=await query(`INSERT INTO reports(assessment_id,score_run_id,report_type,version,payload_json) VALUES($1,$2,'SYNTHETIC_VALIDATION_REPORT','synthetic_v1',$3::jsonb) RETURNING id`,[aid,sr.rows[0].id,JSON.stringify(reportPayload)]);const payloadPath=path.join(OUT_DIR,'report_payloads',`${inst.code}_${engine}_report.json`);fs.mkdirSync(path.dirname(payloadPath),{recursive:true});fs.writeFileSync(payloadPath,JSON.stringify(reportPayload,null,2));
   results.push({institutionCode:inst.code,institutionName:inst.name,category:inst.category,engine,assessmentId:aid,methodologyVersion:ver.version,metricCount:ms.length,questionCount:qs.length,answered,notSure,notAnswered,naRequested,institutionalDataCount:defs.length,institutionalDataMissing:idataMissing,evidenceFiles,missingEvidencePlaceholders:missingEvidence,evidenceLinks,reconciliationRecords:reconciliationCount,guardedOverallScore:guarded.overallScore,defaultOverallScore:defaultCalc.overallScore,guardedDefaultScoreDifference:guarded.overallScore===null||defaultCalc.overallScore===null?null:Number((guarded.overallScore-defaultCalc.overallScore).toFixed(2)),guardFlags:guarded.flags,heldMetrics:guarded.heldMetrics,overallEvidenceConfidence:guarded.overallEvidenceConfidence,reportId:rp.rows[0].id,reportPayloadPath:path.relative(SUITE_DIR,payloadPath),evidenceQualityCounts:Object.fromEntries([...new Set(evs.map((x:any)=>x.quality))].map((q:any)=>[q,evs.filter((x:any)=>x.quality===q).length])),staleArtifacts:evs.filter((x:any)=>x.stale).length,policyOnlyArtifacts:evs.filter((x:any)=>x.quality==='policy_only').length,reuseArtifacts:evs.filter((x:any)=>x.reused).length,duplicateArtifacts:evs.filter((x:any)=>x.quality==='duplicate_like').length,expected:inst.expected_behaviours});
   console.log(`[${results.length}/40] ${inst.code} ${engine.toUpperCase()} metrics=${ms.length} questions=${answered}/${qs.length} evidence=${evidenceFiles} score=${guarded.overallScore}`);
  }
 }
 fs.writeFileSync(path.join(OUT_DIR,'run_summary.json'),JSON.stringify({generatedAt:new Date().toISOString(),syntheticOnly:true,stagingOnly:true,methodologyVersions:versions,assessmentCount:results.length,assessmentResults:results},null,2));
 const keys=Object.keys(results[0]||{});const esc=(v:any)=>{const s=typeof v==='object'&&v!==null?JSON.stringify(v):String(v??'');return '"'+s.replace(/"/g,'""')+'"';};fs.writeFileSync(path.join(OUT_DIR,'assessment_results.csv'),[keys.map(esc).join(','),...results.map(r=>keys.map(k=>esc(r[k])).join(','))].join('\n'));
 console.log(`\nSeed complete: ${INSTITUTIONS.length} synthetic institutions, ${results.length} assessments. Outputs: ${OUT_DIR}`);console.log('Guarded-vs-default score differences are diagnostic findings, not automatic passes.');await pool.end();
}
main().catch(async e=>{console.error('Synthetic suite failed:',e);try{await pool.end()}catch{}process.exit(1)});
