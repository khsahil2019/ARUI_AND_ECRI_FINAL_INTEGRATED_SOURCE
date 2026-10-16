import { createFileRoute, Link, type LinkProps } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  Check,
  Sparkles,
  BrainCircuit,
  Layers,
  FileCheck,
  Users,
  Shield,
} from "lucide-react";
import { PageContainer, PagePending } from "@/components/ari/workspace-shell";
import { PageHeader } from "@/components/ari/page-header";
import { Panel, PanelHeader, DefinitionList } from "@/components/ari/panel";
import { StatusBadge } from "@/components/ari/status-badge";
import { assessmentStatusLabels, roleLabels } from "@/lib/catalogue";
import type { StageId } from "@/api/types";
import { queries } from "@/api/hooks";
import { ARUI_CONFIG } from "@/engines/arui/config";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/arui/overview")({
  loader: async ({ context }) => {
    const assessmentId = (context as any)?.assessmentId;
    if (assessmentId) {
      await context.queryClient
        .ensureQueryData(queries.status(assessmentId, "arui"))
        .catch(() => undefined);
    }
  },
  pendingComponent: () => <PagePending />,
  head: () => ({
    meta: [
      { title: "Institutional Overview — MIRA Institutional AI Resilience Index" },
      {
        name: "description",
        content:
          "Institutional AI Resilience Dashboard: Strategy, Governance, Curriculum and Faculty Transformation.",
      },
    ],
  }),
  component: AruiOverviewPage,
});

const aruiStageLinks = {
  profile: "/arui/profile",
  orientation: "/arui/orientation",
  pulse: "/arui/pulse",
  assessment: "/arui/assessment",
  evidence: "/arui/evidence",
  results: "/arui/intelligence",
} as const satisfies Record<StageId, LinkProps["to"]>;

