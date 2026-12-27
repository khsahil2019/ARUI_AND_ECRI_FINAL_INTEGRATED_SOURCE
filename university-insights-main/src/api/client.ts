/**
 * ARUI API CLIENT BOUNDARY
 *
 * `ArUiApi` is the only surface the UI talks to. Two implementations exist:
 *  - mock  (src/api/mock)  — in-browser, local data, default in this repo
 *  - http  (src/api/http)  — thin fetch client for the production Node.js API
 *
 * Select with VITE_ARUI_API_BASE_URL. When unset, the mock is used.
 */

import { createHttpApi } from "./http";
import type {
  AriiAdaptiveProbe,
  AriiContinuityReport,
  AriiCycle,
  AriiNotification,
  AriiP09Snapshot,
  AriiSafeguardGateSummary,
  AssessmentStatusView,
  AssessorAssessmentView,
  AssessorQueueItem,
  ContextCalibration,
  CreateEvidenceInput,
  DomainCode,
  EvidenceItem,
  EvidenceReviewItem,
  EvidenceView,
  ExecutionLogEntry,
  InstitutionProfile,
  LoginRequest,
  MetricScoring,
  MetricScoringInput,
  NextPromptResponse,
  PreliminaryResults,
  ProfileFormDefinition,
  ProfileValues,
  PromptResponse,
  ResponseReviewItem,
  ResponseState,
  ReviewEvidenceInput,
  ScoreRun,
  ScreeningView,
  Session,
} from "./types";

export interface SaveResponseInput {
  promptId: string;
  state: ResponseState;
  value?: unknown;
  structuredPayload?: Record<string, unknown>;
  note?: string;
  notApplicableRationale?: string;
}

export interface ArUiApi {
  /* session & platform identity */
  login(input: LoginRequest): Promise<Session>;
  register(input: import("./types").RegisterRequest): Promise<Session>;
  requestAccess(
    input: import("./types").RequestAccessInput,
  ): Promise<import("./types").RequestAccessResponse>;
  forgotPassword(
    input: import("./types").ForgotPasswordInput,
  ): Promise<import("./types").ForgotPasswordResponse>;
  resetPassword(
    input: import("./types").ResetPasswordInput,
  ): Promise<import("./types").ResetPasswordResponse>;
  logout(engine?: string): Promise<void>;
  getSession(engine?: string): Promise<Session | null>;
  /* platform portfolio & engine entitlements */
  getPortfolio(): Promise<import("./types").PortfolioView>;
  purchaseEngine(
    productCode: string,
    input?: import("./types").PurchaseEngagementInput,
  ): Promise<any>;

  /* respondent */
  getStatus(assessmentId: string): Promise<AssessmentStatusView>;
  getProfileForm(): Promise<ProfileFormDefinition>;
  getStateDistricts(state: string): Promise<{ state: string; districts: string[] }>;
  getProfile(assessmentId: string): Promise<InstitutionProfile>;
  saveProfile(assessmentId: string, values: ProfileValues): Promise<InstitutionProfile>;
  getScreening(assessmentId: string): Promise<ScreeningView>;
  getNextPrompt(
    assessmentId: string,
    domainCode: DomainCode,
    afterPromptId?: string | null,
  ): Promise<NextPromptResponse>;
  getPromptById(
    assessmentId: string,
    domainCode: DomainCode,
    promptId: string,
  ): Promise<NextPromptResponse>;
  saveResponse(assessmentId: string, input: SaveResponseInput): Promise<PromptResponse>;
  getEvidence(assessmentId: string): Promise<EvidenceView>;
  saveEvidenceSelections(
    assessmentId: string,
    selectedIds: string[],
  ): Promise<{ success: boolean; evidenceSelections: string[] }>;
  createEvidence(assessmentId: string, input: CreateEvidenceInput): Promise<EvidenceItem>;
  submitEvidence(assessmentId: string, evidenceId: string): Promise<EvidenceItem>;
  downloadEvidenceFile(assessmentId: string, evidenceId: string): Promise<Blob>;
  getPreliminaryResults(assessmentId: string): Promise<PreliminaryResults | null>;

