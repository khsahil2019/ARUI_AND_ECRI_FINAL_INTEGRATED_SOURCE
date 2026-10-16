import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  BrainCircuit,
  Building2,
  CheckCircle2,
  ChevronRight,
  Compass,
  Download,
  Eye,
  FileCheck2,
  FileSpreadsheet,
  FileText,
  GraduationCap,
  Layers,
  LineChart,
  Lock,
  Mail,
  Map,
  PieChart,
  RefreshCw,
  ScrollText,
  Send,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  X,
} from "lucide-react";
import { Wordmark } from "@/components/ari/workspace-shell";

export const Route = createFileRoute("/arui/")({
  head: () => ({
    meta: [
      {
        title:
          "IAR Index — Institutional AI Resilience Index | Institutional Assessment & Intelligence Instrument",
      },
      {
        name: "description",
        content:
          "An authoritative institutional assessment, evidence intelligence and transformation instrument for higher education evaluating universities across 11 domains and 143 metrics of institutional AI resilience, governance, curriculum, faculty capability, and student agency.",
      },
    ],
  }),
  component: AruiPublicExperiencePage,
});

/* -------------------------------------------------------------------------- */
/* AUTHORITATIVE 11 ARUI DOMAINS DATA                                         */
/* -------------------------------------------------------------------------- */
const aruiDomainsData = [
  {
    code: "D01",
    name: "Institutional Strategy, Foresight & AI Direction",
    shortName: "Strategy & Foresight",
    theme: "Strategic Vision & Governance",
    metricCount: 10,
    weight: "10%",
    sampleScore: 76.4,
    sampleMaturity: 4,
    level: "Integrated & Scaling",
    desc: "Future sensing, strategic translation, programme portfolio foresight, experimentation, and institutional learning.",
    strengths: [
      "Executive AI Steering Committee established under Vice Chancellor charter with quarterly review cadence.",
      "Dedicated multi-year AI transformation budget allocation and technology horizon scanning.",
    ],
    gaps: [
      "Department-level strategic roadmaps vary widely in alignment with central university foresight.",
      "Foresight telemetry not yet systematically linked to faculty hiring quotas.",
    ],
    implications:
      "Cascade central AI strategic directives to all academic departments with formal annual milestone reviews.",
  },
  {
    code: "D02",
    name: "Governance, Responsible AI & Institutional Risk",
    shortName: "Governance & Risk",
    theme: "Ethics & Compliance",
    metricCount: 14,
    weight: "12%",
    sampleScore: 73.8,
    sampleMaturity: 4,
    level: "Established",
    desc: "Decision rights, responsible AI policies, data integrity, ethical oversight, risk registers, and vendor safety.",
    strengths: [
      "Comprehensive Responsible AI Policy approved by Academic Council and published publicly.",
      "Standardized AI tool security review protocol implemented for all procurement.",
    ],
    gaps: [
      "Absence of real-time algorithmic incident tracking and reporting hotline for students.",
      "Third-party vendor data-processing audits conducted only at onboarding, lacking annual reviews.",
    ],
    implications:
      "Institute an independent AI Ethics & Risk Board with mandatory annual vendor compliance recertification.",
  },
  {
    code: "D03",
    name: "Human Capability, Cognitive Readiness & AI-Ready Education",
    shortName: "Cognitive Readiness",
    theme: "Pedagogy & Critical Agency",
    metricCount: 17,
    weight: "12%",
    sampleScore: 79.6,
    sampleMaturity: 4,
    level: "Advanced",
    desc: "What students must know, critique, verify, create, and judge in an AI-ubiquitous environment.",
    strengths: [
      "Universal AI Literacy & Prompt Critique curriculum integrated across all first-year undergraduate programmes.",
      "Rigorous emphasis on cognitive independence, hallucination detection, and source verification.",
    ],
    gaps: [
      "Disciplinary depth uneven; business and computing courses significantly outpace humanities in practical exercises.",
      "Limited faculty-assessed baseline metrics for measuring pre- and post-course critical thinking gains.",
    ],
    implications:
      "Develop discipline-tailored critical AI modules for social sciences, arts, and professional legal studies.",
  },
  {
    code: "D04",
    name: "Curriculum & Programme Future Resilience",
    shortName: "Curriculum Resilience",
    theme: "Academic Architecture",
    metricCount: 12,
    weight: "10%",
    sampleScore: 71.2,
    sampleMaturity: 3,
    level: "Developing",
    desc: "Continuous translation of changing disciplinary and occupational realities into adaptive learning architecture.",
    strengths: [
      "Annual syllabus review mechanism mandated with mandatory industry advisory consultation.",
      "Over 45 course modules revised to incorporate AI-assisted problem sets and modern computational toolchains.",
    ],
    gaps: [
      "Approval cycles for new interdisciplinary AI programmes face 12–18 month bureaucratic lag.",
      "Traditional lecture-based coursework still dominates 60% of non-technical degrees.",
    ],
    implications:
      "Establish an accelerated curriculum sandbox allowing accredited micro-credentials to be deployed in 60 days.",
  },
  {
    code: "D05",
    name: "Faculty Capability & Academic Workforce Transformation",
    shortName: "Faculty Transformation",
    theme: "Academic Development",
    metricCount: 12,
    weight: "10%",
    sampleScore: 75.4,
    sampleMaturity: 4,
    level: "Integrated",
    desc: "Adaptation of teaching, assessment design, research pipelines, and academic roles as AI alters intellectual labor.",
    strengths: [
      "Institutional Teaching & Learning Center delivers monthly hands-on generative AI masterclasses.",
      "Competitive teaching innovation grants awarded to 24 faculty fellows pioneering AI pedagogy.",
    ],
    gaps: [
      "Faculty participation voluntary; senior tenured professors demonstrate lower adoption rates than junior faculty.",
      "Teaching workloads currently do not account for time required to redesign traditional courses.",
    ],
    implications:
      "Incorporate AI-integrated pedagogical innovation into formal faculty appraisal and promotion rubrics.",
  },
  {
    code: "D06",
    name: "Student Capability, Agency & Future Readiness",
    shortName: "Student Agency",
    theme: "Student Experience",
    metricCount: 14,
    weight: "10%",
    sampleScore: 77.1,
    sampleMaturity: 4,
    level: "Integrated",
    desc: "Student agency, ethical autonomy, practical problem-solving capability, portfolio building, and equitable access.",
    strengths: [
      "Active Student AI Council providing direct feedback to academic leadership on policy implementation.",
      "University-wide annual Generative AI Innovation Challenge with 1,200+ active participants.",
    ],
    gaps: [
      "Hardware and compute access disparities between scholarship students and general student body.",
      "Underutilization of digital portfolio registries for non-engineering disciplines.",
    ],
    implications:
      "Provide subsidized high-performance cloud compute vouchers to all enrolled students regardless of discipline.",
  },
  {
    code: "D07",
    name: "Learning, Assessment & Evidence of Capability",
    shortName: "Authentic Assessment",
    theme: "Verification & Integrity",
    metricCount: 12,
    weight: "10%",
    sampleScore: 80.3,
    sampleMaturity: 4,
    level: "Advanced",
    desc: "Producing trustworthy, verifiable evidence of genuine human capability through authentic assessment design.",
    strengths: [
      "Transition from take-home essays to viva voce defenses, in-class synthesis, and verified practicals across 70% of courses.",
      "Clear, transparent assessment rubrics specifying permitted AI collaboration levels with mandatory disclosure.",
    ],
    gaps: [
      "High grading workload on teaching assistants conducting individualized oral defenses.",
      "Inconsistent moderation standards across satellite campuses for authentic capstone evaluations.",
    ],
    implications:
      "Deploy scalable peer-critique frameworks and standardized oral evaluation rubrics to streamline assessment workload.",
  },
  {
    code: "D08",
    name: "Digital, Data & Institutional Intelligence",
    shortName: "Data & Compute Infrastructure",
    theme: "Infrastructure & Security",
    metricCount: 12,
    weight: "8%",
    sampleScore: 68.9,
    sampleMaturity: 3,
    level: "Developing",
    desc: "Digital foundations, private compute infrastructure, API gateways, and institutional intelligence.",
    strengths: [
      "Campus-wide deployment of secure, private enterprise AI sandbox ensuring zero student data retention by external models.",
      "Centralized identity and access management (IAM) enforcing role-based model access.",
    ],
    gaps: [
      "On-premise GPU cluster capacity constrained during peak examination and thesis submission windows.",
      "Data silos between academic registry, student LMS, and career services hinder real-time analytics.",
    ],
    implications:
      "Invest in elastic cloud GPU bursting and unify disparate student data streams into a secure institutional data lake.",
  },
  {
    code: "D09",
    name: "Employability, Industry & Economic Relevance",
    shortName: "Industry Relevance",
    theme: "Workforce & Employers",
    metricCount: 12,
    weight: "9%",
    sampleScore: 74.6,
    sampleMaturity: 4,
    level: "Integrated",
    desc: "Alignment with AI-augmented work realities, employer demand intelligence, and economic relevance.",
    strengths: [
      "Bi-annual recruiter summits capturing real-time skill demand across 350+ corporate hiring partners.",
      "Co-designed industry micro-certifications embedded within final-year engineering and business curricula.",
    ],
    gaps: [
      "Limited industry internship partnerships in non-STEM sectors undergoing AI disruption (e.g. media, law, finance).",
      "Career services staff require upskilling in AI-era portfolio assessment and technical vetting.",
    ],
    implications:
      "Establish cross-disciplinary corporate advisory panels to identify emerging AI roles in creative and professional fields.",
  },
  {
    code: "D10",
    name: "Research, Innovation & Knowledge Creation",
    shortName: "Research & Innovation",
    theme: "Intellectual Property & Discovery",
    metricCount: 14,
    weight: "5%",
    sampleScore: 72.5,
    sampleMaturity: 3,
    level: "Established",
    desc: "AI-enabled research, patent disclosures, reproducible science, research ethics oversight, and knowledge creation.",
    strengths: [
      "Research Ethics Committee requires formal disclosure and methodology verification for AI-assisted publications.",
      "Seed funding allocated for interdisciplinary AI-driven research labs spanning bioinformatics and humanities.",
    ],
    gaps: [
      "Low percentage of faculty utilizing automated code verification and reproducible research repositories.",
      "Patent disclosures in AI-applied technologies remain concentrated in a single department.",
    ],
    implications:
      "Create a Central Research Computing Office offering dedicated statistical and machine learning consulting for all faculties.",
  },
  {
    code: "D11",
    name: "Institutional Adaptability & AI Resilience",
    shortName: "Adaptability & Resilience",
    theme: "Organizational Agility",
    metricCount: 14,
    weight: "4%",
    sampleScore: 78.2,
    sampleMaturity: 4,
    level: "Integrated & Scaling",
    desc: "Organizational agility, change management velocity, baseline freeze, and continuous reassessment capability.",
    strengths: [
      "Annual ARUI assessment institutionalized into university strategic performance dashboard.",
      "Demonstrated transformation velocity: illustrative baseline score improved from 75.8 to 82.1 (+6.3) across reassessment.",
    ],
    gaps: [
      "Budget reallocation cycles remain tied to rigid state fiscal calendars, slowing mid-year strategic pivots.",
      "Inter-departmental knowledge sharing operates through informal networks rather than institutionalized platforms.",
    ],
    implications:
      "Implement a fast-track strategic contingency fund to rapidly finance high-impact departmental resilience initiatives.",
  },
];

