import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Compass,
  FileText,
  CheckCircle2,
  Layers,
  ArrowRight,
  ShieldCheck,
  BarChart3,
  BookOpen,
  HelpCircle,
  Award,
  Zap,
  TrendingUp,
  Sliders,
  Globe,
  ChevronDown,
  ChevronUp,
  Target,
  Check,
  Sparkles,
  Users,
  Briefcase,
  ExternalLink,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { SampleReportsPage } from "@/components/ari/SampleReportsPage";

export const Route = createFileRoute("/iira/sample/")({
  component: IiraSampleOverviewPage,
});

const dimensionsList = [
  {
    code: "D01",
    name: "Industry Intelligence & Foresight",
    score: 78.5,
    cur: 4,
    req: 3,
    dist: "+1",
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
    req: 4,
    dist: "0",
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
    req: 3,
    dist: "+1",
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
    req: 4,
    dist: "-1",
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
    req: 3,
    dist: "+1",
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
    req: 3,
    dist: "+1",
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
    req: 4,
    dist: "-1",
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
    req: 3,
    dist: "+1",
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
    req: 3,
    dist: "+1",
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
    req: 4,
    dist: "0",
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
    req: 3,
    dist: "+1",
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

function IiraSampleOverviewPage() {
  const [expandedDim, setExpandedDim] = useState<string | null>("D01");
  const [showTechnicalEvidence, setShowTechnicalEvidence] = useState(false);

  return (
    <div className="max-w-5xl mx-auto px-6 py-10 space-y-12">
      {/* 1. Header / Hero Banner */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-0.5 rounded bg-teal/10 text-teal text-[11px] font-bold uppercase tracking-wider">
            SAMPLE ASSESSMENT EXPERIENCE
          </span>
          <span className="px-2 py-0.5 rounded bg-muted text-muted-foreground text-[10px] font-semibold">
            DEMONSTRATION
          </span>
        </div>
        <h1 className="text-3xl lg:text-4xl font-serif font-bold tracking-tight text-foreground">
          Industry Integration & Readiness Demonstration
        </h1>
        <p className="text-sm text-muted-foreground leading-relaxed max-w-3xl">
          Explore the complete assessment experience for a sample institution (Metropolitan Apex
          Institution). See how the 11 dimensions, 55 metrics, evidence verification, and certified
          outputs work in practice.
        </p>

        {/* Certified Scorecall Card */}
        <div className="p-6 rounded-2xl bg-card border border-border shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
              Sample Institution · Metropolitan Apex Institution
            </span>
            <div className="text-3xl font-serif font-bold text-teal">
              75.8 <span className="text-sm font-sans font-normal text-muted-foreground">/ 100</span>
            </div>
            <p className="text-xs font-semibold text-foreground">
              Level 3 · Established Practice (Approaching Level 4 Integrated)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
            <div className="p-3 rounded-xl bg-muted/40 border border-border/60">
              <span className="block font-bold text-foreground">11 Dimensions</span>
              <span>55 Canonical Metrics</span>
            </div>
            <div className="p-3 rounded-xl bg-muted/40 border border-border/60">
              <span className="block font-bold text-emerald-600 dark:text-emerald-400">
                90.5% (E3+)
              </span>
              <span>Evidence Corroboration</span>
            </div>
            <div className="p-3 rounded-xl bg-muted/40 border border-border/60">
              <span className="block font-bold text-foreground">GO (Ratified)</span>
              <span>9 of 9 Gates Passed</span>
            </div>
          </div>
        </div>

        {/* Quick jump anchor links */}
        <div className="flex flex-wrap gap-2 pt-2 text-xs">
          {[
            { label: "Overview", href: "#" },
            { label: "What is IIRA?", href: "#what-is-iira" },
            { label: "Why IIRA?", href: "#why-iira" },
            { label: "IIRA Methodology", href: "#methodology" },
            { label: "11 Dimensions", href: "#dimensions" },
            { label: "How Assessment Works", href: "#how-it-works" },
            { label: "What You Receive", href: "#what-you-receive" },
          ].map((anchor, aIdx) => (
            <a
              key={aIdx}
              href={anchor.href}
              className="px-3 py-1.5 rounded-lg bg-card border border-border hover:border-teal/50 text-muted-foreground hover:text-foreground font-medium transition-colors"
            >
              {anchor.label}
            </a>
          ))}
        </div>
      </div>

      {/* 3 Action Cards (Jump points to other demo pages) */}
      <div className="grid sm:grid-cols-3 gap-4">
        <Link
          to="/iira/sample/institution"
          className="p-5 rounded-2xl bg-card border border-border hover:border-teal/50 transition-all group"
        >
          <div className="size-9 rounded-xl bg-teal/10 text-teal flex items-center justify-center mb-3">
            <Briefcase className="size-5" />
          </div>
          <h3 className="font-semibold text-sm group-hover:text-teal transition-colors">
            Institution View →
          </h3>
          <p className="text-xs text-muted-foreground mt-1">
            See the executive dashboard, domain scores, strategic insights, and transformation
            priorities.
          </p>
        </Link>

        <Link
          to="/iira/sample/assessor"
          className="p-5 rounded-2xl bg-card border border-border hover:border-teal/50 transition-all group"
        >
          <div className="size-9 rounded-xl bg-teal/10 text-teal flex items-center justify-center mb-3">
            <ShieldCheck className="size-5" />
          </div>
          <h3 className="font-semibold text-sm group-hover:text-teal transition-colors">
            Assessor View →
          </h3>
          <p className="text-xs text-muted-foreground mt-1">
            Explore the auditor workspace, evidence verification logs, context calibration, and
            scoring engine.
          </p>
        </Link>

        <Link
          to="/iira/sample/reports"
          className="p-5 rounded-2xl bg-card border border-border hover:border-teal/50 transition-all group"
        >
          <div className="size-9 rounded-xl bg-teal/10 text-teal flex items-center justify-center mb-3">
            <FileText className="size-5" />
          </div>
          <h3 className="font-semibold text-sm group-hover:text-teal transition-colors">
            Report Centre (9 Outputs) →
          </h3>
          <p className="text-xs text-muted-foreground mt-1">
            Executive Assessment, Detailed 55-Metric Diagnostic, Board Scorecard, Evidence Dossier,
            and Roadmap.
          </p>
        </Link>
      </div>

      {/* 2. What is IIRA? */}
      <section
        id="what-is-iira"
        className="p-8 rounded-2xl bg-card border border-border space-y-4 scroll-mt-6"
      >
        <div className="flex items-center gap-2 text-teal font-semibold text-xs uppercase tracking-wider">
          <BookOpen className="size-4" /> Foundation
        </div>
        <h2 className="text-2xl font-serif font-bold text-foreground">What is IIRA?</h2>
        <p className="text-sm text-muted-foreground leading-relaxed">
          The <strong>Industry Integration & Readiness Architecture (IIRA)</strong> is an
          institutional diagnostic system designed to measure, validate, and accelerate the industry
          alignment, co-design capability, and transformative workforce relevance of Institutions
          and higher education institutions.
        </p>
        <p className="text-sm text-muted-foreground leading-relaxed">
          IIRA goes far beyond superficial partnership lists or generic corporate advisory boards.
          It evaluates whether the Institution possesses the <strong>institutional capability chain</strong>{" "}
          to capture real-time industry intelligence, co-design accredited curricula, scale
          authentic work-integrated learning, and translate discoveries into commercial impact.
        </p>
      </section>

      {/* 3. Why IIRA? */}
      <section
        id="why-iira"
        className="p-8 rounded-2xl bg-card border border-border space-y-4 scroll-mt-6"
      >
        <div className="flex items-center gap-2 text-teal font-semibold text-xs uppercase tracking-wider">
          <Zap className="size-4" /> Strategic Value
        </div>
        <h2 className="text-2xl font-serif font-bold text-foreground">Why IIRA?</h2>
        <div className="grid sm:grid-cols-2 gap-4 pt-2">
          <div className="p-4 rounded-xl bg-muted/40 border border-border/60 space-y-1">
            <h4 className="text-xs font-bold text-foreground">Beyond Advisory Boards</h4>
            <p className="text-xs text-muted-foreground">
              Evaluates systemic bilateral commitments, codified IP policies, and mutual commercial
              investment rather than ceremonial committee meetings.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-muted/40 border border-border/60 space-y-1">
            <h4 className="text-xs font-bold text-foreground">
              Curriculum Co-Design & Alignment
            </h4>
            <p className="text-xs text-muted-foreground">
              Quantifies credit-bearing corporate syllabus reviews, industry micro-credentials, and
              practice-based capstone briefs that guarantee day-one graduate capability.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-muted/40 border border-border/60 space-y-1">
            <h4 className="text-xs font-bold text-foreground">Anti-Gaming Evidence Architecture</h4>
            <p className="text-xs text-muted-foreground">
              High maturity scores require verified tripartite placement contracts, verified salary
              datasets, and external partner corroboration (E0–E4 evidence model).
            </p>
          </div>
          <div className="p-4 rounded-xl bg-muted/40 border border-border/60 space-y-1">
            <h4 className="text-xs font-bold text-foreground">3-Horizon Transformation Roadmap</h4>
            <p className="text-xs text-muted-foreground">
              Translates diagnostic findings directly into actionable 90-day, 12-month, and 24-month
              executive interventions for faculties and career infrastructure.
            </p>
          </div>
        </div>
      </section>

      {/* 4. IIRA Methodology */}
      <section
        id="methodology"
        className="p-8 rounded-2xl bg-card border border-border space-y-8 scroll-mt-6"
      >
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-teal font-semibold text-xs uppercase tracking-wider">
            <Sliders className="size-4" /> Intellectual Framework
          </div>
          <h2 className="text-2xl lg:text-3xl font-serif font-bold text-foreground">
            IIRA Methodology
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Understanding what IIRA measures and how institutional industry integration is evaluated
            across system, implementation, and outcome layers.
          </p>
        </div>

        {/* The Institutional Industry Integration Capability Chain */}
        <div className="p-6 rounded-xl bg-muted/30 border border-border/60 space-y-4">
          <h3 className="text-xs font-bold text-foreground uppercase tracking-wider">
            The Institutional Industry Integration Capability Chain
          </h3>
          <p className="text-xs text-muted-foreground">
            IIRA examines how an institution transforms external industry disruption into certified
            academic excellence and workforce mobility through 11 linked capability stages:
          </p>
          <div className="flex flex-wrap items-center gap-2 pt-2">
            {[
              "Industry Intelligence",
              "Strategic Partnerships",
              "Curriculum Co-Design",
              "Integrated Pedagogy",
              "Work-Integrated Learning",
              "Faculty Immersion",
              "Applied R&D",
              "Enterprise Innovation",
              "Graduate Outcomes",
              "Institutional Renewal",
              "Global Positioning",
            ].map((node, nIdx) => (
              <div key={nIdx} className="flex items-center gap-2">
                <span className="px-2.5 py-1.5 rounded-lg bg-card border border-border text-xs font-semibold text-foreground shadow-xs">
                  {node}
                </span>
                {nIdx < 10 && <span className="text-teal font-bold text-xs">→</span>}
              </div>
            ))}
          </div>
        </div>

        {/* The Three Core IIRA Layers */}
        <div className="space-y-4">
          <h3 className="text-xs font-bold text-foreground uppercase tracking-wider">
            The Three Core IIRA Evaluation Layers
          </h3>
          <div className="grid md:grid-cols-3 gap-4">
            <div className="p-5 rounded-xl bg-card border-2 border-teal/40 space-y-2 shadow-xs">
              <span className="text-xs font-mono font-bold text-teal">01 — SYSTEM</span>
              <h4 className="text-sm font-bold text-foreground">
                Does the institution have the system?
              </h4>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Evaluates approved corporate partnership frameworks, IP commercialization guidelines,
                and dedicated industry engagement charters.
              </p>
            </div>
            <div className="p-5 rounded-xl bg-card border-2 border-teal/40 space-y-2 shadow-xs">
              <span className="text-xs font-mono font-bold text-teal">02 — IMPLEMENTATION</span>
              <h4 className="text-sm font-bold text-foreground">
                Does the system actually operate in practice?
              </h4>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Evaluates execution across all 14 faculties, student WIL placement ratios, employer
                co-teaching appointments, and sponsored joint labs.
              </p>
            </div>
            <div className="p-5 rounded-xl bg-card border-2 border-teal/40 space-y-2 shadow-xs">
              <span className="text-xs font-mono font-bold text-teal">03 — OUTCOME</span>
              <h4 className="text-sm font-bold text-foreground">
                Does it produce resilient capability?
              </h4>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Evaluates graduate day-one capability, employer satisfaction premiums, starting salary
                gains, and commercial patent yields.
              </p>
            </div>
          </div>
        </div>

        {/* The 0–5 Capability Maturity Model */}
        <div className="space-y-4">
          <h3 className="text-xs font-bold text-foreground uppercase tracking-wider">
            The 0–5 Capability Maturity Model
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {[
              { level: "0", label: "Absent", desc: "The capability is not in place." },
              {
                level: "1",
                label: "Isolated",
                desc: "Exists only in individual or limited areas.",
              },
              {
                level: "2",
                label: "Selected",
                desc: "Operates in some areas but not consistently.",
              },
              {
                level: "3",
                label: "Repeatable",
                desc: "Defined, owned and operating across full scope.",
              },
              {
                level: "4",
                label: "Integrated",
                desc: "Embedded in institutional systems & decisions.",
              },
              {
                level: "5",
                label: "Adaptive",
                desc: "Measures, learns and continuously improves.",
              },
            ].map((m) => (
              <div
                key={m.level}
                className="p-3.5 rounded-xl bg-muted/40 border border-border/60 text-center space-y-1"
              >
                <span className="text-xl font-serif font-bold text-teal">{m.level}</span>
                <p className="text-xs font-bold text-foreground">{m.label}</p>
                <p className="text-[11px] text-muted-foreground leading-tight">{m.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Required Maturity & Transformation Distance */}
        <div className="p-6 rounded-xl bg-muted/30 border border-border/60 space-y-3">
          <h3 className="text-xs font-bold text-foreground uppercase tracking-wider">
            Required Maturity & Transformation Distance
          </h3>
          <div className="flex flex-wrap items-center gap-3 py-2">
            <span className="px-3 py-1.5 rounded bg-card border border-border text-xs font-bold text-foreground">
              Current Maturity (Level 3.8 Average)
            </span>
            <span className="text-teal font-bold">→</span>
            <span className="px-3 py-1.5 rounded bg-teal/10 border border-teal/30 text-xs font-bold text-teal">
              Required Maturity (Level 3.4 Context-Derived)
            </span>
            <span className="text-teal font-bold">→</span>
            <span className="px-3 py-1.5 rounded bg-emerald-500/10 border border-emerald-500/30 text-xs font-bold text-emerald-600 dark:text-emerald-400">
              Transformation Distance (Achieved)
            </span>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">
            IIRA does not simply ask whether something exists. It considers the level of capability
            appropriate for the institution&apos;s specific context (student size, faculties,
            professional licensing requirements) and calculates the precise distance between current
            standing and required maturity.
          </p>
        </div>

        {/* Evidence Verification Model */}
        <div className="space-y-4">
          <h3 className="text-xs font-bold text-foreground uppercase tracking-wider">
            Evidence & Verification Architecture
          </h3>
          <div className="flex flex-wrap items-center justify-between gap-2 p-4 rounded-xl bg-muted/40 border border-border/60 text-center">
            {["Claim", "Evidence", "Verification", "Assessment", "Score"].map((step, sIdx) => (
              <div key={sIdx} className="flex items-center gap-3">
                <span className="px-3 py-1 rounded-md bg-card border border-border text-xs font-bold text-foreground">
                  {step}
                </span>
                {sIdx < 4 && <span className="text-teal font-bold">↓</span>}
              </div>
            ))}
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">
            IIRA does not grant higher maturity simply because an institution makes a claim. Claims
            are corroborated alongside uploaded supporting documents and verified by independent
            assessors.
          </p>

          <button
            onClick={() => setShowTechnicalEvidence(!showTechnicalEvidence)}
            className="text-xs text-teal font-semibold flex items-center gap-1 hover:underline cursor-pointer"
          >
            {showTechnicalEvidence ? (
              <ChevronUp className="size-3.5" />
            ) : (
              <ChevronDown className="size-3.5" />
            )}
            {showTechnicalEvidence
              ? "Hide technical evidence model"
              : "View technical evidence methodology (E0–E4)"}
          </button>

          {showTechnicalEvidence && (
            <div className="p-4 rounded-xl bg-card border border-border space-y-2 text-xs">
              <p>
                <strong>E0 — None:</strong> No supporting evidence or uncorroborated verbal
                assertion.
              </p>
              <p>
                <strong>E1 — Low:</strong> Isolated departmental statement or unverified draft.
              </p>
              <p>
                <strong>E2 — Moderate:</strong> Formal approved policy or institutional guideline.
              </p>
              <p>
                <strong>E3 — High:</strong> Triangulated evidence: approved policy + operational
                meeting records + tripartite partner agreements.
              </p>
              <p>
                <strong>E4 — Audited:</strong> Independently audited outcomes with longitudinal data
                and external corporate stakeholder corroboration.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* 5. The 11 Dimensions in Plain Language */}
      <section
        id="dimensions"
        className="p-8 rounded-2xl bg-card border border-border space-y-6 scroll-mt-6"
      >
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-teal font-semibold text-xs uppercase tracking-wider">
            <Layers className="size-4" /> 11 Dimensions
          </div>
          <h2 className="text-2xl font-serif font-bold text-foreground">
            The 11 Canonical Dimensions (55 Metrics)
          </h2>
          <p className="text-sm text-muted-foreground">
            Explore the 11 plain-language dimensions evaluated across the institution. Click any
            dimension to inspect what is examined and sample evidence.
          </p>
        </div>

        <div className="space-y-3">
          {dimensionsList.map((d) => {
            const isExpanded = expandedDim === d.code;
            return (
              <div
                key={d.code}
                className={cn(
                  "rounded-xl border transition-all overflow-hidden",
                  isExpanded
                    ? "bg-card border-teal/50 shadow-sm"
                    : "bg-muted/20 border-border/60 hover:border-border",
                )}
              >
                <button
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
                      <span className="text-sm font-bold text-teal">{d.score.toFixed(1)}%</span>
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
                    <div>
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
                      <span className="font-bold text-foreground">Evidence Examples:</span>
                      <ul className="list-disc list-inside mt-1 space-y-0.5 text-muted-foreground">
                        {d.evidenceExamples.map((ex, exIdx) => (
                          <li key={exIdx}>{ex}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 6. How the Assessment Works */}
      <section
        id="how-it-works"
        className="p-8 rounded-2xl bg-card border border-border space-y-6 scroll-mt-6"
      >
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-teal font-semibold text-xs uppercase tracking-wider">
            <HelpCircle className="size-4" /> Assessment Experience
          </div>
          <h2 className="text-2xl font-serif font-bold text-foreground">
            How the Assessment Works
          </h2>
          <p className="text-sm text-muted-foreground">
            Every question is designed in plain, understandable language so executive leads, deans,
            and partnership directors can answer without technical ambiguity.
          </p>
        </div>

        {/* 4 Simple Layers Example */}
        <div className="p-6 rounded-xl bg-muted/30 border border-border/60 space-y-4">
          <h3 className="text-xs font-bold text-teal uppercase tracking-wider">
            Example: The 4 Simple Question Layers
          </h3>
          <div className="p-5 rounded-lg bg-card border border-border space-y-3 text-xs">
            <div>
              <p className="text-[10px] font-bold text-teal uppercase tracking-wider">
                1. QUESTION
              </p>
              <p className="text-sm font-bold text-foreground mt-0.5">
                Does your Institution maintain an approved institutional Corporate Partnership
                Framework and codified intellectual property commercialization guidelines?
              </p>
            </div>
            <div>
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                2. WHAT ARE WE ASKING?
              </p>
              <p className="text-muted-foreground mt-0.5">
                Tell us how your Institution structures bilateral corporate agreements, who oversees
                ethical partnership integrity, and how intellectual property and revenue sharing are
                managed.
              </p>
            </div>
            <div>
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                3. WHAT TO UPLOAD
              </p>
              <p className="text-muted-foreground mt-0.5">
                Please upload 2–3 recent documents or records (from the last 12–24 months) showing
                active partnership governance in practice.
              </p>
            </div>
            <div>
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                4. EXAMPLES
              </p>
              <p className="text-muted-foreground mt-0.5">
                Approved Corporate Partnership policy, standard MOU templates, bilateral NDA
                records, or institutional IP commercialization charters.
              </p>
            </div>
            <div className="pt-2 border-t border-border flex flex-wrap gap-2">
              <span className="px-3 py-1 rounded bg-teal/10 text-teal text-xs font-semibold">
                ✓ Yes — Fully in place
              </span>
              <span className="px-3 py-1 rounded bg-muted text-muted-foreground text-xs font-medium">
                Partly — In some areas
              </span>
              <span className="px-3 py-1 rounded bg-muted text-muted-foreground text-xs font-medium">
                No — Not in place
              </span>
              <span className="px-3 py-1 rounded bg-muted text-muted-foreground text-xs font-medium">
                Not applicable
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 7. What Your Institution Receives */}
      <section
        id="what-you-receive"
        className="p-8 rounded-2xl bg-card border border-border space-y-8 scroll-mt-6"
      >
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-teal font-semibold text-xs uppercase tracking-wider">
            <Award className="size-4" /> Comprehensive Intelligence & Transformation Package
          </div>
          <h2 className="text-2xl lg:text-3xl font-serif font-bold text-foreground">
            Not Just a Report. An Institutional Intelligence & Transformation Package.
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed max-w-3xl">
            One assessment. Multiple institutional outputs. Continuous improvement. Public
            institutional visibility.
          </p>
        </div>

        {/* Value Breadth Visual Flow */}
        <div className="p-5 rounded-xl bg-muted/30 border border-border/60">
          <div className="flex flex-wrap items-center justify-between gap-2 text-center text-xs font-bold">
            {[
              "ASSESS",
              "DIAGNOSE",
              "TRANSFORM",
              "DOCUMENT",
              "REPORT",
              "PUBLISH",
              "REASSESS",
              "COMPARE",
            ].map((step, sIdx) => (
              <div key={sIdx} className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded bg-card border border-border text-foreground">
                  {step}
                </span>
                {sIdx < 7 && <span className="text-teal font-bold">→</span>}
              </div>
            ))}
          </div>
        </div>

        {/* 8 Commercial Cards */}
        <div className="grid sm:grid-cols-2 gap-4">
          {[
            {
              num: "01",
              title: "Executive Intelligence",
              desc: "Know exactly where the institution stands with high-level scores, percentile rank, and capability benchmarks.",
              icon: BarChart3,
            },
            {
              num: "02",
              title: "55-Metric Diagnostic",
              desc: "Understand what is driving every result across all 11 dimensions and 55 canonical metric constructs.",
              icon: Layers,
            },
            {
              num: "03",
              title: "Transformation Roadmap",
              desc: "Know what to improve and what to do next with prescribed 90-day, 12-month, and 24-month action steps.",
              icon: TrendingUp,
            },
            {
              num: "04",
              title: "Public IIRA Institutional Profile",
              desc: "Publish the certified institutional profile directly on the Institution website to attract industry & research partners.",
              icon: Globe,
            },
            {
              num: "05",
              title: "Continuous Reassessment",
              desc: "Improve, add evidence, and request updated evaluations over the 12-month validity period without overwriting baseline.",
              icon: Sliders,
            },
            {
              num: "06",
              title: "Evidence & Verification",
              desc: "Understand what supports the institutional position with transparent E0–E4 audit trails and anti-gaming protection.",
              icon: ShieldCheck,
            },
            {
              num: "07",
              title: "Board & Leadership Scorecard",
              desc: "Turn assessment findings into executive decisions with concise governance scorecards and radar balance profiles.",
              icon: Award,
            },
            {
              num: "08",
              title: "Transformation Record",
              desc: "Track baseline → reassessment → improvement with certified year-over-year Transformation Delta reporting.",
              icon: CheckCircle2,
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.num}
                className="p-5 rounded-xl bg-card border border-border/80 hover:border-teal/50 transition-all space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-teal">{card.num}</span>
                  <Icon className="size-4 text-teal" />
                </div>
                <h4 className="text-sm font-bold text-foreground">{card.title}</h4>
                <p className="text-xs text-muted-foreground leading-relaxed">{card.desc}</p>
              </div>
            );
          })}
        </div>

        {/* 9 Canonical Reports V2 Showcase */}
        <div className="pt-6 border-t border-border">
          <SampleReportsPage engine="iira" />
        </div>

        {/* CTAs */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-center gap-4 text-center">
          <Link
            to="/iira/sample/institution"
            className="w-full sm:w-auto px-6 py-3 rounded-lg bg-teal text-white font-semibold text-sm shadow-md hover:bg-teal/90 transition-colors"
          >
            Explore Sample Institution View →
          </Link>
          <Link
            to="/iira/overview"
            className="w-full sm:w-auto px-6 py-3 rounded-lg bg-card border border-border hover:border-teal/50 font-semibold text-sm transition-colors"
          >
            Proceed to IIRA Assessment
          </Link>
        </div>
      </section>
    </div>
  );
}
