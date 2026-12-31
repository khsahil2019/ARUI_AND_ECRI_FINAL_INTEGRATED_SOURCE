import type { Session } from "@/api/types";

const MIRA_SESSION_KEY = "mira.session";
const VIEW_AS_KEY = "mira.viewAs";

export interface MiraViewAsState {
  institutionId?: string;
  institutionName?: string;
  userId?: string;
  userName?: string;
  reason: string;
}

export function getMiraSession(): Session | null {
  if (typeof window === "undefined") return null;
  for (const key of [MIRA_SESSION_KEY, "arii.session", "arui.session", "ecri.session", "iira.session"]) {
    const raw = window.localStorage.getItem(key);
    if (raw) {
      try {
        const s = JSON.parse(raw) as Session;
        if (s?.token && s?.user) return s;
      } catch {}
    }
  }
  return null;
}

export function saveMiraSession(session: Session) {
  if (typeof window === "undefined") return;
  const serialized = JSON.stringify(session);
  window.localStorage.setItem(MIRA_SESSION_KEY, serialized);
  // Keep engine workspaces synchronized only for institutional roles
  const r = String(session.user?.role || "").toLowerCase();
  if (r === "institution_admin" || r === "super_admin") {
    window.localStorage.setItem("arii.session", serialized);
    window.localStorage.setItem("arui.session", serialized);
  }
}

export function clearMiraSession() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(MIRA_SESSION_KEY);
  window.localStorage.removeItem(VIEW_AS_KEY);
  for (const k of ["arii.session", "arui.session", "ecri.session", "iira.session"]) {
    window.localStorage.removeItem(k);
  }
}

export function getViewAsState(): MiraViewAsState | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(VIEW_AS_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as MiraViewAsState;
  } catch {
    return null;
  }
}

export function setViewAsState(state: MiraViewAsState | null) {
  if (typeof window === "undefined") return;
  if (!state) {
    window.localStorage.removeItem(VIEW_AS_KEY);
  } else {
    window.localStorage.setItem(VIEW_AS_KEY, JSON.stringify(state));
  }
}

function getBaseUrl(): string {
  const configured = (import.meta as any).env?.VITE_ARUI_API_BASE_URL || "";
  return String(configured).replace(/\/$/, "");
}

export async function miraFetch<T>(
  method: "GET" | "POST" | "PATCH" | "PUT" | "DELETE",
  path: string,
  body?: unknown,
  options?: { skipAuth?: boolean },
): Promise<T> {
  const session = options?.skipAuth ? null : getMiraSession();
  const viewAs = options?.skipAuth ? null : getViewAsState();
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;

  const headers: Record<string, string> = {};
  if (!isFormData) headers["content-type"] = "application/json";
  if (session?.token) headers["authorization"] = `Bearer ${session.token}`;
  if (viewAs && session?.user?.role?.toLowerCase() === "super_admin") {
    if (viewAs.institutionId) headers["x-mira-view-as-institution"] = viewAs.institutionId;
    if (viewAs.userId) headers["x-mira-view-as-user"] = viewAs.userId;
    headers["x-mira-view-as-reason"] = viewAs.reason || "Super Admin inspection";
  }

  const root = getBaseUrl();
  const url = `${root}${path.startsWith("/") ? path : `/${path}`}`;
  const res = await fetch(url, {
    method,
    headers,
    body: body === undefined ? undefined : isFormData ? (body as BodyInit) : JSON.stringify(body),
  });

  if (res.status === 204) return undefined as T;
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    let parsed: any = null;
    try {
      parsed = JSON.parse(text);
    } catch {}
    const msg = parsed?.message || parsed?.error || `Request failed (${res.status})`;
    const err: any = new Error(msg);
    err.status = res.status;
    err.code = parsed?.error;
    err.details = parsed;
    throw err;
  }

  const ct = res.headers.get("content-type") || "";
  if (ct.includes("application/json")) {
    return (await res.json()) as T;
  }
  return (await res.text()) as unknown as T;
}

