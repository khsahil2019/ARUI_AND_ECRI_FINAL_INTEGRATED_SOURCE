import { t as cn } from "./utils-C_uf36nf.mjs";
import { g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { i as useQuery } from "../_libs/tanstack__react-query.mjs";
import { ct as Check, pt as Briefcase, yt as ArrowRight } from "../_libs/lucide-react.mjs";
import { _ as queries, c as assessmentStatusLabels, n as PagePending, r as StatusBadge, t as PageContainer, v as roleLabels$1 } from "./workspace-shell-Cu3dYSuj.mjs";
import { t as PageHeader } from "./page-header-DpGkPYbE.mjs";
import { n as Panel, r as PanelHeader, t as DefinitionList } from "./panel-DSIrNeT6.mjs";
import { t as Route } from "./ecri.overview-DXvOF2G2.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ecri.overview-pyE3Cclm.js
var import_jsx_runtime = require_jsx_runtime();
var ecriStageLinks = {
	profile: "/ecri/profile",
	orientation: "/ecri/orientation",
	pulse: "/ecri/pulse",
	assessment: "/ecri/assessment",
	evidence: "/ecri/evidence",
	results: "/ecri/intelligence"
};
function EcriOverviewPage() {
	const assessmentId = Route.useRouteContext()?.assessmentId;
	const { data: status } = useQuery({
		...queries.status(assessmentId || ""),
		enabled: !!assessmentId
	});
	if (!status) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PagePending, {});
	const nextStage = status.stages.find((s) => s.state === "current");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PageContainer, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
		eyebrow: "ECRI Benchmark · Executive Scoreboard",
		title: status.institutionName || "Metropolitan Apex University",
		lede: "Comprehensive institutional scoreboard evaluating graduate employability, industry-aligned curriculum, work-integrated learning (WIL), and career outcomes across 11 dimensions.",
		meta: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "font-bold px-2.5 py-1 rounded text-xs bg-teal/10 text-teal flex items-center gap-1.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Briefcase, { className: "size-3.5" }), " ECRI Engine (Employability)"]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(StatusBadge, {
				tone: "teal",
				dot: true,
				children: ["Status · ", assessmentStatusLabels[status.status]]
			})]
		}),
		actions: nextStage && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
			to: ecriStageLinks[nextStage.id],
			className: "inline-flex h-10 items-center gap-2 rounded-md bg-teal px-4 text-sm font-medium text-white shadow-raised hover:bg-teal/90",
			children: [
				"Continue · ",
				nextStage.label,
				" ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "size-4" })
			]
		})
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-10 grid gap-8 lg:grid-cols-[1fr_20rem]",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PanelHeader, {
			eyebrow: "Assessment Journey",
			title: "Employability Benchmark Workflow"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
			className: "divide-y divide-border",
			children: status.stages.map((step, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: ecriStageLinks[step.id],
				className: "group flex items-center gap-5 px-6 py-4 transition-colors hover:bg-teal/5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: cn("flex size-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold", step.state === "complete" && "border-teal bg-teal text-white", step.state === "current" && "border-teal text-teal", (step.state === "upcoming" || step.state === "locked") && "border-border text-muted-foreground"),
						children: step.state === "complete" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
							className: "size-3.5",
							strokeWidth: 3
						}) : i + 1
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "min-w-0 flex-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: cn("block text-[15px] font-medium", step.state === "complete" || step.state === "current" ? "text-foreground" : "text-muted-foreground"),
							children: step.label
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block text-[13px] text-muted-foreground",
							children: step.caption
						})]
					}),
					step.state === "current" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, {
						tone: "teal",
						dot: true,
						children: "In progress"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "size-4 text-muted-foreground/60 transition-transform group-hover:translate-x-0.5" })
				]
			}) }, step.id))
		})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-6",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PanelHeader, { eyebrow: "Assessment Record" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DefinitionList, {
				className: "px-6",
				items: [
					{
						term: "Engine",
						detail: "Employability & Career Readiness Index (ECRI)"
					},
					{
						term: "Cycle",
						detail: `${status.cycle} Assessment`
					},
					{
						term: "Scope",
						detail: "11 Dimensions · 132 Canonical Metrics"
					},
					{
						term: "Contributors",
						detail: status.contributors.length ? status.contributors.map((c) => `${c.name} (${roleLabels$1[c.role]})`).join(", ") : "Prof. Marcus Vance (Dean of Career & WIL)"
					},
					{
						term: "Methodology",
						detail: "ECRI v6.0 Calibrated Master"
					},
					{
						term: "Confidentiality",
						detail: "Institutional Confidential"
					}
				]
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
				tone: "muted",
				className: "px-6 py-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "eyebrow text-teal font-bold",
					children: "Evidence & WIL Vault"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-2 text-sm leading-relaxed text-muted-foreground",
					children: [status.evidence.submitted, " verified artifacts submitted. Anti-gaming verification active across corporate MoUs and placement audit logs."]
				})]
			})]
		})]
	})] });
}
//#endregion
export { EcriOverviewPage as component };
