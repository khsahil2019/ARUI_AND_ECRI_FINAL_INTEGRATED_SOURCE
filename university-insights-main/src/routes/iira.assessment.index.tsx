import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Check, Network, SlidersHorizontal } from "lucide-react";
import { PageContainer, PagePending } from "@/components/ari/workspace-shell";
import { PageHeader } from "@/components/ari/page-header";
import { StatusBadge } from "@/components/ari/status-badge";
import { CoverageBar } from "@/components/ari/progress";
import { queries } from "@/api/hooks";
import { iiraDimensionNames, type IiraDimensionCode } from "@/lib/catalogue";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/iira/assessment/")({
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
      { title: "IIRA Dimensions — 11 Dimensions of Industry Integration" },
      {
        name: "description",
        content:
          "Work through the 11 assessed dimensions of industry foresight, strategy, curriculum co-design, WIL, and research commercialisation.",
      },
    ],
  }),
  component: IiraAssessmentHub,
});

function IiraAssessmentHub() {
  const ctx = Route.useRouteContext();
  const assessmentId = (ctx as any)?.assessmentId;
  const { data: status } = useQuery({
    ...queries.status(assessmentId || "", "iira"),
    enabled: !!assessmentId,
  });

  if (!status) {
    return <PagePending />;
  }

  const isRoleSubUser =
    ctx &&
    (String((ctx as any)?.session?.user?.role || "").toLowerCase() === "role_owner" ||
      String((ctx as any)?.session?.user?.role || "").toLowerCase() === "contributor");

  // If status.domains is available, use it; otherwise provide the 11 canonical IIRA dimensions
  const canonicalCodes: IiraDimensionCode[] = ["D1", "D2", "D3", "D4", "D5", "D6", "D7", "D8", "D9", "D10", "D11"];
  const domainRows = canonicalCodes
    .map((code) => {
      const matched = (status.domains || []).find((d) => d.code === code);
      return {
        code,
        name: iiraDimensionNames[code] || matched?.name || code,
        inScope: matched ? matched.inScope : true,
        state: matched ? matched.state : "in_progress",
        themesExplored: matched ? matched.themesExplored : 5,
        themesTotal: matched ? matched.themesTotal : 5,
      };
    })
    .filter((d) => (!isRoleSubUser ? true : d.inScope));

  return (
    <PageContainer>
      <PageHeader
        eyebrow="IIRA Benchmark · Assessment Matrix"
        title="The 11 Dimensions of Industry Integration"
        lede="Exhaustive institutional evaluation of industry foresight, enterprise strategy, experiential learning, faculty immersion, and technology exchange across 55 canonical metrics."
        meta={
          <StatusBadge tone="indigo">
            Coverage · 11 of 11 Dimensions In Scope (55 Canonical Metrics)
          </StatusBadge>
        }
      />

      <div className="mt-10 grid gap-4">
        {domainRows.map((d) => {
          const pct = d.themesTotal ? d.themesExplored / d.themesTotal : 1.0;
          return (
            <Link
              key={d.code}
              to="/iira/assessment/$domain"
              params={{ domain: d.code }}
              className="group grid gap-5 rounded-xl border border-border bg-card px-6 py-6 shadow-card transition-all hover:border-orange/60 md:grid-cols-[4rem_1fr_14rem_auto] md:items-center"
            >
              <span className="font-mono text-sm font-bold text-orange dark:text-[#f39a4b]">
                {d.code}
              </span>
              <span>
                <span className="block font-serif text-xl leading-snug text-foreground group-hover:text-orange transition-colors">
                  {d.name}
                </span>
                <span className="mt-1 block text-[13px] text-muted-foreground">
                  5 Canonical Metrics · Mechanism (45%), Implementation (30%), Outcome (25%)
                </span>
              </span>
              <span>
                <CoverageBar value={pct} tone="indigo" />
                <span className="mt-1.5 block text-[11px] text-muted-foreground">
                  {d.themesExplored} of {d.themesTotal} metrics evaluated
                </span>
              </span>
              <span className="inline-flex items-center gap-2 text-sm font-medium text-orange dark:text-[#f39a4b]">
                <Check className="size-4" /> Evaluate
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          );
        })}
      </div>
    </PageContainer>
  );
}
