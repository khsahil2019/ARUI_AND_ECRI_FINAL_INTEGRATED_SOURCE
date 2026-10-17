/** Stable report registry for ARUI/ECRI sample libraries. Keep engine-specific IDs and routes separate. */
export const REPORTS = [
 { id:"executive", title:"Executive Intelligence Report", pages:4 },
 { id:"diagnostic", title:"Detailed Metric Diagnostic", pages:7 },
 { id:"board", title:"Board & Leadership Scorecard", pages:3 },
 { id:"evidence", title:"Evidence & Integrity Dossier", pages:4 },
 { id:"transformation", title:"Transformation Report", pages:3 },
 { id:"roadmap", title:"Transformation Roadmap", pages:3 },
 { id:"parent", title:"Parent Interpretation Report", pages:2 },
 { id:"student", title:"Student Interpretation Report", pages:2 },
 { id:"employer", title:"Employer Interpretation Report", pages:2 },
] as const;
export type ReportId = typeof REPORTS[number]["id"];
export function sampleHref(engine:"arui"|"ecri", id:ReportId, format:"html"|"pdf") { return `/samples/${engine}/${engine}-${id}.${format}`; }
