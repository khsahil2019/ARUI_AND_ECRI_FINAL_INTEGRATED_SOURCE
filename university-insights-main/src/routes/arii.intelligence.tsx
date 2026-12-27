import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  Hourglass,
  Download,
  ExternalLink,
  FileText,
  Globe2,
  RefreshCw,
  CheckCircle2,
  ShieldAlert,
} from "lucide-react";
import { PageContainer, PagePending } from "@/components/ari/workspace-shell";
import { PageHeader, SectionHeading } from "@/components/ari/page-header";
import { Panel, PanelHeader } from "@/components/ari/panel";
import { StatusBadge } from "@/components/ari/status-badge";
import { InsightCard, Chip } from "@/components/ari/insight-card";
import { CoverageBar } from "@/components/ari/progress";
import {
  DomainPositionRow,
  MaturityScale,
  ScaleLegend,
  StatTile,
  confidenceLabel,
  confidenceTone,
} from "@/components/ari/domain-viz";
import { maturityLabels } from "@/lib/catalogue";
import { apiMode } from "@/api/client";
import { queries } from "@/api/hooks";

export const Route = createFileRoute("/arii/intelligence")({
  loader: async ({ context }) => {
    const assessmentId = (context as any)?.assessmentId;
    if (assessmentId) {
      await Promise.all([
        context.queryClient.ensureQueryData(queries.results(assessmentId)).catch(() => undefined),
        context.queryClient.ensureQueryData(queries.status(assessmentId)).catch(() => undefined),
      ]);
    }
  },
  pendingComponent: () => <PagePending />,
  head: () => ({
    meta: [
      { title: "ARII Strategic Intelligence — Preliminary Analysis" },
      {
        name: "description",
        content:
          "Indicative institutional position based on the current ARII assessment scope: domain positions, required maturity, transformation distance, safeguard gates, and confidence signals.",
      },
    ],
  }),
  component: AruiIntelligencePage,
});

function readAriiToken(): string | undefined {
  try {
    const raw =
      typeof window !== "undefined"
        ? window.localStorage.getItem("arii.session") || window.localStorage.getItem("arui.session")
        : null;
    if (!raw) return undefined;
    const parsed = JSON.parse(raw);
    return typeof parsed?.token === "string" && parsed.token.trim()
      ? parsed.token.trim()
      : undefined;
  } catch {
    return undefined;
  }
}

