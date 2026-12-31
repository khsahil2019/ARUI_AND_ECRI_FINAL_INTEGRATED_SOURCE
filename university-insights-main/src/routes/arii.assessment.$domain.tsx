import { useEffect, useState } from "react";
import { createFileRoute, Link, notFound, useNavigate, useParams } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, Check, CheckCircle2, GitBranch, AlertCircle } from "lucide-react";
import { PageContainer, PagePending } from "@/components/ari/workspace-shell";
import { RoleSubmissionBanner } from "@/components/ari/RoleSubmissionBanner";
import { QuestionCard } from "@/components/ari/question-card";
import { SignalProgress, SaveIndicator } from "@/components/ari/progress";
import { ResponseControls, ResponsePanel, type SaveInput } from "@/components/ari/response-controls";
import { StatusBadge } from "@/components/ari/status-badge";
import { Button } from "@/components/ui/button";
import { domainNames, inScopeDomains, type DomainCode, type ChoiceOption } from "@/lib/catalogue";
import { queries, useSaveResponse } from "@/api/hooks";
import type { PromptResponse } from "@/api/types";

function isDomain(v: string): v is DomainCode {
  return v in domainNames;
}

export const Route = createFileRoute("/arii/assessment/$domain")({
  ssr: false,
  validateSearch: (search: Record<string, unknown>): { p?: string; complete?: boolean } => ({
    ...(typeof search["p"] === "string" && search["p"].trim() ? { p: search["p"].trim() } : {}),
    ...(search["complete"] === true ||
    search["complete"] === "true" ||
    search["complete"] === "1" ||
    search["complete"] === 1
      ? { complete: true }
      : {}),
  }),
  beforeLoad: ({ params }) => {
    if (!isDomain(params.domain) || !inScopeDomains.includes(params.domain)) {
      throw notFound({ routeId: "/arii/assessment/$domain" });
    }
    return { domain: params.domain };
  },
  loaderDeps: ({ search }) => ({ p: search.p, complete: search.complete }),
  loader: async ({ context, deps }) => {
    const assessmentId = (context as any)?.assessmentId;
    const domain = (context as any)?.domain;
    if (assessmentId && domain) {
      await context.queryClient
        .ensureQueryData(
          deps.p
            ? queries.promptById(assessmentId, domain, deps.p)
            : queries.nextPrompt(assessmentId, domain, null),
        )
        .catch(() => undefined);
    }
  },
  pendingComponent: () => <PagePending />,
  notFoundComponent: AriiDomainNotFound,
  head: ({ params }) => {
    const name = isDomain(params.domain) ? domainNames[params.domain] : "Assessment";
    return {
      meta: [
        { title: `${params.domain} · ${name} — ARII Assessment` },
        { name: "description", content: `Assessment questions for ${name}.` },
      ],
    };
  },
  component: AruiDomainRunner,
});

function AriiDomainNotFound() {
  const params = useParams({ strict: false }) as { domain?: string };
  const requestedDomain = params.domain ? String(params.domain) : "unknown";

  return (
    <PageContainer className="flex min-h-[60vh] items-center justify-center">
      <div className="max-w-md rounded-2xl border border-border bg-card p-8 text-center shadow-sm">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
          HTTP 404 · Not Found
        </p>
        <h1 className="mt-2 font-serif text-5xl font-bold text-foreground">404</h1>
        <h2 className="mt-3 text-lg font-semibold text-foreground">Assessment domain not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Domain <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs">{requestedDomain}</code>{" "}
          is not part of the active ARII framework (D01–D11).
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            to="/arii/assessment"
            className="inline-flex items-center justify-center rounded-md bg-navy px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-navy-deep"
          >
            All ARII Domains
          </Link>
          <Link
            to="/arii/overview"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Return to Overview
          </Link>
        </div>
      </div>
    </PageContainer>
  );
}

