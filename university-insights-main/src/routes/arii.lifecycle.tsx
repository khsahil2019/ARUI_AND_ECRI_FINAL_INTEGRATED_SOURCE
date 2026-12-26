import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import {
  Bell,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  GitBranch,
  Send,
  ShieldAlert,
} from "lucide-react";
import { PageContainer, PagePending } from "@/components/ari/workspace-shell";
import { PageHeader } from "@/components/ari/page-header";
import { Panel, PanelHeader } from "@/components/ari/panel";
import { StatusBadge } from "@/components/ari/status-badge";
import { Button } from "@/components/ui/button";
import {
  queries,
  useMarkNotificationRead,
  useRespondAdaptiveProbe,
  useSubmitAssessment,
} from "@/api/hooks";
import { cn } from "@/lib/utils";
import type { AriiAdaptiveProbe, Session } from "@/api/types";
import { canFetchInstitutionalNotifications } from "@/lib/role-routing";

export const Route = createFileRoute("/arii/lifecycle")({
  pendingComponent: () => <PagePending />,
  head: () => ({
    meta: [
      { title: "Lifecycle & Adaptive Probes — ARII" },
      {
        name: "description",
        content:
          "Manage your ARII assessment schedule, quarterly/annual continuity windows, notifications inbox, and P0-11 targeted adaptive probes.",
      },
    ],
  }),
  component: AriiLifecyclePage,
});

const CYCLE_TONES: Record<string, "teal" | "blue" | "amber" | "rose" | "neutral"> = {
  COMPLETED: "teal",
  OPEN: "blue",
  IN_PROGRESS: "blue",
  REMINDER_SENT: "amber",
  SUBMITTED: "blue",
  UNDER_REVIEW: "amber",
  OVERDUE: "rose",
  SCHEDULED: "neutral",
  CANCELLED: "neutral",
};