function AruiOverviewPage() {
  const ctx = Route.useRouteContext();
  const assessmentId = (ctx as any)?.assessmentId;
  const { data: status } = useQuery({
    ...queries.status(assessmentId || "", "arui"),
    enabled: !!assessmentId,
  });

  if (!status) {
    return <PagePending />;
  }
  const nextStage = status.stages.find((s) => s.state === "current");

  const formatContributors = () => {
    if (!status.contributors || status.contributors.length === 0) {
      return "Authorized Institutional Leadership";
    }
    return status.contributors
      .map((c) => {
        const roleText = c.role && roleLabels[c.role] ? ` (${roleLabels[c.role]})` : "";
        return `${c.name || "Representative"}${roleText}`;
      })
      .join(", ");
  };

  const submittedArtifacts = status.evidence?.submitted ?? 0;
  const artifactPlural = submittedArtifacts === 1 ? "verified artifact" : "verified artifacts";

  return (
    <PageContainer>
      <PageHeader
        eyebrow="MIRA Framework · Institutional Dashboard"
        title={status.institutionName || "Institutional Assessment Workspace"}
        lede="AI resilience and institutional intelligence for universities, colleges and other higher education institutions across 11 critical domains and 143 metrics."
        meta={
          <div className="flex items-center gap-2">
            <span className="font-bold px-2.5 py-1 rounded text-xs bg-navy/10 text-navy flex items-center gap-1.5">
              <BrainCircuit className="size-3.5" /> MIRA Resilience Engine
            </span>
            <StatusBadge tone="blue" dot>
              Status · {assessmentStatusLabels[status.status] || "Active Assessment"}
            </StatusBadge>
          </div>
        }
        actions={
          nextStage && (
            <Link
              to={aruiStageLinks[nextStage.id]}
              search={{ assessmentId: assessmentId || "" }}
              className="inline-flex h-10 items-center gap-2 rounded-md bg-navy px-4 text-sm font-medium text-white shadow-raised hover:bg-navy-deep"
            >
              Continue · {nextStage.label} <ArrowRight className="size-4" />
            </Link>
          )
        }
      />

      {/* Assessment Journey & Meta Panel */}
      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_21rem]">
        <Panel>
          <PanelHeader eyebrow="Assessment Journey" title="AI Resilience Progress & Workflow" />
          <ol className="divide-y divide-border">
            {status.stages.map((step, i) => (
              <li key={step.id}>
                <Link
                  to={aruiStageLinks[step.id]}
                  search={{ assessmentId: assessmentId || "" }}
                  className="group flex items-center gap-5 px-6 py-4 transition-colors hover:bg-ivory-deep/50"
                >
                  <span
                    className={cn(
                      "flex size-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold",
                      step.state === "complete" && "border-teal bg-teal text-primary-foreground",
                      step.state === "current" && "border-navy text-navy",
                      (step.state === "upcoming" || step.state === "locked") &&
                        "border-border text-muted-foreground",
                    )}
                  >
                    {step.state === "complete" ? (
                      <Check className="size-3.5" strokeWidth={3} />
                    ) : (
                      i + 1
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span
                      className={cn(
                        "block text-[15px] font-medium",
                        step.state === "complete" || step.state === "current"
                          ? "text-foreground"
                          : "text-muted-foreground",
                      )}
                    >
                      {step.label}
                    </span>
                    <span className="block text-[13px] text-muted-foreground">{step.caption}</span>
                  </span>
                  {step.state === "current" && (
                    <StatusBadge tone="blue" dot>
                      In progress
                    </StatusBadge>
                  )}
                  <ArrowRight className="size-4 text-muted-foreground/60 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </li>
            ))}
          </ol>
        </Panel>

        <div className="space-y-6">
          <Panel>
            <PanelHeader eyebrow="Assessment Record" />
            <DefinitionList
              className="px-6"
              items={[
                { term: "Product", detail: "MIRA — Institutional AI Resilience Index" },
                { term: "Cycle", detail: `${status.cycle} Assessment` },
                { term: "Scope", detail: "11 Domains · 143 Metrics" },
                {
                  term: "Contributors",
                  detail: formatContributors(),
                },
                { term: "Methodology", detail: status.methodologyVersion || "MIRA v4.0 Master" },
                {
                  term: "Confidentiality",
                  detail: status.confidentiality || "Institutional Confidential",
                },
              ]}
            />
          </Panel>
          <Panel tone="muted" className="px-6 py-5">
            <p className="eyebrow text-navy font-bold flex items-center gap-1.5">
              <FileCheck className="size-3.5" /> Evidence Intelligence
            </p>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {submittedArtifacts} {artifactPlural} submitted. Verified against institutional
              integrity protocols.
            </p>
          </Panel>
        </div>
      </div>

      {/* 11 Evaluated Domains Section with Interactive Drilldown Cards */}
      <div className="mt-12">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-4">
          <div>
            <p className="eyebrow text-navy font-bold flex items-center gap-1.5">
              <Layers className="size-3.5" /> Evaluated Framework
            </p>
            <h2 className="mt-1 text-2xl font-serif font-bold text-foreground">
              11 Evaluated Domains
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Comprehensive institutional AI capability and resilience assessment across 143
              calibrated metrics. Click any domain to access prompts and metrics.
            </p>
          </div>
          <Link
            to="/arui/assessment"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy hover:underline"
          >
            Open Assessment Hub <ArrowRight className="size-3.5" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {ARUI_CONFIG.domains.map((dom) => (
            <Link
              key={dom.code}
              to="/arui/assessment/$domain"
              params={{ domain: dom.code }}
              className="group flex flex-col justify-between rounded-xl border border-border bg-card p-5 transition-all hover:border-navy/40 hover:shadow-raised cursor-pointer"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="font-mono text-xs font-bold text-navy bg-navy/10 px-2.5 py-0.5 rounded">
                    {dom.code}
                  </span>
                  <span className="text-[11px] text-muted-foreground uppercase tracking-wider font-semibold">
                    {dom.theme}
                  </span>
                </div>
                <h3 className="font-serif text-[17px] font-semibold text-foreground group-hover:text-navy transition-colors">
                  {dom.name}
                </h3>
                <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
                  {dom.description}
                </p>
              </div>

              <div className="mt-5 pt-3 border-t border-border/60 flex items-center justify-between text-xs">
                <span className="text-muted-foreground font-medium">
                  {dom.metricCount} calibrated metrics
                </span>
                <span className="text-navy font-semibold inline-flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                  Explore <ArrowRight className="size-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </PageContainer>
  );
}