function AruiPublicExperiencePage() {
  const [activeTab, setActiveTab] = useState<
    "scoreboard" | "dimensions" | "analytics" | "gaps" | "evolution" | "reports"
  >("scoreboard");
  const [selectedDimension, setSelectedDimension] = useState<(typeof aruiDomainsData)[number]>(
    (aruiDomainsData[0] ?? aruiDomainsData[0])!,
  );
  const [consultModalOpen, setConsultModalOpen] = useState(false);
  const [consultForm, setConsultForm] = useState({
    name: "",
    institutionName: "",
    designation: "",
    email: "",
    phone: "",
    message: "",
  });
  const [consultSubmitted, setConsultSubmitted] = useState(false);
  const [consultSubmitting, setConsultSubmitting] = useState(false);
  const [consultError, setConsultError] = useState<string | null>(null);

  const handleConsultSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setConsultSubmitting(true);
    setConsultError(null);
    try {
      const envUrl = (import.meta.env["VITE_ARUI_API_BASE_URL"] as string | undefined)
        ?.trim()
        ?.replace(/\/$/, "");
      let root = "";
      if (envUrl) {
        root = envUrl;
      } else if (
        typeof window !== "undefined" &&
        (window.location.port === "8080" ||
          window.location.port === "5173" ||
          window.location.port === "3000")
      ) {
        root = `${window.location.protocol}//${window.location.hostname}:4000`;
      } else if (typeof window !== "undefined") {
        root = window.location.origin;
      }

      const res = await fetch(`${root}/api/v1/enquiries`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...consultForm, productCode: "arui" }),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(
          (errorData as any)?.message ||
            `Submission failed with status ${res.status}. Please check backend logs.`,
        );
      }

      setConsultSubmitted(true);
    } catch (err: any) {
      setConsultError(err.message || "Failed to submit enquiry. Please try again.");
    } finally {
      setConsultSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground antialiased selection:bg-teal selection:text-white">
      {/* ------------------------------------------------------------------ */}
      {/* SYSTEM BAR & VALUE HEADER                                          */}
      {/* ------------------------------------------------------------------ */}
      <div className="border-b border-border bg-navy px-4 py-2 text-center text-xs font-semibold text-white">
        IAR Index · Institutional AI Resilience · 11 Domains · 143 Metrics
      </div>

      <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 md:px-10">
          <div className="flex items-center gap-3">
            <Wordmark />
            <div className="hidden h-5 w-px bg-border sm:block" />
            <div className="hidden sm:block">
              <span className="text-xs font-bold uppercase tracking-wider text-teal">
                IAR Index Advisory
              </span>
              <p className="text-[11px] text-muted-foreground">
                Institutional AI Resilience Intelligence
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="hidden text-xs font-semibold text-muted-foreground transition-colors hover:text-foreground md:block"
            >
              Master Portal
            </Link>

            <Link
              to="/arui/sample"
              className="inline-flex items-center gap-1.5 rounded-lg border border-teal/40 bg-teal/10 px-3.5 py-1.5 text-xs font-bold text-teal transition-all hover:bg-teal hover:text-white"
            >
              <Eye className="size-3.5" />
              <span>Sample Suite</span>
            </Link>

            <button
              onClick={() => setConsultModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal px-4 py-2 text-xs font-bold text-white shadow-sm transition-all hover:bg-teal/90"
            >
              <Mail className="size-3.5" />
              <span>Institutional Consultation</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 pb-28 md:px-10">
        {/* ------------------------------------------------------------------ */}
        {/* HERO SECTION                                                       */}
        {/* ------------------------------------------------------------------ */}
        <section className="pt-12 pb-8 md:pt-16 md:pb-12">
          <div className="max-w-4xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-teal/20 bg-teal/5 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-teal mb-4">
              <Sparkles className="size-3.5 text-teal" />
              <span>Institutional Assessment · Intelligence & Transformation</span>
            </div>

            <h1 className="text-4xl font-serif leading-[1.08] tracking-tight text-foreground md:text-5xl lg:text-6xl">
              Institutional AI Resilience Index{" "}
              <span className="italic font-serif text-teal">(IAR Index)</span>
            </h1>

            <p className="mt-5 text-lg leading-relaxed text-muted-foreground max-w-3xl">
              <strong>What’s your IAR Index?</strong> A practical institutional assessment and transformation instrument for understanding AI resilience, identifying capability gaps and planning measurable improvements. Evaluates universities across{" "}
              <strong>11 Canonical Domains</strong> and <strong>143 Metrics</strong> spanning
              institutional strategy, governance, human capability, curriculum resilience, faculty
              transformation, student agency, authentic assessment, and AI-enabled infrastructure.
            </p>

            {/* Quick Action & Consultative Engagement Banner */}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/arui/sample"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal px-6 py-3 text-sm font-bold text-white shadow-raised transition-all hover:bg-teal/90 hover:shadow-lg"
              >
                <Eye className="size-4" />
                <span>Explore the IAR Index Sample</span>
                <ArrowRight className="size-4" />
              </Link>

              <button
                type="button"
                onClick={() => {
                  const el = document.getElementById("enquiry-form-section");
                  el?.scrollIntoView({ behavior: "smooth" });
                }}
                className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-border bg-card px-6 py-3 text-sm font-bold text-foreground transition-colors hover:border-teal hover:text-teal"
              >
                <Mail className="size-4" />
                <span>Discuss Your IAR Index With Our Team</span>
              </button>
            </div>
          </div>
        </section>

        {/* ------------------------------------------------------------------ */}
        {/* THE SAMPLE EXPERIENCE (THE CENTERPIECE OF /arui)                  */}
        {/* ------------------------------------------------------------------ */}
        <section
          id="sample-experience-section"
          className="mt-6 rounded-2xl border-2 border-teal/30 bg-card p-6 shadow-xl md:p-8 relative overflow-hidden"
        >
          {/* Subtle decorative background watermark */}
          <div className="absolute top-0 right-0 -mr-24 -mt-24 size-96 rounded-full bg-teal/5 blur-3xl pointer-events-none" />

          {/* Sample Banner & Institutional Context */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
            <div className="flex items-center gap-3.5">
              <span className="flex size-11 items-center justify-center rounded-xl bg-teal font-serif text-lg font-bold text-white shadow-md">
                MU
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-serif text-xl font-bold text-foreground">
                    Metropolitan Apex University
                  </h3>
                  <span className="rounded bg-teal/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-teal">
                    Illustrative Sample
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">
                  Autonomous State University · Enrolment: 18,500 · 11 Evaluated Domains · 143
                  Metrics
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold text-muted-foreground">
                IAR Index Methodology Version:
              </span>
              <span className="rounded-md border border-border bg-muted/60 px-2.5 py-1 text-xs font-bold text-foreground">
                IAR Index methodology version
              </span>
            </div>
          </div>

          {/* Interactive Navigation Tabs for the Sample */}
          <div className="mt-6 flex flex-wrap gap-2 border-b border-border pb-4">
            <button
              type="button"
              onClick={() => setActiveTab("scoreboard")}
              className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
                activeTab === "scoreboard"
                  ? "bg-teal text-white shadow-sm"
                  : "bg-muted/40 text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <BarChart3 className="size-4" />
              <span>01 — Executive Scoreboard</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("dimensions")}
              className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
                activeTab === "dimensions"
                  ? "bg-teal text-white shadow-sm"
                  : "bg-muted/40 text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <Layers className="size-4" />
              <span>02 — 11 Domains Deep Dive</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("analytics")}
              className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
                activeTab === "analytics"
                  ? "bg-teal text-white shadow-sm"
                  : "bg-muted/40 text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <PieChart className="size-4" />
              <span>03 — Visual Analytics Hub</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("gaps")}
              className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
                activeTab === "gaps"
                  ? "bg-teal text-white shadow-sm"
                  : "bg-muted/40 text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <Map className="size-4" />
              <span>04 — Transformation Gap</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("evolution")}
              className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
                activeTab === "evolution"
                  ? "bg-teal text-white shadow-sm"
                  : "bg-muted/40 text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <TrendingUp className="size-4" />
              <span>05 — Living Assessment & Evolution</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("reports")}
              className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
                activeTab === "reports"
                  ? "bg-teal text-white shadow-sm"
                  : "bg-muted/40 text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <FileSpreadsheet className="size-4" />
              <span>06 — Boardroom Reports & PDF</span>
            </button>
          </div>

          {/* ---------------------------------------------------------------- */}
          {/* TAB 1: EXECUTIVE SCOREBOARD                                      */}
          {/* ---------------------------------------------------------------- */}
          {activeTab === "scoreboard" && (
            <div className="mt-8 space-y-8 animate-in fade-in duration-300">
              {/* Overall Index Hero Card */}
              <div className="grid gap-6 lg:grid-cols-3">
                <div className="rounded-2xl border-2 border-teal/40 bg-teal/[0.04] p-6 flex flex-col justify-between">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-teal">
                      Overall IAR Index Score
                    </span>
                    <div className="mt-3 flex items-baseline gap-2">
                      <span className="text-5xl font-serif font-bold text-foreground">75.8</span>
                      <span className="text-sm font-semibold text-muted-foreground">/ 100</span>
                    </div>
                    <div className="mt-3 inline-flex items-center gap-1.5 rounded-md bg-teal/15 px-3 py-1 text-xs font-bold text-teal">
                      <CheckCircle2 className="size-3.5" />
                      <span>Level 4 · Integrated & Scaling</span>
                    </div>
                    <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
                      The institution demonstrates robust cognitive readiness and authentic
                      assessment redesign, with priority transformation required in enterprise GPU
                      computing infrastructure and agile curriculum approval velocity.
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-teal/20 flex items-center justify-between text-xs text-muted-foreground font-medium">
                    <span>11 Domains Assessed</span>
                    <span>143 Metrics Evaluated</span>
                  </div>
                </div>

                {/* Key Executive Observations */}
                <div className="lg:col-span-2 rounded-2xl border border-border bg-card p-6 flex flex-col justify-between">
                  <div>
                    <h4 className="text-sm font-bold uppercase tracking-wider text-foreground mb-4 flex items-center gap-2">
                      <Compass className="size-4 text-teal" /> Executive Diagnostic Observations
                    </h4>
                    <div className="grid gap-3 sm:grid-cols-2 text-xs">
                      <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4">
                        <span className="font-bold text-emerald-800 dark:text-emerald-400 block mb-1">
                          Primary Institutional Strength
                        </span>
                        <p className="text-muted-foreground leading-relaxed">
                          <strong>Authentic Assessment (D07: 80.3%):</strong> Transition from rote
                          take-home exams to oral viva defenses and invigilated capstones prevents
                          automated plagiarism across 70% of degree programmes.
                        </p>
                      </div>

                      <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
                        <span className="font-bold text-amber-800 dark:text-amber-400 block mb-1">
                          Critical Transformation Opportunity
                        </span>
                        <p className="text-muted-foreground leading-relaxed">
                          <strong>Digital & Data Intelligence (D08: 68.9%):</strong> On-premise GPU
                          clusters suffer bottleneck queues during thesis submissions; departmental
                          student data silos hinder early intervention.
                        </p>
                      </div>

                      <div className="rounded-xl border border-blue-500/20 bg-blue-500/5 p-4">
                        <span className="font-bold text-blue-800 dark:text-blue-400 block mb-1">
                          Cognitive Readiness (D03: 79.6%)
                        </span>
                        <p className="text-muted-foreground leading-relaxed">
                          Universal prompt critique, verification skills, and cognitive independence
                          mandated across first-year undergraduate curricula.
                        </p>
                      </div>

                      <div className="rounded-xl border border-rose-500/20 bg-rose-500/5 p-4">
                        <span className="font-bold text-rose-800 dark:text-rose-400 block mb-1">
                          Curriculum Agility Lag (D04: 71.2%)
                        </span>
                        <p className="text-muted-foreground leading-relaxed">
                          Lengthy 12–18 month Academic Senate review cycles create friction in
                          rapidly embedding emerging multimodal AI toolchains into coursework.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-border flex items-center justify-between text-xs text-muted-foreground font-medium">
                    <span>Evidence Integrity: 92% Verified Source Provenance</span>
                    <button
                      type="button"
                      onClick={() => setActiveTab("dimensions")}
                      className="text-teal font-bold hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      <span>Inspect 11 Domains Breakdown</span>
                      <ArrowRight className="size-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* 11 Domains Summary Grid */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-sm font-bold uppercase tracking-wider text-foreground">
                    11-Domain Diagnostic Snapshot
                  </h4>
                  <span className="text-xs text-muted-foreground">
                    Click any domain card to launch granular diagnostic view
                  </span>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {aruiDomainsData.map((d) => (
                    <div
                      key={d.code}
                      onClick={() => {
                        setSelectedDimension(d);
                        setActiveTab("dimensions");
                      }}
                      className="group rounded-xl border border-border bg-card p-4 transition-all duration-200 hover:border-teal/60 hover:shadow-md cursor-pointer"
                    >
                      <div className="flex items-center justify-between">
                        <span className="rounded bg-teal/10 px-2 py-0.5 text-[11px] font-bold text-teal">
                          {d.code}
                        </span>
                        <span className="text-xs font-bold text-foreground">{d.sampleScore}%</span>
                      </div>
                      <h5 className="mt-2 text-sm font-bold text-foreground group-hover:text-teal transition-colors">
                        {d.name}
                      </h5>
                      <div className="mt-3 flex items-center justify-between text-[11px] text-muted-foreground">
                        <span>{d.metricCount} Metrics</span>
                        <span className="font-medium text-teal flex items-center gap-0.5">
                          Deep Dive <ChevronRight className="size-3" />
                        </span>
                      </div>
                      {/* Score Meter */}
                      <div className="mt-2 h-1.5 w-full rounded-full bg-muted overflow-hidden">
                        <div
                          className="h-full bg-teal rounded-full transition-all duration-500"
                          style={{ width: `${d.sampleScore}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ---------------------------------------------------------------- */}
          {/* TAB 2: 11 DOMAINS GRANULAR DEEP DIVE                             */}
          {/* ---------------------------------------------------------------- */}
          {activeTab === "dimensions" && (
            <div className="mt-8 space-y-6 animate-in fade-in duration-300">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
                <div>
                  <h4 className="text-base font-serif font-bold text-foreground">
                    Domain Diagnostic Deep Dive
                  </h4>
                  <p className="text-xs text-muted-foreground">
                    Select any of the 11 domains to inspect metric distributions, observed
                    strengths, and transformation imperatives.
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {aruiDomainsData.map((dim) => (
                    <button
                      type="button"
                      key={dim.code}
                      onClick={() => setSelectedDimension(dim)}
                      className={`rounded px-2.5 py-1 text-xs font-bold transition-all cursor-pointer ${
                        selectedDimension.code === dim.code
                          ? "bg-teal text-white"
                          : "bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground"
                      }`}
                    >
                      {dim.code}
                    </button>
                  ))}
                </div>
              </div>

              {/* Selected Domain Detail Card */}
              <div className="rounded-2xl border-2 border-teal/30 bg-card p-6 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border">
                  <div>
                    <span className="rounded bg-teal/10 px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-teal">
                      Domain {selectedDimension.code} · {selectedDimension.theme}
                    </span>
                    <h3 className="mt-2 text-2xl font-serif font-bold text-foreground">
                      {selectedDimension.name}
                    </h3>
                    <p className="mt-1 text-xs text-muted-foreground max-w-2xl">
                      {selectedDimension.desc}
                    </p>
                  </div>

                  <div className="text-right">
                    <div className="text-3xl font-serif font-bold text-teal">
                      {selectedDimension.sampleScore}%
                    </div>
                    <span className="text-[11px] font-bold text-muted-foreground uppercase">
                      Level {selectedDimension.sampleMaturity} · {selectedDimension.level}
                    </span>
                  </div>
                </div>

                <div className="mt-6 grid gap-6 md:grid-cols-2">
                  {/* Observed Strengths */}
                  <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-5">
                    <h5 className="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-400 mb-3 flex items-center gap-1.5">
                      <CheckCircle2 className="size-4" /> Observed Institutional Strengths
                    </h5>
                    <ul className="space-y-2.5 text-xs text-foreground/90">
                      {selectedDimension.strengths.map((s, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="mt-0.5 size-1.5 rounded-full bg-emerald-600 shrink-0" />
                          <span>{s}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Identified Gaps */}
                  <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-5">
                    <h5 className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400 mb-3 flex items-center gap-1.5">
                      <ShieldAlert className="size-4" /> Diagnostic Gaps & Vulnerabilities
                    </h5>
                    <ul className="space-y-2.5 text-xs text-foreground/90">
                      {selectedDimension.gaps.map((g, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="mt-0.5 size-1.5 rounded-full bg-amber-600 shrink-0" />
                          <span>{g}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Institutional Implications */}
                <div className="mt-6 rounded-xl border border-teal/20 bg-teal/5 p-5">
                  <h5 className="text-xs font-bold uppercase tracking-wider text-teal mb-2 flex items-center gap-1.5">
                    <Sparkles className="size-4" /> Executive Transformation Recommendation
                  </h5>
                  <p className="text-xs text-foreground/90 leading-relaxed">
                    {selectedDimension.implications}
                  </p>
                </div>

                {/* Metric Summary Bar */}
                <div className="mt-6 pt-4 border-t border-border flex flex-wrap items-center justify-between text-xs text-muted-foreground gap-4">
                  <div className="flex items-center gap-4">
                    <span>
                      Metric Constructs Evaluated:{" "}
                      <strong>{selectedDimension.metricCount} Canonical Metrics</strong>
                    </span>
                    <span>
                      Index Weight: <strong>{selectedDimension.weight}</strong>
                    </span>
                  </div>
                  <Link
                    to="/arui/sample/domains"
                    className="text-teal font-bold hover:underline inline-flex items-center gap-1"
                  >
                    <span>View all 143 metrics in sample suite</span>
                    <ArrowRight className="size-3" />
                  </Link>
                </div>
              </div>
            </div>
          )}

          {/* ---------------------------------------------------------------- */}
          {/* TAB 3: VISUAL ANALYTICS HUB                                      */}
          {/* ---------------------------------------------------------------- */}
          {activeTab === "analytics" && (
            <div className="mt-8 space-y-6 animate-in fade-in duration-300">
              <div className="grid gap-6 lg:grid-cols-2">
                {/* Domain Distribution Bar Chart */}
                <div className="rounded-2xl border border-border bg-card p-6">
                  <h4 className="text-sm font-bold uppercase tracking-wider text-foreground mb-1 flex items-center gap-2">
                    <BarChart3 className="size-4 text-teal" /> 11-Domain Performance Distribution
                  </h4>
                  <p className="text-xs text-muted-foreground mb-6">
                    Comparison across evaluated AI resilience constructs vs. Level 4 benchmark
                    threshold (70.0%).
                  </p>

                  <div className="space-y-3.5">
                    {aruiDomainsData.map((d) => (
                      <div key={d.code} className="space-y-1">
                        <div className="flex justify-between text-xs font-medium">
                          <span className="text-foreground">
                            <strong>{d.code}</strong> — {d.shortName}
                          </span>
                          <span className="font-bold text-teal">{d.sampleScore}%</span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-muted overflow-hidden relative">
                          {/* 70% Benchmark Marker */}
                          <div
                            className="absolute top-0 bottom-0 w-0.5 bg-foreground/40 z-10"
                            style={{ left: "70%" }}
                            title="L4 Benchmark Threshold (70%)"
                          />
                          <div
                            className="h-full bg-teal rounded-full"
                            style={{ width: `${d.sampleScore}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 pt-4 border-t border-border flex items-center justify-between text-[11px] text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <span className="size-2 rounded-full bg-teal inline-block" /> Institutional
                      Score
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-2 h-0.5 bg-foreground/40 inline-block" /> Benchmark Line
                      (70%)
                    </span>
                  </div>
                </div>

                {/* Capability Dimension Clustering & Triad Distribution */}
                <div className="space-y-6">
                  <div className="rounded-2xl border border-border bg-card p-6">
                    <h4 className="text-sm font-bold uppercase tracking-wider text-foreground mb-1 flex items-center gap-2">
                      <PieChart className="size-4 text-teal" /> The System–Practice–Evidence Triad
                    </h4>
                    <p className="text-xs text-muted-foreground mb-4">
                      The IAR Index evaluates institutional capability across three distinct operational
                      layers.
                    </p>

                    <div className="grid gap-3 sm:grid-cols-3 text-center">
                      <div className="rounded-xl border border-teal/30 bg-teal/5 p-4">
                        <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                          System Capability
                        </span>
                        <div className="mt-2 text-2xl font-serif font-bold text-foreground">
                          75.6%
                        </div>
                        <span className="mt-1 block text-[11px] text-teal font-semibold">
                          Governance & Infrastructure
                        </span>
                      </div>

                      <div className="rounded-xl border border-teal/30 bg-teal/5 p-4">
                        <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                          Operational Practice
                        </span>
                        <div className="mt-2 text-2xl font-serif font-bold text-foreground">
                          74.2%
                        </div>
                        <span className="mt-1 block text-[11px] text-teal font-semibold">
                          Faculty & Student Adoption
                        </span>
                      </div>

                      <div className="rounded-xl border border-teal/30 bg-teal/5 p-4">
                        <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                          Observable Outcome
                        </span>
                        <div className="mt-2 text-2xl font-serif font-bold text-foreground">
                          78.1%
                        </div>
                        <span className="mt-1 block text-[11px] text-teal font-semibold">
                          Authentic Capability & Verification
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Evidence Reconciliation Audit */}
                  <div className="rounded-2xl border border-border bg-card p-6">
                    <h4 className="text-sm font-bold uppercase tracking-wider text-foreground mb-1 flex items-center gap-2">
                      <ShieldCheck className="size-4 text-teal" /> Evidence Integrity &
                      Reconciliation
                    </h4>
                    <p className="text-xs text-muted-foreground mb-4">
                      All claims reconciled deterministically against verified institutional
                      documentation.
                    </p>

                    <div className="space-y-2 text-xs">
                      <div className="flex justify-between py-1.5 border-b border-border/60">
                        <span className="text-muted-foreground">
                          Uploaded & Parsed Evidence Artifacts
                        </span>
                        <strong className="text-foreground">128 Documents (15 Categories)</strong>
                      </div>
                      <div className="flex justify-between py-1.5 border-b border-border/60">
                        <span className="text-muted-foreground">Verifiable Claim Coverage</span>
                        <strong className="text-emerald-700 dark:text-emerald-400">
                          92.4% Verified
                        </strong>
                      </div>
                      <div className="flex justify-between py-1.5 border-b border-border/60">
                        <span className="text-muted-foreground">
                          Provisional / Uncorroborated Claims
                        </span>
                        <strong className="text-amber-700 dark:text-amber-400">
                          7.6% (Requires Review)
                        </strong>
                      </div>
                      <div className="flex justify-between py-1.5">
                        <span className="text-muted-foreground">Deterministic Scoring State</span>
                        <strong className="text-teal font-bold">100% Deterministic & Frozen</strong>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ---------------------------------------------------------------- */}
          {/* TAB 4: TRANSFORMATION GAP MATRIX                                 */}
          {/* ---------------------------------------------------------------- */}
          {activeTab === "gaps" && (
            <div className="mt-8 space-y-6 animate-in fade-in duration-300">
              <div className="rounded-2xl border border-border bg-card p-6">
                <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                  <div>
                    <h4 className="text-base font-serif font-bold text-foreground">
                      Strategic Transformation Priority Matrix
                    </h4>
                    <p className="text-xs text-muted-foreground">
                      Action prioritization mapped by diagnostic gap magnitude and institutional
                      return-on-investment.
                    </p>
                  </div>
                  <span className="rounded-md bg-teal/10 px-3 py-1 text-xs font-bold text-teal">
                    Metropolitan Apex University · Horizon 2026–2028
                  </span>
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                  {/* Immediate Interventions */}
                  <div className="rounded-xl border border-rose-500/20 bg-rose-500/5 p-5">
                    <span className="text-xs font-bold uppercase tracking-wider text-rose-800 dark:text-rose-400 flex items-center gap-1.5 mb-2">
                      <ShieldAlert className="size-4" /> Immediate Priority (0–6 Months)
                    </span>
                    <h5 className="font-bold text-sm text-foreground mb-2">
                      High Impact / High Urgency
                    </h5>
                    <ul className="space-y-2 text-xs text-muted-foreground">
                      <li>
                        • Upgrade campus cloud GPU cluster bandwidth to eliminate thesis computation
                        queues.
                      </li>
                      <li>
                        • Deploy universal assessment disclosure guidelines to standardize viva
                        defenses.
                      </li>
                      <li>
                        • Unify disparate student academic and placement registries into central
                        data lake.
                      </li>
                    </ul>
                  </div>

                  {/* Strategic Programme Redesign */}
                  <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-5">
                    <span className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400 flex items-center gap-1.5 mb-2">
                      <TrendingUp className="size-4" /> Strategic Horizon (6–18 Months)
                    </span>
                    <h5 className="font-bold text-sm text-foreground mb-2">
                      Systemic Capability Build
                    </h5>
                    <ul className="space-y-2 text-xs text-muted-foreground">
                      <li>
                        • Establish accelerated 60-day Academic Senate curriculum approval sandbox.
                      </li>
                      <li>
                        • Expand AI-integrated teaching fellowships to tenured senior faculty.
                      </li>
                      <li>
                        • Embed disciplinary AI tools across non-STEM humanities and legal studies.
                      </li>
                    </ul>
                  </div>

                  {/* Ecosystem Consolidation */}
                  <div className="rounded-xl border border-teal/20 bg-teal/5 p-5">
                    <span className="text-xs font-bold uppercase tracking-wider text-teal flex items-center gap-1.5 mb-2">
                      <Sparkles className="size-4" /> Institutional Scaling (18–36 Months)
                    </span>
                    <h5 className="font-bold text-sm text-foreground mb-2">
                      Sustainable Sector Leadership
                    </h5>
                    <ul className="space-y-2 text-xs text-muted-foreground">
                      <li>
                        • Establish University AI Research & Enterprise Incubator with corporate
                        partners.
                      </li>
                      <li>
                        • Maintain annual quarterly IAR Index reassessments to measure capability
                        transformation.
                      </li>
                      <li>
                        • Launch peer-reviewed reproducible research repository across all
                        faculties.
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ---------------------------------------------------------------- */}
          {/* TAB 5: LIVING ASSESSMENT & EVOLUTION                             */}
          {/* ---------------------------------------------------------------- */}
          {activeTab === "evolution" && (
            <div className="mt-8 space-y-6 animate-in fade-in duration-300">
              <div className="rounded-2xl border border-border bg-card p-6">
                <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                  <div>
                    <h4 className="text-base font-serif font-bold text-foreground">
                      The Continuous Living Assessment Model
                    </h4>
                    <p className="text-xs text-muted-foreground">
                      The IAR Index is designed as an active institutional transformation cycle — not a static
                      one-time inspection.
                    </p>
                  </div>
                  <span className="rounded-md border border-teal/30 bg-teal/5 px-3 py-1 text-xs font-bold text-teal">
                    Transformation Velocity: +6.3 Points Delta
                  </span>
                </div>

                <div className="grid gap-6 lg:grid-cols-2 items-center">
                  <div className="space-y-4 text-xs text-muted-foreground leading-relaxed">
                    <p>
                      <strong>Frozen Baseline & Repeatable Measurement:</strong> Once an
                      institutional assessment is locked, its scores and underlying evidence
                      artifacts are cryptographically frozen. Subsequent evaluations are executed
                      against this verifiable benchmark.
                    </p>
                    <p>
                      <strong>Delta Tracking:</strong> In this illustrative demonstration,
                      Metropolitan Apex University achieved an initial baseline score of{" "}
                      <strong>75.8% (Level 4)</strong>. Following structured intervention in
                      authentic assessment and faculty training, the reassessment run recorded{" "}
                      <strong>82.1% (+6.3)</strong>.
                    </p>

                    <div className="rounded-xl border border-teal/30 bg-teal/5 p-4 text-foreground">
                      <div className="text-xs font-bold text-teal uppercase tracking-wider mb-1">
                        Illustrative Transformation Velocity
                      </div>
                      <div className="text-3xl font-serif font-bold">
                        75.8 <span className="text-teal text-xl">→</span> 82.1{" "}
                        <span className="text-sm font-semibold text-teal font-sans">
                          (+6.3 Delta)
                        </span>
                      </div>
                      <span className="text-[11px] text-muted-foreground mt-1 block">
                        Annual Reassessment Cycle · Baseline Frozen at Assessment Run #1
                      </span>
                    </div>
                  </div>

                  <div className="rounded-xl border border-border bg-muted/10 p-5 space-y-3">
                    <h5 className="font-bold text-xs uppercase tracking-wider text-foreground">
                      Continuous Assessment Workflow Cycle
                    </h5>
                    {[
                      {
                        step: "01",
                        title: "Baseline Freeze",
                        desc: "Institutional evidence and initial 143-metric score frozen in permanent ledger.",
                      },
                      {
                        step: "02",
                        title: "Targeted Transformation",
                        desc: "Leadership allocates resources using the 5 boardroom reports.",
                      },
                      {
                        step: "03",
                        title: "Evidence Ingestion",
                        desc: "Updated course syllabi, committee minutes, and compute telemetry uploaded.",
                      },
                      {
                        step: "04",
                        title: "Automated Reconciliation",
                        desc: "AI intelligence reconciles updated claims against newly uploaded records.",
                      },
                      {
                        step: "05",
                        title: "Delta Verification",
                        desc: "New score run published with verifiable longitudinal progress deltas.",
                      },
                    ].map((s) => (
                      <div key={s.step} className="flex items-start gap-3 text-xs">
                        <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-teal/15 font-mono text-[11px] font-bold text-teal">
                          {s.step}
                        </span>
                        <div>
                          <strong className="text-foreground">{s.title}:</strong>{" "}
                          <span className="text-muted-foreground">{s.desc}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ---------------------------------------------------------------- */}
          {/* TAB 6: BOARDROOM REPORTS & PDF                                   */}
          {/* ---------------------------------------------------------------- */}
          {activeTab === "reports" && (
            <div className="mt-8 space-y-6 animate-in fade-in duration-300">
              <div className="rounded-2xl border border-border bg-card p-6">
                <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                  <div>
                    <h4 className="text-base font-serif font-bold text-foreground">
                      Five Tailored Boardroom Deliverables
                    </h4>
                    <p className="text-xs text-muted-foreground">
                      Generated deterministically from one canonical institutional evaluation.
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <a
                      href="/samples/ARUI_Sample_Assessment_Report.pdf"
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-teal/40 bg-teal/10 px-3 py-1.5 text-xs font-bold text-teal transition-all hover:bg-teal hover:text-white"
                    >
                      <Download className="size-3.5" />
                      <span>IAR Index Sample Assessment Report</span>
                    </a>
                    <Link
                      to="/arui/sample/reports"
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-teal hover:underline"
                    >
                      <span>View all sample PDFs</span>
                      <ArrowRight className="size-3.5" />
                    </Link>
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {[
                    {
                      num: "01",
                      title: "Executive Intelligence Report",
                      file: "ARUI_Sample_Executive_Intelligence_Report.pdf",
                      desc: "High-level summary engineered for the Vice-Chancellor, Board of Governors, and Academic Council.",
                    },
                    {
                      num: "02",
                      title: "Detailed 143-Metric Diagnostic",
                      file: "ARUI_Sample_Detailed_143_Metric_Diagnostic.pdf",
                      desc: "Granular breakdown of every evaluated metric, evidentiary source, scoring rubric, and indicator.",
                    },
                    {
                      num: "03",
                      title: "Board & Leadership Scorecard",
                      file: "ARUI_Sample_Board_Scorecard.pdf",
                      desc: "Condensed executive dashboard highlighting strategic risks, governance posture, and maturity.",
                    },
                    {
                      num: "04",
                      title: "Evidence & Integrity Dossier",
                      file: "ARUI_Sample_Evidence_Integrity_Dossier.pdf",
                      desc: "Full audit trail detailing document provenance, extraction confidence, and claim reconciliation.",
                    },
                    {
                      num: "05",
                      title: "Transformation Roadmap",
                      file: "ARUI_Sample_Transformation_Roadmap.pdf",
                      desc: "Actionable 3-year phased implementation playbook prioritized by impact and feasibility.",
                    },
                    {
                      num: "06",
                      title: "Standalone HTML Institutional Profile",
                      file: "ARUI_Institutional_Profile.html",
                      desc: "Website-ready, self-contained public profile suitable for hosting on institutional subdomains.",
                    },
                  ].map((r) => (
                    <div
                      key={r.num}
                      className="rounded-xl border border-border bg-muted/20 p-5 flex flex-col justify-between hover:border-teal/50 transition-all"
                    >
                      <div>
                        <div className="flex items-center justify-between text-xs font-bold text-teal mb-2">
                          <span>Report {r.num}</span>
                          <FileText className="size-4" />
                        </div>
                        <h5 className="font-bold text-sm text-foreground mb-2">{r.title}</h5>
                        <p className="text-xs text-muted-foreground leading-relaxed">{r.desc}</p>
                      </div>

                      <div className="mt-5 pt-3 border-t border-border flex items-center justify-between">
                        <a
                          href={`/samples/${r.file}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-teal hover:underline"
                        >
                          <Download className="size-3.5" />
                          <span>Download Sample Document</span>
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </section>

        {/* ------------------------------------------------------------------ */}
        {/* HOW THE ASSESSMENT WORKS                                           */}
        {/* ------------------------------------------------------------------ */}
        <section className="mt-20 border-t border-border pt-12">
          <div className="max-w-3xl mb-8">
            <span className="text-xs font-bold uppercase tracking-wider text-teal">
              Assessment Architecture
            </span>
            <h2 className="mt-2 text-2xl font-serif font-bold text-foreground md:text-3xl">
              From Raw Institutional Records to Verifiable Resilience
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              A structured 4-phase methodology combining AI evidence analysis with deterministic
              evaluation.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {[
              {
                step: "01",
                title: "Context & Intake",
                desc: "Institution profile, academic structure, and governance charters ingested into the secure workspace.",
              },
              {
                step: "02",
                title: "Evidence Intelligence",
                desc: "15 simple evidence categories ingested with automated document OCR, text extraction, and claim matching.",
              },
              {
                step: "03",
                title: "Deterministic Scoring",
                desc: "Server-side evaluation across 11 canonical domains and 143 metrics with zero hallucination bias.",
              },
              {
                step: "04",
                title: "Transformation Outputs",
                desc: "Delivery of 5 executive boardroom reports, verified audit trail, and standalone public HTML profile.",
              },
            ].map((st) => (
              <div
                key={st.step}
                className="rounded-2xl border border-border bg-card p-6 flex flex-col justify-between"
              >
                <div>
                  <span className="flex size-10 items-center justify-center rounded-xl bg-teal/10 font-mono text-sm font-bold text-teal mb-4">
                    {st.step}
                  </span>
                  <h3 className="font-bold text-base text-foreground mb-2">{st.title}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">{st.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ------------------------------------------------------------------ */}
        {/* INSTITUTIONAL ENQUIRY / CONSULTATION SECTION                       */}
        {/* ------------------------------------------------------------------ */}
        <section
          id="enquiry-form-section"
          className="mt-20 rounded-2xl border-2 border-teal/40 bg-teal/5 p-8 text-center md:p-12"
        >
          <div className="max-w-2xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-wider text-teal">
              Institutional Engagement
            </span>
            <h2 className="mt-2 text-3xl font-serif font-bold text-foreground md:text-4xl">
              Find Your Institution’s IAR Index
            </h2>
            <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
              Connect with our higher education advisory team to review institutional readiness,
              coordinate confidential evidence intake, or schedule an executive walkthrough.
            </p>

            <button
              type="button"
              onClick={() => setConsultModalOpen(true)}
              className="mt-8 inline-flex items-center gap-2 rounded-xl bg-teal px-8 py-3.5 text-sm font-bold text-white shadow-raised transition-all hover:bg-teal/90"
            >
              <Mail className="size-4" />
              <span>Request Advisory Consultation</span>
              <ArrowRight className="size-4" />
            </button>
          </div>
        </section>
      </main>

      {/* ------------------------------------------------------------------ */}
      {/* FOOTER                                                             */}
      {/* ------------------------------------------------------------------ */}
      <footer className="border-t border-border bg-card py-12">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-6 sm:flex-row md:px-10">
          <div className="flex items-center gap-3">
            <Wordmark />
            <span className="text-xs text-muted-foreground">
              · Institutional AI Resilience Index (IAR Index)
            </span>
          </div>

          <div className="flex items-center gap-6 text-xs text-muted-foreground">
            <Link to="/arui/sample" className="hover:text-foreground">
              Sample Suite
            </Link>
            <Link to="/arui/sample/methodology" className="hover:text-foreground">
              Methodology
            </Link>
            <Link to="/arui/sample/domains" className="hover:text-foreground">
              11 Domains
            </Link>
            <Link to="/arui/login" className="hover:text-foreground">
              Assessment Portal
            </Link>
          </div>

          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} IAR Index. All rights reserved. Illustrative sample content is
            synthetic.
          </p>
        </div>
      </footer>

      {/* ------------------------------------------------------------------ */}
      {/* INSTITUTIONAL CONSULTATION MODAL                                   */}
      {/* ------------------------------------------------------------------ */}
      {consultModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-2xl sm:p-8">
            <button
              type="button"
              onClick={() => {
                setConsultModalOpen(false);
                setConsultSubmitted(false);
              }}
              className="absolute top-5 right-5 text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <X className="size-5" />
            </button>

            {consultSubmitted ? (
              <div className="py-8 text-center space-y-4">
                <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600">
                  <CheckCircle2 className="size-8" />
                </div>
                <h3 className="font-serif text-2xl font-bold text-foreground">
                  Consultation Request Received
                </h3>
                <p className="text-sm text-muted-foreground max-w-sm mx-auto">
                  Thank you for contacting the IAR Index team. A higher education
                  advisor will review your institution&apos;s request and respond within one
                  business day.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setConsultModalOpen(false);
                    setConsultSubmitted(false);
                  }}
                  className="rounded-xl bg-teal px-6 py-2.5 text-xs font-bold text-white hover:bg-teal/90"
                >
                  Close
                </button>
              </div>
            ) : (
              <div>
                <div className="mb-6">
                  <span className="text-xs font-bold uppercase tracking-wider text-teal">
                    Advisory Engagement
                  </span>
                  <h3 className="font-serif text-2xl font-bold text-foreground mt-1">
                    Discuss an IAR Index Assessment
                  </h3>
                  <p className="text-xs text-muted-foreground mt-1.5">
                    Discuss assessment onboarding, institutional benchmarking, or confidential
                    evidence evaluation with our advisory team.
                  </p>
                </div>

                {consultError && (
                  <div className="mb-4 rounded-lg bg-rose-500/10 p-3 text-xs text-rose-600 border border-rose-500/20">
                    {consultError}
                  </div>
                )}

                <form onSubmit={handleConsultSubmit} className="space-y-4 text-xs">
                  <div>
                    <label className="block font-bold text-foreground mb-1">Full Name</label>
                    <input
                      type="text"
                      required
                      value={consultForm.name}
                      onChange={(e) => setConsultForm({ ...consultForm, name: e.target.value })}
                      placeholder="e.g. Prof. Arvind Sharma"
                      className="w-full rounded-lg border border-border bg-background p-2.5 text-foreground placeholder:text-muted-foreground focus:border-teal focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-foreground mb-1">
                        Institution Name
                      </label>
                      <input
                        type="text"
                        required
                        value={consultForm.institutionName}
                        onChange={(e) =>
                          setConsultForm({ ...consultForm, institutionName: e.target.value })
                        }
                        placeholder="e.g. State University"
                        className="w-full rounded-lg border border-border bg-background p-2.5 text-foreground placeholder:text-muted-foreground focus:border-teal focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-foreground mb-1">Designation</label>
                      <input
                        type="text"
                        required
                        value={consultForm.designation}
                        onChange={(e) =>
                          setConsultForm({ ...consultForm, designation: e.target.value })
                        }
                        placeholder="e.g. Dean / Vice Chancellor"
                        className="w-full rounded-lg border border-border bg-background p-2.5 text-foreground placeholder:text-muted-foreground focus:border-teal focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-foreground mb-1">Email Address</label>
                      <input
                        type="email"
                        required
                        value={consultForm.email}
                        onChange={(e) => setConsultForm({ ...consultForm, email: e.target.value })}
                        placeholder="institutional email"
                        className="w-full rounded-lg border border-border bg-background p-2.5 text-foreground placeholder:text-muted-foreground focus:border-teal focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-foreground mb-1">Contact Phone</label>
                      <input
                        type="tel"
                        value={consultForm.phone}
                        onChange={(e) => setConsultForm({ ...consultForm, phone: e.target.value })}
                        placeholder="optional"
                        className="w-full rounded-lg border border-border bg-background p-2.5 text-foreground placeholder:text-muted-foreground focus:border-teal focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-foreground mb-1">
                      Brief Message or Context
                    </label>
                    <textarea
                      rows={3}
                      value={consultForm.message}
                      onChange={(e) => setConsultForm({ ...consultForm, message: e.target.value })}
                      placeholder="Specific faculties, target assessment timeline, or key transformation priorities..."
                      className="w-full rounded-lg border border-border bg-background p-2.5 text-foreground placeholder:text-muted-foreground focus:border-teal focus:outline-none resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={consultSubmitting}
                    className="w-full rounded-xl bg-teal py-3 text-xs font-bold text-white shadow-raised hover:bg-teal/90 disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
                  >
                    {consultSubmitting ? (
                      <span>Submitting Request...</span>
                    ) : (
                      <>
                        <Send className="size-3.5" />
                        <span>Submit Consultation Request</span>
                      </>
                    )}
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