function AriiLifecyclePage() {
  const ctx = Route.useRouteContext();
  const session = (ctx as any)?.session as Session | undefined;
  const assessmentId = (ctx as any)?.assessmentId as string | undefined;
  const qc = useQueryClient();

  const cyclesQuery = useQuery({
    ...queries.ariiCycles(assessmentId),
    enabled: Boolean(assessmentId),
  });
  const notificationsQuery = useQuery({
    ...queries.ariiNotifications(),
    enabled: canFetchInstitutionalNotifications("arii", session),
  });
  const probesQuery = useQuery({
    ...queries.adaptiveProbes(assessmentId || ""),
    enabled: Boolean(assessmentId),
  });

  const markRead = useMarkNotificationRead();
  const submitAssessment = useSubmitAssessment(assessmentId || "");
  const respondProbe = useRespondAdaptiveProbe(assessmentId || "");

  const [probeResponses, setProbeResponses] = useState<Record<string, { answer: string; evidenceRef: string }>>({});
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const cycles = cyclesQuery.data?.cycles ?? [];
  const notifications = notificationsQuery.data?.notifications ?? [];
  const unreadCount = notificationsQuery.data?.unreadCount ?? 0;
  const probes = probesQuery.data?.probes ?? [];
  const openCycles = cycles.filter((c) => ["OPEN", "IN_PROGRESS", "REMINDER_SENT", "OVERDUE"].includes(c.status));
  const activeCycle = openCycles[0] ?? cycles[cycles.length - 1] ?? null;

  const handleSubmitForReview = async () => {
    if (!assessmentId) return;
    setStatusMessage(null);
    try {
      const res = await submitAssessment.mutateAsync(activeCycle?.id);
      setStatusMessage(
        res.awaitingAssessorApproval
          ? "Assessment submitted for authoritative assessor verification. Your baseline and cycle scores remain provisional until approved by the assessor team."
          : "Assessment submitted for review.",
      );
    } catch (err: any) {
      setStatusMessage(err?.message || "Could not submit assessment.");
    }
  };

  const handleSaveProbe = async (probe: AriiAdaptiveProbe) => {
    const draft = probeResponses[probe.id] || { answer: "", evidenceRef: "" };
    if (!draft.answer.trim()) return;
    await respondProbe.mutateAsync({
      probeId: probe.id,
      responseJson: { answer: draft.answer.trim(), submittedFrom: "lifecycle_workspace" },
      evidenceRefs: draft.evidenceRef ? [draft.evidenceRef.trim()] : [],
    });
    await qc.invalidateQueries({ queryKey: ["arii", assessmentId, "adaptive-probes"] });
  };

  return (
    <PageContainer width="wide">
      <PageHeader
        eyebrow="ARII Longitudinal Lifecycle · P0-10 & P0-11"
        title="Assessment Cycles, Notifications & Adaptive Probes"
        lede="Track baseline acceptance, quarterly follow-up windows (Q1–Q4), annual continuity renewal, in-app alerts, and triggered P0-11 metric probes. The 63-question core baseline never silently inflates."
        actions={
          <div className="flex flex-wrap gap-2">
            <Button
              onClick={handleSubmitForReview}
              disabled={!assessmentId || submitAssessment.isPending}
              className="bg-navy text-white hover:bg-navy-deep"
            >
              <Send className="mr-1.5 size-4" />
              {submitAssessment.isPending ? "Submitting…" : "Submit for Assessor Verification"}
            </Button>
          </div>
        }
      />

      {statusMessage && (
        <div role="status" className="mt-6 rounded-lg border border-teal/40 bg-teal-soft/30 px-4 py-3 text-sm text-foreground">
          {statusMessage}
        </div>
      )}

      {/* Cycle Stepper */}
      <section className="mt-8">
        <Panel>
          <PanelHeader
            eyebrow="P0-10 Continuity Stepper"
            title="Scheduled Assessment Lifecycle"
            aside={
              <Link to={"/arii/transformation" as any} className="text-xs font-medium text-teal hover:underline">
                View P0-9 Roadmap & Year-on-Year Continuity →
              </Link>
            }
          />
          <div className="p-6">
            {cycles.length === 0 ? (
              <div className="rounded-lg border border-dashed border-border p-5 text-sm text-muted-foreground">
                <p className="font-medium text-foreground">No accepted baseline cycle yet.</p>
                <p className="mt-1">
                  Saving responses or clicking &ldquo;Submit for Assessor Verification&rdquo; does not
                  mark a baseline as accepted. Once an accredited Assessor or Lead Auditor formally
                  approves the baseline, Baseline (Cycle 0) is locked and Q1 opens automatically at +90
                  days (with a T-15 day reminder).
                </p>
              </div>
            ) : (
              <div className="grid gap-3 md:grid-cols-3 lg:grid-cols-6">
                {cycles.map((c) => (
                  <div
                    key={c.id}
                    className={cn(
                      "rounded-lg border p-3.5 text-xs",
                      c.status === "COMPLETED"
                        ? "border-teal/40 bg-teal-soft/15"
                        : ["OPEN", "IN_PROGRESS"].includes(c.status)
                          ? "border-navy bg-navy/[0.04]"
                          : c.status === "OVERDUE"
                            ? "border-rose/40 bg-rose-soft/20"
                            : "border-border bg-card",
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-bold text-foreground">
                        #{c.cycle_number} · {c.cycle_type}
                      </span>
                      <StatusBadge tone={CYCLE_TONES[c.status] ?? "neutral"}>{c.status}</StatusBadge>
                    </div>
                    <dl className="mt-2.5 space-y-1 text-[11px] text-muted-foreground">
                      <div className="flex justify-between gap-2">
                        <dt>Reminder:</dt>
                        <dd className="font-mono">{String(c.reminder_date).slice(0, 10)}</dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt>Opens:</dt>
                        <dd className="font-mono">{new Date(c.window_opens_at).toLocaleDateString()}</dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt>Closes:</dt>
                        <dd className="font-mono">{new Date(c.window_closes_at).toLocaleDateString()}</dd>
                      </div>
                    </dl>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Panel>
      </section>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {/* Notifications Inbox */}
        <Panel>
          <PanelHeader
            eyebrow={`Inbox · ${unreadCount} Unread`}
            title="In-App Lifecycle Notifications"
            aside={<Bell className="size-4 text-teal" />}
          />
          <div className="divide-y divide-border max-h-[30rem] overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="p-6 text-sm text-muted-foreground">
                No notifications queued yet. Automated T-15 day reminders, window-open alerts,
                submission confirmations, and renewal notices will appear here.
              </div>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  className={cn(
                    "p-4 transition-colors",
                    n.read_at ? "opacity-75" : "bg-teal-soft/15",
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge
                          tone={
                            n.severity === "CRITICAL"
                              ? "rose"
                              : n.severity === "WARNING"
                                ? "amber"
                                : n.severity === "SUCCESS"
                                  ? "teal"
                                  : "blue"
                          }
                        >
                          {n.event_key}
                        </StatusBadge>
                        <span className="text-[11px] text-muted-foreground">
                          {new Date(n.created_at).toLocaleString()}
                        </span>
                      </div>
                      <h3 className="mt-1.5 text-sm font-semibold text-foreground">{n.title}</h3>
                      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{n.body}</p>
                    </div>
                    {!n.read_at && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => markRead.mutate(n.id)}
                        disabled={markRead.isPending}
                        className="shrink-0 text-xs"
                      >
                        <CheckCircle2 className="mr-1 size-3.5" /> Mark read
                      </Button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </Panel>

        {/* P0-11 Adaptive Probes */}
        <Panel>
          <PanelHeader
            eyebrow={`Baseline: ${probesQuery.data?.baselineQuestionCount ?? 63}Q Standard · Adaptive Probes: ${probes.length}`}
            title="P0-11 Triggered Adaptive Probes"
            aside={<GitBranch className="size-4 text-orange" />}
          />
          <div className="divide-y divide-border max-h-[30rem] overflow-y-auto">
            {probes.length === 0 ? (
              <div className="p-6 text-sm text-muted-foreground">
                No adaptive probes currently triggered. Probes fire only when evidence is weak or
                expired, cross-domain contradictions occur, safeguard risks activate, a plateau rule
                triggers, or a completed roadmap milestone requires operational verification.
              </div>
            ) : (
              probes.map((probe) => {
                const draft = probeResponses[probe.id] || {
                  answer: String((probe.response_json as any)?.answer || ""),
                  evidenceRef: (probe.evidence_refs || [])[0] || "",
                };
                return (
                  <div key={probe.id} className="space-y-2.5 p-4 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono font-bold text-navy">{probe.metric_code}</span>
                        <StatusBadge
                          tone={
                            probe.priority === "CRITICAL"
                              ? "rose"
                              : probe.priority === "HIGH"
                                ? "amber"
                                : "blue"
                          }
                        >
                          {probe.trigger_type}
                        </StatusBadge>
                        <StatusBadge tone={probe.status === "VERIFIED" || probe.status === "RESOLVED" ? "teal" : "neutral"}>
                          {probe.status}
                        </StatusBadge>
                      </div>
                      <span className="text-[11px] text-muted-foreground">{probe.metricName}</span>
                    </div>
                    <p className="text-[11px] text-amber-800 bg-amber-50/70 border border-amber-200 rounded px-2.5 py-1.5">
                      Trigger: {probe.trigger_reason}
                    </p>
                    {probe.question && <p className="text-sm font-medium text-foreground">{probe.question}</p>}
                    {probe.evidenceRequest && (
                      <p className="text-[11px] text-muted-foreground">
                        Evidence requested: {probe.evidenceRequest}
                      </p>
                    )}
                    <div className="grid gap-2 pt-1 sm:grid-cols-2">
                      <input
                        type="text"
                        placeholder="Operational update / response…"
                        value={draft.answer}
                        onChange={(e) =>
                          setProbeResponses((prev) => ({
                            ...prev,
                            [probe.id]: { ...draft, answer: e.target.value },
                          }))
                        }
                        className="rounded border border-border bg-background px-2.5 py-1.5 text-xs"
                      />
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Evidence ref / URL"
                          value={draft.evidenceRef}
                          onChange={(e) =>
                            setProbeResponses((prev) => ({
                              ...prev,
                              [probe.id]: { ...draft, evidenceRef: e.target.value },
                            }))
                          }
                          className="flex-1 rounded border border-border bg-background px-2.5 py-1.5 text-xs"
                        />
                        <Button
                          size="sm"
                          onClick={() => handleSaveProbe(probe)}
                          disabled={respondProbe.isPending || !draft.answer.trim()}
                          className="h-8 text-xs"
                        >
                          Submit
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </Panel>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-lg border border-border bg-ivory-deep/40 px-5 py-4 text-xs text-muted-foreground">
        <div className="flex items-center gap-2">
          <ShieldAlert className="size-4 text-navy" />
          <span>
            Authoritative baseline approval and cycle completion require Assessor or Lead Auditor sign-off.
          </span>
        </div>
        <div className="flex items-center gap-3">
          <Link to={"/arii/overview" as any} className="font-medium text-navy hover:underline">
            <ClipboardCheck className="mr-1 inline size-3.5" /> Overview
          </Link>
          <Link to={"/arii/transformation" as any} className="font-medium text-teal hover:underline">
            <CalendarClock className="mr-1 inline size-3.5" /> Continuity & P0-9 Roadmap
          </Link>
        </div>
      </div>
    </PageContainer>
  );
}