export const miraApi = {
  // Auth & Invitations
  async login(email: string, password: string): Promise<Session> {
    const session = await miraFetch<Session>("POST", "/api/v1/auth/login", { email, password, engine: "arii", productCode: "arii" }, { skipAuth: true });
    saveMiraSession(session);
    return session;
  },
  async refreshMe(): Promise<Session | null> {
    const current = getMiraSession();
    if (!current) return null;
    try {
      const s = await miraFetch<Session>("GET", "/api/v1/auth/me");
      saveMiraSession(s);
      return s;
    } catch {
      return current;
    }
  },
  previewInvitation(token: string) {
    return miraFetch<any>("GET", `/api/v1/mira/invitations/preview/${encodeURIComponent(token)}`, undefined, { skipAuth: true });
  },
  async acceptInvitation(input: { token: string; password: string; phone?: string; whatsappNumber?: string; whatsappConsent?: boolean }): Promise<Session> {
    const session = await miraFetch<Session>("POST", "/api/v1/mira/invitations/accept", input, { skipAuth: true });
    saveMiraSession(session);
    return session;
  },

  // Catalogue & Role Master
  listEngines() {
    return miraFetch<any>("GET", "/api/v1/mira/engines", undefined, { skipAuth: true });
  },
  getEngineDetail(code: string) {
    return miraFetch<any>("GET", `/api/v1/mira/engines/${encodeURIComponent(code)}`, undefined, { skipAuth: true });
  },
  listRoles(engines?: string[]) {
    const qs = engines?.length ? `?engines=${encodeURIComponent(engines.join(","))}` : "";
    return miraFetch<any>("GET", `/api/v1/mira/roles${qs}`);
  },

  // Level 1: Super Admin
  adminOverview() {
    return miraFetch<any>("GET", "/api/v1/mira/admin/overview");
  },
  adminListInstitutions(q = "") {
    return miraFetch<any>("GET", `/api/v1/mira/admin/institutions${q ? `?q=${encodeURIComponent(q)}` : ""}`);
  },
  adminInstitutionTree(id: string) {
    return miraFetch<any>("GET", `/api/v1/mira/admin/institutions/${id}/tree`);
  },
  adminUpdateInstitutionStatus(id: string, status: string, reason: string) {
    return miraFetch<any>("PATCH", `/api/v1/mira/admin/institutions/${id}/status`, { status, reason });
  },
  adminListEmployees() {
    return miraFetch<any>("GET", "/api/v1/mira/admin/employees");
  },
  adminCreateEmployee(input: any) {
    return miraFetch<any>("POST", "/api/v1/mira/admin/employees", input);
  },
  adminUpdateEmployee(id: string, input: any) {
    return miraFetch<any>("PATCH", `/api/v1/mira/admin/employees/${id}`, input);
  },
  adminAllocateInstitution(empId: string, input: { institutionId: string; allocationRole?: string; isActive?: boolean; reason?: string }) {
    return miraFetch<any>("POST", `/api/v1/mira/admin/employees/${empId}/allocations`, input);
  },
  adminListEquivalentRequests() {
    return miraFetch<any>("GET", "/api/v1/mira/admin/equivalent-designations");
  },
  adminDecideEquivalentRequest(id: string, decision: "APPROVED" | "REJECTED", reviewNote: string) {
    return miraFetch<any>("PATCH", `/api/v1/mira/admin/equivalent-designations/${id}`, { decision, reviewNote });
  },
  adminUpdateEngine(code: string, input: any) {
    return miraFetch<any>("PATCH", `/api/v1/mira/admin/engines/${encodeURIComponent(code)}`, input);
  },
  adminExtendWindow(cycleId: string, newCloseDate: string, reason: string) {
    return miraFetch<any>("POST", `/api/v1/mira/admin/cycles/${cycleId}/extend-window`, { newCloseDate, reason });
  },
  adminReopenCycle(cycleId: string, reason: string, newCloseDate?: string) {
    return miraFetch<any>("POST", `/api/v1/mira/admin/cycles/${cycleId}/reopen`, { reason, newCloseDate });
  },
  adminListJobs() {
    return miraFetch<any>("GET", "/api/v1/mira/admin/jobs");
  },
  adminAnalytics() {
    return miraFetch<any>("GET", "/api/v1/mira/admin/analytics");
  },
  adminAuditEvents(institutionId?: string) {
    return miraFetch<any>("GET", `/api/v1/mira/admin/audit-events${institutionId ? `?institutionId=${institutionId}` : ""}`);
  },

  // Level 2: MIRA Operations / Employee
  operationsListInstitutions() {
    return miraFetch<any>("GET", "/api/v1/mira/operations/institutions");
  },
  operationsCreateInstitution(input: any) {
    return miraFetch<any>("POST", "/api/v1/mira/operations/institutions", input);
  },
  operationsGetInstitution(id: string) {
    return miraFetch<any>("GET", `/api/v1/mira/operations/institutions/${id}`);
  },
  operationsProvisionEngine(instId: string, input: { engineCode: string; overrideIncomplete?: boolean; overrideReason?: string }) {
    return miraFetch<any>("POST", `/api/v1/mira/operations/institutions/${instId}/engines`, input);
  },
  operationsReinviteAdmin(instId: string, input: { email: string; fullName?: string; designation?: string }) {
    return miraFetch<any>("POST", `/api/v1/mira/operations/institutions/${instId}/reinvite-admin`, input);
  },

  // Level 3: Institutional Admin
  institutionOverview() {
    return miraFetch<any>("GET", "/api/v1/mira/institution/overview");
  },
  institutionValidateProfile(input: any) {
    return miraFetch<any>("POST", "/api/v1/mira/institution/profile/validate", input);
  },
  institutionNominateRole(input: any) {
    return miraFetch<any>("POST", "/api/v1/mira/institution/roles/nominations", input);
  },
  institutionRequestEquivalent(input: any) {
    return miraFetch<any>("POST", "/api/v1/mira/institution/roles/equivalent-request", input);
  },
  institutionGenerateAssignments(cycleId: string) {
    return miraFetch<any>("POST", `/api/v1/mira/institution/cycles/${cycleId}/assignments/generate`, {});
  },
  institutionListAssignments(cycleId: string, engine?: string) {
    return miraFetch<any>("GET", `/api/v1/mira/institution/cycles/${cycleId}/assignments${engine ? `?engine=${engine}` : ""}`);
  },
  institutionConfigureAssignment(assignmentId: string, input: any) {
    return miraFetch<any>("PATCH", `/api/v1/mira/institution/assignments/${assignmentId}`, input);
  },
  institutionLaunchCycle(cycleId: string, input: any) {
    return miraFetch<any>("POST", `/api/v1/mira/institution/cycles/${cycleId}/launch`, input);
  },
  institutionDispatchReminders(cycleId: string) {
    return miraFetch<any>("POST", `/api/v1/mira/institution/cycles/${cycleId}/reminders/dispatch`, {});
  },
  institutionCloseCycle(cycleId: string, declarationText: string, disclosedGaps: string[] = []) {
    return miraFetch<any>("POST", `/api/v1/mira/institution/cycles/${cycleId}/close`, { declarationText, disclosedGaps });
  },
  institutionCreateQuarterlyCycle(input: any) {
    return miraFetch<any>("POST", "/api/v1/mira/institution/cycles", input);
  },
  institutionApprovePublicProfile(cycleId: string, decision: "APPROVED" | "REJECTED" | "WITHDRAWN", note?: string) {
    return miraFetch<any>("POST", `/api/v1/mira/institution/cycles/${cycleId}/public-profile/approve`, { decision, note });
  },

  // Level 4: Role-Owner / Contributor & Consolidator
  workspaceOverview() {
    return miraFetch<any>("GET", "/api/v1/mira/workspace/overview");
  },
  workspaceGetAssignment(id: string) {
    return miraFetch<any>("GET", `/api/v1/mira/workspace/assignments/${id}`);
  },
  workspaceContribute(id: string, input: any) {
    return miraFetch<any>("POST", `/api/v1/mira/workspace/assignments/${id}/contribute`, input);
  },
  workspaceConsolidate(id: string, input: any) {
    return miraFetch<any>("POST", `/api/v1/mira/workspace/assignments/${id}/consolidate`, input);
  },
  workspaceUploadEvidence(id: string, formData: FormData) {
    return miraFetch<any>("POST", `/api/v1/mira/workspace/assignments/${id}/evidence`, formData);
  },
  workspaceRaiseClarification(id: string, input: { recipientUserId?: string; queryText: string; clarificationType?: string }) {
    return miraFetch<any>("POST", `/api/v1/mira/workspace/assignments/${id}/clarifications`, input);
  },
  workspaceRespondClarification(cid: string, responseText: string, resolveNow = false) {
    return miraFetch<any>("POST", `/api/v1/mira/workspace/clarifications/${cid}/respond`, { responseText, resolveNow });
  },
  workspaceMarkNotificationRead(nid: string) {
    return miraFetch<any>("POST", `/api/v1/mira/workspace/notifications/${nid}/read`, {});
  },

  // Level 5: AI Processing, Exceptions, Report Jobs & Public Profile
  runAssessmentJob(cycleId: string) {
    return miraFetch<any>("POST", `/api/v1/mira/cycles/${cycleId}/assessment-jobs`, {});
  },
  listExtractionExceptions(cycleId?: string) {
    return miraFetch<any>("GET", `/api/v1/mira/extraction-results${cycleId ? `?cycleId=${cycleId}` : ""}`);
  },
  resolveExtractionException(id: string, resolutionNote: string) {
    return miraFetch<any>("PATCH", `/api/v1/mira/extraction-results/${id}/resolve`, { resolutionNote });
  },
  generateReportJob(cycleId: string) {
    return miraFetch<any>("POST", `/api/v1/mira/cycles/${cycleId}/report-jobs`, {});
  },
  retryReportJob(jobId: string) {
    return miraFetch<any>("POST", `/api/v1/mira/report-jobs/${jobId}/retry`, {});
  },
  listCycleReportJobs(cycleId: string) {
    return miraFetch<any>("GET", `/api/v1/mira/cycles/${cycleId}/report-jobs`);
  },
  async downloadReportPdf(jobId: string, filename = "MIRA_Assessment_Report.pdf") {
    const session = getMiraSession();
    const res = await fetch(`${getBaseUrl()}/api/v1/mira/report-jobs/${jobId}/pdf`, {
      headers: session?.token ? { authorization: `Bearer ${session.token}` } : {},
    });
    if (!res.ok) throw new Error(`PDF download failed (${res.status})`);
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  },
  getPublicProfile(slug: string, preview = false) {
    return miraFetch<any>(
      "GET",
      `/api/v1/mira/public/profiles/${encodeURIComponent(slug)}${preview ? "?preview=1" : ""}`,
      undefined,
      { skipAuth: !preview },
    );
  },

  // --- Three-Level Management & Approval APIs ---
  adminThreeLevelOverview() {
    return miraFetch<any>("GET", "/api/v1/mira/admin/three-level/overview");
  },
  adminCreateInstitution(payload: Record<string, any>) {
    return miraFetch<any>("POST", "/api/v1/mira/admin/institutions", payload);
  },
  adminUpdateInstitution(id: string, payload: Record<string, any>) {
    return miraFetch<any>("PATCH", `/api/v1/mira/admin/institutions/${id}`, payload);
  },
  adminGenerateInstitutionAccount(id: string, payload: Record<string, any>) {
    return miraFetch<any>("POST", `/api/v1/mira/admin/institutions/${id}/generate-account`, payload);
  },
  adminAssignInstitutionEngines(id: string, payload: Record<string, any>) {
    return miraFetch<any>("POST", `/api/v1/mira/admin/institutions/${id}/engines`, payload);
  },
  adminRevokeInstitutionEngine(id: string, engineCode: string, reason?: string) {
    return miraFetch<any>(
      "DELETE",
      `/api/v1/mira/admin/institutions/${id}/engines/${encodeURIComponent(engineCode)}`,
      { ...(reason ? { reason } : {}) },
    );
  },
  adminRenameEngine(code: string, payload: { displayName: string; tagline?: string }) {
    return miraFetch<any>("PATCH", `/api/v1/mira/admin/engines/${encodeURIComponent(code)}/rename`, payload);
  },
  adminModulesOverview(engineCode?: string) {
    const q = engineCode ? `?engineCode=${encodeURIComponent(engineCode)}` : "";
    return miraFetch<any>("GET", `/api/v1/mira/admin/modules-overview${q}`);
  },
  adminListUsers(params?: { institutionId?: string; role?: string }) {
    const qs = new URLSearchParams();
    if (params?.institutionId) qs.set("institutionId", params.institutionId);
    if (params?.role) qs.set("role", params.role);
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    return miraFetch<any>("GET", `/api/v1/mira/admin/users${suffix}`);
  },
  adminUpdateUserStatus(userId: string, status: "ACTIVE" | "SUSPENDED") {
    return miraFetch<any>("PATCH", `/api/v1/mira/admin/users/${userId}/status`, { status });
  },
  adminListSubmissions(params?: { institutionId?: string; status?: string; engineCode?: string }) {
    const qs = new URLSearchParams();
    if (params?.institutionId) qs.set("institutionId", params.institutionId);
    if (params?.status) qs.set("status", params.status);
    if (params?.engineCode) qs.set("engineCode", params.engineCode);
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    return miraFetch<any>("GET", `/api/v1/mira/admin/submissions${suffix}`);
  },
  adminListApprovedRecords(params?: { institutionId?: string; engineCode?: string }) {
    const qs = new URLSearchParams();
    if (params?.institutionId) qs.set("institutionId", params.institutionId);
    if (params?.engineCode) qs.set("engineCode", params.engineCode);
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    return miraFetch<any>("GET", `/api/v1/mira/admin/approved-records${suffix}`);
  },
  adminListPermissions() {
    return miraFetch<any>("GET", "/api/v1/mira/admin/permissions");
  },
  adminTogglePermission(id: string, isEnabled: boolean) {
    return miraFetch<any>("PATCH", `/api/v1/mira/admin/permissions/${id}`, { isEnabled });
  },
  adminNotifications() {
    return miraFetch<any>("GET", "/api/v1/mira/admin/notifications");
  },

  // --- Institute Three-Level APIs ---
  institutionThreeLevelOverview() {
    return miraFetch<any>("GET", "/api/v1/mira/institution/three-level/overview");
  },
  institutionModules(engineCode?: string) {
    const q = engineCode ? `?engineCode=${encodeURIComponent(engineCode)}` : "";
    return miraFetch<any>("GET", `/api/v1/mira/institution/modules${q}`);
  },
  institutionUsers() {
    return miraFetch<any>("GET", "/api/v1/mira/institution/users");
  },
  institutionCreateUser(payload: Record<string, any>) {
    return miraFetch<any>("POST", "/api/v1/mira/institution/users", payload);
  },
  institutionUpdateUserAssignments(userId: string, payload: Record<string, any>) {
    return miraFetch<any>("PUT", `/api/v1/mira/institution/users/${userId}/assignments`, payload);
  },
  institutionUpdateUserStatus(userId: string, status: "ACTIVE" | "SUSPENDED") {
    return miraFetch<any>("PATCH", `/api/v1/mira/institution/users/${userId}/status`, { status });
  },
  institutionResendActivation(userId: string) {
    return miraFetch<any>("POST", `/api/v1/mira/institution/users/${userId}/resend-activation`, {});
  },
  institutionSubmissions(params?: { status?: string; engineCode?: string }) {
    const qs = new URLSearchParams();
    if (params?.status) qs.set("status", params.status);
    if (params?.engineCode) qs.set("engineCode", params.engineCode);
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    return miraFetch<any>("GET", `/api/v1/mira/institution/submissions${suffix}`);
  },
  institutionSubmissionDetail(submissionId: string) {
    return miraFetch<any>("GET", `/api/v1/mira/institution/submissions/${submissionId}`);
  },
  institutionReviewSubmission(
    submissionId: string,
    payload: { decision: "UNDER_REVIEW" | "APPROVE" | "REJECT" | "REQUEST_CORRECTIONS"; remarks?: string },
  ) {
    return miraFetch<any>("POST", `/api/v1/mira/institution/submissions/${submissionId}/review`, payload);
  },
  institutionApprovedRecords(engineCode?: string) {
    const q = engineCode ? `?engineCode=${encodeURIComponent(engineCode)}` : "";
    return miraFetch<any>("GET", `/api/v1/mira/institution/approved-records${q}`);
  },
  async institutionDownloadApprovedExport(format: "csv" | "json" = "csv") {
    const session = getMiraSession();
    const res = await fetch(
      `${getBaseUrl()}/api/v1/mira/institution/approved-records/export?format=${format}`,
      { headers: session?.token ? { authorization: `Bearer ${session.token}` } : {} },
    );
    if (!res.ok) throw new Error(`Export failed (${res.status})`);
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `institute_approved_records.${format}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  },
  institutionNotifications() {
    return miraFetch<any>("GET", "/api/v1/mira/institution/notifications");
  },
  institutionMarkNotificationRead(id: string) {
    return miraFetch<any>("POST", `/api/v1/mira/institution/notifications/${id}/read`, {});
  },
  institutionUpdateProfile(payload: Record<string, any>) {
    return miraFetch<any>("PATCH", "/api/v1/mira/institution/profile", payload);
  },

  // --- Role-Based User Three-Level APIs ---
  workspaceThreeLevelOverview() {
    return miraFetch<any>("GET", "/api/v1/mira/workspace/three-level/overview");
  },
  workspaceSubmissionDetail(submissionId: string) {
    return miraFetch<any>("GET", `/api/v1/mira/workspace/three-level/submissions/${submissionId}`);
  },
  workspaceSaveDraft(payload: {
    engineCode: string;
    moduleCode: string;
    assessmentId?: string;
    answers: Array<{ promptId: string; state?: string; value?: unknown; notes?: string }>;
  }) {
    return miraFetch<any>("POST", "/api/v1/mira/workspace/submissions/draft", payload);
  },
  workspaceSubmitForApproval(payload: {
    submissionId?: string;
    engineCode?: string;
    moduleCode?: string;
    notes?: string;
  }) {
    return miraFetch<any>("POST", "/api/v1/mira/workspace/submissions/submit", payload);
  },
  authUpdateProfile(payload: { name?: string; designation?: string; department?: string; phone?: string }) {
    return miraFetch<any>("PATCH", "/api/v1/auth/me", payload);
  },
  authChangePassword(payload: { currentPassword: string; newPassword: string }) {
    return miraFetch<any>("POST", "/api/v1/auth/change-password", payload);
  },
};
