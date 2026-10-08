import { t as cva } from "../_libs/class-variance-authority+clsx.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { _ as useNavigate, g as Link, l as useRouterState } from "../_libs/@tanstack/react-router+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { n as queryOptions, o as useQueryClient, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { A as LayoutDashboard, C as LogOut, X as Compass, _ as Radio, ct as Check, et as ClipboardList, u as SlidersHorizontal, z as FolderOpen } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/workspace-shell-Cu3dYSuj.js
var import_jsx_runtime = require_jsx_runtime();
function getStorageKey(engine) {
	if (engine) return `${engine.toLowerCase()}.session`;
	if (typeof window !== "undefined") {
		if (window.location.pathname.startsWith("/ecri")) return "ecri.session";
		if (window.location.pathname.startsWith("/arui")) return "arui.session";
	}
	return "arui.session";
}
function readSession(engine) {
	if (typeof window === "undefined") return null;
	const key = getStorageKey(engine);
	const raw = window.localStorage.getItem(key);
	if (raw) try {
		return JSON.parse(raw);
	} catch {}
	const fallbackKeys = engine ? [getStorageKey(engine)] : ["arui.session", "ecri.session"];
	for (const fk of fallbackKeys) {
		const fRaw = window.localStorage.getItem(fk);
		if (fRaw) try {
			const s = JSON.parse(fRaw);
			if (!engine || s.engine === engine || s.productCode === engine) return s;
		} catch {}
	}
	return null;
}
function createHttpApi(baseUrl) {
	const root = baseUrl.replace(/\/$/, "");
	async function call(method, path, body) {
		let session = readSession();
		if (!session && typeof window !== "undefined") session = readSession("arui") || readSession("ecri");
		const init = {
			method,
			headers: {
				"content-type": "application/json",
				...session ? { authorization: `Bearer ${session.token}` } : {}
			}
		};
		if (body !== void 0) init.body = JSON.stringify(body);
		const res = await fetch(`${root}${path}`, init);
		if (res.status === 204) return void 0;
		if (!res.ok) {
			const text = await res.text().catch(() => "");
			throw new Error(`ARUI API ${method} ${path} failed (${res.status}): ${text}`);
		}
		return await res.json();
	}
	const a = (id) => `/assessments/${encodeURIComponent(id)}`;
	return {
		async login(input) {
			const targetEngine = (input.engine || input.productCode || "arui").toLowerCase();
			const session = await call("POST", "/auth/login", {
				...input,
				engine: targetEngine,
				productCode: targetEngine
			});
			session.engine = targetEngine;
			session.productCode = targetEngine;
			const key = getStorageKey(targetEngine);
			window.localStorage.setItem(key, JSON.stringify(session));
			return session;
		},
		async register(input) {
			const targetEngine = (input.productCode || "ecri").toLowerCase();
			const session = await call("POST", "/auth/register", {
				...input,
				productCode: targetEngine
			});
			session.engine = targetEngine;
			session.productCode = targetEngine;
			const key = getStorageKey(targetEngine);
			window.localStorage.setItem(key, JSON.stringify(session));
			return session;
		},
		async logout(engine) {
			await call("POST", "/auth/logout").catch(() => void 0);
			if (typeof window !== "undefined") {
				window.localStorage.removeItem("arui.session");
				window.localStorage.removeItem("ecri.session");
				window.localStorage.removeItem("session");
				window.localStorage.removeItem("token");
				window.localStorage.removeItem("user");
				if (engine) window.localStorage.removeItem(getStorageKey(engine));
			}
		},
		async getSession(engine) {
			return readSession(engine);
		},
		async getPortfolio() {
			return call("GET", "/entitlements/portfolio");
		},
		async purchaseEngine(productCode, input) {
			return call("POST", `/entitlements/${encodeURIComponent(productCode)}/purchase`, input || {});
		},
		getStatus: (id) => !id || id === "undefined" ? Promise.reject(/* @__PURE__ */ new Error("Missing assessment ID")) : call("GET", `${a(id)}/status`),
		getProfileForm: () => call("GET", `/methodology/profile-form`),
		getProfile: (id) => !id || id === "undefined" ? Promise.reject(/* @__PURE__ */ new Error("Missing assessment ID")) : call("GET", `${a(id)}/profile`),
		saveProfile: (id, values) => !id || id === "undefined" ? Promise.reject(/* @__PURE__ */ new Error("Missing assessment ID")) : call("PUT", `${a(id)}/profile`, { values }),
		getScreening: (id) => !id || id === "undefined" ? Promise.reject(/* @__PURE__ */ new Error("Missing assessment ID")) : call("GET", `${a(id)}/screening`),
		getNextPrompt: (id, domainCode, afterPromptId) => !id || id === "undefined" ? Promise.reject(/* @__PURE__ */ new Error("Missing assessment ID")) : call("GET", `${a(id)}/domains/${domainCode}/next${afterPromptId ? `?after=${encodeURIComponent(afterPromptId)}` : ""}`),
		getPromptById: (id, domainCode, promptId) => !id || id === "undefined" ? Promise.reject(/* @__PURE__ */ new Error("Missing assessment ID")) : call("GET", `${a(id)}/domains/${domainCode}/prompts/${encodeURIComponent(promptId)}`),
		saveResponse: (id, input) => !id || id === "undefined" ? Promise.reject(/* @__PURE__ */ new Error("Missing assessment ID")) : call("PUT", `${a(id)}/responses/${encodeURIComponent(input.promptId)}`, input),
		getEvidence: (id) => !id || id === "undefined" ? Promise.reject(/* @__PURE__ */ new Error("Missing assessment ID")) : call("GET", `${a(id)}/evidence`),
		createEvidence: (id, input) => !id || id === "undefined" ? Promise.reject(/* @__PURE__ */ new Error("Missing assessment ID")) : call("POST", `${a(id)}/evidence`, input),
		submitEvidence: (id, evidenceId) => !id || id === "undefined" ? Promise.reject(/* @__PURE__ */ new Error("Missing assessment ID")) : call("POST", `${a(id)}/evidence/${encodeURIComponent(evidenceId)}/submit`),
		getPreliminaryResults: (id) => !id || id === "undefined" ? Promise.reject(/* @__PURE__ */ new Error("Missing assessment ID")) : call("GET", `${a(id)}/results/preliminary`),
		getAssessorQueue: () => call("GET", `/assessor/queue`),
		getAssessorAssessment: (id) => !id || id === "undefined" ? Promise.reject(/* @__PURE__ */ new Error("Missing assessment ID")) : call("GET", `/assessor${a(id)}`),
		getResponseReview: (id) => !id || id === "undefined" ? Promise.reject(/* @__PURE__ */ new Error("Missing assessment ID")) : call("GET", `/assessor${a(id)}/responses`),
		getEvidenceReview: (id) => !id || id === "undefined" ? Promise.reject(/* @__PURE__ */ new Error("Missing assessment ID")) : call("GET", `/assessor${a(id)}/evidence`),
		getMetricScoring: (id) => !id || id === "undefined" ? Promise.reject(/* @__PURE__ */ new Error("Missing assessment ID")) : call("GET", `/assessor${a(id)}/metrics`),
		saveMetricScoring: (id, metricId, input) => !id || id === "undefined" ? Promise.reject(/* @__PURE__ */ new Error("Missing assessment ID")) : call("PATCH", `/assessor${a(id)}/metrics/${encodeURIComponent(metricId)}`, input),
		getContextCalibration: (id) => !id || id === "undefined" ? Promise.reject(/* @__PURE__ */ new Error("Missing assessment ID")) : call("GET", `/assessor${a(id)}/context`),
		getScoreRuns: (id) => !id || id === "undefined" ? Promise.reject(/* @__PURE__ */ new Error("Missing assessment ID")) : call("GET", `/assessor${a(id)}/score-runs`),
		requestScoreRun: (id, kind) => call("POST", `/assessor${a(id)}/score-runs`, { kind }),
		getExecutionLog: (id) => call("GET", `/assessor${a(id)}/execution-log`),
		getBenchmarkSummary: (id, peerGroupId) => !id || id === "undefined" ? Promise.reject(/* @__PURE__ */ new Error("Missing assessment ID")) : call("GET", `/benchmarking/assessments/${encodeURIComponent(id)}/summary${peerGroupId ? `?peer_group_id=${encodeURIComponent(peerGroupId)}` : ""}`),
		getPeerGroups: (productCode) => call("GET", `/benchmarking/peer-groups${productCode ? `?product_code=${encodeURIComponent(productCode)}` : ""}`)
	};
}
/**
* ARUI API CLIENT BOUNDARY
*
* `ArUiApi` is the only surface the UI talks to. Two implementations exist:
*  - mock  (src/api/mock)  — in-browser, local data, default in this repo
*  - http  (src/api/http)  — thin fetch client for the production Node.js API
*
* Select with VITE_ARUI_API_BASE_URL. When unset, the mock is used.
*/
function getResolvedBaseUrl() {
	const envUrl = {
		"BASE_URL": "/",
		"DEV": false,
		"MODE": "production",
		"PROD": true,
		"SSR": true,
		"TSS_DEV_SERVER": "false",
		"TSS_DEV_SSR_STYLES_BASEPATH": "/",
		"TSS_DEV_SSR_STYLES_ENABLED": "true",
		"TSS_DISABLE_CSRF_MIDDLEWARE_WARNING": "false",
		"TSS_INLINE_CSS_ENABLED": "false",
		"TSS_ROUTER_BASEPATH": "",
		"TSS_SERVER_FN_BASE": "/_serverFn/",
		"VITE_ARUI_API_BASE_URL": ""
	}["VITE_ARUI_API_BASE_URL"];
	if (envUrl && envUrl.trim() !== "") return envUrl.trim().replace(/\/$/, "");
	if (typeof window !== "undefined") return window.location.origin;
	return "http://localhost:4000";
}
getResolvedBaseUrl();
var instance;
function getApi() {
	const url = getResolvedBaseUrl();
	const api = instance ?? createHttpApi(url);
	instance = api;
	return api;
}
/**
* TanStack Query bindings over the ArUiApi boundary.
* Components use these; they never call the api object directly.
*/
var queries = {
	session: (engine) => queryOptions({
		queryKey: ["session", engine ?? "active"],
		queryFn: () => getApi().getSession(engine),
		staleTime: 6e4
	}),
	status: (id) => queryOptions({
		queryKey: [
			"assessment",
			id,
			"status"
		],
		queryFn: () => getApi().getStatus(id)
	}),
	profileForm: () => queryOptions({
		queryKey: ["methodology", "profile-form"],
		queryFn: () => getApi().getProfileForm(),
		staleTime: Infinity
	}),
	profile: (id) => queryOptions({
		queryKey: [
			"assessment",
			id,
			"profile"
		],
		queryFn: () => getApi().getProfile(id)
	}),
	screening: (id) => queryOptions({
		queryKey: [
			"assessment",
			id,
			"screening"
		],
		queryFn: () => getApi().getScreening(id)
	}),
	nextPrompt: (id, domain, after) => queryOptions({
		queryKey: [
			"assessment",
			id,
			"domain",
			domain,
			"next",
			after ?? "first"
		],
		queryFn: () => getApi().getNextPrompt(id, domain, after)
	}),
	promptById: (id, domain, promptId) => queryOptions({
		queryKey: [
			"assessment",
			id,
			"domain",
			domain,
			"prompt",
			promptId
		],
		queryFn: () => getApi().getPromptById(id, domain, promptId)
	}),
	evidence: (id) => queryOptions({
		queryKey: [
			"assessment",
			id,
			"evidence"
		],
		queryFn: () => getApi().getEvidence(id)
	}),
	results: (id) => queryOptions({
		queryKey: [
			"assessment",
			id,
			"results"
		],
		queryFn: () => getApi().getPreliminaryResults(id)
	}),
	assessorQueue: () => queryOptions({
		queryKey: ["assessor", "queue"],
		queryFn: () => getApi().getAssessorQueue()
	}),
	assessorAssessment: (id) => queryOptions({
		queryKey: [
			"assessor",
			id,
			"overview"
		],
		queryFn: () => getApi().getAssessorAssessment(id)
	}),
	responseReview: (id) => queryOptions({
		queryKey: [
			"assessor",
			id,
			"responses"
		],
		queryFn: () => getApi().getResponseReview(id)
	}),
	evidenceReview: (id) => queryOptions({
		queryKey: [
			"assessor",
			id,
			"evidence"
		],
		queryFn: () => getApi().getEvidenceReview(id)
	}),
	metricScoring: (id) => queryOptions({
		queryKey: [
			"assessor",
			id,
			"metrics"
		],
		queryFn: () => getApi().getMetricScoring(id)
	}),
	context: (id) => queryOptions({
		queryKey: [
			"assessor",
			id,
			"context"
		],
		queryFn: () => getApi().getContextCalibration(id)
	}),
	scoreRuns: (id) => queryOptions({
		queryKey: [
			"assessor",
			id,
			"runs"
		],
		queryFn: () => getApi().getScoreRuns(id)
	}),
	executionLog: (id) => queryOptions({
		queryKey: [
			"assessor",
			id,
			"log"
		],
		queryFn: () => getApi().getExecutionLog(id)
	})
};
function useInvalidate() {
	const qc = useQueryClient();
	return (...keys) => Promise.all(keys.map((queryKey) => qc.invalidateQueries({ queryKey })));
}
function useLogin() {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (input) => getApi().login(input),
		onSuccess: (session) => {
			qc.setQueryData(queries.session().queryKey, session);
			if (session.engine) qc.setQueryData(queries.session(session.engine).queryKey, session);
			if (session.productCode) qc.setQueryData(queries.session(session.productCode).queryKey, session);
			qc.setQueryData(queries.session("ecri").queryKey, session);
			qc.setQueryData(queries.session("arui").queryKey, session);
		}
	});
}
function useLogout() {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: () => getApi().logout(),
		onSuccess: async () => {
			await qc.cancelQueries();
			qc.clear();
		}
	});
}
function useSaveProfile(assessmentId) {
	const invalidate = useInvalidate();
	return useMutation({
		mutationFn: (values) => getApi().saveProfile(assessmentId, values),
		onSuccess: () => invalidate([
			"assessment",
			assessmentId,
			"profile"
		], [
			"assessment",
			assessmentId,
			"status"
		])
	});
}
function useSaveResponse(assessmentId) {
	const invalidate = useInvalidate();
	return useMutation({
		mutationFn: (input) => getApi().saveResponse(assessmentId, input),
		onSuccess: () => invalidate(["assessment", assessmentId])
	});
}
function useCreateEvidence(assessmentId) {
	const invalidate = useInvalidate();
	return useMutation({
		mutationFn: (input) => getApi().createEvidence(assessmentId, input),
		onSuccess: () => invalidate([
			"assessment",
			assessmentId,
			"evidence"
		], [
			"assessment",
			assessmentId,
			"status"
		])
	});
}
function useSubmitEvidence(assessmentId) {
	const invalidate = useInvalidate();
	return useMutation({
		mutationFn: (evidenceId) => getApi().submitEvidence(assessmentId, evidenceId),
		onSuccess: () => invalidate([
			"assessment",
			assessmentId,
			"evidence"
		], [
			"assessment",
			assessmentId,
			"status"
		])
	});
}
function useSaveMetricScoring(assessmentId) {
	const invalidate = useInvalidate();
	return useMutation({
		mutationFn: ({ metricId, input }) => getApi().saveMetricScoring(assessmentId, metricId, input),
		onSuccess: () => invalidate(["assessor", assessmentId])
	});
}
function useRequestScoreRun(assessmentId) {
	const invalidate = useInvalidate();
	return useMutation({
		mutationFn: (kind) => getApi().requestScoreRun(assessmentId, kind),
		onSuccess: () => invalidate(["assessor", assessmentId])
	});
}
var badge = cva("inline-flex items-center gap-1.5 rounded-sm border px-2 py-[3px] text-[10.5px] font-semibold uppercase tracking-[0.1em] leading-none whitespace-nowrap", {
	variants: { tone: {
		neutral: "border-border bg-muted text-muted-foreground",
		navy: "border-navy/20 bg-navy text-primary-foreground",
		blue: "border-blue/25 bg-blue-soft text-blue",
		teal: "border-teal/25 bg-teal-soft text-teal",
		amber: "border-amber/30 bg-amber-soft text-amber",
		rose: "border-rose/25 bg-rose-soft text-rose",
		outline: "border-border bg-transparent text-foreground",
		demo: "border-amber/40 bg-amber-soft text-foreground"
	} },
	defaultVariants: { tone: "neutral" }
});
function StatusBadge({ tone, dot, className, children, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: cn(badge({ tone }), className),
		...props,
		children: [dot && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "size-1.5 rounded-full bg-current",
			"aria-hidden": true
		}), children]
	});
}
/**
* STATIC CATALOGUE — presentation constants shared by the UI.
*
* Only names and labels live here. No scoring, routing, thresholds or
* methodology rules exist in the frontend; those belong to the backend engine
* (see src/api/README.md).
*/
/** Canonical domain names. Do not abbreviate or rename. */
var domainNames = {
	D01: "Institutional Strategy, Foresight & AI Direction",
	D02: "Governance, Responsible AI & Institutional Risk",
	D03: "Human Capability, Cognitive Readiness & AI-Ready Education",
	D04: "Curriculum & Programme Future Resilience",
	D05: "Faculty Capability & Academic Workforce Transformation",
	D06: "Student Capability, Agency & Future Readiness",
	D07: "Learning, Assessment & Evidence of Capability",
	D08: "Digital, Data & Institutional Intelligence",
	D09: "Employability, Industry & Economic Relevance",
	D10: "Research, Innovation & Knowledge Creation",
	D11: "Institutional Adaptability & AI Resilience"
};
var aruiDomainNames = domainNames;
var ecriDimensionNames = {
	D01: "Employer Demand Intelligence",
	D02: "Employability Capability Framework",
	D03: "Industry-Aligned Curriculum",
	D04: "Experiential & Practice-Based Learning",
	D05: "Career Development Infrastructure",
	D06: "Professional & Human Capabilities",
	D07: "Digital & AI-Era Work Readiness",
	D08: "Portfolio & Capability Signalling",
	D09: "Employer Engagement & Recruitment Ecosystem",
	D10: "Employment Outcome Quality",
	D11: "Career Adaptability, Lifelong Readiness & Employability Intelligence"
};
var engineConfigs = {
	arui: {
		code: "arui",
		name: "ARUI Framework",
		shortTitle: "ARUI",
		title: "AI-Resilient University Index",
		subtitle: "Institutional AI Resilience Assessment",
		domainsLabel: "11 Domains · 143 Metrics",
		scopeCount: 11,
		metricCount: 143,
		badgeTone: "navy"
	},
	ecri: {
		code: "ecri",
		name: "ECRI Benchmark",
		shortTitle: "ECRI",
		title: "Employability & Career Readiness Index",
		subtitle: "Industry Integration & Graduate Career Readiness Benchmark",
		domainsLabel: "11 Dimensions · 132 Metrics",
		scopeCount: 11,
		metricCount: 132,
		badgeTone: "teal"
	}
};
function getEngineConfig$1(engine) {
	return engine?.toLowerCase() === "ecri" ? engineConfigs.ecri : engineConfigs.arui;
}
function getFrameworkDomains(engine) {
	return engine?.toLowerCase() === "ecri" ? ecriDimensionNames : aruiDomainNames;
}
var domainCodes = Object.keys(domainNames);
var inScopeDomains = [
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
	"D11"
];
domainCodes.map((c) => domainNames[c]);
var maturityLabels = {
	0: "Absent",
	1: "Reactive",
	2: "Emerging",
	3: "Structured",
	4: "Integrated",
	5: "Adaptive"
};
/** Lifecycle statuses of an institutional assessment. */
var assessmentStatusLabels = {
	draft: "Draft",
	profile: "Profile",
	pulse: "Pulse",
	assessment: "Assessment",
	evidence: "Evidence",
	preliminary: "Preliminary",
	verified: "Verified",
	locked: "Locked"
};
var roleLabels$1 = {
	institution_admin: "Institution Admin",
	contributor: "Contributor",
	viewer: "Viewer",
	assessor: "Assessor"
};
function getEngineConfig(engine) {
	if (engine?.toLowerCase() === "ecri") return {
		code: "ecri",
		title: "Employability & Career Readiness Index",
		shortTitle: "ECRI",
		domainsLabel: "11 Dimensions · 132 Metrics"
	};
	return {
		code: "arui",
		title: "AI Resilient University",
		shortTitle: "ARUI",
		domainsLabel: "11 Domains · 143 Metrics"
	};
}
var roleLabels = {
	institution_admin: "Institutional Lead",
	contributor: "Domain Contributor",
	assessor: "Independent Assessor",
	superadmin: "Platform Administrator"
};
var aruiNav = [
	{
		to: "/arui/overview",
		label: "Overview",
		icon: LayoutDashboard,
		exact: true
	},
	{
		to: "/arui/profile",
		label: "Context Profile",
		icon: SlidersHorizontal,
		stage: "profile"
	},
	{
		to: "/arui/orientation",
		label: "Orientation",
		icon: Compass
	},
	{
		to: "/arui/pulse",
		label: "Institutional Pulse",
		icon: Radio,
		stage: "pulse"
	},
	{
		to: "/arui/assessment",
		label: "11 Domains Assessment",
		icon: ClipboardList,
		stage: "assessment"
	},
	{
		to: "/arui/evidence",
		label: "Evidence Vault",
		icon: FolderOpen,
		stage: "evidence"
	},
	{
		to: "/arui/intelligence",
		label: "Strategic Intelligence",
		icon: Compass,
		stage: "results"
	}
];
var ecriNav = [
	{
		to: "/ecri/overview",
		label: "Scoreboard Overview",
		icon: LayoutDashboard,
		exact: true
	},
	{
		to: "/ecri/profile",
		label: "Institutional & WIL Profile",
		icon: SlidersHorizontal,
		stage: "profile"
	},
	{
		to: "/ecri/orientation",
		label: "Benchmark Scope",
		icon: Compass
	},
	{
		to: "/ecri/pulse",
		label: "Placement Pulse",
		icon: Radio,
		stage: "pulse"
	},
	{
		to: "/ecri/assessment",
		label: "11 Dimensions Hub",
		icon: ClipboardList,
		stage: "assessment"
	},
	{
		to: "/ecri/evidence",
		label: "WIL Evidence Vault",
		icon: FolderOpen,
		stage: "evidence"
	},
	{
		to: "/ecri/intelligence",
		label: "Career Intelligence",
		icon: Compass,
		stage: "results"
	}
];
var workspaceNav = [
	{
		to: "/overview",
		label: "Overview",
		icon: LayoutDashboard,
		exact: true
	},
	{
		to: "/profile",
		label: "Institution Profile",
		icon: SlidersHorizontal,
		stage: "profile"
	},
	{
		to: "/orientation",
		label: "Orientation",
		icon: Compass
	},
	{
		to: "/pulse",
		label: "Institutional Pulse",
		icon: Radio,
		stage: "pulse"
	},
	{
		to: "/assessment",
		label: "Assessment",
		icon: ClipboardList,
		stage: "assessment"
	},
	{
		to: "/evidence",
		label: "Evidence",
		icon: FolderOpen,
		stage: "evidence"
	},
	{
		to: "/intelligence",
		label: "Preliminary results",
		icon: Compass,
		stage: "results"
	}
];
function Wordmark({ className, inverse, engine = "arui" }) {
	const config = getEngineConfig(engine);
	const isEcri = config.code === "ecri";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
		to: isEcri ? "/ecri/overview" : "/overview",
		className: cn("group inline-flex items-center gap-3", className),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: cn("flex size-8 items-center justify-center rounded-[5px] border font-serif text-[13px] font-bold leading-none tracking-tight", inverse ? isEcri ? "border-teal/40 bg-teal/20 text-teal" : "border-sidebar-border bg-sidebar-accent text-sidebar-foreground" : isEcri ? "border-teal bg-teal text-white" : "border-navy bg-navy text-primary-foreground"),
			children: isEcri ? "EC" : "AR"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "leading-tight",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: cn("block font-serif text-[15px] font-medium tracking-[-0.005em]", inverse ? "text-sidebar-primary" : "text-foreground"),
				children: config.title
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: cn("block text-[10px] uppercase tracking-[0.14em]", inverse ? "text-sidebar-foreground/60" : "text-muted-foreground"),
				children: config.domainsLabel
			})]
		})]
	});
}
function WorkspaceShell({ children, session, nav, navLabel = "Workspace", engine: explicitEngine, status, identity }) {
	const pathname = useRouterState().location.pathname;
	const engine = (explicitEngine || (pathname.startsWith("/ecri") ? "ecri" : "arui"))?.toLowerCase() === "ecri" ? "ecri" : "arui";
	const engineConfig = getEngineConfig(engine);
	const defaultNav = engine === "ecri" ? ecriNav : pathname.startsWith("/arui") ? aruiNav : nav || workspaceNav;
	const activeNav = nav || defaultNav;
	useNavigate();
	const qc = useQueryClient();
	const logout = useLogout();
	const items = activeNav.map((item) => ({
		...item,
		status: item.status ?? (item.stage && status ? status.stages.find((s) => s.id === item.stage)?.state : void 0)
	}));
	const resolve = (item) => Object.entries(item.params ?? {}).reduce((acc, [k, v]) => acc.replace(`$${k}`, v), item.to);
	const isActive = (to) => pathname === to || pathname.startsWith(`${to}/`);
	const current = [...items].reverse().find((n) => isActive(resolve(n)))?.label ?? navLabel;
	const id = identity ?? {
		title: status?.institutionName ?? session.institution?.name ?? (engine === "ecri" ? "ECRI Institutional Workspace" : "ARUI Institutional Workspace"),
		subtitle: `${engineConfig.shortTitle} Cycle · 2026`,
		badge: status ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(StatusBadge, {
			tone: "outline",
			className: "border-sidebar-border text-sidebar-foreground/80",
			children: ["Status · ", assessmentStatusLabels[status.status]]
		}) : null
	};
	const signOut = async () => {
		try {
			await logout.mutateAsync();
		} catch {}
		if (typeof window !== "undefined") {
			window.localStorage.removeItem("arui.session");
			window.localStorage.removeItem("ecri.session");
			window.localStorage.removeItem("session");
			window.localStorage.removeItem("token");
			window.localStorage.removeItem("user");
			window.sessionStorage.clear();
		}
		await qc.cancelQueries();
		qc.clear();
		const dest = engine === "ecri" ? "/ecri/login" : "/arui/login";
		window.location.href = dest;
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-background lg:grid lg:grid-cols-[16.5rem_1fr]",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
			className: "hidden border-r border-sidebar-border bg-sidebar text-sidebar-foreground lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "px-6 pb-6 pt-6",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wordmark, {
						inverse: true,
						engine
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
					className: "flex-1 px-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "eyebrow mb-2 px-3 text-sidebar-foreground/50",
						children: navLabel
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "space-y-0.5",
						children: items.map((item) => {
							const active = item.exact ? pathname === resolve(item) : isActive(resolve(item));
							const Icon = item.icon;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: item.to,
								params: item.params ?? {},
								className: cn("group flex items-center gap-3 rounded-md px-3 py-2.5 text-[13.5px] transition-colors", active ? "bg-sidebar-primary text-sidebar-primary-foreground font-semibold" : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-foreground"),
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "size-4 shrink-0 opacity-80" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "flex-1",
										children: item.label
									}),
									item.status && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NavStatusDot, {
										status: item.status,
										active
									})
								]
							}) }, item.to);
						})
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "border-t border-sidebar-border px-6 py-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "eyebrow text-sidebar-foreground/50",
							children: identity ? "Signed in as" : "Institution"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1.5 text-sm font-medium text-sidebar-primary",
							children: id.title
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-sidebar-foreground/60",
							children: id.subtitle
						}),
						id.badge && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-3 flex items-center gap-2",
							children: id.badge
						})
					]
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex min-h-screen flex-col",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "sticky top-0 z-20 border-b border-border bg-background/90 backdrop-blur",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex h-14 items-center justify-between gap-4 px-5 md:px-8",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex items-center gap-4 lg:hidden",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wordmark, { engine })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "hidden items-center gap-2 text-xs text-muted-foreground lg:flex",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-semibold text-foreground",
									children: id.title
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-border",
									children: "/"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: cn("font-bold px-2 py-0.5 rounded text-[11px]", engine === "ecri" ? "bg-teal/10 text-teal" : "bg-navy/10 text-navy"),
									children: [engineConfig.shortTitle, " Platform"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-border",
									children: "/"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-foreground",
									children: current
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, {
									tone: "demo",
									children: "Live"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "hidden text-xs text-muted-foreground sm:inline",
									children: [
										session.user.name,
										" · ",
										roleLabels[session.user.role]
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: signOut,
									className: "inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border px-2.5 py-1.5 text-xs font-medium text-foreground hover:bg-ivory-deep",
									"aria-label": "Sign out",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "hidden sm:inline",
										children: "Sign out"
									})]
								})
							]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
					className: "overflow-x-auto border-t border-border lg:hidden",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "flex min-w-max gap-1 px-3",
						children: items.map((item) => {
							const active = item.exact ? pathname === resolve(item) : isActive(resolve(item));
							return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: item.to,
								params: item.params ?? {},
								className: cn("block border-b-2 px-3 py-2.5 text-[13px] font-medium transition-colors", active ? "border-navy text-foreground font-semibold" : "border-transparent text-muted-foreground hover:text-foreground"),
								children: item.label
							}) }, item.to);
						})
					})
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
				className: "flex-1",
				children
			})]
		})]
	});
}
function NavStatusDot({ status, active }) {
	if (status === "complete") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: cn("flex size-4 items-center justify-center rounded-full", active ? "bg-teal/15 text-teal" : "bg-sidebar-accent text-teal"),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
			className: "size-2.5",
			strokeWidth: 3
		})
	});
	if (status === "current") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: cn("size-1.5 rounded-full", active ? "bg-blue" : "bg-blue/80") });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: cn("size-1.5 rounded-full", active ? "bg-navy/30" : "bg-sidebar-foreground/20") });
}
/** Standard content container for workspace pages. */
function PageContainer({ children, className, width = "default" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: cn("mx-auto w-full px-5 py-8 md:px-8 md:py-10 lg:px-12", width === "default" && "max-w-6xl", width === "narrow" && "max-w-4xl", width === "wide" && "max-w-7xl", className),
		children
	});
}
/** Loading placeholder that keeps the layout stable. */
function PagePending({ label = "Loading…" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageContainer, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex h-64 items-center justify-center text-sm text-muted-foreground",
		role: "status",
		"aria-live": "polite",
		children: label
	}) });
}
//#endregion
export { useSaveProfile as C, workspaceNav as E, useSaveMetricScoring as S, useSubmitEvidence as T, queries as _, WorkspaceShell as a, useLogin as b, assessmentStatusLabels as c, ecriNav as d, getApi as f, maturityLabels as g, inScopeDomains as h, Wordmark as i, domainNames as l, getFrameworkDomains as m, PagePending as n, aruiDomainNames as o, getEngineConfig$1 as p, StatusBadge as r, aruiNav as s, PageContainer as t, ecriDimensionNames as u, roleLabels$1 as v, useSaveResponse as w, useRequestScoreRun as x, useCreateEvidence as y };
