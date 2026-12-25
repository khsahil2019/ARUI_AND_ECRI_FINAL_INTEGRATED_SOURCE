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
  Check,
  Sparkles,
  Users,
  Briefcase,
  Cpu,
  GraduationCap,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { SampleReportsPage } from "@/components/ari/SampleReportsPage";

export const Route = createFileRoute("/arui/sample/")({
  component: AruiSampleOverviewPage,
});

const domainsList = [
  {
    code: "D01",
    name: "Institutional Strategy, Foresight & AI Direction",
    score: 76.4,
    cur: 4,
    req: 3,
    dist: "+1",
    simpleQuestion:
      "Does the institution maintain systematic AI foresight and strategic translation into academic planning?",
    whyItMatters:
      "Ensures Institution leadership actively plans for generative AI disruptions, research implications, and future disciplinary trajectories.",
    whatIsExamined:
      "AI strategy roadmap, institutional AI council minutes, foresight horizon scanning, resource allocation.",
    relevantMetrics: "D01-I01 to D01-I10 (10 Canonical Metrics)",
    evidenceExamples: [
      "Strategic transformation plans & leadership directives",
      "Executive AI council charters and meeting minutes",
      "Technology foresight & workforce scenario reports",
      "Dedicated multi-year AI transformation budget allocations",
    ],
  },
  {
    code: "D02",
    name: "Governance, Responsible AI & Institutional Risk",
    score: 73.8,
    cur: 4,
    req: 4,
    dist: "0",
    simpleQuestion:
      "Are ethical principles, algorithmic accountability, data governance, and risk oversight formally enforced?",
    whyItMatters:
      "Protects institutional integrity, copyright, student privacy, and prevents algorithmic harms and compliance liabilities.",
    whatIsExamined:
      "Responsible AI policy, incident response protocols, academic integrity committees, vendor evaluation framework.",
    relevantMetrics: "D02-I01 to D02-I14 (14 Canonical Metrics)",
    evidenceExamples: [
      "Approved institutional Responsible AI policy document",
      "Data protection and AI privacy governance framework",
      "Third-party AI tool safety audit checklists",
      "Academic integrity violation & incident logging records",
    ],
  },
  {
    code: "D03",
    name: "Human Capability, Cognitive Readiness & AI-Ready Education",
    score: 79.6,
    cur: 4,
    req: 3,
    dist: "+1",
    simpleQuestion:
      "Are students taught cognitive independence, prompt critique, verification skills, and foundational AI literacy?",
    whyItMatters:
      "Prevents uncritical reliance on AI tools and equips graduates with higher-order judgement and analytical independence.",
    whatIsExamined:
      "Foundational digital literacy curricula, critical thinking modules, verified student work vs AI baselines.",
    relevantMetrics: "D03-I01 to D03-I17 (17 Canonical Metrics)",
    evidenceExamples: [
      "Mandatory AI literacy course syllabus for all faculties",
      "Critical thinking & hallucination detection rubrics",
      "Learning outcome matrices demonstrating cognitive agency",
      "Student assessment samples with declared AI collaboration",
    ],
  },
  {
    code: "D04",
    name: "Curriculum & Programme Future Resilience",
    score: 71.2,
    cur: 3,
    req: 4,
    dist: "+1",
    simpleQuestion:
      "How rapidly and systematically do academic programmes integrate emerging AI workflows into coursework?",
    whyItMatters:
      "Disciplinary practices are transforming quickly; stagnant curricula result in obsolete graduate skillsets.",
    whatIsExamined:
      "Annual curriculum review cycles, industry advisory inputs, course learning objectives referencing AI applications.",
    relevantMetrics: "D04-I01 to D04-I12 (12 Canonical Metrics)",
    evidenceExamples: [
      "Curriculum board revision minutes and approval logs",
      "Course outlines incorporating domain-specific AI workflows",
      "Annual academic review reports reflecting technological shifts",
      "Capstone project guidelines requiring real-world toolchains",
    ],
  },
  {
    code: "D05",
    name: "Faculty Capability & Academic Workforce Transformation",
    score: 75.4,
    cur: 4,
    req: 3,
    dist: "0",
    simpleQuestion:
      "Are instructors, teaching assistants, and researchers trained to teach and evaluate in an AI-ubiquitous era?",
    whyItMatters:
      "Faculty competence directly dictates academic quality and the authenticity of modern teaching delivery.",
    whatIsExamined:
      "Professional development programmes, faculty adoption incentives, pedagogical sandbox experiments.",
    relevantMetrics: "D05-I01 to D05-I12 (12 Canonical Metrics)",
    evidenceExamples: [
      "Faculty development program (FDP) attendance records",
      "Hands-on pedagogical AI workshop documentation",
      "Peer-reviewed teaching innovation grants and fellowship awards",
      "Staff capability benchmarking survey results",
    ],
  },
  {
    code: "D06",
    name: "Student Capability, Agency & Future Readiness",
    score: 77.1,
    cur: 4,
    req: 3,
    dist: "0",
    simpleQuestion:
      "Do students demonstrate self-directed learning, ethical agency, and career readiness using AI tools?",
    whyItMatters:
      "Employers demand graduates who leverage AI tools responsibly to produce verified high-value outputs.",
    whatIsExamined:
      "Student portfolio repositories, extracurricular AI challenges, student advisory councils.",
    relevantMetrics: "D06-I01 to D06-I14 (14 Canonical Metrics)",
    evidenceExamples: [
      "Student-led AI society and hackathon participation datasets",
      "Digital portfolio archives demonstrating authentic student creation",
      "Student advisory board minutes on technological policies",
      "Student agency assessment and independent project showcases",
    ],
  },
  {
    code: "D07",
    name: "Learning, Assessment & Evidence of Capability",
    score: 80.3,
    cur: 4,
    req: 4,
    dist: "0",
    simpleQuestion:
      "How does the Institution verify genuine student capability and prevent automated plagiarism in evaluations?",
    whyItMatters:
      "Conventional take-home exams fail in an AI era; trustworthy capability assessment is critical to academic degrees.",
    whatIsExamined:
      "Authentic assessment design, oral defenses, invigilated practicals, process-oriented grading schemes.",
    relevantMetrics: "D07-I01 to D07-I12 (12 Canonical Metrics)",
    evidenceExamples: [
      "Assessment redesign guidelines (viva voce, interactive defenses)",
      "Course grade moderation records with process-tracking criteria",
      "Authentic assessment blueprints replacing rote exams",
      "Institutional academic integrity committee audit reports",
    ],
  },
  {
    code: "D08",
    name: "Digital, Data & Institutional Intelligence",
    score: 68.9,
    cur: 3,
    req: 4,
    dist: "+1",
    simpleQuestion:
      "Does the institution possess secure cloud computing, enterprise data lakes, and private AI compute infrastructure?",
    whyItMatters:
      "Secure private AI sandboxes prevent student data leakage to external models while enabling enterprise research.",
    whatIsExamined:
      "Campus network bandwidth, high-performance computing / GPU access, identity & access management.",
    relevantMetrics: "D08-I01 to D08-I12 (12 Canonical Metrics)",
    evidenceExamples: [
      "High-performance computing (HPC) / GPU cluster access logs",
      "Campus enterprise data architecture & API documentation",
      "Private institutional model gateway & sandbox deployment configs",
      "Security posture reports and access control policies",
    ],
  },
  {
    code: "D09",
    name: "Employability, Industry & Economic Relevance",
    score: 74.6,
    cur: 4,
    req: 4,
    dist: "0",
    simpleQuestion:
      "Are industry partners, internships, and corporate recruiters actively consulted on changing workforce roles?",
    whyItMatters:
      "Connects institutional learning with the actual market demand for AI-augmented professionals.",
    whatIsExamined:
      "Placement statistics, employer advisory boards, industry co-developed certifications.",
    relevantMetrics: "D09-I01 to D09-I12 (12 Canonical Metrics)",
    evidenceExamples: [
      "Industry advisory board minutes across major engineering/business programs",
      "Active MoUs with leading AI and technology enterprises",
      "Graduate employment outcome reports segmented by technical roles",
      "Employer satisfaction surveys on graduate cognitive adaptability",
    ],
  },
  {
    code: "D10",
    name: "Research, Innovation & Knowledge Creation",
    score: 72.5,
    cur: 3,
    req: 4,
    dist: "+1",
    simpleQuestion:
      "Is high-impact research, patent development, and interdisciplinary inquiry empowered by AI technologies?",
    whyItMatters:
      "Sustains institutional research competitiveness and unlocks funding opportunities in cutting-edge science.",
    whatIsExamined:
      "Research grants incorporating AI tools, peer-reviewed publications, patent disclosures, research ethics reviews.",
    relevantMetrics: "D10-I01 to D10-I14 (14 Canonical Metrics)",
    evidenceExamples: [
      "Sponsored research projects leveraging machine learning/AI methods",
      "Peer-reviewed journal publication indices with verified reproducible code",
      "Patent filings and technological disclosures in AI-applied domains",
      "Institutional research ethics committee clearance records",
    ],
  },
  {
    code: "D11",
    name: "Institutional Adaptability & AI Resilience",
    score: 78.2,
    cur: 4,
    req: 3,
    dist: "0",
    simpleQuestion:
      "Can the Institution pivot governance, budgeting, and operations quickly as AI advances evolve?",
    whyItMatters:
      "Institutional agility prevents technological obsolescence and ensures sustainable long-term Institution survival.",
    whatIsExamined:
      "Agile governance frameworks, multi-year reassessment cycles, change management initiatives.",
    relevantMetrics: "D11-I01 to D11-I14 (14 Canonical Metrics)",
    evidenceExamples: [
      "Institutional strategic review minutes and agile taskforce charters",
      "Annual ARII reassessment baseline tracking and delta logs",
      "Budget reallocation records responding to rapid technological shifts",
      "Benchmarking reports against global AI-resilient Institutions",
    ],
  },
];

