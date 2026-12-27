import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ArrowRight, CheckCircle2, RotateCcw, ShieldAlert } from "lucide-react";
import { PageContainer } from "@/components/ari/workspace-shell";
import { PageHeader } from "@/components/ari/page-header";
import { DefinitionList, Panel, PanelHeader } from "@/components/ari/panel";
import { StatusBadge } from "@/components/ari/status-badge";
import { StatTile } from "@/components/ari/domain-viz";
import { Button } from "@/components/ui/button";
import { assessmentStatusLabels } from "@/lib/catalogue";
import {
  queries,
  useApproveBaseline,
  useReturnAssessment,
  useSaveSafeguardGate,
} from "@/api/hooks";
import { getApi } from "@/api/client";

export const Route = createFileRoute("/assessor/$id/")({
  head: () => ({
    meta: [
      { title: "Assessment overview — ARII Assessor" },
      {
        name: "description",
        content:
          "Profile summary, applicability decisions, critical safeguard gates and authoritative baseline acceptance.",
      },
    ],
  }),
  component: AssessorOverview,
});

function AssessorOverview() {
  const { id } = Route.useParams();
  const { data: a } = useSuspenseQuery(queries.assessorAssessment(id));
  const gatesQuery = useQuery(queries.safeguardGates(id));
  const probesQuery = useQuery(queries.adaptiveProbes(id));

  const approve = useApproveBaseline(id);
  const returnAssessment = useReturnAssessment(id);
  const saveGate = useSaveSafeguardGate(id);

  const [adjudicationSummary, setAdjudicationSummary] = useState("");
  const [returnReason, setReturnReason] = useState("");
  const [actionMsg, setActionMsg] = useState<string | null>(null);
  const [savedGateIds, setSavedGateIds] = useState<Record<string, boolean>>({});
  const [gateDrafts, setGateDrafts] = useState<Record<string, { result: string; naRationale: string; naApproved: boolean; disclosureText: string }>>({});

  const c = a?.counts || {
    responses: 0,
    notSure: 0,
    naRequested: 0,
    evidence: 0,
    metricsScored: 0,
    metricsTotal: 143,
    openFlags: 0,
  };

  if (!a) {
    return (
      <PageContainer width="wide">
        <p className="py-8 text-sm text-muted-foreground">Assessment could not be loaded.</p>
      </PageContainer>
    );
  }

  const gates = gatesQuery.data?.gates ?? [];
  const probes = probesQuery.data?.probes ?? [];

  const handleApproveBaseline = async () => {
    setActionMsg(null);
    try {
      const res = await approve.mutateAsync({
        adjudicationSummary: adjudicationSummary.trim() || "Authoritative assessor acceptance.",
      });
      setActionMsg(
        `Authoritative sign-off completed. Score Run ${res.scoreRunId} locked and lifecycle scheduled.`,
      );
    } catch (err: any) {
      setActionMsg(err?.message || "Failed to approve baseline.");
    }
  };

  const handleReturn = async () => {
    if (!returnReason.trim()) return;
    setActionMsg(null);
    try {
      await returnAssessment.mutateAsync(returnReason.trim());
      setActionMsg("Assessment returned to institution for clarification.");
      setReturnReason("");
    } catch (err: any) {
      setActionMsg(err?.message || "Failed to return assessment.");
    }
  };

  const handleSaveGate = async (gateId: string) => {
    const existingGate = (gatesQuery.data?.gates ?? []).find((x) => x.gateId === gateId);
    const draft =
      gateDrafts[gateId] ??
      (existingGate
        ? {
            result: existingGate.result,
            naRationale: existingGate.naRationale || "",
            naApproved: Boolean(existingGate.naApproved),
            disclosureText: existingGate.disclosureText || "",
          }
        : undefined);
    if (!draft) return;
    try {
      await saveGate.mutateAsync({
        gateId,
        result: draft.result,
        naRationale: draft.naRationale || null,
        naApproved: draft.naApproved,
        disclosureText: draft.disclosureText || null,
      });
      setSavedGateIds((prev) => ({ ...prev, [gateId]: true }));
      setActionMsg(`Safeguard gate ${gateId} updated (${draft.result}).`);
    } catch (err: any) {
      setActionMsg(err?.message || `Could not save ${gateId}.`);
    }
  };

  return (
    <PageContainer width="wide">
      <PageHeader
        eyebrow={`Assessment ${a.assessmentId}`}
        title={a.institutionName}
        lede={`Cycle ${a.cycle} · ${a.methodologyVersion}`}
        meta={
          <StatusBadge tone="blue" dot>
            {assessmentStatusLabels[a.status] || a.status}
          </StatusBadge>
        }
      />

      {actionMsg && (
        <div role="status" className="mt-6 rounded-lg border border-teal/40 bg-teal-soft/20 px-4 py-3 text-sm text-foreground">
          {actionMsg}
        </div>
      )}

      <section className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatTile
          label="Responses"
          value={c.responses}
          detail={`${c.notSure} not sure · ${c.naRequested} N/A requested`}
        />
        <StatTile label="Evidence items" value={c.evidence} detail="Submitted or verified artifacts" />
        <StatTile
          label="Metrics scored"
          value={`${c.metricsScored} / ${c.metricsTotal}`}
          detail="M / I / O recorded by assessor"
        />
        <StatTile
          label="Open flags"
          value={c.openFlags}
          detail="Engine and safeguard items to resolve"
        />
      </section>

      {/* Authoritative Approval & Return Controls */}
      <Panel className="mt-8 border-navy/25">
        <PanelHeader
          eyebrow="Authoritative Sign-Off & Adjudication Gate"
          title="Approve Baseline & Schedule Quarterly Lifecycle"
        />
        <div className="grid gap-6 p-6 lg:grid-cols-2">
          <div className="space-y-3">
            <label className="block text-xs font-medium text-foreground">
              Authoritative adjudication summary
              <textarea
                rows={2}
                value={adjudicationSummary}
                onChange={(e) => setAdjudicationSummary(e.target.value)}
                placeholder="Record verification basis, resolved contradictions, and baseline approval rationale…"
                className="mt-1 w-full rounded-md border border-border bg-background p-2.5 text-xs"
              />
            </label>
            <Button
              onClick={handleApproveBaseline}
              disabled={approve.isPending}
              className="bg-navy text-white hover:bg-navy-deep"
            >
              <CheckCircle2 className="mr-1.5 size-4" />
              {approve.isPending ? "Accepting Baseline…" : "Authoritatively Approve Baseline & Schedule Q1"}
            </Button>
          </div>
          <div className="space-y-3 border-t border-border pt-4 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
            <label className="block text-xs font-medium text-foreground">
              Return for clarification reason (blocks baseline lock)
              <textarea
                rows={2}
                value={returnReason}
                onChange={(e) => setReturnReason(e.target.value)}
                placeholder="Specify missing evidence or contradictions requiring institutional clarification…"
                className="mt-1 w-full rounded-md border border-border bg-background p-2.5 text-xs"
              />
            </label>
            <Button
              variant="outline"
              onClick={handleReturn}
              disabled={returnAssessment.isPending || !returnReason.trim()}
            >
              <RotateCcw className="mr-1.5 size-4" />
              Return to Institution
            </Button>
          </div>
        </div>
      </Panel>

      {/* Non-Compensable Critical Safeguard Gates */}
      <Panel className="mt-8">
        <PanelHeader
          eyebrow="Non-Compensable Critical Safeguard Gates (GATE-01..GATE-06)"
          title="Safeguard Gate Adjudication"
          aside={<ShieldAlert className="size-4 text-rose" />}
        />
        <div className="divide-y divide-border p-5">
          {gates.map((g) => {
            const draft = gateDrafts[g.gateId] || {
              result: g.result,
              naRationale: g.naRationale || "",
              naApproved: g.naApproved,
              disclosureText: g.disclosureText || "",
            };
            return (
              <div key={g.gateId} className="space-y-2 py-4 text-xs first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-mono font-bold text-navy">{g.gateId}</span> ·{" "}
                    <span className="font-semibold text-foreground">{g.safeguardName}</span>
                    <StatusBadge
                      tone={g.result === "PASS" ? "teal" : g.result === "FAIL" ? "rose" : g.result === "CONDITIONAL" ? "amber" : "neutral"}
                      className="ml-2"
                    >
                      {g.result}
                    </StatusBadge>
                  </div>
                  <span className="text-[11px] text-muted-foreground">{g.scoringAndReportingTreatment}</span>
                </div>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <select
                    aria-label={`Result for ${g.gateId}`}
                    value={draft.result}
                    onChange={(e) =>
                      setGateDrafts((prev) => ({ ...prev, [g.gateId]: { ...draft, result: e.target.value } }))
                    }
                    className="rounded border border-border bg-background px-2 py-1 text-xs"
                  >
                    <option value="PASS">PASS</option>
                    <option value="CONDITIONAL">CONDITIONAL</option>
                    <option value="FAIL">FAIL</option>
                    <option value="NOT_EVIDENCED">NOT_EVIDENCED</option>
                    <option value="NA_APPROVED">NA_APPROVED (Requires rationale & approval)</option>
                  </select>
                  {draft.result === "NA_APPROVED" && (
                    <>
                      <input
                        type="text"
                        placeholder="Mandatory N/A screening rationale"
                        value={draft.naRationale}
                        onChange={(e) =>
                          setGateDrafts((prev) => ({ ...prev, [g.gateId]: { ...draft, naRationale: e.target.value } }))
                        }
                        className="flex-1 min-w-48 rounded border border-border bg-background px-2 py-1 text-xs"
                      />
                      <label className="flex items-center gap-1 text-[11px]">
                        <input
                          type="checkbox"
                          checked={draft.naApproved}
                          onChange={(e) =>
                            setGateDrafts((prev) => ({ ...prev, [g.gateId]: { ...draft, naApproved: e.target.checked } }))
                          }
                        />
                        Reviewer N/A approved
                      </label>
                    </>
                  )}
                  <input
                    type="text"
                    placeholder="Disclosure note (optional)"
                    value={draft.disclosureText}
                    onChange={(e) =>
                      setGateDrafts((prev) => ({ ...prev, [g.gateId]: { ...draft, disclosureText: e.target.value } }))
                    }
                    className="flex-1 min-w-48 rounded border border-border bg-background px-2 py-1 text-xs"
                  />
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleSaveGate(g.gateId)}
                    disabled={saveGate.isPending}
                    className="h-7 text-xs"
                  >
                    {savedGateIds[g.gateId] ? "Save Gate ✓" : "Save Gate"}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </Panel>

      {/* P0-11 Triggered Probes Review */}
      {probes.length > 0 && (
        <Panel className="mt-8">
          <PanelHeader eyebrow="P0-11 Adaptive Probes" title={`Triggered Follow-Up Probes (${probes.length})`} />
          <div className="divide-y divide-border p-5 text-xs">
            {probes.map((p) => (
              <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                <div>
                  <span className="font-mono font-bold text-navy">{p.metric_code}</span> ·{" "}
                  <StatusBadge tone="amber">{p.trigger_type}</StatusBadge> ·{" "}
                  <StatusBadge tone="neutral">{p.status}</StatusBadge>
                  <p className="mt-1 text-muted-foreground">{p.trigger_reason}</p>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-7 text-xs"
                    onClick={() =>
                      getApi().verifyAdaptiveProbe(id, p.id, "VERIFIED", "Assessor verified probe response.").then(() => probesQuery.refetch())
                    }
                  >
                    Verify Probe
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Panel>
      )}

      <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Panel>
          <PanelHeader eyebrow="Institution profile" title="Context as declared by the institution" />
          <DefinitionList
            className="px-6"
            items={a.profileSummary.map((p) => ({ term: p.label, detail: p.value }))}
          />
        </Panel>
        <Panel>
          <PanelHeader eyebrow="Applicability" title="Domain applicability decisions" />
          <ul className="divide-y divide-border">
            {a.applicability.map((d) => (
              <li key={d.domainCode} className="flex items-start gap-4 px-6 py-3.5">
                <span className="w-9 font-mono text-[11px] text-muted-foreground">{d.domainCode}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm text-foreground">{d.domainName}</span>
                  <span className="block text-xs text-muted-foreground">{d.rationale}</span>
                </span>
                {d.applicable === null ? (
                  <StatusBadge tone="neutral">Pending</StatusBadge>
                ) : d.applicable ? (
                  <StatusBadge tone="teal">{d.accepted ? "Applicable" : "Applicable · unconfirmed"}</StatusBadge>
                ) : (
                  <StatusBadge tone="amber">N/A</StatusBadge>
                )}
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <Panel tone="muted" className="mt-8 px-6 py-5">
        <p className="eyebrow">Workflow</p>
        <ol className="mt-3 grid gap-3 text-sm text-muted-foreground md:grid-cols-5">
          {(
            [
              ["Responses", "/assessor/$id/responses"],
              ["Evidence", "/assessor/$id/evidence"],
              ["Metric scoring", "/assessor/$id/scoring"],
              ["Context", "/assessor/$id/context"],
              ["Score runs", "/assessor/$id/runs"],
            ] as const
          ).map(([label, to], i) => (
            <li key={to}>
              <Link to={to} params={{ id }} className="group flex items-center gap-2 text-foreground hover:underline">
                <span className="font-mono text-[11px] text-muted-foreground">{i + 1}</span>
                {label}
                <ArrowRight className="size-3.5 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
              </Link>
            </li>
          ))}
        </ol>
      </Panel>
    </PageContainer>
  );
}
