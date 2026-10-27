import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Compass,
  BookOpen,
  Zap,
  Layers,
  HelpCircle,
  Award,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  FileText,
  BarChart3,
  TrendingUp,
  Globe,
  Sliders,
  ChevronDown,
  ChevronUp,
  Target,
  Briefcase,
  Users,
  GraduationCap,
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
    simpleQuestion: "Does the institution systematically track labor demand signals and industry technology trends?",
    whyItMatters: "Prevents curriculum obsolescence and ensures academic programmes reflect future workplace competencies.",
    whatIsExamined: "Labor market intelligence feeds, corporate advisory council minutes, and industry foresight scanning.",
    evidenceExamples: [
      "Real-time labor market analytics integration reports",
      "Executive corporate advisory council charters and meeting records",
      "Annual technology foresight briefing papers and curriculum impact reviews",
    ],
  },
  {
    code: "D02",
    name: "Strategic Partnerships & Governance",
    score: 74.2,
    cur: 4,
    req: 4,
    dist: "0",
    simpleQuestion: "Are bilateral institutional partnerships governed by clear policies, agreements, and IP protections?",
    whyItMatters: "Protects institutional IP, ensures ethical corporate relations, and maintains long-term partnership vitality.",
    whatIsExamined: "Formal partnership agreements, IP sharing guidelines, MOU lifecycle tracking, and risk registers.",
    evidenceExamples: [
      "Standardized corporate partnership framework and MOU templates",
      "Intellectual property commercialization and revenue-sharing policy",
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
    simpleQuestion: "Do external employers actively participate in designing, reviewing, and updating academic course syllabi?",
    whyItMatters: "Direct employer co-design produces work-ready graduates and closes the academia-industry skill gap.",
    whatIsExamined: "Departmental advisory board records, co-designed industry micro-credentials, and capstone briefs.",
    evidenceExamples: [
      "Departmental industry advisory board minutes across all 14 faculties",
      "Corporate co-signed syllabus modernizations and skill mappings",
      "38 industry-verified micro-credentials and specialized academic minors",
    ],
  },
  {
    code: "D04",
    name: "Industry-Integrated Education & WIL",
    score: 72.8,
    cur: 3,
    req: 4,
    dist: "-1",
    simpleQuestion: "Are credit-bearing internships, clinical practicums, and work-integrated learning systematically available?",
    whyItMatters: "Authentic workplace experience validates student capability and substantially increases graduate conversion rates.",
    whatIsExamined: "Tri-partite placement contracts, liability insurance coverage, faculty mentoring, and workplace assessments.",
    evidenceExamples: [
      "Standardized 3-way work-integrated learning agreements covering 84% of students",
      "University student workplace liability and insurance policies",
      "Structured employer workplace rubrics and faculty midterm visit logs",
    ],
  },
  {
    code: "D05",
    name: "Faculty Capability & Industry Immersion",
    score: 75.4,
    cur: 4,
    req: 3,
    dist: "+1",
    simpleQuestion: "Does the institution recruit industry practitioners and enable academic faculty corporate residencies?",
    whyItMatters: "Academics with active industry ties bring contemporary real-world problem briefs into lectures and laboratories.",
    whatIsExamined: "Professors-of-Practice appointments, corporate sabbatical policies, and joint teaching models.",
    evidenceExamples: [
      "Formal Professor-of-Practice charter with 42 active appointments",
      "Faculty industry sabbatical and corporate residency guidelines with tenure credits",
      "Co-teaching registers pairing professors with senior corporate architects",
    ],
  },
  {
    code: "D06",
    name: "Applied Research & Knowledge Exchange",
    score: 77.0,
    cur: 4,
    req: 3,
    dist: "+1",
    simpleQuestion: "Does the university engage in applied translational R&D co-funded and co-executed with industrial partners?",
    whyItMatters: "Bridges discovery science and commercial technology, generating patent licensing revenue and economic growth.",
    whatIsExamined: "Joint research clusters, sponsored contract research, patent portfolios, and commercial licenses.",
    evidenceExamples: [
      "Bilateral joint applied research cluster agreements with 24 corporate partners",
      "Institutional patent portfolio and licensing royalty distributions",
      "Proof-of-concept technology prototyping acceleration grant records",
    ],
  },
  {
    code: "D07",
    name: "Commercialization & Entrepreneurship",
    score: 69.5,
    cur: 3,
    req: 4,
    dist: "-1",
    simpleQuestion: "Are campus incubator facilities, proof-of-concept prototyping, and venture investment pipelines active?",
    whyItMatters: "Empowers students and faculty to launch venture-backed enterprises and spin-offs, driving regional innovation.",
    whatIsExamined: "On-campus incubator metrics, hackathon challenge funds, student startup survival, and investor pitch logs.",
    evidenceExamples: [
      "University technology incubator and fab-lab utilization records",
      "Annual enterprise challenge fund sponsorship and student startup awards",
      "Angel network investor pitch days and seed capitalization records",
    ],
  },
  {
    code: "D08",
    name: "Graduate Employability & Outcomes",
    score: 80.2,
    cur: 4,
    req: 3,
    dist: "+1",
    simpleQuestion: "Are graduate employment rates, salary premiums, and day-one workplace competencies externally verified?",
    whyItMatters: "Provides authentic proof of institutional educational value and protects students from credential inflation.",
    whatIsExamined: "6-month employment rates, tax registry corroborations, employer satisfaction audits, and starting salaries.",
    evidenceExamples: [
      "Corroborated 89.4% full-time graduate employment reports (6 months post-grad)",
      "National tax and social registry salary corroboration certificates (+16.2% premium)",
      "Automated employer graduate satisfaction surveys (92% satisfaction rate)",
    ],
  },
  {
    code: "D09",
    name: "Partnership Ecosystem Governance",
    score: 73.6,
    cur: 4,
    req: 3,
    dist: "+1",
    simpleQuestion: "Is there executive oversight, performance tracking, and ethical risk management for all industry relations?",
    whyItMatters: "Guarantees corporate alliances remain transparent, accountable to the University Senate, and mutually productive.",
    whatIsExamined: "Executive corporate advisory senate, quarterly relationship dashboards, and compliance reviews.",
    evidenceExamples: [
      "Corporate advisory senate governance charter and annual review to Council",
      "Quarterly partnership dashboard tracking mutual internship and research deliverables",
      "Commercial risk registers and corporate gift policy guidelines",
    ],
  },
  {
    code: "D10",
    name: "Institutional Adaptability",
    score: 76.1,
    cur: 4,
    req: 4,
    dist: "0",
    simpleQuestion: "Can the institution rapidly adapt degree programmes and launch emerging industry micro-credentials?",
    whyItMatters: "Enables rapid institutional response to emerging technologies (such as generative AI, clean energy, and quantum computing).",
    whatIsExamined: "Fast-track Senate approval gateways, continuous alignment cycles, and institutional innovation funds.",
    evidenceExamples: [
      "Fast-track curriculum modernization gateway (60-day review timeline)",
      "Annual continuous industry alignment review reports across all schools",
      "Institutional agile credential development fund allocations",
    ],
  },
  {
    code: "D11",
    name: "International & Future Positioning",
    score: 75.8,
    cur: 4,
    req: 3,
    dist: "+1",
    simpleQuestion: "Are graduates and research pipelines aligned with international skill taxonomies and multinational partners?",
    whyItMatters: "Ensures global graduate mobility and positions the university as a world-class destination for industrial collaboration.",
    whatIsExamined: "Transnational university agreements, international corporate internships, and OECD/WEF taxonomy mappings.",
    evidenceExamples: [
      "Transnational education pacts with 18 international university partners",
      "Global industry internship placements operating across 12 countries",
      "Curriculum alignment matrices mapped to World Economic Forum skill frameworks",
    ],
  },
];

