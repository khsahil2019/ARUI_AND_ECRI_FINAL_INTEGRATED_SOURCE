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
  Lock,
  Network,
  ScrollText,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Higher Education Advisory — Institutional Assessment Frameworks (ARII, ECRI & IIRA)" },
      {
        name: "description",
        content:
          "Institutional evaluation and transformation intelligence across AI Resilience (ARII), Graduate Employability (ECRI), and Industry Integration (IIRA).",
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
      {/* Sticky Header — CampusMind style */}
      <header className="cm-header sticky top-0 z-50">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-5 px-6 py-4 md:px-7">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-[3px] border border-orange/70 bg-navy font-serif text-sm font-bold text-[#faf8f3]">
              HE
            </div>
            <div className="leading-tight">
              <span className="block text-[0.9rem] font-extrabold tracking-[0.08em] text-navy uppercase">
                Higher Education Advisory
              </span>
              <span className="block text-[0.58rem] font-semibold uppercase tracking-[0.16em] text-muted-foreground mt-0.5">
                Institutional Benchmarking Intelligence
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Link
              to="/mira/engines"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-bold text-[#293743] hover:text-orange transition-colors"
            >
              <ShieldCheck className="size-3.5 text-teal" />
              <span>MIRA 11-Engine Register</span>
            </Link>
            <Link
              to="/mira/login"
              className="inline-flex items-center gap-2 rounded-[2px] border border-navy bg-white px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-navy hover:bg-cream-2"
            >
              <span>MIRA Sign In</span>
            </Link>
            <Link
              to="/arii/sample"
              className="cm-btn-orange px-4 py-2.5 text-[11px] uppercase tracking-[0.04em]"
            >
              <span>Explore Samples</span>
              <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Navy Ticker Ribbon — CampusMind signature strip */}
      <div className="cm-ticker" aria-label="Assessment framework pillars">
        <div className="cm-ticker-track mx-auto w-full max-w-[1200px] overflow-x-auto px-6 md:px-7">
          <span>AI Resilience (ARII)</span>
          <i className="cm-ticker-dot" />
          <span>Employability (ECRI)</span>
          <i className="cm-ticker-dot" />
          <span>Industry Integration (IIRA)</span>
          <i className="cm-ticker-dot" />
          <span>Evidence Verification</span>
          <i className="cm-ticker-dot" />
          <span>Executive Roadmaps</span>
          <i className="cm-ticker-dot" />
          <span>Institutional Intelligence</span>
        </div>
      </div>

      {/* Dark Navy Editorial Hero — CampusMind theme */}
      <section className="cm-hero-dark py-16 md:py-22">
        <div className="cm-hero-watermark" aria-hidden="true">
          HE
        </div>
        <div className="mx-auto grid max-w-[1200px] items-center gap-12 px-6 md:px-7 lg:grid-cols-[1.08fr_0.92fr]">
          <div>
            <span className="cm-eyebrow-light">
              <span className="cm-eyebrow-dot" />
              Institutional Excellence Platform
            </span>
            <h1 className="mt-5 font-serif text-4xl font-semibold leading-[1.08] tracking-[-0.035em] text-white sm:text-5xl lg:text-[3.7rem]">
              Institutional evaluation &amp;{" "}
              <span className="text-orange not-italic">transformation</span> intelligence.
            </h1>
            <p className="mt-6 max-w-[600px] text-[1.08rem] leading-[1.65] text-[#e4e9ec]">
              Select an assessment engine to benchmark your institution against global standards,
              evaluate risk and maturity, and unlock board-ready transformation intelligence.
            </p>
            <p className="mt-3 max-w-[560px] text-sm text-[#aab8c3]">
              Three connected canonical frameworks spanning AI Resilience, Employability &amp; Career
              Readiness, and Industry Integration.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link to="/mira/login" className="cm-btn-orange px-5 py-3 text-sm">
                <span>Sign In to MIRA Platform</span>
                <ArrowRight className="size-4" />
              </Link>
              <Link to="/mira/engines" className="cm-btn-ghost-light px-5 py-3 text-sm">
                <span>Explore All 11 Engines</span>
              </Link>
              <Link to="/arii/sample" className="cm-btn-ghost-light px-5 py-3 text-sm">
                <span>Sample Assessment</span>
              </Link>
            </div>
            <div className="mt-9 flex items-center gap-3 text-xs text-[#a8b5bf]">
              <span className="h-[2px] w-8 bg-orange" />
              <span>
                <strong className="text-white">33 Canonical Dimensions</strong> ·{" "}
                <strong className="text-white">330 Verified Metrics</strong> · ARII · ECRI · IIRA
              </span>
            </div>
          </div>

          {/* Right Framed Architectural Panel */}
          <div className="cm-orbit-panel relative p-6 sm:p-7">
            <div className="flex items-center justify-between gap-3 text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#a6b4bf]">
              <span>Connected Frameworks</span>
              <span className="inline-flex items-center gap-2 text-[#e7b58c]">
                <span className="size-1.5 rounded-full bg-orange" />
                Live Engines
              </span>
            </div>

            <div className="my-7 grid gap-3">
              {[
                {
                  idx: "01",
                  code: "ARII",
                  desc: "11 Domains · 143 Metrics · AI Resilience",
                  to: "/arii/sample",
                },
                {
                  idx: "02",
                  code: "ECRI",
                  desc: "11 Dimensions · 132 Metrics · Employability",
                  to: "/ecri/sample",
                },
                {
                  idx: "03",
                  code: "IIRA",
                  desc: "11 Dimensions · 55 Metrics · Industry Integration",
                  to: "/iira/sample",
                },
              ].map((item) => (
                <Link
                  key={item.idx}
                  to={item.to}
                  className="group flex items-center justify-between gap-4 border border-white/14 bg-white/[0.04] px-5 py-4 transition-colors hover:border-orange/60 hover:bg-orange/[0.1]"
                >
                  <div className="flex items-center gap-4">
                    <span className="text-xs font-extrabold tracking-[0.1em] text-orange">
                      {item.idx}
                    </span>
                    <div>
                      <strong className="block font-serif text-lg font-semibold text-white">
                        {item.code}
                      </strong>
                      <small className="block text-[11px] text-[#aab8c3]">{item.desc}</small>
                    </div>
                  </div>
                  <ArrowRight className="size-4 text-orange transition-transform group-hover:translate-x-1" />
                </Link>
              ))}
            </div>

            <div className="flex items-center justify-between border-t border-white/12 pt-4 text-[10px] font-extrabold uppercase tracking-[0.13em] text-[#8b9ba8]">
              <span>One Canonical Architecture</span>
              <span className="text-[#e7b58c]">03 / 03 Active</span>
            </div>
          </div>
        </div>
      </section>

      <main>
        {/* Assessment Engines Grid */}
        <section id="frameworks" className="mx-auto max-w-[1200px] px-6 py-20 md:px-7">
          <div className="mb-12 max-w-2xl">
            <span className="eyebrow">Assessment Frameworks</span>
            <h2 className="mt-3 font-serif text-3xl font-semibold leading-[1.12] tracking-[-0.03em] text-navy md:text-4xl">
              Three specialized lenses for{" "}
              <span className="text-orange">institutional readiness.</span>
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Choose an engine below to launch a verified institutional assessment, inspect the live
              sample suite, or review canonical product specifications.
            </p>
          </div>

          <div className="grid gap-5 lg:grid-cols-3">
            {/* Card 1: ARII */}
            <article className="group flex flex-col justify-between border border-line bg-navy p-8 text-white transition-all duration-200 hover:-translate-y-1 hover:shadow-raised">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-white/15 pb-4">
                  <div className="flex items-center gap-2.5">
                    <span className="flex size-8 items-center justify-center rounded-[2px] bg-orange text-white">
                      <Cpu className="size-4" />
                    </span>
                    <div>
                      <span className="block text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#e7b58c]">
                        ARII Framework
                      </span>
                      <span className="block text-[11px] text-[#aab8c3]">
                        Institutional AI Resilience
                      </span>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 border border-orange/50 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.08em] text-[#f39a4b]">
                    <BarChart3 className="size-3" />
                    11 · 143 Metrics
                  </span>
                </div>

                <div className="mt-6">
                  <h3 className="font-serif text-2xl font-semibold leading-snug text-white">
                    ARII — Institutional AI Resilience Index
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#c0cbd3]">
                    AI resilience and institutional intelligence for higher education and knowledge
                    institutions. Comprehensive evaluation measuring how institutional strategy,
                    governance, curriculum, faculty capability, and technology infrastructure respond
                    to artificial intelligence.
                  </p>
                </div>

                <div className="mt-6 grid grid-cols-2 gap-2 text-xs font-medium text-[#e4e9ec]">
                  {[
                    "Strategic AI Leadership & Foresight",
                    "Academic & Assessment Integrity",
                    "Faculty AI Capability & Pedagogy",
                    "Secure Compute & Data Sovereignty",
                  ].map((label) => (
                    <div
                      key={label}
                      className="flex items-start gap-2 border border-white/12 bg-white/[0.04] px-3 py-2.5"
                    >
                      <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-orange" />
                      <span className="leading-snug">{label}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-6">
                <div className="flex flex-wrap items-center gap-2">
                  <Link to="/arii/login" className="cm-btn-orange px-4 py-2.5 text-xs">
                    <span>Start a New ARII Assessment</span>
                    <ArrowRight className="size-3.5" />
                  </Link>
                  <Link to="/arii/sample" className="cm-btn-ghost-light px-3.5 py-2.5 text-xs">
                    <Sparkles className="size-3.5 text-orange" />
                    <span>Explore ARII Sample</span>
                  </Link>
                </div>
                <Link
                  to="/arii"
                  className="inline-flex items-center gap-1 px-1 py-1 text-xs font-bold text-[#e7b58c] hover:text-white hover:underline"
                >
                  <BookOpen className="size-3" />
                  <span>Product Specs</span>
                </Link>
              </div>
            </article>

            {/* Card 2: ECRI */}
            <article className="group flex flex-col justify-between border border-line bg-white p-8 transition-all duration-200 hover:-translate-y-1 hover:border-[#d6c9b9] hover:shadow-raised">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-line pb-4">
                  <div className="flex items-center gap-2.5">
                    <span className="flex size-8 items-center justify-center rounded-[2px] bg-teal text-white">
                      <Briefcase className="size-4" />
                    </span>
                    <div>
                      <span className="block text-[11px] font-extrabold uppercase tracking-[0.14em] text-teal">
                        ECRI Benchmark
                      </span>
                      <span className="block text-[11px] text-muted-foreground">
                        Employability &amp; Work-Readiness
                      </span>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 border border-teal/35 bg-teal-soft px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.08em] text-teal">
                    <BarChart3 className="size-3" />
                    11 · 132 Metrics
                  </span>
                </div>

                <div className="mt-6">
                  <h3 className="font-serif text-2xl font-semibold leading-snug text-navy">
                    Employability &amp; Career Readiness Index
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    Understand how well your institution prepares students for employment and
                    changing careers. ECRI examines whether programmes reflect employer needs,
                    students gain practical experience, graduates secure meaningful work, and the
                    institution uses career outcomes to improve teaching and industry partnerships.
                  </p>
                </div>

                <div className="mt-6 grid grid-cols-2 gap-2 text-xs font-medium text-foreground">
                  {[
                    ["Courses matching real job needs", "Curriculum updated with employer input"],
                    ["Practical experience before graduation", "Internships, live projects & WIL"],
                    ["Graduate employment & career progress", "Longer-term career & outcome tracking"],
                    ["Strong links with employers", "Mentoring, recruitment & advisory input"],
                  ].map(([title, sub]) => (
                    <div
                      key={title}
                      className="flex items-start gap-2 border border-line bg-cream-2 px-3 py-2.5"
                    >
                      <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-teal" />
                      <div>
                        <span className="block font-bold leading-snug text-navy">{title}</span>
                        <span className="mt-0.5 block text-[10px] text-muted-foreground">
                          {sub}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6">
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    to="/ecri/login"
                    className="inline-flex items-center justify-center gap-2 rounded-[2px] bg-teal px-4 py-2.5 text-xs font-extrabold text-white transition-all hover:-translate-y-0.5 hover:bg-navy"
                  >
                    <span>Start a New ECRI Assessment</span>
                    <ArrowRight className="size-3.5" />
                  </Link>
                  <Link
                    to="/ecri/sample"
                    className="inline-flex items-center justify-center gap-1.5 rounded-[2px] border border-line bg-cream-2 px-3.5 py-2.5 text-xs font-bold text-navy hover:border-teal hover:text-teal transition-colors"
                  >
                    <Sparkles className="size-3.5 text-orange" />
                    <span>Explore ECRI Sample</span>
                  </Link>
                </div>
                <Link
                  to="/ecri"
                  className="inline-flex items-center gap-1 px-1 py-1 text-xs font-bold text-navy hover:text-orange hover:underline"
                >
                  <BookOpen className="size-3" />
                  <span>Product Specs</span>
                </Link>
              </div>
            </article>

            {/* Card 3: IIRA */}
            <article className="group flex flex-col justify-between border border-line bg-cream-2 p-8 transition-all duration-200 hover:-translate-y-1 hover:border-[#d6c9b9] hover:shadow-raised">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-line pb-4">
                  <div className="flex items-center gap-2.5">
                    <span className="flex size-8 items-center justify-center rounded-[2px] bg-navy text-white">
                      <Network className="size-4" />
                    </span>
                    <div>
                      <span className="block text-[11px] font-extrabold uppercase tracking-[0.14em] text-navy">
                        IIRA Benchmark
                      </span>
                      <span className="block text-[11px] text-muted-foreground">
                        Industry Integration &amp; Enterprise
                      </span>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 border border-orange/40 bg-orange-soft px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.08em] text-navy">
                    <BarChart3 className="size-3 text-orange" />
                    11 · 55 Metrics
                  </span>
                </div>

                <div className="mt-6">
                  <h3 className="font-serif text-2xl font-semibold leading-snug text-navy">
                    Industry Integration Readiness Assessment
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    Evaluate your university&apos;s enterprise engagement, industry-integrated
                    curricula, experiential learning, faculty immersion, and translational research
                    commercialisation. IIRA benchmarks readiness using strict evidence corroboration
                    and diagnostic sensing.
                  </p>
                </div>

                <div className="mt-6 grid grid-cols-2 gap-2 text-xs font-medium text-foreground">
                  {[
                    ["Strategic engagement", "Enterprise roadmap & target pipelines"],
                    ["Curricular co-design", "Syllabi co-developed with industry"],
                    ["Work-Integrated Learning", "Supervised internships & projects"],
                    ["Research commercialisation", "Tech transfer, spin-outs & ventures"],
                  ].map(([title, sub]) => (
                    <div
                      key={title}
                      className="flex items-start gap-2 border border-line bg-white px-3 py-2.5"
                    >
                      <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-orange" />
                      <div>
                        <span className="block font-bold leading-snug text-navy">{title}</span>
                        <span className="mt-0.5 block text-[10px] text-muted-foreground">
                          {sub}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6">
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    to="/iira/login"
                    className="inline-flex items-center justify-center gap-2 rounded-[2px] bg-navy px-4 py-2.5 text-xs font-extrabold text-white transition-all hover:-translate-y-0.5 hover:bg-navy-2"
                  >
                    <span>Start a New IIRA Assessment</span>
                    <ArrowRight className="size-3.5" />
                  </Link>
                  <Link
                    to="/iira/sample"
                    className="inline-flex items-center justify-center gap-1.5 rounded-[2px] border border-line bg-white px-3.5 py-2.5 text-xs font-bold text-navy hover:border-orange hover:text-orange transition-colors"
                  >
                    <Sparkles className="size-3.5 text-orange" />
                    <span>Explore IIRA Sample</span>
                  </Link>
                  <Link
                    to="/iira/overview"
                    className="inline-flex items-center justify-center gap-1.5 rounded-[2px] border border-line bg-white px-3 py-2.5 text-xs font-bold text-muted-foreground hover:text-navy transition-colors"
                  >
                    <span>Scoreboard</span>
                  </Link>
                </div>
                <Link
                  to="/iira"
                  className="inline-flex items-center gap-1 px-1 py-1 text-xs font-bold text-navy hover:text-orange hover:underline"
                >
                  <BookOpen className="size-3" />
                  <span>Product Specs</span>
                </Link>
              </div>
            </article>
          </div>
        </section>

        {/* Institutional Advisory Section — CampusMind cream-2 surface */}
        <section className="border-t border-line bg-cream-2 py-20">
          <div className="mx-auto grid max-w-[1200px] gap-12 px-6 md:px-7 lg:grid-cols-3">
            <div className="lg:col-span-1">
              <p className="eyebrow mb-3">Institutional Advisory</p>
              <h2 className="font-serif text-3xl font-semibold leading-[1.15] text-navy">
                Built for university executive{" "}
                <span className="text-orange">leadership.</span>
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                Engineered specifically for Vice-Chancellors, Provosts, Deans, IQAC Directors, and
                institutional planning committees. Designed for single-lead administration or
                distributed multi-contributor evaluation.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-2">
              {facts.map((f, idx) => (
                <div
                  key={f.title}
                  className="flex flex-col gap-3 border border-line bg-white p-6 shadow-card"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-extrabold tracking-[0.14em] text-orange">
                      0{idx + 1}
                    </span>
                    <span className="flex size-9 items-center justify-center rounded-[2px] bg-cream text-navy">
                      <f.icon className="size-4" />
                    </span>
                  </div>
                  <h4 className="font-serif text-lg font-semibold text-navy">{f.title}</h4>
                  <p className="text-xs leading-relaxed text-muted-foreground">{f.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Dark Navy Footer — CampusMind #041426 footer */}
      <footer className="cm-footer">
        <div className="mx-auto max-w-[1200px] px-6 py-14 md:px-7">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
            <div>
              <div className="flex items-center gap-3">
                <div className="flex size-9 items-center justify-center rounded-[2px] border border-orange/70 bg-navy-2 font-serif text-xs font-bold text-[#faf8f3]">
                  HE
                </div>
                <div className="leading-tight">
                  <span className="block text-sm font-extrabold uppercase tracking-[0.08em] text-white">
                    Higher Education Advisory
                  </span>
                  <span className="block text-[9px] font-semibold uppercase tracking-[0.16em] text-[#a8b5bd]">
                    Institutional Transformation
                  </span>
                </div>
              </div>
              <p className="mt-5 max-w-xs text-xs leading-relaxed text-[#9eacb6]">
                Integrated institutional evaluation and transformation intelligence across AI
                Resilience, Graduate Employability, and Industry Integration.
              </p>
              <span className="mt-4 block font-serif text-sm text-[#e4a16f]">
                Evidence-led benchmarking for resilient institutions.
              </span>
            </div>

            <div className="flex flex-col gap-2.5 text-xs">
              <span className="mb-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#e9b58c]">
                Frameworks
              </span>
              <Link to="/arii" className="text-[#c0cbd2] hover:text-orange">
                ARII Specs
              </Link>
              <Link to="/ecri" className="text-[#c0cbd2] hover:text-orange">
                ECRI Specs
              </Link>
              <Link to="/iira" className="text-[#c0cbd2] hover:text-orange">
                IIRA Specs
              </Link>
            </div>

            <div className="flex flex-col gap-2.5 text-xs">
              <span className="mb-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#e9b58c]">
                Sample Suites
              </span>
              <Link to="/arii/sample" className="text-[#c0cbd2] hover:text-orange">
                ARII Sample Hub
              </Link>
              <Link to="/ecri/sample" className="text-[#c0cbd2] hover:text-orange">
                ECRI Sample Hub
              </Link>
              <Link to="/iira/sample" className="text-[#c0cbd2] hover:text-orange">
                IIRA Sample Hub
              </Link>
            </div>

            <div className="flex flex-col gap-2.5 text-xs">
              <span className="mb-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#e9b58c]">
                Workspaces
              </span>
              <Link to="/arii/login" className="text-[#c0cbd2] hover:text-orange">
                ARII Sign In
              </Link>
              <Link to="/ecri/login" className="text-[#c0cbd2] hover:text-orange">
                ECRI Sign In
              </Link>
              <Link to="/iira/login" className="text-[#c0cbd2] hover:text-orange">
                IIRA Sign In
              </Link>
            </div>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/14 pt-5 text-[11px] text-[#7f909d]">
            <span>© 2026 Higher Education Advisory · miraedu.org</span>
            <span>Triple Assessment Frameworks · ARII · ECRI · IIRA</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
