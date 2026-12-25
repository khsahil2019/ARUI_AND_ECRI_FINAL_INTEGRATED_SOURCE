import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ChevronDown, ChevronUp, Layers } from "lucide-react";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/iira/sample/domains")({ component: Page });

interface DimensionInfo {
  code: string;
  name: string;
  score: number;
  cur: number;
  simpleQuestion: string;
  whyItMatters: string;
  whatIsExamined: string;
  relevantMetrics: string;
  evidenceExamples: string[];
}

const dimensionsList: DimensionInfo[] = [
  {
    code: "D01",
    name: "Industry Intelligence & Foresight",
    score: 78.5,
    cur: 4,
    simpleQuestion:
      "Does your institution systematically capture real-time industry intelligence, labor demand shifts, and technology foresight?",
    whyItMatters:
      "Prevents curriculum obsolescence and ensures Institution leadership actively aligns programme funding with evolving technology and market skill demands.",
    whatIsExamined:
      "Labor market intelligence feeds, corporate advisory council minutes, technology foresight scanning, and industry horizon reports.",
    relevantMetrics: "D01-M01 to D01-M05 (5 Canonical Metrics)",
    evidenceExamples: [
      "Real-time labor market analytics integration reports",
      "Executive corporate advisory council charters and meeting records",
      "Annual technology foresight briefing papers and curriculum impact reviews",
      "Multi-year industry engagement strategic roadmap allocations",
    ],
  },
  {
    code: "D02",
    name: "Strategic Partnerships & Governance",
    score: 74.2,
    cur: 4,
    simpleQuestion:
      "Are bilateral institutional partnerships governed by clear policies, agreements, multi-tier partner classification, and IP protections?",
    whyItMatters:
      "Protects institutional IP, prevents commercial conflicts of interest, and builds durable multi-year corporate partnerships.",
    whatIsExamined:
      "Standardized partner MOU framework, IP commercialization guidelines, partnership risk registers, and partner health metrics.",
    relevantMetrics: "D02-M01 to D02-M05 (5 Canonical Metrics)",
    evidenceExamples: [
      "Approved institutional Corporate Partnership Framework & MOU templates",
      "Intellectual property commercialization and revenue-sharing policy",
      "Multi-tiered partner classification registers (Tier 1, Tier 2, Tier 3)",
      "Partnership risk registers and bilateral conflict-of-interest checks",
    ],
  },
  {
    code: "D03",
    name: "Curriculum Co-Design & Alignment",
    score: 81.0,
    cur: 4,
    simpleQuestion:
      "Do external employers and industry leaders actively participate in co-designing, validating, and modernizing academic curricula?",
    whyItMatters:
      "Direct industry co-design closes the academia-industry skill gap and ensures graduates are day-one ready for contemporary professional practices.",
    whatIsExamined:
      "Employer advisory committee review records, co-designed industry micro-credentials, capstone briefs, and competency mappings.",
    relevantMetrics: "D03-M01 to D03-M05 (5 Canonical Metrics)",
    evidenceExamples: [
      "Departmental industry advisory board minutes across all 14 faculties",
      "Corporate co-signed syllabus modernizations and skill mappings",
      "38 industry-verified micro-credentials and specialized academic minors",
      "Employer validation sign-off records on core graduate capabilities",
    ],
  },
  {
    code: "D04",
    name: "Industry-Integrated Education",
    score: 72.8,
    cur: 3,
    simpleQuestion:
      "Are industry briefs, executive guest lectures, live corporate projects, and contemporary cases integrated into classroom pedagogy?",
    whyItMatters:
      "Grounds theoretical learning in real workplace challenges, fostering authentic problem-solving and contemporary practice.",
    whatIsExamined:
      "Industry co-teaching models, live student challenge portfolios, corporate case libraries, and industry-sponsored module rubrics.",
    relevantMetrics: "D04-M01 to D04-M05 (5 Canonical Metrics)",
    evidenceExamples: [
      "Syllabi for 120+ industry-integrated course modules",
      "Live enterprise challenge briefs and student pitch assessments",
      "Corporate co-lecturer registers and guest masterclass logs",
      "Industry-reviewed capstone and dissertation rubrics",
    ],
  },
  {
    code: "D05",
    name: "Work-Integrated Learning & Student Exposure",
    score: 75.4,
    cur: 4,
    simpleQuestion:
      "Are credit-bearing internships, clinical practicums, and work-integrated learning systematically available with universal quality safeguards?",
    whyItMatters:
      "Structured work placements validate professional capability, accelerate social mobility, and dramatically improve graduate employment conversions.",
    whatIsExamined:
      "Tri-partite placement contracts, liability insurance coverage, structured mentor evaluations, and academic supervision logs.",
    relevantMetrics: "D05-M01 to D05-M05 (5 Canonical Metrics)",
    evidenceExamples: [
      "Standardized 3-way work-integrated learning agreements covering 84% of students",
      "Institution student workplace liability and insurance policies",
      "Structured employer workplace rubrics and faculty midterm visit logs",
      "Longitudinal internship conversion telemetry and return-offer audits",
    ],
  },
  {
    code: "D06",
    name: "Faculty–Industry Integration",
    score: 77.0,
    cur: 4,
    simpleQuestion:
      "Does the institution recruit industry practitioners as faculty and provide academic professors with structured corporate immersion residencies?",
    whyItMatters:
      "Academics with active industry immersion maintain cutting-edge domain expertise, bringing immediate relevance into classrooms and labs.",
    whatIsExamined:
      "Professor-of-Practice appointments, corporate sabbatical policies, joint teaching pairing models, and industry consulting guidelines.",
    relevantMetrics: "D06-M01 to D06-M05 (5 Canonical Metrics)",
    evidenceExamples: [
      "Formal Professor-of-Practice charter with 42 active appointments",
      "Faculty industry sabbatical and corporate residency guidelines with tenure credits",
      "Co-teaching registers pairing professors with senior corporate architects",
      "Faculty commercial consulting and advisory engagement registries",
    ],
  },
  {
    code: "D07",
    name: "Research, Knowledge & Technology Exchange",
    score: 69.5,
    cur: 3,
    simpleQuestion:
      "Does the Institution engage in applied translational R&D co-funded and co-executed with industrial partners?",
    whyItMatters:
      "Bridges discovery research and commercial deployment, generating institutional impact, contract research revenues, and patent innovations.",
    whatIsExamined:
      "Joint research contracts, sponsored lab agreements, intellectual property licensing disclosures, and commercialization pipeline.",
    relevantMetrics: "D07-M01 to D07-M05 (5 Canonical Metrics)",
    evidenceExamples: [
      "18 formal multi-year industry joint research contracts",
      "Shared laboratory charters and proprietary equipment access pacts",
      "Intellectual property disclosure, provisional patent filings, and licensing agreements",
      "Contract research revenue accounting and industry co-funding audits",
    ],
  },
  {
    code: "D08",
    name: "Industry-Funded Innovation & Venture Collaboration",
    score: 80.2,
    cur: 4,
    simpleQuestion:
      "Does the Institution support student and faculty enterprise creation through corporate-backed incubators, sandboxes, and venture capital syndicates?",
    whyItMatters:
      "Empowers graduates to create ventures, commercialize discoveries, and generate economic vitality in the surrounding regional ecosystem.",
    whatIsExamined:
      "Campus incubator charters, proof-of-concept seed funds, startup equity policies, and corporate accelerator partnerships.",
    relevantMetrics: "D08-M01 to D08-M05 (5 Canonical Metrics)",
    evidenceExamples: [
      "Campus startup incubator charter supporting 45 student-led ventures",
      "Corporate-endowed $2.5M proof-of-concept seed grant documentation",
      "Institution spin-out equity participation and conflict-of-interest guidelines",
      "External venture capital demo-day logs and syndicated investment rounds",
    ],
  },
  {
    code: "D09",
    name: "Industry Outcomes & Strategic Value",
    score: 73.6,
    cur: 4,
    simpleQuestion:
      "Are graduate employment rates, employer satisfaction, starting salary premiums, and long-term career progression systematically verified?",
    whyItMatters:
      "Rigorous outcome auditing confirms that the institution delivers on its value proposition to students, parents, and employer partners.",
    whatIsExamined:
      "6-month and 12-month graduate destination census, employer satisfaction surveys, verified salary datasets, and alumni career tracking.",
    relevantMetrics: "D09-M01 to D09-M05 (5 Canonical Metrics)",
    evidenceExamples: [
      "Longitudinal graduate destination census with 89.2% full-time placement rate",
      "Annual employer partner satisfaction audit covering 450+ recruiters",
      "Verified graduate starting salary premium benchmarking (+14.8%)",
      "Alumni 3-year and 5-year career progression telemetry",
    ],
  },
  {
    code: "D10",
    name: "Institutional Adaptation & Continuous Renewal",
    score: 76.1,
    cur: 4,
    simpleQuestion:
      "Does the institution rapidly adapt its academic portfolio, funding allocations, and operational structures based on industry signals?",
    whyItMatters:
      "Agile institutional adaptability protects the Institution from obsolescence and sustains long-term market competitiveness.",
    whatIsExamined:
      "Senate fast-track programme revision protocols, capital reallocation records, workforce transformation plans, and annual benchmarking.",
    relevantMetrics: "D10-M01 to D10-M05 (5 Canonical Metrics)",
    evidenceExamples: [
      "Senate fast-track approval charter for emerging-skill programme modifications",
      "Annual Institution resource reallocation registers responding to industry shifts",
      "Departmental programme sunsetting and modernization review reports",
      "Continuous IIRA benchmark tracking logs and multi-year trajectory models",
    ],
  },
  {
    code: "D11",
    name: "International & Future Industry Positioning",
    score: 75.8,
    cur: 4,
    simpleQuestion:
      "Does the Institution build cross-border industry relationships and strategically position students for multinational careers and future frontiers?",
    whyItMatters:
      "Prepares graduates for global labor markets, attracts international research investments, and establishes global brand reputation.",
    whatIsExamined:
      "Cross-border internship agreements, global virtual capstone partnerships, multinational corporate research alliances, and future sector taskforces.",
    relevantMetrics: "D11-M01 to D11-M05 (5 Canonical Metrics)",
    evidenceExamples: [
      "25 bilateral cross-border industry internship and virtual WIL exchange agreements",
      "Multinational research alliance charters in Green Tech and Artificial Intelligence",
      "Global graduate mobility tracking and international licensing recognition audits",
      "Future Industry Council briefing papers on next-decade economic frontiers",
    ],
  },
];