function IiraSampleOverviewPage() {
  const [expandedDomain, setExpandedDomain] = useState<string | null>("D01");

  return (
    <div className="max-w-5xl mx-auto px-6 py-10 space-y-12">
      {/* Hero Banner */}
      <div className="p-8 rounded-3xl bg-gradient-to-br from-card via-card to-teal/5 border border-border shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal/10 text-teal text-xs font-bold uppercase tracking-wider">
              <CheckCircle2 className="size-3.5" /> Canonical Demonstration Suite
            </div>
            <h1 className="text-3xl sm:text-4xl font-serif font-bold text-foreground">
              Industry Integration Readiness Assessment
            </h1>
            <p className="text-sm text-muted-foreground max-w-2xl leading-relaxed">
              Explore how higher education institutions evaluate and advance their industry alignment, curriculum co-design, work-integrated learning, and applied innovation ecosystems under the <strong>IIRA v3.0 Framework</strong>.
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-teal/5 border border-teal/20 text-left sm:text-right shrink-0">
            <span className="text-[10px] font-bold text-muted-foreground uppercase">Certified Overall Score</span>
            <div className="text-4xl font-serif font-bold text-teal mt-0.5">75.8 <span className="text-sm font-sans font-normal text-muted-foreground">/ 100</span></div>
            <span className="text-xs font-semibold text-foreground">Level 3 · Established Practice</span>
          </div>
        </div>

        {/* Quick Nav Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-border">
          <Link
            to="/iira/sample/institution"
            className="p-3.5 rounded-xl bg-card border border-border hover:border-teal/50 transition-colors group space-y-1"
          >
            <div className="flex items-center justify-between">
              <Briefcase className="size-4 text-teal" />
              <ArrowRight className="size-3 text-muted-foreground group-hover:translate-x-0.5 transition-transform" />
            </div>
            <p className="text-xs font-bold text-foreground">Institution View</p>
            <p className="text-[10px] text-muted-foreground">Apex University Scorecard</p>
          </Link>

          <Link
            to="/iira/sample/assessor"
            className="p-3.5 rounded-xl bg-card border border-border hover:border-teal/50 transition-colors group space-y-1"
          >
            <div className="flex items-center justify-between">
              <ShieldCheck className="size-4 text-teal" />
              <ArrowRight className="size-3 text-muted-foreground group-hover:translate-x-0.5 transition-transform" />
            </div>
            <p className="text-xs font-bold text-foreground">Assessor View</p>
            <p className="text-[10px] text-muted-foreground">Calibration & Evidence Rubrics</p>
          </Link>

          <Link
            to="/iira/sample/reports"
            className="p-3.5 rounded-xl bg-card border border-border hover:border-teal/50 transition-colors group space-y-1"
          >
            <div className="flex items-center justify-between">
              <FileText className="size-4 text-teal" />
              <ArrowRight className="size-3 text-muted-foreground group-hover:translate-x-0.5 transition-transform" />
            </div>
            <p className="text-xs font-bold text-foreground">Sample Reports</p>
            <p className="text-[10px] text-muted-foreground">All 9 Canonical Outputs</p>
          </Link>

          <Link
            to="/iira/sample/profile"
            className="p-3.5 rounded-xl bg-card border border-border hover:border-teal/50 transition-colors group space-y-1"
          >
            <div className="flex items-center justify-between">
              <Globe className="size-4 text-teal" />
              <ArrowRight className="size-3 text-muted-foreground group-hover:translate-x-0.5 transition-transform" />
            </div>
            <p className="text-xs font-bold text-foreground">Public Profile</p>
            <p className="text-[10px] text-muted-foreground">11-Section Institutional HTML</p>
          </Link>
        </div>
      </div>

      {/* Section 1: What is IIRA? */}
      <section id="what-is-iira" className="space-y-4 pt-6">
        <div className="flex items-center gap-2 text-xs font-bold text-teal uppercase tracking-wider">
          <BookOpen className="size-4" /> Concept & Scope
        </div>
        <h2 className="text-2xl font-serif font-bold text-foreground">What is IIRA?</h2>
        <div className="p-6 rounded-2xl bg-card border border-border space-y-4 text-sm text-muted-foreground leading-relaxed">
          <p>
            The <strong>Industry Integration Readiness Assessment (IIRA)</strong> is a rigorous, evidence-bounded institutional capability framework designed for modern higher education institutions. Rather than measuring reputation or collecting anecdotal claims, IIRA audits the systemic infrastructure that connects university classrooms, laboratories, and governance directly with enterprise ecosystems.
          </p>
          <div className="grid sm:grid-cols-3 gap-4 pt-2">
            <div className="p-4 rounded-xl bg-muted/40 border border-border/60 space-y-1.5">
              <p className="font-bold text-foreground text-xs">Deterministic Evaluation</p>
              <p className="text-xs">
                3-Component formula (45% Mechanism, 30% Implementation, 25% Outcome) across 55 Canonical Metrics.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-muted/40 border border-border/60 space-y-1.5">
              <p className="font-bold text-foreground text-xs">Evidence Traceability</p>
              <p className="text-xs">
                Every capability claim is corroborated across 25 Logical Evidence Packs with zero unverified credit.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-muted/40 border border-border/60 space-y-1.5">
              <p className="font-bold text-foreground text-xs">Continuous Evolution</p>
              <p className="text-xs">
                Quarterly reassessments, immutable baselines, and structured 3-horizon action roadmaps.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Why IIRA? */}
      <section id="why-iira" className="space-y-4 pt-6">
        <div className="flex items-center gap-2 text-xs font-bold text-teal uppercase tracking-wider">
          <Zap className="size-4" /> Institutional Motivation
        </div>
        <h2 className="text-2xl font-serif font-bold text-foreground">Why IIRA?</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="p-6 rounded-2xl bg-card border border-border space-y-2">
            <h3 className="font-bold text-foreground text-base">Defending Educational Value</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Students and families increasingly demand transparent proof of graduate employability, verified starting salary premiums, and safe, credit-bearing workplace internships before committing tuition investments.
            </p>
          </div>
          <div className="p-6 rounded-2xl bg-card border border-border space-y-2">
            <h3 className="font-bold text-foreground text-base">Accelerating Translational R&D</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Governments and funding agencies prioritize institutions capable of commercializing intellectual property, launching venture spin-offs, and co-investing in applied research clusters with industrial leaders.
            </p>
          </div>
        </div>
      </section>

      {/* Section 3: IIRA Methodology */}
      <section id="methodology" className="space-y-4 pt-6">
        <div className="flex items-center gap-2 text-xs font-bold text-teal uppercase tracking-wider">
          <Sliders className="size-4" /> Assessment Architecture
        </div>
        <h2 className="text-2xl font-serif font-bold text-foreground">The IIRA Methodology</h2>
        <div className="p-6 rounded-2xl bg-card border border-border space-y-4 text-sm text-muted-foreground leading-relaxed">
          <p>
            IIRA operates across <strong>11 Dimensions</strong>, each carrying an equal provisional weight of <strong>9.09%</strong> (summing to 100%). Each dimension comprises 5 capabilities and 5 canonical metrics (55 total metrics).
          </p>
          <div className="p-4 rounded-xl bg-teal/5 border border-teal/20 text-xs text-foreground space-y-2">
            <p className="font-bold text-teal uppercase tracking-wider">3-Component Scoring Formula:</p>
            <p className="font-mono text-xs">
              Metric Score = (0.45 × Mechanism) + (0.30 × Implementation) + (0.25 × Corroborated Outcome)
            </p>
            <p className="text-muted-foreground text-[11px]">
              If an outcome denominator is legitimately non-applicable and approved under G03, weights rebalance to 0.60 Mechanism / 0.40 Implementation. Unsubstantiated claims are placed on hold under G05.
            </p>
          </div>
        </div>
      </section>

      {/* Section 4: 11 Dimensions Interactive Accordion */}
      <section id="dimensions" className="space-y-4 pt-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-bold text-teal uppercase tracking-wider">
            <Layers className="size-4" /> 11 Dimensions
          </div>
          <span className="text-xs text-muted-foreground font-mono">55 Canonical Metrics</span>
        </div>
        <h2 className="text-2xl font-serif font-bold text-foreground">11 Evaluation Dimensions</h2>

        <div className="space-y-3">
          {dimensionsList.map((d) => {
            const isOpen = expandedDomain === d.code;
            return (
              <div
                key={d.code}
                className="rounded-2xl bg-card border border-border overflow-hidden transition-all shadow-sm"
              >
                <button
                  type="button"
                  onClick={() => setExpandedDomain(isOpen ? null : d.code)}
                  className="w-full p-4 flex items-center justify-between gap-4 text-left hover:bg-muted/30 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-bold text-teal text-xs px-2 py-0.5 rounded bg-teal/10">
                      {d.code}
                    </span>
                    <span className="font-bold text-foreground text-sm">{d.name}</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <span className="text-xs font-bold text-foreground">{d.score.toFixed(1)}%</span>
                      <span className="block text-[10px] text-muted-foreground">Maturity M{d.cur}</span>
                    </div>
                    {isOpen ? (
                      <ChevronUp className="size-4 text-muted-foreground" />
                    ) : (
                      <ChevronDown className="size-4 text-muted-foreground" />
                    )}
                  </div>
                </button>

                {isOpen && (
                  <div className="p-5 border-t border-border bg-muted/20 space-y-4 text-xs">
                    <div className="space-y-1">
                      <p className="font-bold text-foreground">Core Diagnostic Question:</p>
                      <p className="text-muted-foreground italic">"{d.simpleQuestion}"</p>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <p className="font-bold text-foreground">Why It Matters:</p>
                        <p className="text-muted-foreground leading-relaxed">{d.whyItMatters}</p>
                      </div>
                      <div className="space-y-1">
                        <p className="font-bold text-foreground">What Is Examined:</p>
                        <p className="text-muted-foreground leading-relaxed">{d.whatIsExamined}</p>
                      </div>
                    </div>

                    <div className="space-y-1.5 pt-2 border-t border-border/60">
                      <p className="font-bold text-teal">Corroborating Evidence Examples on File:</p>
                      <ul className="space-y-1 text-muted-foreground">
                        {d.evidenceExamples.map((ex, i) => (
                          <li key={i} className="flex items-center gap-2">
                            <span className="size-1 rounded-full bg-teal shrink-0" />
                            <span>{ex}</span>
                          </li>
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

      {/* Section 5: Canonical Report Library (Sample Reports Page embedded) */}
      <section id="what-you-receive" className="space-y-4 pt-6">
        <div className="flex items-center gap-2 text-xs font-bold text-teal uppercase tracking-wider">
          <Award className="size-4" /> Deliverables
        </div>
        <h2 className="text-2xl font-serif font-bold text-foreground">
          What Your Institution Receives
        </h2>
        <SampleReportsPage engine="iira" />
      </section>

      {/* Real Assessment Transition Callout */}
      <div className="p-8 rounded-3xl bg-teal text-white flex flex-col sm:flex-row sm:items-center justify-between gap-6 shadow-lg">
        <div className="space-y-2">
          <h3 className="text-2xl font-serif font-bold">Ready to Benchmark Your Institution?</h3>
          <p className="text-xs text-white/90 max-w-xl leading-relaxed">
            Transition from this demonstration to configure your institutional profile and commence a verified IIRA assessment across your faculties.
          </p>
        </div>
        <Link
          to="/iira/login"
          className="px-6 py-3 rounded-xl bg-white text-teal font-bold text-xs flex items-center gap-2 hover:bg-white/90 transition-colors shrink-0 shadow-md"
        >
          <span>Begin Assessment</span>
          <ArrowRight className="size-4" />
        </Link>
      </div>
    </div>
  );
}