function AruiIntelligencePage() {
  const ctx = Route.useRouteContext();
  const assessmentId = (ctx as any)?.assessmentId;
  const [downloadingReport, setDownloadingReport] = useState<string | null>(null);
  const [reportError, setReportError] = useState<string | null>(null);

  async function downloadPrivateReport(reportSlug: string, filename: string) {
    if (!assessmentId) return;
    setDownloadingReport(reportSlug);
    setReportError(null);
    try {
      const token = readAriiToken();
      const response = await fetch(
        `/api/v1/assessments/${encodeURIComponent(assessmentId)}/reports/${reportSlug}`,
        {
          headers: {
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            "x-engine": "arii",
          },
        },
      );
      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(
          errData?.error ||
            `Report download failed (${response.status}). Please sign in with an authorized account.`,
        );
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch (err: any) {
      setReportError(err?.message || "Failed to download report.");
    } finally {
      setDownloadingReport(null);
    }
  }
  const { data: results } = useQuery({
    ...queries.results(assessmentId || ""),
    enabled: !!assessmentId,
  });
  const { data: status } = useQuery({
    ...queries.status(assessmentId || ""),
    enabled: !!assessmentId,
  });
  const safeguardsQuery = useQuery({
    ...queries.safeguardGates(assessmentId || ""),
    enabled: !!assessmentId,
  });
  const continuityQuery = useQuery({
    ...queries.continuityReport(assessmentId || ""),
    enabled: !!assessmentId,
  });

  if (!status) {
    return <PagePending />;
  }

  if (!results) {
    return (
      <PageContainer width="narrow">
        <div className="mx-auto max-w-2xl py-16 text-center">
          <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-blue-soft text-blue">
            <Hourglass className="size-5" />
          </span>
          <p className="eyebrow mt-8">ARII Assessment</p>
          <h1 className="mt-3 text-3xl md:text-4xl">Results are not yet available.</h1>
          <p className="mx-auto mt-4 max-w-lg text-[15px] leading-relaxed text-muted-foreground">
            A preliminary position is prepared once the assessed domains are complete and evidence
            has been submitted.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/arii/assessment"
              className="inline-flex h-11 items-center gap-2 rounded-md bg-navy px-6 text-[15px] font-medium text-primary-foreground shadow-raised hover:bg-navy-deep"
            >
              Continue ARII Assessment <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </PageContainer>
    );
  }

  const o = results.overall;
  const sliceDomains = results.domains.filter((d) => d.assessed);
  const otherDomains = results.domains.filter((d) => !d.assessed);

  return (
    <PageContainer width="wide">
      {apiMode === "mock" && (
        <div className="mb-6 flex flex-wrap items-center gap-3 rounded-md border border-amber/40 bg-amber-soft/60 px-4 py-2.5 text-[13px] text-foreground/85">
          <StatusBadge tone="demo">Illustrative</StatusBadge>
          <span>These results are illustrative fixtures returned by the mock service.</span>
        </div>
      )}

      <PageHeader
        eyebrow={results.label}
        title="Institutional AI Resilience Strategic Position"
        lede={o.narrative}
        meta={
          <div className="flex flex-col items-start gap-2 md:items-end">
            <StatusBadge tone="blue" dot>
              Preliminary Analysis
            </StatusBadge>
            <span className="text-xs text-muted-foreground">
              Coverage: {results.coverage.assessed} of {results.coverage.total} domains
            </span>
            <span className="text-xs text-muted-foreground">
              {status.institutionName} · Cycle {status.cycle}
            </span>
          </div>
        }
      />

      {results.coverage.assessed < results.coverage.total && (
        <div className="mt-8 rounded-xl border border-amber-300 bg-amber-50/80 p-6 text-foreground shadow-sm">
          <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="rounded bg-amber-200 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-amber-900">
                  Assessment In Progress · Results Withheld
                </span>
                <span className="text-xs text-muted-foreground font-medium">
                  {results.coverage.assessed} of {results.coverage.total} domains evaluated
                </span>
              </div>
              <h3 className="text-lg font-serif font-bold text-amber-950">
                Overall Composite ARII Score Withheld
              </h3>
              <div className="grid gap-3 pt-2 text-sm md:grid-cols-2">
                <div className="rounded-lg bg-white/70 p-3 border border-amber-200">
                  <span className="block font-semibold text-amber-900 text-xs uppercase tracking-wide">
                    Why is it withheld?
                  </span>
                  <p className="mt-1 text-xs text-muted-foreground">
                    A certified institutional AI resilience benchmark requires complete evaluation
                    across all 11 core domains. Scoring with partial coverage would present an
                    incomplete picture of your institution.
                  </p>
                </div>
                <div className="rounded-lg bg-white/70 p-3 border border-amber-200">
                  <span className="block font-semibold text-amber-900 text-xs uppercase tracking-wide">
                    What must be completed?
                  </span>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Complete the remaining {results.coverage.total - results.coverage.assessed}{" "}
                    domains in the evaluation runner and upload supporting policy and operational
                    evidence.
                  </p>
                </div>
              </div>
            </div>
            <div className="flex flex-col gap-2 shrink-0 pt-2">
              <Link
                to="/arii/assessment"
                className="inline-flex h-9 items-center justify-center rounded-lg bg-navy px-4 text-xs font-semibold text-white hover:bg-navy-deep transition-colors shadow-sm"
              >
                Continue Assessment <ArrowRight className="ml-1.5 size-3.5" />
              </Link>
              <Link
                to="/arii/sample"
                className="inline-flex h-9 items-center justify-center rounded-lg border border-amber-300 bg-white px-4 text-xs font-semibold text-amber-900 hover:bg-amber-100/50 transition-colors"
              >
                Explore Sample Benchmark →
              </Link>
            </div>
          </div>
        </div>
      )}

      <section className="mt-10 grid gap-5 lg:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,1fr))] lg:items-start">
        <Panel tone="navy" className="px-7 py-6">
          <p className="eyebrow text-primary-foreground/60">
            {results.coverage.assessed < results.coverage.total
              ? `Partial Assessment (${results.coverage.assessed}/${results.coverage.total} Domains)`
              : `Comprehensive (${results.coverage.codes})`}
          </p>
          <div className="mt-3 flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <span className="font-serif text-4xl leading-none">
              {o.current !== null && o.current !== undefined
                ? maturityLabels[Math.round(o.current) as keyof typeof maturityLabels] ??
                  `Level ${Math.round(o.current)}`
                : "Withheld"}
            </span>
            {typeof o.score === "number" && (
              <span className="rounded bg-white/15 px-2.5 py-1 text-xs font-semibold text-primary-foreground">
                Evidence-Bounded Score: {o.score.toFixed(1)} / 100
              </span>
            )}
            <span className="text-sm text-primary-foreground/70">
              Required for this context:{" "}
              <span className="text-primary-foreground">
                {maturityLabels[Math.round(o.required) as keyof typeof maturityLabels] ||
                  "Structured"}
              </span>
            </span>
          </div>
          {o.current !== null && o.current !== undefined ? (
            <MaturityScale
              current={o.current}
              required={o.required}
              size="large"
              inverse
              className="mt-6"
            />
          ) : (
            <div className="mt-4 rounded border border-white/20 bg-white/10 px-3 py-2 text-xs text-primary-foreground/80">
              Overall institution-wide ARII score is withheld until all 11 domains are evaluated.
              Individual domain baselines are displayed below.
            </div>
          )}
          <div className="mt-3 flex justify-between text-[11px] uppercase tracking-[0.1em] text-primary-foreground/60">
            <span>{maturityLabels[1]}</span>
            <span>{maturityLabels[5]}</span>
          </div>
          <p className="mt-5 text-[13px] leading-relaxed text-primary-foreground/75">
            {results.scopeNote}
          </p>
        </Panel>
        <StatTile
          label="Transformation distance"
          value={
            o.transformationDistance !== null && o.transformationDistance !== undefined
              ? `${o.transformationDistance} level${o.transformationDistance === 1 ? "" : "s"}`
              : "Withheld"
          }
          detail="The gap between current posture and calibrated requirements for high AI resilience."
        />
        <StatTile
          label="Confidence"
          value={<span className="capitalize">{o.confidence}</span>}
          detail={
            <span className="flex items-center gap-2">
              <StatusBadge tone={confidenceTone[o.confidence]} dot>
                {confidenceLabel[o.confidence]}
              </StatusBadge>
            </span>
          }
        />
        <StatTile
          label="Evidence coverage"
          value={
            o.evidenceCoverage >= 0.66
              ? "Established"
              : o.evidenceCoverage >= 0.33
                ? "Building"
                : "Early"
          }
          detail={
            <span className="block space-y-1.5">
              <CoverageBar value={o.evidenceCoverage} tone="teal" />
              <span className="block">{status.evidence.submitted} evidence items submitted</span>
            </span>
          }
        />
      </section>

      <section className="mt-14">
        <SectionHeading
          eyebrow="Domain-level position"
          title="Where the institution stands, domain by domain"
          description="Current position against the maturity this institutional context requires, for the assessed domains only."
          aside={<ScaleLegend className="hidden lg:flex" />}
        />
        <ScaleLegend className="mt-4 lg:hidden" />
        <Panel className="mt-6">
          <PanelHeader
            eyebrow="Assessed in this cycle"
            title={`${results.coverage.codes} · ${sliceDomains.length} of ${results.domains.length} domains`}
          />
          <div className="divide-y divide-border px-6">
            {sliceDomains.map((d) => (
              <DomainPositionRow key={d.code} domain={d} />
            ))}
          </div>
          <PanelHeader
            eyebrow="Not yet assessed"
            title="Shown for roadmap purposes only — no positions displayed"
            className="border-t"
          />
          <div className="divide-y divide-border px-6">
            {otherDomains.map((d) => (
              <DomainPositionRow key={d.code} domain={d} />
            ))}
          </div>
        </Panel>
      </section>

      <section className="mt-14 grid gap-10 lg:grid-cols-2">
        <div>
          <SectionHeading eyebrow="Strengths" title="What the institution can build on" />
          <div className="mt-5 space-y-3">
            {results.strengths.map((s) => (
              <InsightCard key={s.title} kind="strength" title={s.title}>
                {s.body}
              </InsightCard>
            ))}
          </div>
        </div>
        <div>
          <SectionHeading eyebrow="Vulnerabilities" title="Where resilience is thin" />
          <div className="mt-5 space-y-3">
            {results.vulnerabilities.map((v) => (
              <InsightCard key={v.title} kind="vulnerability" title={v.title}>
                {v.body}
              </InsightCard>
            ))}
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------------------- */}
      {/* 5 CANONICAL INSTITUTIONAL REPORTS & DELIVERABLES (POINTS 30, 31, 35, 37) */}
      {/* -------------------------------------------------------------------- */}
      <section className="mt-14 mb-10">
        <SectionHeading
          eyebrow="Canonical Deliverables & Evidence Dossier"
          title="Institutional Reports & Verified Public Profile"
          description="Five distinct substantive reports generated directly from the canonical frozen score run. Zero recalculated values."
        />

        {reportError && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800 dark:border-rose-800/40 dark:bg-rose-950/30 dark:text-rose-200"
          >
            {reportError}
          </div>
        )}

        <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {/* Report 1: Executive Intelligence */}
          <div className="rounded-2xl border border-border bg-card p-6 flex flex-col justify-between">
            <div>
              <span className="text-xs font-bold text-teal">REPORT 01</span>
              <h3 className="mt-2 text-lg font-bold">Executive AI Intelligence Report</h3>
              <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
                Strategic summary for VC and Executive Board covering 11-domain profile, key
                findings, and transformation priorities.
              </p>
            </div>
            <button
              type="button"
              disabled={!!downloadingReport}
              onClick={() =>
                downloadPrivateReport("executive.pdf", "ARII_Executive_Intelligence_Report.pdf")
              }
              className="mt-5 inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-navy px-4 py-2.5 text-xs font-bold text-white hover:bg-navy-deep disabled:opacity-60"
            >
              <Download className="size-3.5" />{" "}
              {downloadingReport === "executive.pdf" ? "Generating…" : "Download Executive PDF"}
            </button>
          </div>

          {/* Report 2: Detailed 143-Metric Diagnostic */}
          <div className="rounded-2xl border border-border bg-card p-6 flex flex-col justify-between">
            <div>
              <span className="text-xs font-bold text-teal">REPORT 02</span>
              <h3 className="mt-2 text-lg font-bold">Detailed 143-Metric Diagnostic</h3>
              <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
                Exhaustive metric evaluation across D01–D11 for IQAC and implementation teams with
                M/I/O calibration.
              </p>
            </div>
            <button
              type="button"
              disabled={!!downloadingReport}
              onClick={() =>
                downloadPrivateReport("diagnostic.pdf", "ARII_Detailed_Metric_Diagnostic.pdf")
              }
              className="mt-5 inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-navy px-4 py-2.5 text-xs font-bold text-white hover:bg-navy-deep disabled:opacity-60"
            >
              <Download className="size-3.5" />{" "}
              {downloadingReport === "diagnostic.pdf" ? "Generating…" : "Download 143-Metric PDF"}
            </button>
          </div>

          {/* Report 3: Board & Leadership Scorecard */}
          <div className="rounded-2xl border border-border bg-card p-6 flex flex-col justify-between">
            <div>
              <span className="text-xs font-bold text-teal">REPORT 03</span>
              <h3 className="mt-2 text-lg font-bold">Board & Leadership Scorecard</h3>
              <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
                High-level governance view designed for University Council: strategic posture, risk
                flags, and resource envelopes.
              </p>
            </div>
            <button
              type="button"
              disabled={!!downloadingReport}
              onClick={() => downloadPrivateReport("board.pdf", "ARII_Board_Scorecard.pdf")}
              className="mt-5 inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-navy px-4 py-2.5 text-xs font-bold text-white hover:bg-navy-deep disabled:opacity-60"
            >
              <Download className="size-3.5" />{" "}
              {downloadingReport === "board.pdf" ? "Generating…" : "Download Board PDF"}
            </button>
          </div>

          {/* Report 4: Evidence & Integrity Dossier */}
          <div className="rounded-2xl border border-border bg-card p-6 flex flex-col justify-between">
            <div>
              <span className="text-xs font-bold text-teal">REPORT 04</span>
              <h3 className="mt-2 text-lg font-bold">Evidence & Integrity Dossier</h3>
              <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
                Audit trail answering what evidence supports claims, extracted findings, provenance,
                and anti-gaming verification.
              </p>
            </div>
            <button
              type="button"
              disabled={!!downloadingReport}
              onClick={() =>
                downloadPrivateReport("dossier.pdf", "ARII_Evidence_Integrity_Dossier.pdf")
              }
              className="mt-5 inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-navy px-4 py-2.5 text-xs font-bold text-white hover:bg-navy-deep disabled:opacity-60"
            >
              <Download className="size-3.5" />{" "}
              {downloadingReport === "dossier.pdf" ? "Generating…" : "Download Evidence Dossier"}
            </button>
          </div>

          {/* Report 5: Transformation Roadmap */}
          <div className="rounded-2xl border border-border bg-card p-6 flex flex-col justify-between">
            <div>
              <span className="text-xs font-bold text-teal">REPORT 05</span>
              <h3 className="mt-2 text-lg font-bold">Transformation Roadmap</h3>
              <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
                Sequenced 3-horizon action plan connecting diagnostic gaps directly to accountable
                institutional milestones.
              </p>
            </div>
            <button
              type="button"
              disabled={!!downloadingReport}
              onClick={() =>
                downloadPrivateReport("roadmap.pdf", "ARII_Transformation_Roadmap.pdf")
              }
              className="mt-5 inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-navy px-4 py-2.5 text-xs font-bold text-white hover:bg-navy-deep disabled:opacity-60"
            >
              <Download className="size-3.5" />{" "}
              {downloadingReport === "roadmap.pdf" ? "Generating…" : "Download Roadmap PDF"}
            </button>
          </div>

          {/* Standalone Public Profile & Website Package */}
          <div className="rounded-2xl border border-teal/40 bg-teal/5 p-6 flex flex-col justify-between">
            <div>
              <span className="text-xs font-bold text-teal">PUBLIC DISCLOSURE</span>
              <h3 className="mt-2 text-lg font-bold text-foreground">
                Verified Institutional Profile
              </h3>
              <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
                Deployable standalone HTML profile and offline website package for transparent
                stakeholder communication.
              </p>
            </div>
            <div className="mt-5 flex flex-col gap-2">
              <a
                href={`/api/v1/assessments/${assessmentId}/profile/html`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-teal px-4 py-2 text-xs font-bold text-white hover:bg-teal-600"
              >
                <Globe2 className="size-3.5" /> Open Public HTML Profile
              </a>
              <a
                href="/samples/ARII_Website_Package.zip"
                download
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-card px-4 py-2 text-xs font-semibold text-foreground hover:bg-muted"
              >
                <Download className="size-3.5" /> Download Website Package (.zip)
              </a>
            </div>
          </div>
        </div>
      </section>

      {(safeguardsQuery.data || continuityQuery.data) && (
        <section className="mt-10 grid gap-6 lg:grid-cols-2">
          {safeguardsQuery.data && (
            <Panel
              className={
                safeguardsQuery.data.anyCriticalFailure
                  ? "border-rose/50 bg-rose-soft/15 p-5"
                  : "p-5"
              }
            >
              <div className="flex items-start gap-3">
                <ShieldAlert
                  className={
                    safeguardsQuery.data.anyCriticalFailure
                      ? "size-5 text-rose shrink-0 mt-0.5"
                      : "size-5 text-teal shrink-0 mt-0.5"
                  }
                />
                <div className="w-full space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-foreground">
                      Non-Compensable Critical Safeguard Gates (GATE-01..GATE-06)
                    </h3>
                    <StatusBadge
                      tone={
                        safeguardsQuery.data.anyCriticalFailure
                          ? "rose"
                          : safeguardsQuery.data.blocksUnqualifiedReadinessClaim
                            ? "amber"
                            : "teal"
                      }
                    >
                      {safeguardsQuery.data.anyCriticalFailure
                        ? "Critical Fail"
                        : safeguardsQuery.data.blocksUnqualifiedReadinessClaim
                          ? "Unqualified Claim Blocked"
                          : "Verified"}
                    </StatusBadge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    High scores in capability domains never compensate for critical safeguard gaps.
                  </p>
                  <div className="grid gap-1.5 pt-1">
                    {safeguardsQuery.data.gates.map((g) => (
                      <div
                        key={g.gateId}
                        className="flex items-center justify-between rounded border border-border/70 bg-background/70 px-2.5 py-1.5 text-xs"
                      >
                        <span>
                          <strong>{g.gateId}</strong> · {g.safeguardName}
                        </span>
                        <StatusBadge
                          tone={
                            g.result === "PASS"
                              ? "teal"
                              : g.result === "FAIL"
                                ? "rose"
                                : g.result === "CONDITIONAL"
                                  ? "amber"
                                  : "neutral"
                          }
                        >
                          {g.result}
                        </StatusBadge>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </Panel>
          )}
          {continuityQuery.data && (
            <Panel className="p-5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-foreground">
                  P0-10 Continuity & Lifecycle Summary
                </h3>
                <Link
                  to={"/arii/lifecycle" as any}
                  className="text-xs font-medium text-teal hover:underline"
                >
                  Manage Cycles →
                </Link>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                Active cycles: {continuityQuery.data.cycles.length} · Comparable metrics:{" "}
                {continuityQuery.data.comparableMetricCount} · Excluded from denominator:{" "}
                {continuityQuery.data.excludedFromDenominatorCount}
              </p>
              <div className="mt-3 flex flex-wrap gap-2 text-xs">
                {Object.entries(continuityQuery.data.stateCounts).map(([st, cnt]) =>
                  cnt > 0 ? (
                    <span
                      key={st}
                      className="rounded border border-border bg-background px-2 py-1 font-mono"
                    >
                      {st}: {cnt}
                    </span>
                  ) : null,
                )}
              </div>
            </Panel>
          )}
        </section>
      )}
    </PageContainer>
  );
}