  /* assessor / admin */
  getAssessorQueue(): Promise<AssessorQueueItem[]>;
  getAssessorAssessment(assessmentId: string): Promise<AssessorAssessmentView>;
  getResponseReview(assessmentId: string): Promise<ResponseReviewItem[]>;
  getEvidenceReview(assessmentId: string): Promise<EvidenceReviewItem[]>;
  reviewEvidence(
    assessmentId: string,
    evidenceId: string,
    input: ReviewEvidenceInput,
  ): Promise<{ success: boolean; message?: string }>;
  getMetricScoring(assessmentId: string): Promise<MetricScoring[]>;
  saveMetricScoring(
    assessmentId: string,
    metricId: string,
    input: MetricScoringInput,
  ): Promise<MetricScoring>;
  getContextCalibration(assessmentId: string): Promise<ContextCalibration[]>;
  getScoreRuns(assessmentId: string): Promise<ScoreRun[]>;
  requestScoreRun(assessmentId: string, kind: ScoreRun["kind"]): Promise<ScoreRun>;
  getExecutionLog(assessmentId: string): Promise<ExecutionLogEntry[]>;
  /* benchmarking & comparative intelligence */
  getBenchmarkSummary(
    assessmentId: string,
    peerGroupId?: string,
  ): Promise<import("./types").BenchmarkSummary>;
  getPeerGroups(productCode?: string): Promise<import("./types").PeerGroupDefinition[]>;

  /* ARII lifecycle, notifications, adaptive probes, safeguard gates, P0-9 & P0-10 continuity */
  getAriiCycles(assessmentId?: string): Promise<{ cycles: AriiCycle[] }>;
  getAriiNotifications(): Promise<{ notifications: AriiNotification[]; unreadCount: number }>;
  markNotificationRead(notificationId: string): Promise<{ success: boolean }>;
  submitAssessmentForReview(
    assessmentId: string,
    cycleId?: string,
  ): Promise<{ submitted: boolean; awaitingAssessorApproval: boolean; adaptiveProbes?: any }>;
  getAdaptiveProbes(
    assessmentId: string,
    cycleId?: string | null,
  ): Promise<{
    probes: AriiAdaptiveProbe[];
    baselineQuestionCount: number;
    adaptiveProbeCount: number;
  }>;
  evaluateAdaptiveProbes(
    assessmentId: string,
    cycleId?: string | null,
  ): Promise<{
    probes: AriiAdaptiveProbe[];
    baselineQuestionCount: number;
    adaptiveProbeCount: number;
  }>;
  respondToAdaptiveProbe(
    assessmentId: string,
    probeId: string,
    responseJson: Record<string, unknown>,
    evidenceRefs?: string[],
  ): Promise<{ probe: AriiAdaptiveProbe }>;
  verifyAdaptiveProbe(
    assessmentId: string,
    probeId: string,
    status: "VERIFIED" | "RESOLVED" | "DISMISSED",
    reviewNotes?: string,
  ): Promise<{ probe: AriiAdaptiveProbe }>;
  getSafeguardGates(assessmentId: string): Promise<AriiSafeguardGateSummary>;
  saveSafeguardGate(
    assessmentId: string,
    gateId: string,
    input: {
      result: string;
      disclosureText?: string | null;
      evidenceRefs?: string[];
      naRationale?: string | null;
      naApproved?: boolean;
      cycleId?: string | null;
    },
  ): Promise<{ gate: any; summary: AriiSafeguardGateSummary }>;
  getP09Snapshot(assessmentId: string): Promise<AriiP09Snapshot>;
  generateP09Snapshot(
    assessmentId: string,
    scoreRunId?: string | null,
    cycleId?: string | null,
  ): Promise<AriiP09Snapshot>;
  updateP09RoadmapItem(
    assessmentId: string,
    itemId: string,
    input: { actionStatus: string; outcomeVerified?: boolean; outcomeNotes?: string | null },
  ): Promise<{ item: any }>;
  getContinuityReport(assessmentId?: string): Promise<AriiContinuityReport>;
  recordMetricContinuityState(
    cycleId: string,
    input: {
      metricCode: string;
      continuityState: string;
      priorScore?: number | null;
      currentScore?: number | null;
      rationale?: string | null;
      durabilityVerified?: boolean;
      externalConstraint?: boolean;
      contextChanged?: boolean;
    },
  ): Promise<any>;
  approveAssessmentBaseline(
    assessmentId: string,
    input?: { scoreRunId?: string; cycleId?: string; adjudicationSummary?: string },
  ): Promise<{ approved: boolean; assessmentId: string; scoreRunId: string; lifecycle: any }>;
  returnAssessmentForClarification(
    assessmentId: string,
    reason: string,
  ): Promise<{ returned: boolean; reason: string }>;
}

function getResolvedBaseUrl(): string {
  const envUrl = import.meta.env["VITE_ARUI_API_BASE_URL"] as string | undefined;
  if (envUrl && envUrl.trim() !== "") {
    return envUrl.trim().replace(/\/$/, "");
  }
  if (typeof window !== "undefined") {
    return window.location.origin;
  }
  return "http://localhost:4000";
}

const configuredBaseUrl = getResolvedBaseUrl();

export const apiMode: "mock" | "http" = "http";

let instance: ArUiApi | undefined;

export function getApi(): ArUiApi {
  const url = getResolvedBaseUrl();
  const api = instance ?? createHttpApi(url);
  instance = api;
  return api;
}
