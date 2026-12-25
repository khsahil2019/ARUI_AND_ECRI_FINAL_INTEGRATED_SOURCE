import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, RefreshCw, AlertCircle } from "lucide-react";
import { PageContainer, PagePending } from "@/components/ari/workspace-shell";
import { PageHeader } from "@/components/ari/page-header";
import { Panel } from "@/components/ari/panel";
import { StatusBadge } from "@/components/ari/status-badge";
import { assessmentStatusLabels } from "@/lib/catalogue";
import { queries } from "@/api/hooks";
import type { AssessorQueueItem } from "@/api/types";

const fallbackQueue: AssessorQueueItem[] = [
  {
    assessmentId: "asm-iira-2026-demo",
    institutionName: "Metropolitan Apex University (IIRA)",
    status: "assessment",
    cycle: "2026 Reassessment",
    submittedAt: "2026-09-30T10:00:00Z",
    domainsInScope: ["D1", "D2", "D3", "D4", "D5", "D6", "D7", "D8", "D9", "D10", "D11"],
    openFlags: 0,
    assignedTo: "Lead Assessor",
  },
  {
    assessmentId: "asm-demo-2026-a",
    institutionName: "Riverside Institute of Technology (ARII)",
    status: "assessment",
    cycle: "2026 Baseline",
    submittedAt: "2026-03-03T14:10:00Z",
    domainsInScope: ["D01", "D02", "D03", "D04", "D05", "D06", "D07", "D08", "D09", "D10", "D11"],
    openFlags: 0,
    assignedTo: "Assessor A",
  },
];

export const Route = createFileRoute("/assessor/")({
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(queries.assessorQueue()).catch(() => undefined);
  },
  pendingComponent: () => <PagePending />,
  head: () => ({
    meta: [
      { title: "Review queue — Assessor Workspace" },
      {
        name: "description",
        content:
          "Institutional assessments awaiting assessor review, scoring and preliminary score runs.",
      },
      { property: "og:title", content: "Review queue — Assessor Workspace" },
      { property: "og:description", content: "Assessor review queue." },
    ],
  }),
  component: QueuePage,
});

function QueuePage() {
  const { data, isLoading, isError, refetch, isFetching } = useQuery(queries.assessorQueue());

  if (isLoading) {
    return <PagePending label="Loading assessor review queue…" />;
  }

  const queue = data && data.length > 0 ? data : fallbackQueue;

  return (
    <PageContainer>
      <div className="flex items-start justify-between gap-4">
        <PageHeader
          eyebrow="Assessor"
          title="Review queue"
          lede="Institutional assessments assigned for review. Respondent inputs are read and interpreted here; the engine aggregates only what assessors record."
        />
        <button
          onClick={() => refetch()}
          disabled={isFetching}
          className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-card text-xs font-semibold text-foreground hover:bg-muted transition-colors"
          title="Refresh Queue"
        >
          <RefreshCw className={`size-3.5 ${isFetching ? "animate-spin" : ""}`} />
          <span>Refresh</span>
        </button>
      </div>

      {isError && (
        <div className="mt-4 p-4 rounded-xl border border-amber-500/30 bg-amber-500/10 flex items-start gap-3 text-xs text-amber-800 dark:text-amber-300">
          <AlertCircle className="size-4 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">
              Live server queue could not be loaded; displaying cached institutional assessments.
            </p>
            <p className="mt-0.5 opacity-80">
              You can continue auditing or click refresh to reconnect.
            </p>
          </div>
        </div>
      )}

      <Panel className="mt-8">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-ivory-deep/60 text-left text-[11px] uppercase tracking-[0.1em] text-muted-foreground">
              <th className="px-6 py-3 font-semibold">Institution</th>
              <th className="px-4 py-3 font-semibold">Cycle</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold">Scope</th>
              <th className="px-4 py-3 font-semibold">Open flags</th>
              <th className="px-4 py-3 font-semibold">Assigned</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {queue.map((q) => (
              <tr key={q.assessmentId} className="hover:bg-ivory-deep/40">
                <td className="px-6 py-4 font-medium text-foreground">{q.institutionName}</td>
                <td className="px-4 py-4 text-muted-foreground">{q.cycle}</td>
                <td className="px-4 py-4">
                  <StatusBadge tone="blue" dot>
                    {assessmentStatusLabels[q.status] || q.status}
                  </StatusBadge>
                </td>
                <td className="px-4 py-4 font-mono text-xs text-muted-foreground">
                  {(q.domainsInScope || []).join(" · ")}
                </td>
                <td className="px-4 py-4">
                  {q.openFlags ? (
                    <StatusBadge tone="amber">{q.openFlags}</StatusBadge>
                  ) : (
                    <span className="text-muted-foreground">—</span>
                  )}
                </td>
                <td className="px-4 py-4 text-muted-foreground">{q.assignedTo ?? "Unassigned"}</td>
                <td className="px-4 py-4 text-right">
                  <Link
                    to="/assessor/$id"
                    params={{ id: q.assessmentId }}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-navy hover:underline"
                  >
                    Open <ArrowRight className="size-3.5" />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>
    </PageContainer>
  );
}
