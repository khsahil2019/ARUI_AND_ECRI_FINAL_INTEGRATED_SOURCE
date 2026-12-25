/**
 * TanStack Query bindings over the ArUiApi boundary.
 * Components use these; they never call the api object directly.
 */

import { queryOptions, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getApi, type SaveResponseInput } from "./client";
import type {
  CreateEvidenceInput,
  DomainCode,
  MetricScoringInput,
  ProfileValues,
  ScoreRun,
} from "./types";

export const queries = {
  session: (engine?: string) =>
    queryOptions({
      queryKey: ["session", engine ?? "active"],
      queryFn: () => getApi().getSession(engine),
      staleTime: 60_000,
    }),
  status: (id: string, engine?: string) => {
    const resolvedEngine =
      engine ??
      (typeof window !== "undefined" && window.location.pathname.startsWith("/ecri")
        ? "ecri"
        : typeof window !== "undefined" && window.location.pathname.startsWith("/iira")
          ? "iira"
          : "arii");
    return queryOptions({
      queryKey: ["assessment", resolvedEngine, id, "status"],
      queryFn: () => getApi().getStatus(id),
    });
  },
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
  profile: (id: string) =>
    queryOptions({
      queryKey: ["assessment", id, "profile"],
      queryFn: () => getApi().getProfile(id),
    }),
  screening: (id: string, engine?: string) => {
    const resolvedEngine =
      engine ??
      (typeof window !== "undefined" && window.location.pathname.startsWith("/ecri")
        ? "ecri"
        : typeof window !== "undefined" && window.location.pathname.startsWith("/iira")
          ? "iira"
          : "arii");
    return queryOptions({
      queryKey: ["assessment", resolvedEngine, id, "screening"],
      queryFn: () => getApi().getScreening(id),
    });
  },
  nextPrompt: (id: string, domain: DomainCode, after: string | null) =>
    queryOptions({
      queryKey: ["assessment", id, "domain", domain, "next", after ?? "first"],
      queryFn: () => getApi().getNextPrompt(id, domain, after),
    }),
  promptById: (id: string, domain: DomainCode, promptId: string) =>
    queryOptions({
      queryKey: ["assessment", id, "domain", domain, "prompt", promptId],
      queryFn: () => getApi().getPromptById(id, domain, promptId),
    }),
  evidence: (id: string) =>
    queryOptions({
      queryKey: ["assessment", id, "evidence"],
      queryFn: () => getApi().getEvidence(id),
    }),
  results: (id: string) =>
    queryOptions({
      queryKey: ["assessment", id, "results"],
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
  return (...keys: unknown[][]) =>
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
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (values: ProfileValues) => getApi().saveProfile(assessmentId, values),
    onSuccess: () =>
      invalidate(["assessment", assessmentId, "profile"], ["assessment", assessmentId, "status"]),
  });
}

export function useSaveResponse(assessmentId: string) {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (input: SaveResponseInput) => getApi().saveResponse(assessmentId, input),
    onSuccess: () => invalidate(["assessment", assessmentId]),
  });
}

export function useCreateEvidence(assessmentId: string) {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (input: CreateEvidenceInput) => getApi().createEvidence(assessmentId, input),
    onSuccess: () =>
      invalidate(["assessment", assessmentId, "evidence"], ["assessment", assessmentId, "status"]),
  });
}

export function useSaveEvidenceSelections(assessmentId: string) {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (selectedIds: string[]) =>
      getApi().saveEvidenceSelections(assessmentId, selectedIds),
    onSuccess: () => invalidate(["assessment", assessmentId, "evidence"]),
  });
}

export function useSubmitEvidence(assessmentId: string) {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (evidenceId: string) => getApi().submitEvidence(assessmentId, evidenceId),
    onSuccess: () =>
      invalidate(["assessment", assessmentId, "evidence"], ["assessment", assessmentId, "status"]),
  });
}

export function useSaveMetricScoring(assessmentId: string) {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: ({ metricId, input }: { metricId: string; input: MetricScoringInput }) =>
      getApi().saveMetricScoring(assessmentId, metricId, input),
    onSuccess: () => invalidate(["assessor", assessmentId]),
  });
}

export function useRequestScoreRun(assessmentId: string) {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (kind: ScoreRun["kind"]) => getApi().requestScoreRun(assessmentId, kind),
    onSuccess: () => invalidate(["assessor", assessmentId]),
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
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (cycleId?: string) => getApi().submitAssessmentForReview(assessmentId, cycleId),
    onSuccess: () =>
      invalidate(
        ["assessment"],
        ["arii", "cycles"],
        ["arii", "notifications"],
        ["arii", assessmentId, "adaptive-probes"],
      ),
  });
}

export function useRespondAdaptiveProbe(assessmentId: string) {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (v: {
      probeId: string;
      responseJson: Record<string, unknown>;
      evidenceRefs?: string[];
    }) => getApi().respondToAdaptiveProbe(assessmentId, v.probeId, v.responseJson, v.evidenceRefs),
    onSuccess: () => invalidate(["arii", assessmentId, "adaptive-probes"]),
  });
}

export function useSaveSafeguardGate(assessmentId: string) {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (v: {
      gateId: string;
      result: string;
      disclosureText?: string | null;
      evidenceRefs?: string[];
      naRationale?: string | null;
      naApproved?: boolean;
    }) => getApi().saveSafeguardGate(assessmentId, v.gateId, v),
    onSuccess: () =>
      invalidate(["arii", assessmentId, "safeguard-gates"], ["assessor", assessmentId]),
  });
}

export function useApproveBaseline(assessmentId: string) {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (input?: { scoreRunId?: string; cycleId?: string; adjudicationSummary?: string }) =>
      getApi().approveAssessmentBaseline(assessmentId, input),
    onSuccess: () => invalidate(["assessor", assessmentId], ["arii"]),
  });
}

export function useReturnAssessment(assessmentId: string) {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (reason: string) => getApi().returnAssessmentForClarification(assessmentId, reason),
    onSuccess: () => invalidate(["assessor", assessmentId], ["arii"]),
  });
}
