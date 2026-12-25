import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BarChart3,
  Compass,
  FileCheck2,
  Layers,
  ShieldAlert,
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
          "Authoritative institutional benchmark for higher education evaluating Institutions across 11 dimensions, 55 canonical metrics, and 25 evidence packs of industry partnerships, work-integrated learning, and venture collaboration.",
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
  { code: "D8", name: "Industry-Funded Innovation & Venture Collaboration", desc: "Enabling industry to fund, co-develop, pilot, adopt or commercialise Institution technologies and solutions." },
  { code: "D9", name: "Industry Outcomes & Strategic Value", desc: "Measuring value created for students, institution, industry and the wider ecosystem." },
  { code: "D10", name: "Institutional Adaptation & Continuous Renewal", desc: "Turning industry intelligence and feedback into institutional change and continuous renewal." },
  { code: "D11", name: "International & Future Industry Positioning", desc: "Building substantive cross-border industry relationships and positioning for future industry opportunities." },
];

function IiraPublicExperiencePage() {
  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-navy selection:text-white">
      {/* Top Header */}
      <header className="cm-header sticky top-0 z-50">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between px-6 py-4 md:px-7">
          <Wordmark engine="iira" to="/iira" />
          <div className="flex items-center gap-4">
            <Link
              to="/"
              className="hidden md:inline-flex text-xs font-bold text-[#293743] hover:text-orange transition-colors"
            >
              Master Portal
            </Link>
            <Link
              to="/iira/sample"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-bold text-[#293743] hover:text-orange transition-colors"
            >
              <Compass className="size-3.5 text-teal" />
              <span>Sample Assessment</span>
            </Link>
            <Link
              to="/iira/login"
              className="cm-btn-orange px-4 py-2.5 text-xs"
            >
              <span>Sign In to IIRA Workspace</span>
              <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Navy Ticker Ribbon */}
      <div className="cm-ticker" aria-label="IIRA focus areas">
        <div className="cm-ticker-track mx-auto w-full max-w-[1200px] overflow-x-auto px-6 md:px-7">
          <span>IIRA v3.0 Master</span>
          <i className="cm-ticker-dot" />
          <span>11 Dimensions</span>
          <i className="cm-ticker-dot" />
          <span>55 Canonical Metrics</span>
          <i className="cm-ticker-dot" />
          <span>25 Evidence Packs</span>
          <i className="cm-ticker-dot" />
          <span>10 Diagnostic Rules</span>
          <i className="cm-ticker-dot" />
          <span>Industry Integration</span>
        </div>
      </div>

      {/* Dark Navy Hero */}
      <section className="cm-hero-dark py-16 md:py-24">
        <div className="cm-hero-watermark" aria-hidden="true">
          II
        </div>
        <div className="mx-auto max-w-[1200px] px-6 md:px-7">
          <div className="max-w-3xl">
            <span className="cm-eyebrow-light">
              <span className="cm-eyebrow-dot" />
              IIRA Methodology v3.0 Master Release
            </span>
            <h1 className="mt-5 font-serif text-4xl font-semibold leading-[1.08] tracking-[-0.035em] text-white sm:text-5xl lg:text-6xl">
              Industry Integration <span className="text-orange">Readiness</span> Assessment.
            </h1>
            <p className="mt-6 text-[1.08rem] leading-[1.65] text-[#e4e9ec]">
              A comprehensive institutional benchmark evaluating higher education institutions across
              strategy, curricular co-design, work-integrated learning (WIL), faculty immersion,
              research commercialisation, and future enterprise ecosystems.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link to="/iira/login" className="cm-btn-orange px-6 py-3 text-sm">
                <span>Launch Institutional Assessment</span>
                <ArrowRight className="size-4" />
              </Link>
              <Link to="/iira/sample" className="cm-btn-ghost-light px-6 py-3 text-sm">
                <Compass className="size-4 text-orange" />
                <span>Explore Sample Assessment &amp; Reports</span>
              </Link>
              <Link to="/" className="cm-btn-ghost-light px-5 py-3 text-sm">
                <span>Explore All Engines</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-[1200px] px-6 pb-24 md:px-7">
        {/* Core Architecture Highlights */}
        <section className="grid gap-5 py-16 md:grid-cols-4 border-b border-line">
          <div className="border border-line bg-cream-2 p-6 shadow-card">
            <div className="mb-4 flex size-10 items-center justify-center rounded-[2px] bg-navy text-orange">
              <Layers className="size-5" />
            </div>
            <h3 className="font-serif text-lg font-semibold text-navy">11 Dimensions</h3>
            <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
              Covering the complete lifecycle from market foresight to cross-border research and venture commercialisation.
            </p>
          </div>

          <div className="border border-line bg-cream-2 p-6 shadow-card">
            <div className="mb-4 flex size-10 items-center justify-center rounded-[2px] bg-navy text-orange">
              <BarChart3 className="size-5" />
            </div>
            <h3 className="font-serif text-lg font-semibold text-navy">55 Canonical Metrics</h3>
            <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
              M0 (Ad Hoc) through M4 (Embedded Ecosystem Transformation) calibrated against five discrete maturity anchors.
            </p>
          </div>

          <div className="border border-line bg-cream-2 p-6 shadow-card">
            <div className="mb-4 flex size-10 items-center justify-center rounded-[2px] bg-navy text-orange">
              <FileCheck2 className="size-5" />
            </div>
            <h3 className="font-serif text-lg font-semibold text-navy">25 Evidence Packs</h3>
            <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
              Strict audit validation: Claim ≠ Evidence. Requires active MoUs, co-designed syllabi, and verified commercial contracts.
            </p>
          </div>

          <div className="border border-line bg-navy p-6 text-white shadow-card">
            <div className="mb-4 flex size-10 items-center justify-center rounded-[2px] bg-orange text-white">
              <ShieldAlert className="size-5" />
            </div>
            <h3 className="font-serif text-lg font-semibold text-white">10 Diagnostic Rules</h3>
            <p className="mt-2 text-xs text-[#c0cbd3] leading-relaxed">
              Automated detection of vanity partnerships (DR01), unverified claims (DR02), IP bottlenecks (DR07), and 5-axis checks.
            </p>
          </div>
        </section>

        {/* 11 Dimensions Showcase */}
        <section className="py-16">
          <div className="mb-10 max-w-2xl">
            <span className="eyebrow">Evaluation Architecture</span>
            <h2 className="mt-3 font-serif text-3xl font-semibold text-navy md:text-4xl">
              The 11 Dimensions of <span className="text-orange">Industry Integration</span>
            </h2>
            <p className="mt-3 text-sm text-muted-foreground">
              Each dimension represents a distinct role in the institutional industry partnership lifecycle.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {dimensions.map((d) => (
              <div
                key={d.code}
                className="flex flex-col justify-between border border-line bg-white p-6 shadow-card transition-all hover:-translate-y-0.5 hover:border-orange/60 hover:shadow-raised"
              >
                <div>
                  <div className="mb-3 flex items-center justify-between">
                    <span className="font-mono text-xs font-extrabold text-orange">
                      {d.code}
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-teal">
                      5 Metrics
                    </span>
                  </div>
                  <h4 className="font-serif text-base font-semibold text-navy">{d.name}</h4>
                  <p className="mt-2 text-xs text-muted-foreground leading-relaxed">{d.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* CTA Banner */}
        <section className="cm-hero-dark p-10 text-center md:p-14">
          <span className="cm-eyebrow-light">
            <span className="cm-eyebrow-dot" />
            Begin Evaluation
          </span>
          <h2 className="mt-4 font-serif text-3xl font-semibold text-white md:text-4xl">
            Ready to benchmark your <span className="text-orange">institution?</span>
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-[#c0cbd3]">
            Experience the automated scoring engine, diagnostic evaluations, priority transformation portfolios, and 18-section PDF deliverable.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link to="/iira/login" className="cm-btn-orange px-6 py-3 text-sm">
              <span>Sign in with Demo Credentials</span>
              <ArrowRight className="size-4" />
            </Link>
            <Link to="/iira/sample" className="cm-btn-ghost-light px-6 py-3 text-sm">
              <span>Open IIRA Sample Suite</span>
            </Link>
          </div>
        </section>
      </main>

      <footer className="cm-footer py-8">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-6 text-xs text-[#7f909d] md:px-7">
          <span>© 2026 IIRA · Industry Integration Readiness Assessment</span>
          <Link to="/" className="text-[#e7b58c] hover:text-orange">
            Return to Master Portal →
          </Link>
        </div>
      </footer>
    </div>
  );
}
