/** Stable report registry for ARII/ECRI/IIRA sample libraries. Keep engine-specific IDs and routes separate. */
export const REPORTS = [
  { id: "executive", title: "Executive Intelligence Report", pages: 20 },
  { id: "diagnostic", title: "Detailed Metric Diagnostic", pages: 8 },
  { id: "board", title: "Board & Leadership Scorecard", pages: 4 },
  { id: "evidence", title: "Evidence & Integrity Dossier", pages: 4 },
  { id: "transformation", title: "Transformation Report", pages: 9 },
  { id: "roadmap", title: "Transformation Roadmap", pages: 4 },
  { id: "parent", title: "Parent Interpretation Report", pages: 7 },
  { id: "student", title: "Student Interpretation Report", pages: 7 },
  { id: "employer", title: "Employer Interpretation Report", pages: 7 },
] as const;

export type ReportId = typeof REPORTS[number]["id"];

export function sampleHref(engine: "arii" | "arui" | "ecri" | "iira", id: ReportId, format: "pdf" | "html" = "pdf") {
  const dir = engine === "arui" ? "arii" : engine;
  return `/samples/${dir}/${dir}-${id}.${format}`;
}
