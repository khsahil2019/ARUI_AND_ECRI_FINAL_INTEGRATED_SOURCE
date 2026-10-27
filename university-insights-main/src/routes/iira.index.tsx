import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BarChart3,
  Building2,
  CheckCircle2,
  Compass,
  FileCheck2,
  FolderOpen,
  Layers,
  Network,
  Route as RouteIcon,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Wordmark } from "@/components/ari/workspace-shell";

export const Route = createFileRoute("/iira/")({
  head: () => ({
    meta: [
      {
        title: "IIRA — Industry Integration Readiness Assessment | Institutional Instrument",
      },
      {
        name: "description",
        content:
          "Authoritative institutional benchmark for higher education evaluating universities across 11 dimensions, 55 canonical metrics, and 25 evidence packs of industry partnerships, work-integrated learning, and venture collaboration.",
      },
    ],
  }),
  component: IiraPublicExperiencePage,
});

const dimensions = [
  { code: "D1", name: "Industry Intelligence & Foresight", desc: "Understanding present industry conditions, emerging sectors, technologies, roles and future signals." },
  { code: "D2", name: "Industry Strategy & Future Engagement", desc: "Identifying priority current/future industries and maintaining a deliberate engagement roadmap." },
  { code: "D3", name: "Industry Ecosystem & Relationship Depth", desc: "Building meaningful relationships across employers, startups, SMEs, technology firms and public bodies." },
  { code: "D4", name: "Industry-Integrated Education", desc: "Integrating industry input, expertise and real-world problems into programmes and learning." },
  { code: "D5", name: "Work-Integrated Learning & Student Exposure", desc: "Providing meaningful student exposure to workplaces, projects, internships and work-based learning." },
  { code: "D6", name: "Faculty–Industry Integration", desc: "Keeping faculty connected to current professional practice, technologies and industry problems." },
  { code: "D7", name: "Research, Knowledge & Technology Exchange", desc: "Creating two-way movement of knowledge, expertise, research and technology between institution and industry." },
  { code: "D8", name: "Industry-Funded Innovation & Venture Collaboration", desc: "Enabling industry to fund, co-develop, pilot, adopt or commercialise university technologies and solutions." },
  { code: "D9", name: "Industry Outcomes & Strategic Value", desc: "Measuring value created for students, institution, industry and the wider ecosystem." },
  { code: "D10", name: "Institutional Adaptation & Continuous Renewal", desc: "Turning industry intelligence and feedback into institutional change and continuous renewal." },
  { code: "D11", name: "International & Future Industry Positioning", desc: "Building substantive cross-border industry relationships and positioning for future industry opportunities." },
];

