import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { PageContainer, PagePending } from "@/components/ari/workspace-shell";
import { PageHeader } from "@/components/ari/page-header";
import { Panel, PanelHeader } from "@/components/ari/panel";
import { Button } from "@/components/ui/button";
import { queries } from "@/api/hooks";
import { Compass, ArrowRight, ShieldCheck, FileSpreadsheet, Lock } from "lucide-react";

export const Route = createFileRoute("/arui/orientation")({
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
      { title: "IAR Index Orientation — How to Complete Your Assessment" },
      {
        name: "description",
        content: "Overview of ARUI assessment methodology, confidentiality, and data handling.",
      },
    ],
  }),
  component: AruiOrientationPage,
});

function AruiOrientationPage() {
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
        eyebrow="IAR Index Orientation"
        title="How to complete and interpret your assessment"
        lede="This guided orientation explains what each question is asking, what evidence can demonstrate a capability, how maturity and evidence confidence differ, and how the results become a practical transformation roadmap."
      />

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <Panel className="p-5"><h3 className="font-semibold">What is being assessed?</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">The institution’s current capabilities and how consistently they operate. Answer for current practice, not only what is planned or written in policy.</p></Panel>
        <Panel className="p-5"><h3 className="font-semibold">What evidence should I submit?</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">Use the guidance on each evidence request. It should explain the record needed, why it matters, relevant dates and scope, acceptable examples and what to do if it is unavailable.</p></Panel>
        <Panel className="p-5"><h3 className="font-semibold">What happens after assessment?</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">You receive a diagnosis and prioritised transformation plan. Improvement is reviewed quarterly against a frozen baseline; a document upload alone does not prove capability has improved.</p></Panel>
      </div>
      <div className="mt-10 grid gap-6 md:grid-cols-3">
        <Panel className="p-6">
          <ShieldCheck className="size-6 text-navy mb-3" />
          <h3 className="text-base font-semibold text-foreground">11 Assessed Domains</h3>
          <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
            Covers governance, human capability, student agency, compute infrastructure, and
            research integrity.
          </p>
        </Panel>

        <Panel className="p-6">
          <FileSpreadsheet className="size-6 text-navy mb-3" />
          <h3 className="text-base font-semibold text-foreground">Calibrated Maturity (0–5)</h3>
          <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
            Evaluates capability against contextual baselines calibrated to your institution's
            profile.
          </p>
        </Panel>

        <Panel className="p-6">
          <Lock className="size-6 text-navy mb-3" />
          <h3 className="text-base font-semibold text-foreground">Strict Confidentiality</h3>
          <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
            Institutional responses remain private and confidential until independently verified.
          </p>
        </Panel>
      </div>

      <div className="mt-10 flex justify-end">
        <Button asChild className="bg-navy text-white hover:bg-navy-deep">
          <Link to="/arui/assessment">
            Enter 11 Domains Assessment <ArrowRight className="ml-2 size-4" />
          </Link>
        </Button>
      </div>
    </PageContainer>
  );
}
