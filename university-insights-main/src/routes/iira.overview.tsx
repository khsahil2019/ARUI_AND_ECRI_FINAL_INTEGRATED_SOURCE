import { createFileRoute, Link, type LinkProps } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Check, Network, Award, TrendingUp, SlidersHorizontal, FolderOpen, Compass, Route as RouteIcon, FileText } from "lucide-react";
import { PageContainer, PagePending } from "@/components/ari/workspace-shell";
import { PageHeader } from "@/components/ari/page-header";
import { Panel, PanelHeader, DefinitionList } from "@/components/ari/panel";
import { StatusBadge } from "@/components/ari/status-badge";
import { assessmentStatusLabels } from "@/lib/catalogue";
import type { StageId } from "@/api/types";
import { queries } from "@/api/hooks";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/iira/overview")({
  loader: async ({ context }) => {
    const assessmentId = (context as any)?.assessmentId;
    if (assessmentId) {
      await context.queryClient
        .ensureQueryData(queries.status(assessmentId, "iira"))
        .catch(() => undefined);
    }
  },
  pendingComponent: () => <PagePending />,
  head: () => ({
    meta: [
      { title: "IIRA Scoreboard & Dashboard — Industry Integration Readiness" },
      {
        name: "description",
        content:
          "Institutional Industry Integration Readiness Dashboard: 11 Dimensions, 55 Metrics, 25 Evidence Packs.",
      },
    ],
  }),
  component: IiraOverviewPage,
});

const iiraStageLinks = {
  profile: "/iira/profile",
  orientation: "/iira/overview",
  pulse: "/iira/overview",
  assessment: "/iira/assessment",
  evidence: "/iira/evidence",
  results: "/iira/intelligence",
} as const satisfies Record<StageId, LinkProps["to"]>;

