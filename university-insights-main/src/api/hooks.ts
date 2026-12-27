/**
 * TanStack Query bindings over the ArUiApi boundary.
 * Components use these; they never call the api object directly.
 */

import {
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";
import { getApi, type SaveResponseInput } from "./client";
import type {
  CreateEvidenceInput,
  DomainCode,
  InstitutionProfile,
  MetricScoringInput,
  NextPromptResponse,
  ProfileValues,
  PromptResponse,
  ReviewEvidenceInput,
  ScoreRun,
  ScreeningView,
} from "./types";

function resolveEngine(engine?: string): "arii" | "ecri" | "iira" {
  const raw = String(engine ?? "")
    .trim()
    .toLowerCase();
  if (raw === "ecri" || raw === "iira") return raw;
  if (raw === "arii" || raw === "arui") return "arii";
  if (typeof window !== "undefined") {
    if (window.location.pathname.startsWith("/ecri")) return "ecri";
    if (window.location.pathname.startsWith("/iira")) return "iira";
  }
  return "arii";
}

export type AssessmentQuerySlice =
  "status" | "profile" | "screening" | "domain" | "evidence" | "results";

export const assessmentKeys = {
  all: ["assessment"] as const,
  byAssessment: (id: string) => ["assessment", id] as const,
  byEngine: (id: string, engine?: string) => ["assessment", id, resolveEngine(engine)] as const,
  status: (id: string, engine?: string) =>
    ["assessment", id, resolveEngine(engine), "status"] as const,
  profile: (id: string, engine?: string) =>
    ["assessment", id, resolveEngine(engine), "profile"] as const,
  screening: (id: string, engine?: string) =>
    ["assessment", id, resolveEngine(engine), "screening"] as const,
  domain: (id: string, domain: DomainCode, engine?: string) =>
    ["assessment", id, resolveEngine(engine), "domain", domain] as const,
  nextPrompt: (id: string, domain: DomainCode, after: string | null, engine?: string) =>
    ["assessment", id, resolveEngine(engine), "domain", domain, "next", after ?? "first"] as const,
  promptById: (id: string, domain: DomainCode, promptId: string, engine?: string) =>
    ["assessment", id, resolveEngine(engine), "domain", domain, "prompt", promptId] as const,
  evidence: (id: string, engine?: string) =>
    ["assessment", id, resolveEngine(engine), "evidence"] as const,
  results: (id: string, engine?: string) =>
    ["assessment", id, resolveEngine(engine), "results"] as const,
};

export function invalidateAssessmentSlices(
  qc: QueryClient,
  assessmentId: string,
  slices?: readonly AssessmentQuerySlice[],
) {
  if (!assessmentId) return Promise.resolve();
  return qc.invalidateQueries({
    predicate: (query) => {
      const k = query.queryKey;
      if (!Array.isArray(k) || k[0] !== "assessment" || k[1] !== assessmentId) {
        return false;
      }
      if (!slices || slices.length === 0) return true;
      return typeof k[3] === "string" && slices.includes(k[3] as AssessmentQuerySlice);
    },
  });
}

export const queries = {
  session: (engine?: string) =>
    queryOptions({
      queryKey: ["session", engine ?? "active"],
      queryFn: () => getApi().getSession(engine),
      staleTime: 60_000,
    }),
  status: (id: string, engine?: string) =>
    queryOptions({
      queryKey: assessmentKeys.status(id, engine),
      queryFn: () => getApi().getStatus(id),
    }),
  profileForm: () =>
    queryOptions({
      queryKey: ["methodology", "profile-form"],
      queryFn: () => getApi().getProfileForm(),
      staleTime: Infinity,
    }),
  stateDistricts: (state: string) =>
    queryOptions({
      queryKey: ["methodology", "reference", "states", state, "districts"],
      queryFn: () => getApi().getStateDistricts(state),
      enabled: Boolean(state),
      staleTime: Infinity,
    }),
  profile: (id: string, engine?: string) =>
    queryOptions({
      queryKey: assessmentKeys.profile(id, engine),
      queryFn: () => getApi().getProfile(id),
    }),
  screening: (id: string, engine?: string) =>
    queryOptions({
      queryKey: assessmentKeys.screening(id, engine),
      queryFn: () => getApi().getScreening(id),
    }),
  nextPrompt: (id: string, domain: DomainCode, after: string | null, engine?: string) =>
    queryOptions({
      queryKey: assessmentKeys.nextPrompt(id, domain, after, engine),
      queryFn: () => getApi().getNextPrompt(id, domain, after),
    }),
  promptById: (id: string, domain: DomainCode, promptId: string, engine?: string) =>
    queryOptions({
      queryKey: assessmentKeys.promptById(id, domain, promptId, engine),
      queryFn: () => getApi().getPromptById(id, domain, promptId),
    }),
  evidence: (id: string, engine?: string) =>
    queryOptions({
      queryKey: assessmentKeys.evidence(id, engine),
      queryFn: () => getApi().getEvidence(id),
    }),
  results: (id: string, engine?: string) =>
    queryOptions({
      queryKey: assessmentKeys.results(id, engine),
      queryFn: () => getApi().getPreliminaryResults(id),
    }),

  assessorQueue: () =>
    queryOptions({ queryKey: ["assessor", "queue"], queryFn: () => getApi().getAssessorQueue() }),
  assessorAssessment: (id: string) =>
    queryOptions({
      queryKey: ["assessor", id, "overview"],
      queryFn: () => getApi().getAssessorAssessment(id),
    }),
  responseReview: (id: string) =>
    queryOptions({
      queryKey: ["assessor", id, "responses"],
      queryFn: () => getApi().getResponseReview(id),
    }),
  evidenceReview: (id: string) =>
    queryOptions({
      queryKey: ["assessor", id, "evidence"],
      queryFn: () => getApi().getEvidenceReview(id),
    }),
  metricScoring: (id: string) =>
    queryOptions({
      queryKey: ["assessor", id, "metrics"],
      queryFn: () => getApi().getMetricScoring(id),
    }),
  context: (id: string) =>
    queryOptions({
      queryKey: ["assessor", id, "context"],
      queryFn: () => getApi().getContextCalibration(id),
    }),
  scoreRuns: (id: string) =>
    queryOptions({ queryKey: ["assessor", id, "runs"], queryFn: () => getApi().getScoreRuns(id) }),
  executionLog: (id: string) =>
    queryOptions({
      queryKey: ["assessor", id, "log"],
      queryFn: () => getApi().getExecutionLog(id),
    }),
  ariiCycles: (assessmentId?: string) =>
    queryOptions({
      queryKey: ["arii", "cycles", assessmentId ?? "institution"],
      queryFn: () => getApi().getAriiCycles(assessmentId),
    }),
  ariiNotifications: () =>
    queryOptions({
      queryKey: ["arii", "notifications"],
      queryFn: () => getApi().getAriiNotifications(),
    }),
  adaptiveProbes: (assessmentId: string, cycleId?: string | null) =>
    queryOptions({
      queryKey: ["arii", assessmentId, "adaptive-probes", cycleId ?? "latest"],
      queryFn: () => getApi().getAdaptiveProbes(assessmentId, cycleId),
    }),
  safeguardGates: (assessmentId: string) =>
    queryOptions({
      queryKey: ["arii", assessmentId, "safeguard-gates"],
      queryFn: () => getApi().getSafeguardGates(assessmentId),
    }),
  p09Snapshot: (assessmentId: string) =>
    queryOptions({
      queryKey: ["arii", assessmentId, "p09"],
      queryFn: () => getApi().getP09Snapshot(assessmentId),
    }),
  continuityReport: (assessmentId?: string) =>
    queryOptions({
      queryKey: ["arii", "continuity-report", assessmentId ?? "latest"],
      queryFn: () => getApi().getContinuityReport(assessmentId),
    }),
};

export function useSession() {
  return useQuery(queries.session());
}

function useInvalidate() {
  const qc = useQueryClient();
  return (...keys: readonly unknown[][]) =>
    Promise.all(keys.map((queryKey) => qc.invalidateQueries({ queryKey })));
}

export function useLogin() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: Parameters<ReturnType<typeof getApi>["login"]>[0]) => getApi().login(input),
    onSuccess: (session) => {
      qc.setQueryData(queries.session().queryKey, session);
      if (session.engine) {
        qc.setQueryData(queries.session(session.engine).queryKey, session);
      }
      if (session.productCode) {
        qc.setQueryData(queries.session(session.productCode).queryKey, session);
      }
      qc.setQueryData(queries.session("ecri").queryKey, session);
      qc.setQueryData(queries.session("iira").queryKey, session);
      qc.setQueryData(queries.session("arii").queryKey, session);
      qc.setQueryData(queries.session("arui").queryKey, session);
    },
  });
}

