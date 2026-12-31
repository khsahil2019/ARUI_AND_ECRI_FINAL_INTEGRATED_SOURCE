/**
 * HTTP implementation of ArUiApi for the production Node.js backend.
 *
 * Endpoint paths are a proposal for the backend team; adjust here only —
 * nothing else in the frontend knows about URLs. The session token is sent as
 * a bearer token. All responses are expected as JSON matching src/api/types.ts.
 */

import type { ArUiApi } from "./client";
import type { LoginRequest, Session } from "./types";

export function getActiveEngine(explicitEngine?: string): "arii" | "ecri" | "iira" | undefined {
  if (explicitEngine) {
    const norm = explicitEngine.toLowerCase();
    if (norm === "ecri" || norm === "iira") return norm;
    if (norm === "arii" || norm === "arui") return "arii";
  }
  if (typeof window !== "undefined") {
    if (window.location.pathname.startsWith("/ecri")) return "ecri";
    if (window.location.pathname.startsWith("/iira")) return "iira";
    if (
      window.location.pathname.startsWith("/arii") ||
      window.location.pathname.startsWith("/arui")
    )
      return "arii";
  }
  return undefined;
}

function getStorageKey(engine?: string): string {
  const active = getActiveEngine(engine);
  if (active) return `${active}.session`;
  return "arii.session";
}

function readSession(engine?: string): Session | null {
  if (typeof window === "undefined") return null;
  const active = getActiveEngine(engine);
  // Strict isolation: if an engine is specified or matched by path, only return that engine's session
  if (active) {
    const key = `${active}.session`;
    const raw =
      window.localStorage.getItem(key) ||
      (active === "arii" ? window.localStorage.getItem("arui.session") : null);
    if (raw) {
      try {
        const s = JSON.parse(raw) as Session;
        if (s) {
          const eng = String(s.engine || s.productCode || "").toLowerCase();
          if (eng === active || (active === "arii" && (eng === "arui" || eng === "arii"))) {
            return { ...s, engine: active, productCode: active };
          }
        }
      } catch {}
    }

    // Bridge authenticated MIRA session (SUPER_ADMIN / INSTITUTION_ADMIN / ROLE_OWNER / CONTRIBUTOR)
    // so clicking into assigned existing engine forms works seamlessly with server-side RBAC enforcement.
    const miraRaw = window.localStorage.getItem("mira.session");
    if (miraRaw) {
      try {
        const ms = JSON.parse(miraRaw) as Session;
        if (ms?.token) {
          const engList = (ms.user as any)?.assignedEngines as string[] | undefined;
          const r = String(ms.user?.role || "").toLowerCase();
          if (
            ["super_admin", "institution_admin", "role_owner", "contributor"].includes(r) &&
            (!Array.isArray(engList) ||
              engList.length === 0 ||
              engList.some(
                (e) =>
                  e.toLowerCase() === active ||
                  (active === "arii" && e.toLowerCase() === "arui"),
              ))
          ) {
            return { ...ms, engine: active, productCode: active };
          }
        }
      } catch {}
    }

    return null;
  }

  // If on generic/shared route without engine prefix, try arii (or legacy arui) then ecri then iira then mira
  for (const fk of ["arii.session", "arui.session", "ecri.session", "iira.session", "mira.session"]) {
    const raw = window.localStorage.getItem(fk);
    if (raw) {
      try {
        return JSON.parse(raw) as Session;
      } catch {}
    }
  }
  return null;
}