function IiraOverviewPage() {
  const ctx = Route.useRouteContext();
  const assessmentId = (ctx as any)?.assessmentId;
  const { data: status } = useQuery({
    ...queries.status(assessmentId || "", "iira"),
    enabled: !!assessmentId,
  });

  if (!status) {
    return <PagePending />;
  }
  const stages = status.stages || [];
  const nextStage = stages.find((s) => s.state === "current");

  return (
    <PageContainer>
      <PageHeader
        eyebrow="IIRA Benchmark · Executive Readiness Scoreboard"
        title={status.institutionName || "Metropolitan Apex University"}
        lede="Comprehensive institutional scoreboard evaluating industry foresight, enterprise strategy, work-integrated learning, faculty integration, research translation, and commercialisation across 11 dimensions."
        meta={
          <div className="flex items-center gap-2">
            <span className="font-bold px-2.5 py-1 rounded text-xs bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-400 flex items-center gap-1.5 border border-indigo-200 dark:border-indigo-800">
              <Network className="size-3.5" /> IIRA Engine (Industry Integration)
            </span>
            <StatusBadge tone="indigo" dot>
              Status · {assessmentStatusLabels[status.status] || "Active"}
            </StatusBadge>
          </div>
        }
        actions={
          nextStage && (
            <Link
              to={iiraStageLinks[nextStage.id] || "/iira/assessment"}
              search={{ assessmentId: assessmentId || "" }}
              className="inline-flex h-10 items-center gap-2 rounded-md bg-indigo-700 px-4 text-sm font-medium text-white shadow-raised hover:bg-indigo-800"
            >
              Continue · {nextStage.label} <ArrowRight className="size-4" />
            </Link>
          )
        }
      />

      <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_20rem]">
        {/* Main Column: Workflow Journey */}
        <Panel>
          <PanelHeader eyebrow="Assessment Journey" title="Industry Integration Workflow" />
          <ol className="divide-y divide-border">
            {stages.map((step) => (
              <li key={step.id}>
                <Link
                  to={iiraStageLinks[step.id]}
                  search={{ assessmentId: assessmentId || "" }}
                  className="group flex items-center gap-5 px-6 py-4 transition-colors hover:bg-indigo-50/50 dark:hover:bg-indigo-950/20"
                >
                  <span
                    className={cn(
                      "flex size-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold",
                      step.state === "complete" &&
                        "border-indigo-600 bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300",
                      step.state === "current" &&
                        "border-indigo-600 bg-indigo-600 text-white font-bold",
                      step.state === "pending" && "border-border text-muted-foreground",
                    )}
                  >
                    {step.state === "complete" ? <Check className="size-4" strokeWidth={2.5} /> : null}
                    {step.state === "current" ? "•" : null}
                    {step.state === "pending" ? "—" : null}
                  </span>
                  <div className="flex-1">
                    <span className="flex items-center gap-2">
                      <span className="font-serif text-[15px] font-medium text-foreground group-hover:text-indigo-600">
                        {step.label}
                      </span>
                      {step.state === "current" && (
                        <StatusBadge tone="indigo" size="sm">
                          Current Stage
                        </StatusBadge>
                      )}
                    </span>
                    <span className="block text-xs text-muted-foreground">{step.description}</span>
                  </div>
                  <ArrowRight className="size-4 text-muted-foreground/40 group-hover:text-indigo-600 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </li>
            ))}
          </ol>
        </Panel>

        {/* Sidebar: Navigation & Quick Shortcuts */}
        <div className="space-y-6">
          <Panel>
            <PanelHeader eyebrow="Navigation" title="IIRA Workspaces" />
            <div className="p-4 space-y-2">
              <Link
                to="/iira/profile"
                className="flex items-center justify-between p-2.5 rounded-lg border border-border hover:border-indigo-600/50 hover:bg-indigo-50/40 dark:hover:bg-indigo-950/20 transition-all text-xs font-medium"
              >
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="size-4 text-indigo-600" />
                  <span>Context Calibration</span>
                </div>
                <ArrowRight className="size-3 text-muted-foreground" />
              </Link>

              <Link
                to="/iira/assessment"
                className="flex items-center justify-between p-2.5 rounded-lg border border-border hover:border-indigo-600/50 hover:bg-indigo-50/40 dark:hover:bg-indigo-950/20 transition-all text-xs font-medium"
              >
                <div className="flex items-center gap-2">
                  <Network className="size-4 text-indigo-600" />
                  <span>11 Dimensions Questionnaire</span>
                </div>
                <ArrowRight className="size-3 text-muted-foreground" />
              </Link>

              <Link
                to="/iira/evidence"
                className="flex items-center justify-between p-2.5 rounded-lg border border-border hover:border-indigo-600/50 hover:bg-indigo-50/40 dark:hover:bg-indigo-950/20 transition-all text-xs font-medium"
              >
                <div className="flex items-center gap-2">
                  <FolderOpen className="size-4 text-indigo-600" />
                  <span>25 Evidence Packs Vault</span>
                </div>
                <ArrowRight className="size-3 text-muted-foreground" />
              </Link>

              <Link
                to="/iira/intelligence"
                className="flex items-center justify-between p-2.5 rounded-lg border border-border hover:border-indigo-600/50 hover:bg-indigo-50/40 dark:hover:bg-indigo-950/20 transition-all text-xs font-medium"
              >
                <div className="flex items-center gap-2">
                  <Compass className="size-4 text-indigo-600" />
                  <span>Diagnostic Findings (DR01–DR10)</span>
                </div>
                <ArrowRight className="size-3 text-muted-foreground" />
              </Link>

              <Link
                to="/iira/transformation"
                className="flex items-center justify-between p-2.5 rounded-lg border border-border hover:border-indigo-600/50 hover:bg-indigo-50/40 dark:hover:bg-indigo-950/20 transition-all text-xs font-medium"
              >
                <div className="flex items-center gap-2">
                  <RouteIcon className="size-4 text-indigo-600" />
                  <span>Priority & Transformation Roadmaps</span>
                </div>
                <ArrowRight className="size-3 text-muted-foreground" />
              </Link>

              <Link
                to="/iira/audience-reports"
                className="flex items-center justify-between p-2.5 rounded-lg border border-border hover:border-indigo-600/50 hover:bg-indigo-50/40 dark:hover:bg-indigo-950/20 transition-all text-xs font-medium"
              >
                <div className="flex items-center gap-2">
                  <FileText className="size-4 text-indigo-600" />
                  <span>18-Section PDF Report & Gates</span>
                </div>
                <ArrowRight className="size-3 text-muted-foreground" />
              </Link>
            </div>
          </Panel>

          <Panel>
            <PanelHeader eyebrow="Methodology" title="IIRA v3.0 Master Standard" />
            <div className="p-4 text-xs text-muted-foreground space-y-2 leading-relaxed">
              <p>
                <strong>Scoring Formula:</strong> 45% Mechanism, 30% Implementation, 25% Outcome.
              </p>
              <p>
                <strong>Approved N/A Rule:</strong> 60% Mechanism, 40% Implementation.
              </p>
              <p>
                <strong>Maturity Anchors:</strong> M0 Ad Hoc, M1 Emerging, M2 Established, M3 Scaled, M4 Ecosystem Transformation.
              </p>
            </div>
          </Panel>
        </div>
      </div>
    </PageContainer>
  );
}