export function useLogout() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => getApi().logout(),
    onSuccess: async () => {
      await qc.cancelQueries();
      qc.clear();
    },
  });
}

export function useSaveProfile(assessmentId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (values: ProfileValues) => getApi().saveProfile(assessmentId, values),
    onSuccess: (saved: InstitutionProfile) => {
      qc.setQueriesData<InstitutionProfile>(
        {
          predicate: (q) =>
            Array.isArray(q.queryKey) &&
            q.queryKey[0] === "assessment" &&
            q.queryKey[1] === assessmentId &&
            q.queryKey[3] === "profile",
        },
        saved,
      );
      return invalidateAssessmentSlices(qc, assessmentId, ["profile", "status", "results"]);
    },
  });
}

export function useSaveResponse(assessmentId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: SaveResponseInput) => getApi().saveResponse(assessmentId, input),
    onSuccess: (saved: PromptResponse) => {
      // Immediately patch cached screening responses so pulse "Next signal" unlocks without flicker
      qc.setQueriesData<ScreeningView>(
        {
          predicate: (q) =>
            Array.isArray(q.queryKey) &&
            q.queryKey[0] === "assessment" &&
            q.queryKey[1] === assessmentId &&
            q.queryKey[3] === "screening",
        },
        (prev) => {
          if (!prev) return prev;
          const idx = prev.responses.findIndex((r) => r.promptId === saved.promptId);
          const nextResponses =
            idx >= 0
              ? prev.responses.map((r, i) => (i === idx ? saved : r))
              : [...prev.responses, saved];
          return { ...prev, responses: nextResponses };
        },
      );

      // Immediately patch cached promptById view if currently viewing this prompt
      qc.setQueriesData<NextPromptResponse>(
        {
          predicate: (q) =>
            Array.isArray(q.queryKey) &&
            q.queryKey[0] === "assessment" &&
            q.queryKey[1] === assessmentId &&
            q.queryKey[3] === "domain" &&
            q.queryKey[5] === "prompt" &&
            q.queryKey[6] === saved.promptId,
        },
        (prev) => {
          if (!prev) return prev;
          const nextHistory = prev.history.map((h) =>
            h.promptId === saved.promptId ? { ...h, state: saved.state } : h,
          );
          const domainComplete =
            nextHistory.length > 0 && nextHistory.every((h) => h.state !== "not_answered");
          return {
            ...prev,
            existingResponse: saved,
            history: nextHistory,
            domainComplete,
          };
        },
      );

      // Evict stale inactive `nextPrompt` entries so returning to completion/resume uses fresh server state
      qc.removeQueries({
        type: "inactive",
        predicate: (q) => {
          const k = q.queryKey;
          return (
            Array.isArray(k) &&
            k[0] === "assessment" &&
            k[1] === assessmentId &&
            k[3] === "domain" &&
            k[5] === "next"
          );
        },
      });

      // Run background slice invalidation without blocking mutation.isPending after cache is patched.
      void Promise.all([
        invalidateAssessmentSlices(qc, assessmentId, ["screening", "domain", "status", "results"]),
        qc.invalidateQueries({ queryKey: ["arii", assessmentId] }),
        qc.invalidateQueries({ queryKey: ["assessor", assessmentId] }),
      ]);
    },
  });
}