function AruiDomainRunner() {
  const ctx = Route.useRouteContext();
  const assessmentId = (ctx as any)?.assessmentId as string | undefined;
  const domain = (ctx as any)?.domain as DomainCode;
  const { p, complete } = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });
  const qc = useQueryClient();
  const queryResult = useQuery({
    ...(p
      ? queries.promptById(assessmentId || "", domain, p)
      : queries.nextPrompt(assessmentId || "", domain, null)),
    enabled: !!assessmentId && !!domain,
  });
  const data = queryResult.data;
  const save = useSaveResponse(assessmentId || "");

  const [savedNotice, setSavedNotice] = useState<{
    promptId: string;
    state: PromptResponse["state"];
    time: string;
  } | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const activePromptId = data?.prompt?.id;

  // Keep the active prompt ID pinned in the URL (?p=<promptId>) so saving, refreshing,
  // and browser Back/Forward navigation preserve the exact question in view.
  useEffect(() => {
    if (
      !p &&
      !complete &&
      activePromptId &&
      data &&
      !queryResult.isFetching &&
      assessmentId
    ) {
      qc.setQueryData(queries.promptById(assessmentId, domain, activePromptId).queryKey, data);
      navigate({
        to: ".",
        params: { domain },
        search: { p: activePromptId },
        replace: true,
      });
    }
  }, [activePromptId, assessmentId, complete, data, domain, navigate, p, qc, queryResult.isFetching]);

  // Reset transient error banner when moving to another prompt
  useEffect(() => {
    setSaveError(null);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  }, [domain, activePromptId]);

  const priorId =
    data?.prompt?.presentation.kind === "matrix" &&
    data.prompt.presentation.rows.source === "prior_response"
      ? data.prompt.presentation.rows.promptId
      : null;
  const prior = useQuery({
    ...queries.promptById(assessmentId || "", domain, priorId ?? "none"),
    enabled: !!priorId,
  });

  if (queryResult.isError) {
    return (
      <PageContainer width="narrow">
        <div className="mx-auto max-w-lg py-16 text-center">
          <p className="text-sm font-semibold text-rose-600">Failed to load domain questions</p>
          <p className="mt-2 text-xs text-muted-foreground">
            {(queryResult.error as Error)?.message || "An unexpected error occurred while loading this domain."}
          </p>
          <Button onClick={() => queryResult.refetch()} className="mt-4" size="sm" variant="outline">
            Retry
          </Button>
        </div>
      </PageContainer>
    );
  }

  if (!data) {
    return <PagePending />;
  }
  const priorRows: ChoiceOption[] | undefined = (() => {
    if (!priorId || !prior.data?.prompt) return undefined;
    const pres = prior.data.prompt.presentation;
    const value =
      prior.data.existingResponse?.state === "answered" ? prior.data.existingResponse.value : null;
    if (pres.kind !== "multi_choice" || !Array.isArray(value)) return [];
    return pres.options.filter((o) => (value as string[]).includes(o.value));
  })();

  const goTo = (promptId: string | undefined) =>
    navigate({
      to: ".",
      search: promptId ? { p: promptId } : {},
      params: { domain },
    });

  if (complete || !data.prompt) {
    return (
      <PageContainer width="narrow">
        <RoleSubmissionBanner engine="ARII" moduleCode={domain} assessmentId={assessmentId} />
        <div className="mx-auto max-w-2xl py-10">
          <div className="text-center">
            <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-teal-soft text-teal">
              <Check className="size-5" strokeWidth={2.5} />
            </span>
            <p className="eyebrow mt-6">
              {domain} · {domainNames[domain]}
            </p>
            <h1 className="mt-3 text-3xl md:text-4xl font-serif">
              {data.domainComplete ? "Domain Evaluation Complete" : "Evaluation Session Concluded"}
            </h1>
            <p className="mx-auto mt-4 max-w-lg text-[15px] leading-relaxed text-muted-foreground">
              All metric cards and calibration signals for this domain have been recorded. You can
              review your responses below, modify any answer, or continue to supporting evidence.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              {data.history.length > 0 && (
                <Button
                  onClick={() => goTo(data.history[0]?.promptId)}
                  className="bg-navy text-white hover:bg-navy-deep shadow-sm"
                >
                  Review from Question 1 <ArrowRight className="ml-2 size-4" />
                </Button>
              )}
              <Button asChild variant="outline">
                <Link to="/arii/assessment">All 11 Domains</Link>
              </Button>
              <Button
                asChild
                variant="outline"
                className="border-navy/30 text-navy hover:bg-navy/5"
              >
                <Link to="/arii/evidence">Evidence Vault →</Link>
              </Button>
            </div>
          </div>

          {data.history.length > 0 && (
            <div className="mt-12 space-y-4">
              <div className="flex items-center justify-between border-b border-border pb-3">
                <h3 className="text-sm font-semibold text-foreground">
                  Recorded Responses ({data.history.length} Prompts Evaluated)
                </h3>
                <span className="text-xs text-muted-foreground">
                  Click any item to review or modify
                </span>
              </div>
              <div className="divide-y divide-border rounded-xl border bg-card">
                {data.history.map((h, i) => (
                  <div
                    key={h.promptId}
                    className="flex items-center justify-between p-4 transition-colors hover:bg-muted/30"
                  >
                    <div className="min-w-0 flex-1 pr-4">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-navy">{h.promptId}</span>
                        <span className="text-xs text-muted-foreground">
                          · Card {i + 1} of {data.history.length}
                        </span>
                      </div>
                      <p className="mt-1 text-sm font-medium text-foreground truncate">
                        {h.theme || `Domain metric evaluation ${i + 1}`}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => goTo(h.promptId)}
                      className="text-xs text-navy hover:text-navy-deep hover:bg-navy/5 shrink-0"
                    >
                      Review <ArrowRight className="ml-1.5 size-3.5" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </PageContainer>
    );
  }

  const { prompt, position, existingResponse: existing } = data;
  const idx = data.history.findIndex((h) => h.promptId === prompt.id);
  const prevId =
    idx > 0
      ? data.history[idx - 1]?.promptId
      : idx === -1 && data.history.length
        ? data.history[data.history.length - 1]?.promptId
        : undefined;
  const nextId =
    idx >= 0 && idx + 1 < data.history.length ? data.history[idx + 1]?.promptId : undefined;
  const remainingUnansweredId = data.history.find(
    (h) => h.promptId !== prompt.id && h.state === "not_answered",
  )?.promptId;

  const isSavedForCurrent = savedNotice?.promptId === prompt.id;
  const hasResponse = Boolean(existing) || isSavedForCurrent;

  const handleSave = async (input: SaveInput) => {
    if (!assessmentId) return;
    setSaveError(null);
    if (p !== prompt.id) {
      qc.setQueryData(queries.promptById(assessmentId, domain, prompt.id).queryKey, data);
      navigate({
        to: ".",
        params: { domain },
        search: { p: prompt.id },
        replace: true,
      });
    }
    try {
      const saved = await save.mutateAsync({ promptId: prompt.id, ...input });
      const time = new Date(saved.updatedAt || Date.now()).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });
      setSavedNotice({ promptId: prompt.id, state: saved.state, time });
    } catch (err: any) {
      setSaveError(err?.message || "Failed to save response. Please check your input and try again.");
    }
  };

  const handleContinue = () => {
    if (nextId) {
      goTo(nextId);
      return;
    }
    if (remainingUnansweredId) {
      goTo(remainingUnansweredId);
      return;
    }
    navigate({
      to: ".",
      params: { domain },
      search: { complete: true },
    });
  };

  return (
    <PageContainer width="narrow">
      <RoleSubmissionBanner engine="ARII" moduleCode={domain} assessmentId={assessmentId} />
      <div data-prompt-id={prompt.id}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        {position ? (
          <SignalProgress
            label={`${domain} · ${domainNames[domain].split(",")[0]}`}
            caption={`${position.theme} · Exploring ${position.withinTheme.current} of ${position.withinTheme.total}`}
            current={position.themeIndex}
            total={position.themeTotal}
          />
        ) : (
          <span className="eyebrow">{domain}</span>
        )}
        <SaveIndicator
          state={save.isPending ? "saving" : hasResponse ? "saved" : "idle"}
          {...(isSavedForCurrent && savedNotice?.time ? { time: savedNotice.time } : {})}
        />
      </div>

      <QuestionCard
        key={prompt.id}
        eyebrow={`${prompt.id} · ${prompt.theme}`}
        theme={
          prompt.origin === "targeted" ? (
            <StatusBadge tone="amber">Targeted follow-up</StatusBadge>
          ) : (
            `Theme ${position ? position.themeIndex + 1 : ""}`
          )
        }
        question={prompt.prompt}
        help={prompt.help}
        className="mt-6"
        footer={
          <>
            <Button
              type="button"
              variant="ghost"
              className="text-muted-foreground"
              disabled={!prevId || save.isPending}
              onClick={() => goTo(prevId)}
            >
              <ArrowLeft /> Previous
            </Button>
            <div className="flex items-center gap-3">
              {hasResponse && !save.isPending && (
                <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium text-teal">
                  <CheckCircle2 className="size-3.5" /> Response Saved
                </span>
              )}
              <Button
                type="button"
                className="h-10 px-5 bg-navy text-white hover:bg-navy-deep"
                disabled={!hasResponse || save.isPending}
                onClick={handleContinue}
              >
                Continue <ArrowRight />
              </Button>
            </div>
          </>
        }
      >
        {prompt.targetedReason && (
          <div className="mb-5 flex gap-3 rounded-md border border-amber/40 bg-amber-soft/40 px-4 py-3 text-[13.5px] leading-relaxed text-foreground/80">
            <GitBranch className="mt-0.5 size-4 shrink-0 text-amber" />
            <p>{prompt.targetedReason}</p>
          </div>
        )}
        <ResponsePanel
          prompt={prompt}
          existing={existing}
          saving={save.isPending}
          onSave={handleSave}
          priorRows={priorRows}
          autosaveChoices
        />
        <ResponseControls
          prompt={prompt}
          existing={existing}
          onSave={handleSave}
          className="mt-4"
        />
        {saveError && (
          <div
            role="alert"
            className="mt-4 flex items-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs font-medium text-rose-700 dark:text-rose-400"
          >
            <AlertCircle className="size-4 shrink-0" />
            <span>{saveError}</span>
          </div>
        )}
        {(isSavedForCurrent || hasResponse) && !saveError && (
          <div
            role="status"
            data-testid="response-saved-confirmation"
            className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-teal/30 bg-teal-soft/50 px-4 py-2.5 text-xs font-medium text-foreground"
          >
            <span className="inline-flex items-center gap-2 text-teal font-semibold">
              <CheckCircle2 className="size-4 shrink-0" />
              Response Saved
              {isSavedForCurrent && savedNotice?.time ? ` at ${savedNotice.time}` : ""}
            </span>
            <span className="text-muted-foreground">
              {nextId
                ? "Click Continue when ready to move to the next question."
                : remainingUnansweredId
                  ? "Click Continue to proceed to the remaining question in this domain."
                  : "All questions in this domain are saved. Click Continue to complete this domain."}
            </span>
          </div>
        )}
      </QuestionCard>
      </div>
    </PageContainer>
  );
}