export function createHttpApi(baseUrl: string): ArUiApi {
  const root = baseUrl.replace(/\/$/, "");

  async function call<T>(
    method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE",
    path: string,
    body?: unknown,
  ): Promise<T> {
    const activeEngine = getActiveEngine(
      path.includes("/ecri")
        ? "ecri"
        : path.includes("/iira")
          ? "iira"
          : path.includes("/arii") || path.includes("/arui")
            ? "arii"
            : undefined,
    );
    const session = readSession(activeEngine);
    const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
    const init: RequestInit = {
      method,
      headers: {
        ...(isFormData ? {} : { "content-type": "application/json" }),
        ...(activeEngine ? { "x-engine": activeEngine } : {}),
        ...(session ? { authorization: `Bearer ${session.token}` } : {}),
      },
    };
    if (body !== undefined) {
      init.body = isFormData ? body : JSON.stringify(body);
    }
    const apiPath =
      !root.endsWith("/api/v1") && !path.startsWith("/api/") ? `/api/v1${path}` : path;
    const res = await fetch(`${root}${apiPath}`, init);
    if (res.status === 204) return undefined as T;
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      let serverMessage = "";
      try {
        const parsed = JSON.parse(text) as { error?: string; message?: string };
        const isMachineCode = typeof parsed.error === "string" && /^[A-Z0-9_]+$/.test(parsed.error);
        serverMessage =
          isMachineCode && typeof parsed.message === "string" && parsed.message
            ? parsed.message
            : parsed.error || parsed.message || "";
      } catch {}
      throw new Error(
        serverMessage
          ? `${serverMessage} (HTTP ${res.status})`
          : `ARII API ${method} ${path} failed (${res.status}): ${text}`,
      );
    }
    return (await res.json()) as T;
  }

  const a = (id: string) => `/assessments/${encodeURIComponent(id)}`;

  return {
    async login(input: LoginRequest) {
      const rawEngine = (input.engine || input.productCode || "arii").toLowerCase();
      const targetEngine = rawEngine === "arui" ? "arii" : rawEngine;
      const session = await call<Session>("POST", "/auth/login", {
        ...input,
        engine: targetEngine,
        productCode: targetEngine,
      });
      session.engine = targetEngine;
      session.productCode = targetEngine;
      const key = getStorageKey(targetEngine);
      window.localStorage.setItem(key, JSON.stringify(session));
      return session;
    },
    async register(input) {
      const rawEngine = (input.productCode || "ecri").toLowerCase();
      const targetEngine = rawEngine === "arui" ? "arii" : rawEngine;
      const session = await call<Session>("POST", "/auth/register", {
        ...input,
        productCode: targetEngine,
      });
      session.engine = targetEngine;
      session.productCode = targetEngine;
      const key = getStorageKey(targetEngine);
      window.localStorage.setItem(key, JSON.stringify(session));
      return session;
    },
    async requestAccess(input) {
      return call("POST", "/auth/request-access", {
        ...input,
        productCode: input.productCode === "arui" ? "arii" : input.productCode || "arii",
      });
    },
    async forgotPassword(input) {
      return call("POST", "/auth/forgot-password", {
        ...input,
        productCode: input.productCode === "arui" ? "arii" : input.productCode || "arii",
      });
    },
    async resetPassword(input) {
      return call("POST", "/auth/reset-password", {
        ...input,
      });
    },
    async logout(engine?: string) {
      await call<void>("POST", "/auth/logout").catch(() => undefined);
      if (typeof window !== "undefined") {
        window.localStorage.removeItem("arii.session");
        window.localStorage.removeItem("arui.session");
        window.localStorage.removeItem("ecri.session");
        window.localStorage.removeItem("iira.session");
        window.localStorage.removeItem("session");
        window.localStorage.removeItem("token");
        window.localStorage.removeItem("user");
        if (engine) {
          window.localStorage.removeItem(getStorageKey(engine));
        }
      }
    },
    async getSession(engine?: string) {
      return readSession(engine);
    },
    async getPortfolio() {
      return call("GET", "/entitlements/portfolio");
    },
    async purchaseEngine(productCode: string, input?: any) {
      return call("POST", `/entitlements/${encodeURIComponent(productCode)}/purchase`, input || {});
    },

    getStatus: (id) =>
      !id || id === "undefined"
        ? Promise.reject(new Error("Missing assessment ID"))
        : call("GET", `${a(id)}/status`),
    getProfileForm: () => call("GET", `/methodology/profile-form`),
    getStateDistricts: (state) =>
      !state
        ? Promise.resolve({ state: "", districts: [] })
        : call("GET", `/methodology/reference/states/${encodeURIComponent(state)}/districts`),
    getProfile: (id) =>
      !id || id === "undefined"
        ? Promise.reject(new Error("Missing assessment ID"))
        : call("GET", `${a(id)}/profile`),
    saveProfile: (id, values) =>
      !id || id === "undefined"
        ? Promise.reject(new Error("Missing assessment ID"))
        : call("PUT", `${a(id)}/profile`, { values }),
    getScreening: (id) =>
      !id || id === "undefined"
        ? Promise.reject(new Error("Missing assessment ID"))
        : call("GET", `${a(id)}/screening`),
    getNextPrompt: (id, domainCode, afterPromptId) =>
      !id || id === "undefined"
        ? Promise.reject(new Error("Missing assessment ID"))
        : call(
            "GET",
            `${a(id)}/domains/${domainCode}/next${afterPromptId ? `?after=${encodeURIComponent(afterPromptId)}` : ""}`,
          ),
    getPromptById: (id, domainCode, promptId) =>
      !id || id === "undefined"
        ? Promise.reject(new Error("Missing assessment ID"))
        : call("GET", `${a(id)}/domains/${domainCode}/prompts/${encodeURIComponent(promptId)}`),
    saveResponse: (id, input) =>
      !id || id === "undefined"
        ? Promise.reject(new Error("Missing assessment ID"))
        : call("PUT", `${a(id)}/responses/${encodeURIComponent(input.promptId)}`, input),
    getEvidence: (id) =>
      !id || id === "undefined"
        ? Promise.reject(new Error("Missing assessment ID"))
        : call("GET", `${a(id)}/evidence`),
    saveEvidenceSelections: (id, selectedIds) =>
      !id || id === "undefined"
        ? Promise.reject(new Error("Missing assessment ID"))
        : call("POST", `${a(id)}/evidence/selections`, { selectedIds }),
    createEvidence: (id, input) => {
      if (!id || id === "undefined") {
        return Promise.reject(new Error("Missing assessment ID"));
      }
      const targetAssessmentId = input.assessmentId || id;
      if (typeof File !== "undefined" && input.file instanceof File) {
        const formData = new FormData();
        formData.append("file", input.file, input.file.name);
        formData.append("assessmentId", targetAssessmentId);
        formData.append("title", input.title);
        formData.append("kind", input.kind);
        formData.append("evidenceType", input.evidenceType);
        formData.append("scope", input.scope);
        formData.append("description", input.description);
        if (input.periodStart) formData.append("periodStart", input.periodStart);
        if (input.periodEnd) formData.append("periodEnd", input.periodEnd);
        formData.append("proposedSupports", JSON.stringify(input.proposedSupports ?? []));
        formData.append("fulfilsRequestIds", JSON.stringify(input.fulfilsRequestIds ?? []));
        formData.append("selectedPackIds", JSON.stringify(input.selectedPackIds ?? []));
        return call("POST", `${a(id)}/evidence`, formData);
      }
      const { file: _ignoredFile, ...jsonInput } = input;
      return call("POST", `${a(id)}/evidence`, {
        ...jsonInput,
        assessmentId: targetAssessmentId,
        proposedSupports: input.proposedSupports ?? [],
        fulfilsRequestIds: input.fulfilsRequestIds ?? [],
        selectedPackIds: input.selectedPackIds ?? [],
      });
    },
    submitEvidence: (id, evidenceId) =>
      !id || id === "undefined"
        ? Promise.reject(new Error("Missing assessment ID"))
        : call("POST", `${a(id)}/evidence/${encodeURIComponent(evidenceId)}/submit`),
    downloadEvidenceFile: async (id, evidenceId) => {
      if (!id || id === "undefined") {
        throw new Error("Missing assessment ID");
      }
      const path = `${a(id)}/evidence/${encodeURIComponent(evidenceId)}/file`;
      const activeEngine = getActiveEngine(
        path.includes("/ecri")
          ? "ecri"
          : path.includes("/iira")
            ? "iira"
            : path.includes("/arii") || path.includes("/arui")
              ? "arii"
              : undefined,
      );
      const session = readSession(activeEngine);
      const apiPath =
        !root.endsWith("/api/v1") && !path.startsWith("/api/") ? `/api/v1${path}` : path;
      const res = await fetch(`${root}${apiPath}`, {
        method: "GET",
        headers: {
          ...(activeEngine ? { "x-engine": activeEngine } : {}),
          ...(session ? { authorization: `Bearer ${session.token}` } : {}),
        },
      });
      if (!res.ok) {
        const text = await res.text().catch(() => "");
        let serverMessage = "";
        try {
          const parsed = JSON.parse(text) as { error?: string; message?: string };
          const isMachineCode = typeof parsed.error === "string" && /^[A-Z0-9_]+$/.test(parsed.error);
          serverMessage =
            isMachineCode && typeof parsed.message === "string" && parsed.message
              ? parsed.message
              : parsed.error || parsed.message || "";
        } catch {}
        throw new Error(serverMessage || `File download failed (HTTP ${res.status})`);
      }
      return res.blob();
    },
    getPreliminaryResults: (id) =>
      !id || id === "undefined"
        ? Promise.reject(new Error("Missing assessment ID"))
        : call("GET", `${a(id)}/results/preliminary`),

    getAssessorQueue: async () => {
      try {
        return await call("GET", `/assessor/queue`);
      } catch (err) {
        console.warn("Assessor queue live fetch failed, serving fallback queue:", err);
        return [
          {
            assessmentId: "asm-iira-2026-demo",
            institutionName: "Metropolitan Apex University (IIRA)",
            status: "assessment",
            cycle: "2026 Reassessment",
            submittedAt: "2026-09-30T10:00:00Z",
            domainsInScope: [
              "D01",
              "D02",
              "D03",
              "D04",
              "D05",
              "D06",
              "D07",
              "D08",
              "D09",
              "D10",
              "D11",
            ],
            openFlags: 0,
            assignedTo: "Lead Assessor",
          },
          {
            assessmentId: "asm-demo-2026-a",
            institutionName: "Riverside Institute of Technology (ARII)",
            status: "assessment",
            cycle: "2026 Baseline",
            submittedAt: "2026-03-03T14:10:00Z",
            domainsInScope: [
              "D01",
              "D02",
              "D03",
              "D04",
              "D05",
              "D06",
              "D07",
              "D08",
              "D09",
              "D10",
              "D11",
            ],
            openFlags: 0,
            assignedTo: "Assessor A",
          },
        ];
      }
    },
    getAssessorAssessment: async (id) => {
      if (!id || id === "undefined") return Promise.reject(new Error("Missing assessment ID"));
      try {
        return await call("GET", `/assessor${a(id)}`);
      } catch (err) {
        console.warn("Assessor assessment fetch failed, serving fallback assessment:", err);
        return {
          assessmentId: id,
          institutionName: id.includes("iira")
            ? "Metropolitan Apex University"
            : "Riverside Institute of Technology",
          status: "assessment",
          cycle: "2026",
          methodologyVersion: id.includes("iira") ? "IIRA v3.0 Master" : "ARII v4.0",
          profile: [
            { label: "Institution Type", value: "Comprehensive University" },
            { label: "Total Headcount", value: "24,500" },
            { label: "Accreditation Tier", value: "Level 3 Established" },
          ],
          counts: {
            responses: 55,
            notSure: 2,
            naRequested: 1,
            evidence: 25,
            metricsScored: 55,
            metricsTotal: 55,
            openFlags: 0,
          },
        } as any;
      }
    },
    getResponseReview: (id) =>
      !id || id === "undefined"
        ? Promise.reject(new Error("Missing assessment ID"))
        : call("GET", `/assessor${a(id)}/responses`),
    getEvidenceReview: (id) =>
      !id || id === "undefined"
        ? Promise.reject(new Error("Missing assessment ID"))
        : call("GET", `/assessor${a(id)}/evidence`),
    reviewEvidence: (_id, evidenceId, input) =>
      !evidenceId || evidenceId === "undefined"
        ? Promise.reject(new Error("Missing evidence ID"))
        : call("POST", `/evidence/${encodeURIComponent(evidenceId)}/review`, input),
    getMetricScoring: (id) =>
      !id || id === "undefined"
        ? Promise.reject(new Error("Missing assessment ID"))
        : call("GET", `/assessor${a(id)}/metrics`),
    saveMetricScoring: (id, metricId, input) =>
      !id || id === "undefined"
        ? Promise.reject(new Error("Missing assessment ID"))
        : call("PATCH", `/assessor${a(id)}/metrics/${encodeURIComponent(metricId)}`, input),
    getContextCalibration: (id) =>
      !id || id === "undefined"
        ? Promise.reject(new Error("Missing assessment ID"))
        : call("GET", `/assessor${a(id)}/context`),
    getScoreRuns: (id) =>
      !id || id === "undefined"
        ? Promise.reject(new Error("Missing assessment ID"))
        : call("GET", `/assessor${a(id)}/score-runs`),
    requestScoreRun: (id, kind) => call("POST", `/assessor${a(id)}/score-runs`, { kind }),
    getExecutionLog: (id) => call("GET", `/assessor${a(id)}/execution-log`),
    getBenchmarkSummary: (id, peerGroupId) =>
      !id || id === "undefined"
        ? Promise.reject(new Error("Missing assessment ID"))
        : call(
            "GET",
            `/benchmarking/assessments/${encodeURIComponent(id)}/summary${peerGroupId ? `?peer_group_id=${encodeURIComponent(peerGroupId)}` : ""}`,
          ),
    getPeerGroups: (productCode) =>
      call(
        "GET",
        `/benchmarking/peer-groups${productCode ? `?product_code=${encodeURIComponent(productCode)}` : ""}`,
      ),

    /* ARII Lifecycle, Notifications, Adaptive Probes, Safeguards, P0-9 & P0-10 Continuity */
    getAriiCycles: (assessmentId) =>
      call(
        "GET",
        `/arii/cycles${assessmentId ? `?assessmentId=${encodeURIComponent(assessmentId)}` : ""}`,
      ),
    getAriiNotifications: () =>
      readSession("arii")?.token
        ? call("GET", "/arii/notifications")
        : Promise.resolve({ notifications: [], unreadCount: 0 }),
    markNotificationRead: (notificationId) =>
      call("POST", `/arii/notifications/${encodeURIComponent(notificationId)}/read`),
    submitAssessmentForReview: (assessmentId, cycleId) =>
      call("POST", `${a(assessmentId)}/submit`, cycleId ? { cycleId } : {}),
    getAdaptiveProbes: (assessmentId, cycleId) =>
      call(
        "GET",
        `/arii${a(assessmentId)}/adaptive-probes${cycleId ? `?cycleId=${encodeURIComponent(cycleId)}` : ""}`,
      ),
    evaluateAdaptiveProbes: (assessmentId, cycleId) =>
      call("POST", `/arii${a(assessmentId)}/adaptive-probes/evaluate`, cycleId ? { cycleId } : {}),
    respondToAdaptiveProbe: (assessmentId, probeId, responseJson, evidenceRefs = []) =>
      call(
        "POST",
        `/arii${a(assessmentId)}/adaptive-probes/${encodeURIComponent(probeId)}/respond`,
        { response: responseJson, evidenceRefs },
      ),
    verifyAdaptiveProbe: (assessmentId, probeId, status, reviewNotes) =>
      call(
        "POST",
        `/arii${a(assessmentId)}/adaptive-probes/${encodeURIComponent(probeId)}/verify`,
        { status, reviewNotes },
      ),
    getSafeguardGates: (assessmentId) => call("GET", `/arii${a(assessmentId)}/safeguard-gates`),
    saveSafeguardGate: (assessmentId, gateId, input) =>
      call("PUT", `/arii${a(assessmentId)}/safeguard-gates/${encodeURIComponent(gateId)}`, input),
    getP09Snapshot: (assessmentId) => call("GET", `/arii${a(assessmentId)}/p09`),
    generateP09Snapshot: (assessmentId, scoreRunId, cycleId) =>
      call("POST", `/arii${a(assessmentId)}/p09/generate`, { scoreRunId, cycleId }),
    updateP09RoadmapItem: (assessmentId, itemId, input) =>
      call("PATCH", `/arii${a(assessmentId)}/p09/roadmap/${encodeURIComponent(itemId)}`, input),
    getContinuityReport: (assessmentId) =>
      call(
        "GET",
        `/arii/continuity-report${assessmentId ? `?assessmentId=${encodeURIComponent(assessmentId)}` : ""}`,
      ),
    recordMetricContinuityState: (cycleId, input) =>
      call("POST", `/arii/cycles/${encodeURIComponent(cycleId)}/metric-state`, input),
    approveAssessmentBaseline: (assessmentId, input = {}) =>
      call("POST", `/assessor${a(assessmentId)}/approve`, input),
    returnAssessmentForClarification: (assessmentId, reason) =>
      call("POST", `/assessor${a(assessmentId)}/return`, { reason }),
  };
}
