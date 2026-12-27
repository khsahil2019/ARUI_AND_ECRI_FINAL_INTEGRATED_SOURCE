import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Download } from "lucide-react";
import { PageContainer, PagePending } from "@/components/ari/workspace-shell";
import { PageHeader } from "@/components/ari/page-header";
import { EvidenceCard } from "@/components/ari/evidence-card";
import { Panel } from "@/components/ari/panel";
import { StatusBadge } from "@/components/ari/status-badge";
import { Chip } from "@/components/ari/insight-card";
import { Button } from "@/components/ui/button";
import { getApi } from "@/api/client";
import type { EvidenceLevel } from "@/api/types";
import { queries, useReviewEvidence } from "@/api/hooks";

export const Route = createFileRoute("/assessor/$id/evidence")({
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(queries.evidenceReview(params.id)).then(() => undefined),
  pendingComponent: () => <PagePending />,
  head: () => ({
    meta: [
      { title: "Evidence review — ARII Assessor" },
      {
        name: "description",
        content:
          "Review submitted evidence, record evidence level (E0–E4), authenticity checks and metric linkage.",
      },
      { property: "og:title", content: "Evidence review — ARII Assessor" },
      { property: "og:description", content: "Assessor evidence review." },
    ],
  }),
  component: EvidenceReview,
});

const levelLabel: Record<EvidenceLevel, string> = {
  E0: "E0 · Claim / Unverified",
  E1: "E1 · Institutional artifact / Policy",
  E2: "E2 · Operational evidence",
  E3: "E3 · Outcome / Performance evidence",
  E4: "E4 · Independent corroboration",
};

interface ReviewDraft {
  level: EvidenceLevel;
  authenticityStatus: string;
  temporalValidityStatus: string;
  comments: string;
}

