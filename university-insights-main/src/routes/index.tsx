import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Clock,
  Cpu,
  FileCheck2,
  GraduationCap,
  Layers,
  Lock,
  Network,
  ScrollText,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Higher Education Advisory — Dual Assessment Frameworks (ARUI & ECRI)" },
      {
        name: "description",
        content:
          "Institutional evaluation and transformation intelligence across AI Resilience (ARUI) and Graduate Employability (ECRI).",
      },
    ],
  }),
  component: WelcomePage,
});

const facts = [
  {
    icon: Clock,
    title: "Executive Assessment Time",
    body: "Around 3–4 hours across senior leadership sittings. The evaluation adapts dynamically to institutional scale and context.",
  },
  {
    icon: ScrollText,
    title: "Institutional Deliverables",
    body: "Domain-level positioning, transformation distance analysis, vulnerability index, and actionable executive roadmaps.",
  },
  {
    icon: FileCheck2,
    title: "Evidence & Verification",
    body: "Support self-assessment with institutional policies and artifacts. Documents can cross-reference multiple rubric metrics.",
  },
  {
    icon: Lock,
    title: "Enterprise Confidentiality",
    body: "Responses and telemetry remain private to your institution. Results are strictly locked to authorized institutional leadership.",
  },
];

function WelcomePage() {
  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-navy selection:text-white">
      {/* Top Header */}
      <header className="sticky top-0 z-50 border-b border-border/80 bg-background/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 md:px-10">
          <div className="flex items-center gap-3.5">
            <div className="flex size-9 items-center justify-center rounded-lg bg-navy font-serif text-sm font-bold text-white shadow-sm ring-1 ring-white/10">
              HE
            </div>
            <div>
              <span className="block font-serif text-base font-semibold tracking-tight text-foreground">
                Higher Education Advisory
              </span>
              <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                Institutional Benchmarking Intelligence
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/synthetic-validation"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-teal/20 bg-teal/5 px-3 py-1.5 text-xs font-semibold text-teal hover:bg-teal/10 transition-colors"
            >
              <ShieldCheck className="size-3.5" />
              <span>Synthetic Validation (12/12 PASS)</span>
            </Link>
            <div className="flex items-center gap-2 rounded-full border border-indigo-500/20 bg-indigo-500/10 px-3 py-1 text-xs font-semibold text-indigo-700 dark:text-indigo-400">
              <span className="size-2 rounded-full bg-indigo-500 animate-pulse" />
              <span>Triple Engines Active (ARUI · ECRI · IIRA)</span>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 pb-28 md:px-10">
        {/* Hero Section */}
        <section className="pt-12 pb-10 md:pt-16 md:pb-14">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-navy/15 bg-navy/5 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-navy mb-5">
              <Sparkles className="size-3.5 text-navy" />
              <span>Institutional Excellence Platform</span>
            </div>
            <h1 className="text-4xl font-serif leading-[1.08] tracking-tight text-foreground md:text-5xl lg:text-6xl">
              Institutional evaluation &{" "}
              <span className="italic font-serif text-navy">transformation</span> intelligence.
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
              Select an assessment engine to benchmark your institution against global standards,
              evaluate risk and maturity, and unlock board-ready transformation intelligence.
            </p>
          </div>

          {/* Large Distinct Product Assessment Cards */}
          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {/* Card 1: MIRA / ARUI */}
            <div className="group relative flex flex-col justify-between rounded-2xl border-2 border-border/90 bg-card p-8 shadow-card transition-all duration-300 hover:border-navy hover:shadow-xl">
              {/* Subtle background glow */}
              <div className="absolute top-0 right-0 -mr-12 -mt-12 size-48 rounded-full bg-navy/5 blur-3xl pointer-events-none transition-all group-hover:bg-navy/10" />

              <div>
                {/* Header Badges */}
                <div className="flex flex-wrap items-center justify-between gap-2.5 pb-4 border-b border-border">
                  <div className="flex items-center gap-2">
                    <span className="flex size-8 items-center justify-center rounded-lg bg-navy text-white shadow-sm">
                      <Cpu className="size-4.5" />
                    </span>
                    <div>
                      <span className="block font-bold text-xs uppercase tracking-widest text-navy">
                        MIRA Framework
                      </span>
                      <span className="block text-[11px] text-muted-foreground">
                        Institutional AI Resilience
                      </span>
                    </div>
                  </div>

                  <div className="inline-flex items-center gap-1.5 rounded-md border border-navy/20 bg-navy/5 px-3 py-1 text-xs font-bold text-navy shadow-sm">
                    <BarChart3 className="size-3.5 text-navy" />
                    <span>11 Domains · 143 Metrics</span>
                  </div>
                </div>

                {/* Card Title & Description */}
                <div className="mt-6">
                  <h2 className="text-2xl font-serif font-bold text-foreground group-hover:text-navy transition-colors">
                    MIRA — Institutional AI Resilience Index
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    AI resilience and institutional intelligence for universities, colleges and
                    other higher education institutions. Comprehensive evaluation measuring how
                    institutional strategy, governance, curriculum, faculty capability, and
                    technology infrastructure respond to artificial intelligence.
                  </p>
                </div>

                {/* Four Plain-Language Pillars */}
                <div className="mt-6 grid grid-cols-2 gap-2 text-xs font-medium text-foreground">
                  <div className="flex items-center gap-2 rounded-lg bg-muted/60 px-3 py-2">
                    <CheckCircle2 className="size-3.5 text-navy shrink-0" />
                    <span>Strategic AI Leadership & Foresight</span>
                  </div>
                  <div className="flex items-center gap-2 rounded-lg bg-muted/60 px-3 py-2">
                    <CheckCircle2 className="size-3.5 text-navy shrink-0" />
                    <span>Academic & Assessment Integrity</span>
                  </div>
                  <div className="flex items-center gap-2 rounded-lg bg-muted/60 px-3 py-2">
                    <CheckCircle2 className="size-3.5 text-navy shrink-0" />
                    <span>Faculty AI Capability & Pedagogy</span>
                  </div>
                  <div className="flex items-center gap-2 rounded-lg bg-muted/60 px-3 py-2">
                    <CheckCircle2 className="size-3.5 text-navy shrink-0" />
                    <span>Secure Compute & Data Sovereignty</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-6">
                <div className="flex flex-wrap items-center gap-2.5">
                  <Link
                    to="/arui/login"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-navy px-4 py-2.5 text-xs font-bold text-white shadow-md transition-all hover:bg-navy/90 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-navy/30"
                  >
                    <span>Start a New MIRA Assessment</span>
                    <ArrowRight className="size-3.5" />
                  </Link>
                  <Link
                    to="/arui/sample"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-navy/30 bg-navy/5 px-3.5 py-2.5 text-xs font-bold text-navy hover:bg-navy/10 transition-colors"
                  >
                    <Sparkles className="size-3.5 text-navy" />
                    <span>Explore MIRA Sample</span>
                  </Link>
                </div>
                <Link
                  to="/arui"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground hover:text-navy hover:underline px-2 py-1.5"
                >
                  <BookOpen className="size-3" />
                  <span>Product Specs</span>
                </Link>
              </div>
            </div>

            {/* Card 2: ECRI */}
            <div className="group relative flex flex-col justify-between rounded-2xl border-2 border-teal/40 bg-teal/[0.03] p-8 shadow-card transition-all duration-300 hover:border-teal hover:shadow-xl">
              {/* Subtle background glow */}
              <div className="absolute top-0 right-0 -mr-12 -mt-12 size-48 rounded-full bg-teal/10 blur-3xl pointer-events-none transition-all group-hover:bg-teal/15" />

              <div>
                {/* Header Badges */}
                <div className="flex flex-wrap items-center justify-between gap-2.5 pb-4 border-b border-teal/20">
                  <div className="flex items-center gap-2">
                    <span className="flex size-8 items-center justify-center rounded-lg bg-teal text-white shadow-sm">
                      <Briefcase className="size-4.5" />
                    </span>
                    <div>
                      <span className="block font-bold text-xs uppercase tracking-widest text-teal">
                        ECRI Benchmark
                      </span>
                      <span className="block text-[11px] text-muted-foreground">
                        Employability & Work-Readiness
                      </span>
                    </div>
                  </div>

                  <div className="inline-flex items-center gap-1.5 rounded-md border border-teal/30 bg-teal/10 px-3 py-1 text-xs font-bold text-teal shadow-sm">
                    <BarChart3 className="size-3.5 text-teal" />
                    <span>11 Dimensions · 132 Metrics</span>
                  </div>
                </div>

                {/* Card Title & Plain-Language Description (Correction 04) */}
                <div className="mt-6">
                  <h2 className="text-2xl font-serif font-bold text-foreground group-hover:text-teal transition-colors">
                    Employability & Career Readiness Index
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    Understand how well your institution prepares students for employment and
                    changing careers. ECRI examines whether programmes reflect employer needs,
                    students gain practical experience, graduates secure meaningful work, and the
                    institution uses career outcomes to improve teaching and industry partnerships.
                  </p>
                </div>

                {/* Four Plain-Language Capability Statements (Correction 04) */}
                <div className="mt-6 grid grid-cols-2 gap-2 text-xs font-medium text-foreground">
                  <div className="flex items-center gap-2 rounded-lg bg-teal/10 px-3 py-2">
                    <CheckCircle2 className="size-3.5 text-teal shrink-0" />
                    <div>
                      <span className="font-semibold block">Courses matching real job needs</span>
                      <span className="text-[10px] text-muted-foreground block">
                        Curriculum updated with employer input
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 rounded-lg bg-teal/10 px-3 py-2">
                    <CheckCircle2 className="size-3.5 text-teal shrink-0" />
                    <div>
                      <span className="font-semibold block">
                        Practical experience before graduation
                      </span>
                      <span className="text-[10px] text-muted-foreground block">
                        Internships, live projects & WIL
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 rounded-lg bg-teal/10 px-3 py-2">
                    <CheckCircle2 className="size-3.5 text-teal shrink-0" />
                    <div>
                      <span className="font-semibold block">
                        Graduate employment & career progress
                      </span>
                      <span className="text-[10px] text-muted-foreground block">
                        Longer-term career & outcome tracking
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 rounded-lg bg-teal/10 px-3 py-2">
                    <CheckCircle2 className="size-3.5 text-teal shrink-0" />
                    <div>
                      <span className="font-semibold block">Strong links with employers</span>
                      <span className="text-[10px] text-muted-foreground block">
                        Mentoring, recruitment & advisory input
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons (Correction 04) */}
              <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-teal/20 pt-6">
                <div className="flex flex-wrap items-center gap-2.5">
                  <Link
                    to="/ecri/login"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal px-4 py-2.5 text-xs font-bold text-white shadow-md transition-all hover:bg-teal/90 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-teal/30"
                  >
                    <span>Start a New ECRI Assessment</span>
                    <ArrowRight className="size-3.5" />
                  </Link>
                  <Link
                    to="/ecri/sample"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-teal/30 bg-teal/10 px-3.5 py-2.5 text-xs font-bold text-teal hover:bg-teal/20 transition-colors"
                  >
                    <Sparkles className="size-3.5 text-teal" />
                    <span>Explore ECRI Sample</span>
                  </Link>
                </div>
                <Link
                  to="/ecri"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground hover:text-teal hover:underline px-2 py-1.5"
                >
                  <BookOpen className="size-3" />
                  <span>Product Specs</span>
                </Link>
              </div>
            </div>

            {/* Card 3: IIRA */}
            <div className="group relative flex flex-col justify-between rounded-2xl border-2 border-indigo-600/40 bg-indigo-50/[0.04] p-8 shadow-card transition-all duration-300 hover:border-indigo-600 hover:shadow-xl">
              {/* Subtle background glow */}
              <div className="absolute top-0 right-0 -mr-12 -mt-12 size-48 rounded-full bg-indigo-500/10 blur-3xl pointer-events-none transition-all group-hover:bg-indigo-500/15" />

              <div>
                {/* Header Badges */}
                <div className="flex flex-wrap items-center justify-between gap-2.5 pb-4 border-b border-indigo-500/20">
                  <div className="flex items-center gap-2">
                    <span className="flex size-8 items-center justify-center rounded-lg bg-indigo-700 text-white shadow-sm">
                      <Network className="size-4.5" />
                    </span>
                    <div>
                      <span className="block font-bold text-xs uppercase tracking-widest text-indigo-700 dark:text-indigo-400">
                        IIRA Benchmark
                      </span>
                      <span className="block text-[11px] text-muted-foreground">
                        Industry Integration & Enterprise
                      </span>
                    </div>
                  </div>

                  <div className="inline-flex items-center gap-1.5 rounded-md border border-indigo-200 dark:border-indigo-800 bg-indigo-50 dark:bg-indigo-950 px-3 py-1 text-xs font-bold text-indigo-700 dark:text-indigo-300 shadow-sm">
                    <BarChart3 className="size-3.5 text-indigo-600" />
                    <span>11 Dimensions · 55 Metrics</span>
                  </div>
                </div>

                {/* Card Title & Description */}
                <div className="mt-6">
                  <h2 className="text-2xl font-serif font-bold text-foreground group-hover:text-indigo-600 transition-colors">
                    Industry Integration Readiness Assessment
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    Evaluate your university's enterprise engagement, industry-integrated curricula,
                    experiential learning, faculty immersion, and translational research commercialisation.
                    IIRA benchmarks readiness using strict evidence corroboration and diagnostic sensing.
                  </p>
                </div>

                {/* Four Capability Highlights */}
                <div className="mt-6 grid grid-cols-2 gap-2 text-xs font-medium text-foreground">
                  <div className="flex items-center gap-2 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 px-3 py-2">
                    <CheckCircle2 className="size-3.5 text-indigo-600 shrink-0" />
                    <div>
                      <span className="font-semibold block">Strategic engagement</span>
                      <span className="text-[10px] text-muted-foreground block">
                        Enterprise roadmap & target pipelines
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 px-3 py-2">
                    <CheckCircle2 className="size-3.5 text-indigo-600 shrink-0" />
                    <div>
                      <span className="font-semibold block">Curricular co-design</span>
                      <span className="text-[10px] text-muted-foreground block">
                        Syllabi co-developed with industry
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 px-3 py-2">
                    <CheckCircle2 className="size-3.5 text-indigo-600 shrink-0" />
                    <div>
                      <span className="font-semibold block">Work-Integrated Learning</span>
                      <span className="text-[10px] text-muted-foreground block">
                        Supervised internships & projects
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 px-3 py-2">
                    <CheckCircle2 className="size-3.5 text-indigo-600 shrink-0" />
                    <div>
                      <span className="font-semibold block">Research commercialisation</span>
                      <span className="text-[10px] text-muted-foreground block">
                        Tech transfer, spin-outs & ventures
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-indigo-500/20 pt-6">
                <div className="flex flex-wrap items-center gap-2.5">
                  <Link
                    to="/iira/login"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-700 px-4 py-2.5 text-xs font-bold text-white shadow-md transition-all hover:bg-indigo-800 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-indigo-600/30"
                  >
                    <span>Start a New IIRA Assessment</span>
                    <ArrowRight className="size-3.5" />
                  </Link>
                  <Link
                    to="/iira/sample"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50 dark:bg-indigo-950 px-3.5 py-2.5 text-xs font-bold text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900 transition-colors"
                  >
                    <Sparkles className="size-3.5 text-indigo-600" />
                    <span>Explore IIRA Sample</span>
                  </Link>
                  <Link
                    to="/iira/overview"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-border bg-card px-3 py-2.5 text-xs font-bold text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
                  >
                    <span>Scoreboard</span>
                  </Link>
                </div>
                <Link
                  to="/iira"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground hover:text-indigo-600 hover:underline px-2 py-1.5"
                >
                  <BookOpen className="size-3" />
                  <span>Product Specs</span>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Informational Guidance Section */}
        <section className="mt-16 pt-12 border-t border-border">
          <div className="grid gap-12 lg:grid-cols-3">
            <div className="lg:col-span-1">
              <p className="eyebrow mb-2">Institutional Advisory</p>
              <h3 className="text-2xl font-serif font-bold text-foreground">
                Built for university executive leadership.
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Engineered specifically for Vice-Chancellors, Provosts, Deans, IQAC Directors, and
                institutional planning committees. Designed for single-lead administration or
                distributed multi-contributor evaluation.
              </p>
            </div>

            <div className="lg:col-span-2 grid gap-6 sm:grid-cols-2">
              {facts.map((f) => (
                <div
                  key={f.title}
                  className="flex gap-4 rounded-xl border border-border bg-card p-5 shadow-sm"
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-border bg-ivory-deep/80 text-navy">
                    <f.icon className="size-5" />
                  </span>
                  <div>
                    <h4 className="font-sans text-sm font-bold text-foreground">{f.title}</h4>
                    <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{f.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-card/50">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-6 text-xs text-muted-foreground md:px-10">
          <div className="flex items-center gap-4">
            <span className="font-semibold text-foreground">Higher Education Advisory</span>
            <span>·</span>
            <span>Dual Assessment Frameworks</span>
          </div>
          <div className="flex items-center gap-6">
            <Link to="/arui" className="hover:text-foreground">
              ARUI Specs
            </Link>
            <Link to="/ecri" className="hover:text-foreground">
              ECRI Specs
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