export function useCreateEvidence(assessmentId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateEvidenceInput) => getApi().createEvidence(assessmentId, input),
    onSuccess: () =>
      Promise.all([
        invalidateAssessmentSlices(qc, assessmentId, ["evidence", "status", "results", "domain"]),
        qc.invalidateQueries({ queryKey: ["arii", assessmentId] }),
        qc.invalidateQueries({ queryKey: ["assessor", assessmentId] }),
      ]),
  });
}

export function useSaveEvidenceSelections(assessmentId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (selectedIds: string[]) =>
      getApi().saveEvidenceSelections(assessmentId, selectedIds),
    onSuccess: () =>
      invalidateAssessmentSlices(qc, assessmentId, ["evidence", "status", "results"]),
  });
}

export function useSubmitEvidence(assessmentId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (evidenceId: string) => getApi().submitEvidence(assessmentId, evidenceId),
    onSuccess: () =>
      Promise.all([
        invalidateAssessmentSlices(qc, assessmentId, ["evidence", "status", "results", "domain"]),
        qc.invalidateQueries({ queryKey: ["arii", assessmentId] }),
        qc.invalidateQueries({ queryKey: ["assessor", assessmentId] }),
      ]),
  });
}

export function useSaveMetricScoring(assessmentId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ metricId, input }: { metricId: string; input: MetricScoringInput }) =>
      getApi().saveMetricScoring(assessmentId, metricId, input),
    onSuccess: () =>
      Promise.all([
        qc.invalidateQueries({ queryKey: ["assessor", assessmentId] }),
        invalidateAssessmentSlices(qc, assessmentId, ["status", "results"]),
      ]),
  });
}

