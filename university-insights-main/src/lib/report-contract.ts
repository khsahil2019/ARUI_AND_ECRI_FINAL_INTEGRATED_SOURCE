/** Production report boundary. No report may invent scores or substitute generic metrics. */
export type Engine = "arii" | "arui" | "ecri";
export interface FrozenRun { runId:string; engine:Engine; methodologyVersion:string; institutionId:string; completedAt:string; isPartial:boolean; overallScore:number|null; metrics:MetricResult[]; evidence:EvidenceRecord[]; actions:ActionRecord[]; }
export interface MetricResult { metricId:string; canonicalName:string; canonicalDefinition:string; domainId:string; maturity:number|null; implementation:number|null; outcome:number|null; score:number|null; requiredMaturity:number|null; transformationDistance:number|null; evidenceConfidence:number|null; evidenceIds:string[]; status:"assessed"|"not_assessed"|"not_applicable"; naRationale?:string; }
export interface EvidenceRecord { id:string; filename:string; uploadedAt:string; sha256:string; sourceDate?:string; period?:string; metricIds:string[]; status:"unreviewed"|"supported"|"partial"|"contradictory"|"rejected"; limitations:string[]; }
export interface ActionRecord { id:string; title:string; metricIds:string[]; owner:string; dueDate:string; successMeasure:string; status:string; dependencies:string[]; }
export function assertReportable(run:FrozenRun, expectedEngine:Engine, expectedMetrics:number) {
 if(run.engine!==expectedEngine) throw new Error("Engine mismatch");
 if(!run.runId || !run.methodologyVersion) throw new Error("Missing frozen run identity");
 if(run.metrics.length!==expectedMetrics) throw new Error(`Expected ${expectedMetrics} metrics, got ${run.metrics.length}`);
 const ids=run.metrics.map(m=>m.metricId); if(new Set(ids).size!==ids.length) throw new Error("Duplicate metric IDs");
 if(run.isPartial && run.overallScore!==null) throw new Error("Partial assessment cannot publish overall score");
 for(const m of run.metrics) { if(!m.canonicalName || !m.canonicalDefinition) throw new Error(`Canonical wording missing: ${m.metricId}`); if(m.status==="not_applicable"&&!m.naRationale) throw new Error(`N/A rationale required: ${m.metricId}`); }
}