function IiraPublicExperiencePage() {
  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-indigo-900 selection:text-white">
      {/* Top Header */}
      <header className="sticky top-0 z-50 border-b border-border/80 bg-background/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 md:px-10">
          <Wordmark engine="iira" />
          <div className="flex items-center gap-4">
            <Link
              to="/iira/sample"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
            >
              <Compass className="size-3.5 text-indigo-600" />
              <span>Sample Assessment</span>
            </Link>
            <Link
              to="/iira/login"
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-700 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-indigo-800 transition-colors"
            >
              <span>Sign In to IIRA Workspace</span>
              <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 pb-28 md:px-10">
        {/* Hero Section */}
        <section className="pt-14 pb-12 md:pt-20 md:pb-16 text-center max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 dark:border-indigo-800 bg-indigo-50 dark:bg-indigo-950/50 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300 mb-6">
            <Sparkles className="size-3.5" />
            <span>IIRA Methodology v3.0 Master Release</span>
          </div>
          <h1 className="text-4xl font-serif leading-[1.08] tracking-tight text-foreground md:text-5xl lg:text-6xl">
            Industry Integration <span className="italic font-serif text-indigo-700 dark:text-indigo-400">Readiness</span> Assessment.
          </h1>
          <p className="mt-6 text-lg leading-relaxed text-muted-foreground">
            A comprehensive institutional benchmark evaluating higher education institutions across
            strategy, curricular co-design, work-integrated learning (WIL), faculty immersion, research
            commercialisation, and future enterprise ecosystems.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/iira/login"
              className="inline-flex h-12 items-center gap-2 rounded-xl bg-indigo-700 px-7 text-sm font-semibold text-white shadow-raised hover:bg-indigo-800 transition-all"
            >
              <span>Launch Institutional Assessment</span>
              <ArrowRight className="size-4" />
            </Link>
            <Link
              to="/iira/sample"
              className="inline-flex h-12 items-center gap-2 rounded-xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50/50 dark:bg-indigo-950/30 px-6 text-sm font-semibold text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100/50 transition-all"
            >
              <Compass className="size-4" />
              <span>Explore Sample Assessment & Reports</span>
            </Link>
            <Link
              to="/"
              className="inline-flex h-12 items-center gap-2 rounded-xl border border-border bg-card px-6 text-sm font-semibold text-foreground hover:bg-accent transition-all"
            >
              <span>Explore All Engines</span>
            </Link>
          </div>
        </section>

        {/* Core Architecture Highlights */}
        <section className="grid gap-6 md:grid-cols-4 py-10 border-y border-border">
          <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
            <div className="size-10 rounded-lg bg-indigo-100 dark:bg-indigo-950 flex items-center justify-center text-indigo-700 dark:text-indigo-400 mb-4">
              <Layers className="size-5" />
            </div>
            <h3 className="font-serif font-bold text-lg text-foreground">11 Dimensions</h3>
            <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
              Covering the complete lifecycle from market foresight to cross-border research and venture commercialisation.
            </p>
          </div>

          <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
            <div className="size-10 rounded-lg bg-indigo-100 dark:bg-indigo-950 flex items-center justify-center text-indigo-700 dark:text-indigo-400 mb-4">
              <BarChart3 className="size-5" />
            </div>
            <h3 className="font-serif font-bold text-lg text-foreground">55 Canonical Metrics</h3>
            <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
              M0 (Ad Hoc) through M4 (Embedded Ecosystem Transformation) calibrated against five discrete maturity anchors.
            </p>
          </div>

          <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
            <div className="size-10 rounded-lg bg-indigo-100 dark:bg-indigo-950 flex items-center justify-center text-indigo-700 dark:text-indigo-400 mb-4">
              <FileCheck2 className="size-5" />
            </div>
            <h3 className="font-serif font-bold text-lg text-foreground">25 Evidence Packs</h3>
            <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
              Strict audit validation: Claim ≠ Evidence. Requires active MoUs, co-designed syllabi, and verified commercial contracts.
            </p>
          </div>

          <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
            <div className="size-10 rounded-lg bg-indigo-100 dark:bg-indigo-950 flex items-center justify-center text-indigo-700 dark:text-indigo-400 mb-4">
              <ShieldAlert className="size-5" />
            </div>
            <h3 className="font-serif font-bold text-lg text-foreground">10 Diagnostic Rules</h3>
            <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
              Automated detection of vanity partnerships (DR01), unverified claims (DR02), IP bottlenecks (DR07), and 5-axis checks.
            </p>
          </div>
        </section>

        {/* 11 Dimensions Showcase */}
        <section className="py-16">
          <div className="max-w-2xl mb-10">
            <h2 className="text-3xl font-serif font-bold text-foreground">
              The 11 Dimensions of Industry Integration
            </h2>
            <p className="mt-3 text-sm text-muted-foreground">
              Each dimension represents a distinct role in the institutional industry partnership lifecycle.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {dimensions.map((d) => (
              <div
                key={d.code}
                className="rounded-xl border border-border bg-card p-5 shadow-sm hover:border-indigo-600/50 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950 px-2 py-0.5 rounded">
                      {d.code}
                    </span>
                    <span className="text-[11px] text-muted-foreground">5 Metrics</span>
                  </div>
                  <h4 className="font-serif font-bold text-base text-foreground">{d.name}</h4>
                  <p className="mt-2 text-xs text-muted-foreground leading-relaxed">{d.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* CTA Banner */}
        <section className="rounded-2xl bg-indigo-900 text-white p-8 md:p-12 text-center max-w-4xl mx-auto shadow-xl">
          <h2 className="text-3xl font-serif font-bold">Ready to benchmark your institution?</h2>
          <p className="mt-3 text-sm text-indigo-200 max-w-xl mx-auto">
            Experience the automated scoring engine, diagnostic evaluations, priority transformation portfolios, and 18-section PDF deliverable.
          </p>
          <div className="mt-8 flex justify-center">
            <Link
              to="/iira/login"
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-white px-6 text-sm font-bold text-indigo-950 shadow-md hover:bg-indigo-50 transition-colors"
            >
              <span>Sign in with Demo Credentials</span>
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
