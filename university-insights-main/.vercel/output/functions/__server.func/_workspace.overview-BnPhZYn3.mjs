import { t as cn } from "./_ssr/utils-C_uf36nf.mjs";
import { g as Link, l as useRouterState } from "./_libs/@tanstack/react-router+[...].mjs";
import { o as require_jsx_runtime } from "./_libs/@radix-ui/react-collection+[...].mjs";
import { i as useQuery } from "./_libs/tanstack__react-query.mjs";
import { ct as Check, yt as ArrowRight } from "./_libs/lucide-react.mjs";
import { _ as queries, c as assessmentStatusLabels, n as PagePending, p as getEngineConfig$1, r as StatusBadge, t as PageContainer, v as roleLabels$1 } from "./_ssr/workspace-shell-Cu3dYSuj.mjs";
import { t as PageHeader } from "./_ssr/page-header-DpGkPYbE.mjs";
import { n as Panel, r as PanelHeader, t as DefinitionList } from "./_ssr/panel-DSIrNeT6.mjs";
import { t as Route } from "./_workspace.overview-boTbczi3.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/_workspace.overview-BnPhZYn3.js
var import_jsx_runtime = require_jsx_runtime();
var stageLinks = {
	profile: "/profile",
	orientation: "/orientation",
	pulse: "/pulse",
	assessment: "/assessment",
	evidence: "/evidence",
	results: "/intelligence"
};
function OverviewPage() {
	const { session, assessmentId } = Route.useRouteContext();
	const routerState = useRouterState();
	const { data: status } = useQuery({
		...queries.status(assessmentId || ""),
		enabled: !!assessmentId
	});
	if (!status) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PagePending, {});
	const engine = new URLSearchParams(routerState.location.search).get("engine")?.toLowerCase() === "ecri" ? "ecri" : "arui";
	const engineConfig = getEngineConfig$1(engine);
	const nextStage = status.stages.find((s) => s.state === "current");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PageContainer, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
		eyebrow: `${engineConfig.name} · Workspace Overview`,
		title: status.institutionName,
		lede: `Institutional assessment workspace for ${engineConfig.title}. Track progress across profile, pulse, ${engineConfig.domainsLabel}, evidence vault, and executive intelligence.`,
		meta: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: cn("font-bold px-2.5 py-1 rounded text-xs", engine === "ecri" ? "bg-teal/10 text-teal" : "bg-navy/10 text-navy"),
				children: [engineConfig.shortTitle, " Mode"]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(StatusBadge, {
				tone: "blue",
				dot: true,
				children: ["Status · ", assessmentStatusLabels[status.status]]
			})]
		}),
		actions: nextStage && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
			to: stageLinks[nextStage.id],
			search: { engine },
			className: "inline-flex h-10 items-center gap-2 rounded-md bg-navy px-4 text-sm font-medium text-primary-foreground shadow-raised hover:bg-navy-deep",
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
			eyebrow: "Assessment journey",
			title: "Where the assessment stands"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
			className: "divide-y divide-border",
			children: status.stages.map((step, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: stageLinks[step.id],
				search: { engine },
				className: "group flex items-center gap-5 px-6 py-4 transition-colors hover:bg-ivory-deep/50",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: cn("flex size-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold", step.state === "complete" && "border-teal bg-teal text-primary-foreground", step.state === "current" && "border-navy text-navy", (step.state === "upcoming" || step.state === "locked") && "border-border text-muted-foreground"),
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
						tone: "blue",
						dot: true,
						children: "In progress"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "size-4 text-muted-foreground/60 transition-transform group-hover:translate-x-0.5" })
				]
			}) }, step.id))
		})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-6",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PanelHeader, { eyebrow: "Assessment record" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DefinitionList, {
				className: "px-6",
				items: [
					{
						term: "Engine",
						detail: `${engineConfig.name} (${engineConfig.title})`
					},
					{
						term: "Cycle",
						detail: `${status.cycle} Assessment`
					},
					{
						term: "Scope",
						detail: engineConfig.domainsLabel
					},
					{
						term: "Contributors",
						detail: status.contributors.length ? status.contributors.map((c) => `${c.name} (${roleLabels$1[c.role]})`).join(", ") : "None yet invited"
					},
					{
						term: "Methodology",
						detail: engine === "ecri" ? "ECRI v6.0 Calibrated Master (132 Metrics)" : status.methodologyVersion
					},
					{
						term: "Confidentiality",
						detail: status.confidentiality
					}
				]
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
				tone: "muted",
				className: "px-6 py-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "eyebrow",
					children: "Evidence Vault"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-2 text-sm leading-relaxed text-muted-foreground",
					children: [
						status.evidence.submitted,
						" submitted · ",
						status.evidence.drafts,
						" in draft. Verified against the ",
						engineConfig.shortTitle,
						" evidence intelligence rubric."
					]
				})]
			})]
		})]
	})] });
}
//#endregion
export { OverviewPage as component };
