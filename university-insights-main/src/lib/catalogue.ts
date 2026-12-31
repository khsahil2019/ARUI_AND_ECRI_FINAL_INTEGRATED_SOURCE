/**
 * STATIC CATALOGUE — presentation constants shared by the UI.
 *
 * Only names and labels live here. No scoring, routing, thresholds or
 * methodology rules exist in the frontend; those belong to the backend engine
 * (see src/api/README.md).
 */

/** Canonical domain names. Do not abbreviate or rename. */
export const domainNames = {
  D01: "Institutional Strategy, Foresight & AI Direction",
  D02: "Governance, Responsible AI & Institutional Risk",
  D03: "Human Capability, Cognitive Readiness & AI-Ready Education",
  D04: "Curriculum & Programme Future Resilience",
  D05: "Faculty Capability & Academic Workforce Transformation",
  D06: "Student Capability, Agency & Future Readiness",
  D07: "Learning, Assessment & Evidence of Capability",
  D08: "Digital, Data & Institutional Intelligence",
  D09: "Employability, Industry & Economic Relevance",
  D10: "Research, Innovation & Knowledge Creation",
  D11: "Institutional Adaptability & AI Resilience",
} as const;

export type DomainCode = keyof typeof domainNames;
export type EngineType = "arii" | "arui" | "ecri" | "iira";

export const ariiDomainNames = domainNames;
export const aruiDomainNames = domainNames;

export const ecriDimensionNames = {
  D01: "Employer Demand Intelligence",
  D02: "Employability Capability Framework",
  D03: "Industry-Aligned Curriculum",
  D04: "Experiential & Practice-Based Learning",
  D05: "Career Development Infrastructure",
  D06: "Professional & Human Capabilities",
  D07: "Digital & AI-Era Work Readiness",
  D08: "Portfolio & Capability Signalling",
  D09: "Employer Engagement & Recruitment Ecosystem",
  D10: "Employment Outcome Quality",
  D11: "Career Adaptability, Lifelong Readiness & Employability Intelligence",
} as const;

export const iiraDimensionNames = {
  D1: "Industry Intelligence & Foresight",
  D2: "Industry Strategy & Future Engagement",
  D3: "Industry Ecosystem & Relationship Depth",
  D4: "Industry-Integrated Education",
  D5: "Work-Integrated Learning & Student Exposure",
  D6: "Faculty–Industry Integration",
  D7: "Research, Knowledge & Technology Exchange",
  D8: "Industry-Funded Innovation & Venture Collaboration",
  D9: "Industry Outcomes & Strategic Value",
  D10: "Institutional Adaptation & Continuous Renewal",
  D11: "International & Future Industry Positioning",
} as const;

export type IiraDimensionCode = keyof typeof iiraDimensionNames;

export const engineConfigs = {
  arii: {
    code: "arii",
    name: "ARII Framework",
    shortTitle: "ARII",
    title: "Institutional AI Resilience Index (ARII)",
    subtitle: "Institutional AI Resilience Assessment",
    domainsLabel: "11 Domains · 143 Metrics",
    scopeCount: 11,
    metricCount: 143,
    badgeTone: "navy",
  },
  arui: {
    code: "arii",
    name: "ARII Framework",
    shortTitle: "ARII",
    title: "Institutional AI Resilience Index (ARII)",
    subtitle: "Institutional AI Resilience Assessment",
    domainsLabel: "11 Domains · 143 Metrics",
    scopeCount: 11,
    metricCount: 143,
    badgeTone: "navy",
  },
  ecri: {
    code: "ecri",
    name: "ECRI Benchmark",
    shortTitle: "ECRI",
    title: "Employability & Career Readiness Index",
    subtitle: "Industry Integration & Graduate Career Readiness Benchmark",
    domainsLabel: "11 Dimensions · 132 Metrics",
    scopeCount: 11,
    metricCount: 132,
    badgeTone: "teal",
  },
  iira: {
    code: "iira",
    name: "IIRA Benchmark",
    shortTitle: "IIRA",
    title: "Industry Integration Readiness Assessment",
    subtitle: "Enterprise & Industry Partnerships, WIL and Research Commercialisation Benchmark",
    domainsLabel: "11 Dimensions · 55 Metrics · 25 Evidence Packs",
    scopeCount: 11,
    metricCount: 55,
    badgeTone: "indigo",
  },
} as const;

export function getEngineConfig(engine: string | null | undefined) {
  const norm = engine?.toLowerCase();
  if (norm === "ecri") return engineConfigs.ecri;
  if (norm === "iira") return engineConfigs.iira;
  return engineConfigs.arii;
}

export function getFrameworkDomains(engine: string | null | undefined) {
  const norm = engine?.toLowerCase();
  if (norm === "ecri") return ecriDimensionNames;
  if (norm === "iira") return iiraDimensionNames;
  return ariiDomainNames;
}

export const domainCodes = Object.keys(domainNames) as DomainCode[];
export const iiraDomainCodes = Object.keys(iiraDimensionNames) as IiraDimensionCode[];

export const inScopeDomains: DomainCode[] = [
  "D01",
  "D02",
  "D03",
  "D04",
  "D05",
  "D06",
  "D07",
  "D08",
  "D09",
  "D10",
  "D11",
];

/** The eleven canonical assessment areas, in domain order. */
export const assessmentAreas = domainCodes.map((c) => domainNames[c]);

/**
 * Maturity levels as named in the methodology workbooks (0–5).
 * Whether respondents see these exact labels is a methodology presentation
 * decision; the workbook labels are used until instructed otherwise.
 */
export type MaturityLevel = 0 | 1 | 2 | 3 | 4 | 5;
export const maturityLabels: Record<MaturityLevel, string> = {
  0: "Absent",
  1: "Reactive",
  2: "Emerging",
  3: "Structured",
  4: "Integrated",
  5: "Adaptive",
};

export type Confidence = "low" | "moderate" | "high";

export interface ChoiceOption {
  value: string;
  label: string;
  description?: string;
}

/** Lifecycle statuses of an institutional assessment. */
export const assessmentStatusLabels = {
  draft: "Draft",
  profile: "Profile",
  pulse: "Pulse",
  assessment: "Assessment",
  evidence: "Evidence",
  preliminary: "Preliminary",
  verified: "Verified",
  locked: "Locked",
} as const;
export type AssessmentStatus = keyof typeof assessmentStatusLabels;

export const roleLabels = {
  super_admin: "MIRA Super Admin",
  mira_employee: "MIRA Operations Advisor",
  institution_admin: "Institutional Administrator",
  role_owner: "Institutional Role Owner",
  contributor: "Question Contributor",
  viewer: "Viewer",
  assessor: "Assessor",
  lead_auditor: "Lead Auditor",
} as const;
export type Role = keyof typeof roleLabels;