export function useRequestScoreRun(assessmentId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (kind: ScoreRun["kind"]) => getApi().requestScoreRun(assessmentId, kind),
    onSuccess: () =>
      Promise.all([
        qc.invalidateQueries({ queryKey: ["assessor", assessmentId] }),
        invalidateAssessmentSlices(qc, assessmentId, ["status", "results"]),
      ]),
  });
}

export function useRegister() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: import("./types").RegisterRequest) => getApi().register(input),
    onSuccess: (session) => {
      qc.setQueryData(queries.session().queryKey, session);
      if (session.engine) {
        qc.setQueryData(queries.session(session.engine).queryKey, session);
      }
      if (session.productCode) {
        qc.setQueryData(queries.session(session.productCode).queryKey, session);
      }
    },
  });
}

export function useRequestAccess() {
  return useMutation({
    mutationFn: (input: import("./types").RequestAccessInput) => getApi().requestAccess(input),
  });
}

export function useForgotPassword() {
  return useMutation({
    mutationFn: (input: import("./types").ForgotPasswordInput) => getApi().forgotPassword(input),
  });
}

export function useResetPassword() {
  return useMutation({
    mutationFn: (input: import("./types").ResetPasswordInput) => getApi().resetPassword(input),
  });
}

export function useMarkNotificationRead() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (notificationId: string) => getApi().markNotificationRead(notificationId),
    onSuccess: () => invalidate(["arii", "notifications"]),
  });
}

export function useSubmitAssessment(assessmentId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (cycleId?: string) => getApi().submitAssessmentForReview(assessmentId, cycleId),
    onSuccess: () =>
      Promise.all([
        invalidateAssessmentSlices(qc, assessmentId),
        qc.invalidateQueries({ queryKey: ["arii"] }),
        qc.invalidateQueries({ queryKey: ["assessor", assessmentId] }),
      ]),
  });
}

export function useRespondAdaptiveProbe(assessmentId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: {
      probeId: string;
      responseJson: Record<string, unknown>;
      evidenceRefs?: string[];
    }) => getApi().respondToAdaptiveProbe(assessmentId, v.probeId, v.responseJson, v.evidenceRefs),
    onSuccess: () =>
      Promise.all([
        qc.invalidateQueries({ queryKey: ["arii", assessmentId] }),
        invalidateAssessmentSlices(qc, assessmentId, ["status", "results"]),
        qc.invalidateQueries({ queryKey: ["assessor", assessmentId] }),
      ]),
  });
}

export function useSaveSafeguardGate(assessmentId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: {
      gateId: string;
      result: string;
      disclosureText?: string | null;
      evidenceRefs?: string[];
      naRationale?: string | null;
      naApproved?: boolean;
      cycleId?: string | null;
    }) => getApi().saveSafeguardGate(assessmentId, v.gateId, v),
    onSuccess: () =>
      Promise.all([
        qc.invalidateQueries({ queryKey: ["arii", assessmentId] }),
        qc.invalidateQueries({ queryKey: ["assessor", assessmentId] }),
        invalidateAssessmentSlices(qc, assessmentId, ["status", "results"]),
      ]),
  });
}

export function useApproveBaseline(assessmentId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input?: { scoreRunId?: string; cycleId?: string; adjudicationSummary?: string }) =>
      getApi().approveAssessmentBaseline(assessmentId, input),
    onSuccess: () =>
      Promise.all([
        qc.invalidateQueries({ queryKey: ["assessor", assessmentId] }),
        invalidateAssessmentSlices(qc, assessmentId),
        qc.invalidateQueries({ queryKey: ["arii"] }),
      ]),
  });
}

export function useReturnAssessment(assessmentId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (reason: string) => getApi().returnAssessmentForClarification(assessmentId, reason),
    onSuccess: () =>
      Promise.all([
        qc.invalidateQueries({ queryKey: ["assessor", assessmentId] }),
        invalidateAssessmentSlices(qc, assessmentId),
        qc.invalidateQueries({ queryKey: ["arii"] }),
      ]),
  });
}

export function useReviewEvidence(assessmentId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ evidenceId, input }: { evidenceId: string; input: ReviewEvidenceInput }) =>
      getApi().reviewEvidence(assessmentId, evidenceId, input),
    onSuccess: () =>
      Promise.all([
        qc.invalidateQueries({ queryKey: ["assessor", assessmentId] }),
        qc.invalidateQueries({ queryKey: ["assessor", assessmentId, "evidence"] }),
        qc.invalidateQueries({ queryKey: ["assessor", assessmentId, "metrics"] }),
        invalidateAssessmentSlices(qc, assessmentId, ["evidence", "results", "status"]),
      ]),
  });
}