function Page() {
  const [expandedDim, setExpandedDim] = useState<string | null>("D01");

  return (
    <div className="mx-auto max-w-5xl px-6 py-10 space-y-6">
      {/* Header Banner */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-teal font-semibold text-xs uppercase tracking-wider">
          <Layers className="size-4" /> 11 Canonical Dimensions
        </div>
        <h1 className="text-3xl font-serif font-bold text-foreground">
          The 11 Canonical Dimensions (55 Metrics)
        </h1>
        <p className="text-sm text-muted-foreground max-w-3xl">
          Explore the 11 plain-language dimensions evaluated across the Institution. Click any
          dimension to inspect its evaluated construct, institutional question, maturity level, and
          sample evidence artifacts.
        </p>
      </div>

      {/* Metric Breakdown Grid */}
      <div id="iira-dimensions-list" className="space-y-3">
        {dimensionsList.map((d) => {
          const isExpanded = expandedDim === d.code;
          return (
            <div
              key={d.code}
              className={cn(
                "rounded-xl border transition-all overflow-hidden",
                isExpanded
                  ? "bg-card border-teal/50 shadow-xs"
                  : "bg-muted/20 border-border/60 hover:border-border",
              )}
            >
              <button
                type="button"
                onClick={() => setExpandedDim(isExpanded ? null : d.code)}
                className="w-full p-4 text-left flex items-center justify-between gap-4 cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <span className="px-2 py-0.5 rounded bg-teal/10 text-teal text-xs font-bold font-mono">
                    {d.code}
                  </span>
                  <div>
                    <h4 className="text-sm font-bold text-foreground">{d.name}</h4>
                    <p className="text-xs text-muted-foreground mt-0.5">{d.simpleQuestion}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 shrink-0">
                  <div className="text-right hidden sm:block">
                    <span className="text-sm font-bold text-teal">{d.score}%</span>
                    <span className="text-[10px] text-muted-foreground block">
                      Maturity L{d.cur}
                    </span>
                  </div>
                  {isExpanded ? (
                    <ChevronUp className="size-4 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="size-4 text-muted-foreground" />
                  )}
                </div>
              </button>

              {isExpanded && (
                <div className="p-5 pt-0 border-t border-border/40 space-y-3 text-xs bg-muted/10">
                  <div className="mt-3">
                    <span className="font-bold text-foreground">Why this matters: </span>
                    <span className="text-muted-foreground">{d.whyItMatters}</span>
                  </div>
                  <div>
                    <span className="font-bold text-foreground">What is examined: </span>
                    <span className="text-muted-foreground">{d.whatIsExamined}</span>
                  </div>
                  <div>
                    <span className="font-bold text-foreground">Relevant Metrics: </span>
                    <span className="text-teal font-mono">{d.relevantMetrics}</span>
                  </div>
                  <div>
                    <span className="font-bold text-foreground block mb-1">
                      Illustrative Evidence Examples:
                    </span>
                    <ul className="grid sm:grid-cols-2 gap-1.5 pl-4 list-disc text-muted-foreground">
                      {d.evidenceExamples.map((ex) => (
                        <li key={ex}>{ex}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