function EvidenceReview() {
  const { id } = Route.useParams();
  const { data: items } = useSuspenseQuery(queries.evidenceReview(id));
  const reviewEvidence = useReviewEvidence(id);

  const [drafts, setDrafts] = useState<Record<string, ReviewDraft>>({});
  const [savedIds, setSavedIds] = useState<Record<string, string>>({});
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const getDraft = (
    evId: string,
    currentLevel: EvidenceLevel | null,
    auth: string,
    temporal: string | undefined,
    finding: string,
  ): ReviewDraft =>
    drafts[evId] ?? {
      level: currentLevel || "E1",
      authenticityStatus: auth || "pending",
      temporalValidityStatus: temporal || "valid",
      comments: finding || "",
    };

  const handleSave = async (evId: string, draft: ReviewDraft) => {
    setErrorMsg(null);
    try {
      await reviewEvidence.mutateAsync({
        evidenceId: evId,
        input: {
          level: draft.level,
          authenticityStatus: draft.authenticityStatus,
          temporalValidityStatus: draft.temporalValidityStatus,
          comments: draft.comments,
        },
      });
      setSavedIds((prev) => ({
        ...prev,
        [evId]: `${draft.level} · ${draft.authenticityStatus} · ${draft.temporalValidityStatus}`,
      }));
    } catch (err: any) {
      setErrorMsg(err?.message || "Failed to save evidence review.");
    }
  };

  const handleDownload = async (evId: string, fileName?: string) => {
    setDownloadingId(evId);
    setErrorMsg(null);
    try {
      const blob = await getApi().downloadEvidenceFile(id, evId);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName || `evidence-${evId}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err: any) {
      setErrorMsg(err?.message || "Could not download evidence file.");
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <PageContainer width="wide">
      <PageHeader
        eyebrow="Evidence review"
        title="Submitted evidence"
        lede="Assign verified evidence levels (E0–E4), check authenticity and temporal validity, and record assessor findings. Verified levels feed the Evidence Guard ceiling on capability scoring."
      />

      {errorMsg && (
        <div
          role="alert"
          className="mt-4 rounded-md border border-rose/30 bg-rose-soft/30 px-4 py-2.5 text-xs text-rose"
        >
          {errorMsg}
        </div>
      )}

      <div className="mt-8 space-y-5">
        {items.map(
          ({
            evidence,
            evidenceLevel,
            authenticityCheck,
            temporalValidity,
            assessorFinding,
            linkedMetricIds,
          }) => {
            const draft = getDraft(
              evidence.id,
              evidenceLevel,
              authenticityCheck,
              temporalValidity,
              assessorFinding,
            );
            const authTone =
              authenticityCheck === "verified" || authenticityCheck === "passed"
                ? "teal"
                : authenticityCheck === "failed" || authenticityCheck === "flagged"
                  ? "rose"
                  : "neutral";

            return (
              <Panel key={evidence.id} className="p-0" data-evidence-id={evidence.id}>
                <EvidenceCard
                  item={evidence}
                  className="rounded-b-none border-0 border-b shadow-none"
                  actions={
                    evidence.kind === "document" && (evidence.fileName || (evidence as any).filename) ? (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          handleDownload(
                            evidence.id,
                            evidence.fileName || (evidence as any).filename,
                          )
                        }
                        disabled={downloadingId === evidence.id}
                        className="h-7 text-xs"
                      >
                        <Download className="mr-1.5 size-3.5" />
                        {downloadingId === evidence.id ? "Downloading…" : "Download"}
                      </Button>
                    ) : undefined
                  }
                />

                <div className="grid gap-5 px-5 py-4 md:grid-cols-3">
                  <div>
                    <p className="eyebrow">Current level</p>
                    <p className="mt-1.5 text-sm font-medium text-foreground">
                      {evidenceLevel ? (
                        levelLabel[evidenceLevel]
                      ) : (
                        <span className="text-muted-foreground">Not yet assigned</span>
                      )}
                    </p>
                  </div>
                  <div>
                    <p className="eyebrow">Authenticity &amp; currency</p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2">
                      <StatusBadge tone={authTone} dot>
                        {authenticityCheck}
                      </StatusBadge>
                      <StatusBadge tone={temporalValidity === "expired" || temporalValidity === "invalid" ? "amber" : "neutral"}>
                        {temporalValidity || "valid"}
                      </StatusBadge>
                    </div>
                  </div>
                  <div>
                    <p className="eyebrow">Linked metrics</p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {linkedMetricIds.map((m) => (
                        <Chip key={m} tone="navy">
                          {m}
                        </Chip>
                      ))}
                      {linkedMetricIds.length === 0 && (
                        <span className="text-xs text-muted-foreground">
                          Construct-specific mapping pending
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Interactive Assessor Review Form */}
                <div className="border-t border-border bg-ivory-deep/35 px-5 py-4">
                  <p className="eyebrow text-muted-foreground">Assessor Adjudication &amp; Evidence Guard Level</p>
                  <div className="mt-3 grid gap-3 sm:grid-cols-3">
                    <label className="space-y-1 text-xs">
                      <span className="block font-medium text-foreground">Evidence Level</span>
                      <select
                        aria-label={`Evidence level for ${evidence.title}`}
                        value={draft.level}
                        onChange={(e) =>
                          setDrafts((prev) => ({
                            ...prev,
                            [evidence.id]: { ...draft, level: e.target.value as EvidenceLevel },
                          }))
                        }
                        className="w-full rounded border border-border bg-background px-2.5 py-1.5 text-xs text-foreground"
                      >
                        <option value="E0">E0 · Claim / Unverified</option>
                        <option value="E1">E1 · Institutional Policy</option>
                        <option value="E2">E2 · Operational Practice</option>
                        <option value="E3">E3 · Outcome / Performance</option>
                        <option value="E4">E4 · Independent Corroboration</option>
                      </select>
                    </label>

                    <label className="space-y-1 text-xs">
                      <span className="block font-medium text-foreground">Authenticity Check</span>
                      <select
                        aria-label={`Authenticity check for ${evidence.title}`}
                        value={draft.authenticityStatus}
                        onChange={(e) =>
                          setDrafts((prev) => ({
                            ...prev,
                            [evidence.id]: { ...draft, authenticityStatus: e.target.value },
                          }))
                        }
                        className="w-full rounded border border-border bg-background px-2.5 py-1.5 text-xs text-foreground"
                      >
                        <option value="pending">pending</option>
                        <option value="verified">verified</option>
                        <option value="passed">passed</option>
                        <option value="flagged">flagged</option>
                        <option value="failed">failed</option>
                      </select>
                    </label>

                    <label className="space-y-1 text-xs">
                      <span className="block font-medium text-foreground">Temporal Validity</span>
                      <select
                        aria-label={`Temporal validity for ${evidence.title}`}
                        value={draft.temporalValidityStatus}
                        onChange={(e) =>
                          setDrafts((prev) => ({
                            ...prev,
                            [evidence.id]: { ...draft, temporalValidityStatus: e.target.value },
                          }))
                        }
                        className="w-full rounded border border-border bg-background px-2.5 py-1.5 text-xs text-foreground"
                      >
                        <option value="valid">valid</option>
                        <option value="current">current</option>
                        <option value="expired">expired</option>
                        <option value="invalid">invalid</option>
                      </select>
                    </label>
                  </div>

                  <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-end">
                    <label className="flex-1 space-y-1 text-xs">
                      <span className="block font-medium text-foreground">Assessor Verification Finding</span>
                      <textarea
                        rows={2}
                        aria-label={`Assessor finding for ${evidence.title}`}
                        placeholder="Record authenticity verification, scope coverage, and evidence guard observations…"
                        value={draft.comments}
                        onChange={(e) =>
                          setDrafts((prev) => ({
                            ...prev,
                            [evidence.id]: { ...draft, comments: e.target.value },
                          }))
                        }
                        className="w-full rounded border border-border bg-background px-2.5 py-1.5 text-xs text-foreground"
                      />
                    </label>
                    <div className="flex items-center gap-2">
                      {savedIds[evidence.id] && (
                        <span
                          data-testid="evidence-review-saved"
                          className="rounded border border-teal/30 bg-teal-soft/30 px-2 py-1 text-[11px] font-medium text-teal"
                        >
                          Saved ({savedIds[evidence.id]})
                        </span>
                      )}
                      <Button
                        size="sm"
                        onClick={() => handleSave(evidence.id, draft)}
                        disabled={reviewEvidence.isPending}
                        className="h-8 text-xs"
                      >
                        Save review
                      </Button>
                    </div>
                  </div>
                </div>
              </Panel>
            );
          },
        )}
        {items.length === 0 && (
          <p className="rounded-lg border border-dashed border-input px-6 py-10 text-center text-sm text-muted-foreground">
            No evidence submitted yet.
          </p>
        )}
      </div>
    </PageContainer>
  );
}