function AruiSampleOverviewPage() {
  const [showTechnicalEvidence, setShowTechnicalEvidence] = useState(false);
  const [expandedDim, setExpandedDim] = useState<string | null>("D01");

  return (
    <div className="max-w-5xl mx-auto px-6 py-10 space-y-16">
      {/* 1. Overview & Scope Header */}
      <div className="space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal/10 border border-teal/20 text-teal text-xs font-semibold uppercase tracking-wider">
          <Compass className="size-3.5" /> ARII Demonstration Environment
        </div>
        <h1 className="text-3xl lg:text-4xl font-serif font-bold text-foreground">
          AI Resilience & Institution Intelligence (ARII)
        </h1>
        <p className="text-base text-muted-foreground max-w-3xl leading-relaxed">
          The complete institutional intelligence package measuring AI readiness, enterprise
          governance, academic integrity, and operational transformation. All sample views operate
          from a single canonical baseline assessment:
          <strong> Metropolitan Apex Institution (78.4 / 100)</strong>.
        </p>
      </div>

      {/* Quick Access Cards */}
      <div className="grid sm:grid-cols-3 gap-4">
        <Link
          to="/arui/sample/institution"
          className="p-5 rounded-xl bg-card border border-border hover:border-teal/50 hover:shadow-md transition-all group"
        >
          <div className="size-10 rounded-lg bg-teal/10 text-teal flex items-center justify-center mb-3">
            <BarChart3 className="size-5" />
          </div>
          <h3 className="font-semibold text-sm group-hover:text-teal transition-colors">
            Institution View →
          </h3>
          <p className="text-xs text-muted-foreground mt-1">
            Overall score 78.4, 11-domain resilience profile, current vs required maturity,
            strengths, and priority gaps.
          </p>
        </Link>

        <Link
          to="/arui/sample/assessor"
          className="p-5 rounded-xl bg-card border border-border hover:border-teal/50 hover:shadow-md transition-all group"
        >
          <div className="size-10 rounded-lg bg-teal/10 text-teal flex items-center justify-center mb-3">
            <ShieldCheck className="size-5" />
          </div>
          <h3 className="font-semibold text-sm group-hover:text-teal transition-colors">
            Assessor View →
          </h3>
          <p className="text-xs text-muted-foreground mt-1">
            Isolated ARII adjudicator workspace evaluating all 143 canonical metrics and E0–E4
            evidence dossiers.
          </p>
        </Link>

        <Link
          to="/arui/sample/reports"
          className="p-5 rounded-xl bg-card border border-border hover:border-teal/50 hover:shadow-md transition-all group"
        >
          <div className="size-10 rounded-lg bg-teal/10 text-teal flex items-center justify-center mb-3">
            <FileText className="size-5" />
          </div>
          <h3 className="font-semibold text-sm group-hover:text-teal transition-colors">
            Report Centre (5 PDFs) →
          </h3>
          <p className="text-xs text-muted-foreground mt-1">
            Executive Intelligence, Detailed 143-Metric Diagnostic, Board Scorecard, Evidence
            Dossier, and Roadmap.
          </p>
        </Link>
      </div>

      {/* 2. What is ARII? */}
      <section
        id="what-is-arui"
        className="p-8 rounded-2xl bg-card border border-border space-y-4 scroll-mt-6"
      >
        <div className="flex items-center gap-2 text-teal font-semibold text-xs uppercase tracking-wider">
          <BookOpen className="size-4" /> Foundation
        </div>
        <h2 className="text-2xl font-serif font-bold text-foreground">What is ARII?</h2>
        <p className="text-sm text-muted-foreground leading-relaxed">
          The <strong>Artificial Intelligence Resilience & Institution Intelligence (ARII)</strong>{" "}
          is an institutional diagnostic system designed to measure, validate, and accelerate the AI
          readiness, governance maturity, and transformative resilience of Institutions and higher
          education institutions.
        </p>
        <p className="text-sm text-muted-foreground leading-relaxed">
          ARII goes far beyond superficial guidelines or generic syllabus policies. It evaluates
          whether the Institution possesses the <strong>institutional capability chain</strong> to
          govern AI ethically, transform pedagogy safely, protect cognitive independence, and lead
          future-ready research and operations.
        </p>
      </section>

      {/* 3. Why ARII? */}
      <section
        id="why-arui"
        className="p-8 rounded-2xl bg-card border border-border space-y-4 scroll-mt-6"
      >
        <div className="flex items-center gap-2 text-teal font-semibold text-xs uppercase tracking-wider">
          <Zap className="size-4" /> Strategic Value
        </div>
        <h2 className="text-2xl font-serif font-bold text-foreground">Why ARII?</h2>
        <div className="grid sm:grid-cols-2 gap-4 pt-2">
          <div className="p-4 rounded-xl bg-muted/40 border border-border/60 space-y-1">
            <h4 className="text-xs font-bold text-foreground">Beyond Generative AI Policies</h4>
            <p className="text-xs text-muted-foreground">
              Evaluates systemic operational architecture, enterprise compute security, and academic
              safeguards rather than toothless disclaimers.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-muted/40 border border-border/60 space-y-1">
            <h4 className="text-xs font-bold text-foreground">
              Academic Integrity & Capability Verification
            </h4>
            <p className="text-xs text-muted-foreground">
              Quantifies authentic assessment design, invigilated oral defenses, and process-based
              grading that prevent algorithmic fraud.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-muted/40 border border-border/60 space-y-1">
            <h4 className="text-xs font-bold text-foreground">Anti-Gaming Evidence Architecture</h4>
            <p className="text-xs text-muted-foreground">
              High maturity scores require verified operational records, meeting logs, and syllabus
              revisions (E0–E4 evidence model).
            </p>
          </div>
          <div className="p-4 rounded-xl bg-muted/40 border border-border/60 space-y-1">
            <h4 className="text-xs font-bold text-foreground">3-Horizon Transformation Roadmap</h4>
            <p className="text-xs text-muted-foreground">
              Translates diagnostic findings directly into actionable 90-day, 12-month, and 24-month
              executive interventions.
            </p>
          </div>
        </div>
      </section>

      {/* 4. ARII Methodology */}
      <section
        id="methodology"
        className="p-8 rounded-2xl bg-card border border-border space-y-8 scroll-mt-6"
      >
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-teal font-semibold text-xs uppercase tracking-wider">
            <Sliders className="size-4" /> Intellectual Framework
          </div>
          <h2 className="text-2xl lg:text-3xl font-serif font-bold text-foreground">
            ARII Methodology
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Understanding what ARII measures and how institutional AI resilience is evaluated across
            system, practice, and outcome layers.
          </p>
        </div>

        {/* The Institutional AI Capability Chain */}
        <div className="p-6 rounded-xl bg-muted/30 border border-border/60 space-y-4">
          <h3 className="text-xs font-bold text-foreground uppercase tracking-wider">
            The Institutional AI Capability Chain
          </h3>
          <p className="text-xs text-muted-foreground">
            ARII examines how an institution transforms technological disruption into certified
            academic and research excellence through 11 linked capability stages:
          </p>
          <div className="flex flex-wrap items-center gap-2 pt-2">
            {[
              "Strategy & Direction",
              "Governance & Ethics",
              "Cognitive Readiness",
              "Curriculum Resilience",
              "Faculty Transformation",
              "Student Agency",
              "Assessment Integrity",
              "Digital & Data Infra",
              "Industry Relevance",
              "Research Innovation",
              "Institutional Adaptability",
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

        {/* The Three Core ARII Layers */}
        <div className="space-y-4">
          <h3 className="text-xs font-bold text-foreground uppercase tracking-wider">
            The Three Core ARII Evaluation Layers
          </h3>
          <div className="grid md:grid-cols-3 gap-4">
            <div className="p-5 rounded-xl bg-card border-2 border-teal/40 space-y-2 shadow-xs">
              <span className="text-xs font-mono font-bold text-teal">01 — SYSTEM</span>
              <h4 className="text-sm font-bold text-foreground">
                Does the institution have the system?
              </h4>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Evaluates approved governance policies, AI councils, dedicated budget lines, and
                documented operational charters.
              </p>
            </div>
            <div className="p-5 rounded-xl bg-card border-2 border-teal/40 space-y-2 shadow-xs">
              <span className="text-xs font-mono font-bold text-teal">02 — IMPLEMENTATION</span>
              <h4 className="text-sm font-bold text-foreground">
                Does the system actually operate in practice?
              </h4>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Evaluates execution across all faculties, faculty upskilling ratios, authentic
                assessment redesign, and private compute gateways.
              </p>
            </div>
            <div className="p-5 rounded-xl bg-card border-2 border-teal/40 space-y-2 shadow-xs">
              <span className="text-xs font-mono font-bold text-teal">03 — OUTCOME</span>
              <h4 className="text-sm font-bold text-foreground">
                Does it produce resilient capability?
              </h4>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Evaluates student independent critique agency, preserved degree trust, patent
                innovations, and employer market reputation.
              </p>
            </div>
          </div>
        </div>

        {/* The 6 Maturity Levels */}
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
              Current Maturity (Level 4.0)
            </span>
            <span className="text-teal font-bold">→</span>
            <span className="px-3 py-1.5 rounded bg-teal/10 border border-teal/30 text-xs font-bold text-teal">
              Required Maturity (Level 3.6 Context-Derived)
            </span>
            <span className="text-teal font-bold">→</span>
            <span className="px-3 py-1.5 rounded bg-emerald-500/10 border border-emerald-500/30 text-xs font-bold text-emerald-600 dark:text-emerald-400">
              Transformation Distance (Achieved)
            </span>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">
            ARII does not simply ask whether something exists. It considers the level of capability
            appropriate for the institution&apos;s specific context (student size, faculties,
            research intensity) and calculates the precise distance between current standing and
            required maturity.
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
            ARII does not grant higher maturity simply because an institution makes a claim. Claims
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
                meeting records + faculty/student participation data.
              </p>
              <p>
                <strong>E4 — Audited:</strong> Independently audited outcomes with longitudinal data
                and external stakeholder corroboration.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* 5. The 11 Domains in Plain Language */}
      <section
        id="domains"
        className="p-8 rounded-2xl bg-card border border-border space-y-6 scroll-mt-6"
      >
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-teal font-semibold text-xs uppercase tracking-wider">
            <Layers className="size-4" /> 11 Domains
          </div>
          <h2 className="text-2xl font-serif font-bold text-foreground">
            The 11 Canonical Domains (143 Metrics)
          </h2>
          <p className="text-sm text-muted-foreground">
            Explore the 11 plain-language domains evaluated across the institution. Click any domain
            to inspect what is examined and sample evidence.
          </p>
        </div>

        <div className="space-y-3">
          {domainsList.map((d) => {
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
            and taskforce members can answer without technical ambiguity.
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
                Does your Institution maintain an approved institutional governance policy and risk
                classification framework for Artificial Intelligence?
              </p>
            </div>
            <div>
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                2. WHAT ARE WE ASKING?
              </p>
              <p className="text-muted-foreground mt-0.5">
                Tell us how your Institution regulates AI tool deployment, who oversees ethical
                compliance, and how risks like data privacy, bias, and IP are managed.
              </p>
            </div>
            <div>
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                3. WHAT TO UPLOAD
              </p>
              <p className="text-muted-foreground mt-0.5">
                Please upload 2–3 recent documents or records (from the last 12–24 months) showing
                active governance oversight in practice.
              </p>
            </div>
            <div>
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                4. EXAMPLES
              </p>
              <p className="text-muted-foreground mt-0.5">
                Approved Responsible AI policy, AI committee charters, incident response logs, or
                third-party vendor security assessment records.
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
              title: "143-Metric Diagnostic",
              desc: "Understand what is driving every result across all 11 domains and 143 canonical metric constructs.",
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
              title: "Public ARII Institutional Profile",
              desc: "Publish the certified institutional profile directly on the Institution website to attract faculty & research partners.",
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
          <SampleReportsPage engine="arui" />
        </div>

        {/* CTAs */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-center gap-4 text-center">
          <Link
            to="/arui/sample/institution"
            className="w-full sm:w-auto px-6 py-3 rounded-lg bg-teal text-white font-semibold text-sm shadow-md hover:bg-teal/90 transition-colors"
          >
            Explore Sample Institution View →
          </Link>
          <Link
            to="/arui/overview"
            className="w-full sm:w-auto px-6 py-3 rounded-lg bg-card border border-border hover:border-teal/50 font-semibold text-sm transition-colors"
          >
            Proceed to ARII Assessment
          </Link>
        </div>
      </section>
    </div>
  );
}
