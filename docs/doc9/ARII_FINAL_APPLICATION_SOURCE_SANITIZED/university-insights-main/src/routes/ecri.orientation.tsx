import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { PageContainer, PagePending } from "@/components/ari/workspace-shell";
import { PageHeader } from "@/components/ari/page-header";
import { Panel } from "@/components/ari/panel";
import { Button } from "@/components/ui/button";
import { queries } from "@/api/hooks";
import { ArrowRight, ShieldCheck, Award, Briefcase } from "lucide-react";

export const Route = createFileRoute("/ecri/orientation")({
  loader: async ({ context }) => {
    const assessmentId = (context as any)?.assessmentId;
    if (assessmentId) {
      await context.queryClient
        .ensureQueryData(queries.status(assessmentId))
        .catch(() => undefined);
    }
  },
  pendingComponent: () => <PagePending />,
  head: () => ({
    meta: [
      { title: "ECRI Orientation — Assessment, Evidence & Transformation" },
      {
        name: "description",
        content:
          "How to answer the ECRI assessment, prepare relevant evidence, interpret maturity and confidence, and use results for quarterly transformation.",
      },
    ],
  }),
  component: EcriOrientationPage,
});

function EcriOrientationPage() {
  const ctx = Route.useRouteContext();
  const assessmentId = (ctx as any)?.assessmentId;
  const { data: status } = useQuery({
    ...queries.status(assessmentId || ""),
    enabled: !!assessmentId,
  });

  if (!status) {
    return <PagePending />;
  }

  return (
    <PageContainer width="wide">
      <PageHeader
        eyebrow="ECRI Benchmark · Scope & Protocol"
        title="Benchmark Scope & Comparative Evaluation Framework"
        lede="Understand what is evaluated, how institutional performance is calibrated against employer demand, and the strict anonymisation and sample-size thresholds governing national peer comparisons."
        meta={
          <div className="flex items-center gap-2">
            <span className="font-bold px-2.5 py-1 rounded text-xs bg-teal/10 text-teal flex items-center gap-1.5">
              <Briefcase className="size-3.5" /> 11 Dimensions · 132 Canonical Metrics
            </span>
          </div>
        }
      />

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <Panel className="p-5 border-emerald-100 shadow-sm">
          <h3 className="font-semibold text-foreground">What is being assessed?</h3>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            ECRI looks at the institution’s current ability to prepare students for work: employer input,
            curriculum and skills alignment, work-integrated learning, career support and verified outcomes.
            Answer for practices currently operating, not only plans or policies.
          </p>
        </Panel>
        <Panel className="p-5 border-emerald-100 shadow-sm">
          <h3 className="font-semibold text-foreground">What evidence should I provide?</h3>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Open each evidence request for its guidance. Prefer dated, relevant records that show scope,
            actual implementation and outcomes—such as approved curriculum changes, internship logs,
            employer feedback and placement datasets. If a record is unavailable, explain the limitation;
            do not substitute an unrelated document.
          </p>
        </Panel>
        <Panel className="p-5 border-emerald-100 shadow-sm">
          <h3 className="font-semibold text-foreground">What happens after assessment?</h3>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            The results identify strengths, gaps and improvement priorities. The transformation tracker can
            record owners, success measures and quarterly reviews against a saved baseline. Uploading a
            document alone does not prove employability outcomes have improved.
          </p>
        </Panel>
      </div>

      {/* Scope Architecture Cards */}
      <div className="mt-10 grid gap-6 md:grid-cols-3">
        <Panel className="p-6 border-emerald-100 shadow-sm">
          <Briefcase className="size-6 text-emerald-700 mb-3" />
          <h3 className="text-base font-semibold text-foreground">11 Dimensions Universe</h3>
          <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
            Evaluates employer demand intelligence, capability frameworks, curriculum co-design,
            structured internships (WIL), professional readiness, digital workplace capabilities,
            and career outcome quality across 132 granular metrics.
          </p>
        </Panel>

        <Panel className="p-6 border-emerald-100 shadow-sm">
          <Award className="size-6 text-emerald-700 mb-3" />
          <h3 className="text-base font-semibold text-foreground">
            Calibrated Maturity Levels (0–5)
          </h3>
          <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
            Measures institutional maturity across 6 progressive tiers: Absent (0), Isolated /
            Reactive (1), Emerging (2), Structured (3), Integrated (4), and Adaptive (5), weighted
            against your Institution's degree and programme mix.
          </p>
        </Panel>

        <Panel className="p-6 border-emerald-100 shadow-sm">
          <ShieldCheck className="size-6 text-emerald-700 mb-3" />
          <h3 className="text-base font-semibold text-foreground">
            Independent Evidence Corroboration
          </h3>
          <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
            Every claimed score above Level 2 must be corroborated with authentic, dated operational
            artifacts (such as Advisory Board minutes, tripartite WIL agreements, and audited
            placement registers).
          </p>
        </Panel>
      </div>

      {/* Peer Cohorts & Anonymisation Section */}
      <div className="mt-12 space-y-6">
        <div>
          <h2 className="text-xl font-serif font-bold text-foreground">
            Peer Cohorts & Comparative Benchmarking Rules
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            How your institution is positioned against sector benchmarks and the governance
            safeguards in place.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Panel className="p-6 border-border space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-emerald-800">
              1. Minimum Cohort Size (n ≥ 15)
            </h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              To protect statistical integrity and prevent individual institutional identification,
              comparative sector ranks, percentiles, and quartile positioning are calculated only
              when a peer cohort contains at least <strong>15 verified institutions</strong> sharing
              a similar operating profile.
            </p>
            <div className="rounded-lg bg-emerald-50/60 border border-emerald-200 p-3 text-xs text-emerald-900">
              <strong>Current Stage:</strong> Institutional diagnostic baselines are available
              immediately. Comparative peer quartile rankings unlock once cohort validation
              requirements are met.
            </div>
          </Panel>

          <Panel className="p-6 border-border space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-emerald-800">
              2. Double-Blind Anonymisation Protocol
            </h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Institutional benchmark comparisons are strictly anonymised. Other Institutions cannot
              view your raw scores, individual faculty evaluations, internal curriculum minutes, or
              proprietary employer partner lists.
            </p>
            <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 text-xs text-slate-700">
              <strong>Data Privacy:</strong> All submitted operational evidence is stored in
              encrypted vault storage and accessible exclusively by assigned lead calibration
              auditors.
            </div>
          </Panel>
        </div>
      </div>

      {/* Comparison Levels Detail */}
      <div className="mt-12 space-y-6">
        <div>
          <h2 className="text-xl font-serif font-bold text-foreground">
            Three Levels of Comparative Evaluation
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            The benchmark separates internal institutional performance from external comparative
            indicators.
          </p>
        </div>

        <div className="rounded-xl border border-border bg-card divide-y divide-border">
          <div className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold text-emerald-700">LEVEL 1</span>
                <span className="text-sm font-semibold text-foreground">
                  Institutional Absolute Capability
                </span>
              </div>
              <p className="text-xs text-muted-foreground">
                Your Institution's own verified maturity score (0–100) across all 11 dimensions and
                132 metrics, evaluated against objective rubric criteria.
              </p>
            </div>
            <span className="px-2.5 py-1 rounded text-xs font-medium bg-emerald-100 text-emerald-800 shrink-0">
              Active in Assessment
            </span>
          </div>

          <div className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold text-emerald-700">LEVEL 2</span>
                <span className="text-sm font-semibold text-foreground">
                  Disciplinary & Programme-Mix Calibration
                </span>
              </div>
              <p className="text-xs text-muted-foreground">
                Target maturity thresholds weighted specifically according to your student enrolment
                distribution (e.g. STEM, Business, Humanities, Healthcare).
              </p>
            </div>
            <span className="px-2.5 py-1 rounded text-xs font-medium bg-emerald-100 text-emerald-800 shrink-0">
              Active in Assessment
            </span>
          </div>

          <div className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold text-slate-500">LEVEL 3</span>
                <span className="text-sm font-semibold text-foreground">
                  National Sector Cohort Quartiles
                </span>
              </div>
              <p className="text-xs text-muted-foreground">
                Percentile distribution and quartile comparison against participating Institutions
                in your classification cluster (Requires verified cohort n ≥ 15).
              </p>
            </div>
            <span className="px-2.5 py-1 rounded text-xs font-medium bg-slate-100 text-slate-600 shrink-0">
              Pending Cohort Verification
            </span>
          </div>
        </div>
      </div>

      <div className="mt-12 flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-border">
        <Link
          to="/ecri/pulse"
          className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 hover:underline"
        >
          ← Review Employability Pulse
        </Link>
        <Button asChild className="bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm">
          <Link to="/ecri/assessment">
            Enter 11 Dimensions Assessment <ArrowRight className="ml-2 size-4" />
          </Link>
        </Button>
      </div>
    </PageContainer>
  );
}
