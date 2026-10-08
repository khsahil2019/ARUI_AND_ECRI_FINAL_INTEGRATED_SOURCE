import { t as cn } from "./_ssr/utils-C_uf36nf.mjs";
import { g as Link, l as useRouterState } from "./_libs/@tanstack/react-router+[...].mjs";
import { o as require_jsx_runtime } from "./_libs/@radix-ui/react-collection+[...].mjs";
import { r as useSuspenseQuery } from "./_libs/tanstack__react-query.mjs";
import { ct as Check, yt as ArrowRight } from "./_libs/lucide-react.mjs";
import { _ as queries, m as getFrameworkDomains, p as getEngineConfig$1, r as StatusBadge, t as PageContainer } from "./_ssr/workspace-shell-Cu3dYSuj.mjs";
import { t as CoverageBar } from "./_ssr/progress-J_BgIH2C.mjs";
import { t as Route } from "./_workspace.assessment.index-CPUvc-e9.mjs";
import { t as PageHeader } from "./_ssr/page-header-DpGkPYbE.mjs";
import { n as Panel } from "./_ssr/panel-DSIrNeT6.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/_workspace.assessment.index-BEXb6LmO.js
var import_jsx_runtime = require_jsx_runtime();
function AssessmentHub() {
	const { assessmentId } = Route.useRouteContext();
	const { data: status } = useSuspenseQuery(queries.status(assessmentId));
	const routerState = useRouterState();
	const engine = new URLSearchParams(routerState.location.search).get("engine")?.toLowerCase() === "ecri" ? "ecri" : "arui";
	const engineConfig = getEngineConfig$1(engine);
	const frameworkDomains = getFrameworkDomains(engine);
	const inScope = status.domains.filter((d) => d.inScope);
	const later = status.domains.filter((d) => !d.inScope);
	const next = inScope.find((d) => d.state !== "complete");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PageContainer, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
			eyebrow: `${engineConfig.name} · Assessment Matrix`,
			title: `The ${engineConfig.scopeCount} ${engine === "ecri" ? "Dimensions" : "Domains"} of ${engineConfig.shortTitle}`,
			lede: `Exhaustive institutional evaluation of ${engineConfig.title} across ${engineConfig.domainsLabel}. Complete the areas in any order and return at any time.`,
			meta: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: cn("font-bold px-2.5 py-1 rounded text-xs", engine === "ecri" ? "bg-teal/10 text-teal" : "bg-navy/10 text-navy"),
					children: [engineConfig.shortTitle, " Mode"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(StatusBadge, {
					tone: "outline",
					children: [
						"Coverage · ",
						inScope.length,
						" of ",
						status.domains.length,
						" ",
						engine === "ecri" ? "dimensions" : "domains"
					]
				})]
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mt-10 grid gap-4",
			children: inScope.map((d) => {
				const pct = d.themesTotal ? d.themesExplored / d.themesTotal : 0;
				const displayName = frameworkDomains[d.code] || d.name;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/assessment/$domain",
					params: { domain: d.code },
					search: { engine },
					className: cn("group grid gap-5 rounded-xl border bg-card px-6 py-6 shadow-card transition-colors hover:border-navy/40 md:grid-cols-[4rem_1fr_14rem_auto] md:items-center", next?.code === d.code ? "border-navy/40" : "border-border"),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-mono text-sm text-muted-foreground",
							children: d.code
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block font-serif text-xl leading-snug text-foreground",
							children: displayName
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "mt-1 block text-[13px] text-muted-foreground",
							children: [
								d.state === "not_started" && "Not started",
								d.state === "in_progress" && `Exploring theme ${Math.min(d.themesExplored + 1, d.themesTotal)} of ${d.themesTotal}`,
								d.state === "complete" && `All ${d.themesTotal} themes explored`,
								d.targetedFollowUp && " · targeted follow-up added"
							]
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CoverageBar, {
							value: pct,
							tone: d.state === "complete" ? "teal" : "navy"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "mt-1.5 block text-[11px] text-muted-foreground",
							children: [
								d.themesExplored,
								" of ",
								d.themesTotal,
								" themes"
							]
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "inline-flex items-center gap-2 text-sm font-medium text-navy",
							children: [d.state === "complete" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-4 text-teal" }), " Review"] }) : d.state === "in_progress" ? "Continue" : "Begin", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "size-4 transition-transform group-hover:translate-x-0.5" })]
						})
					]
				}, d.code);
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
			tone: "muted",
			className: "mt-10 px-6 py-5",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "eyebrow",
				children: "Later cycles · not yet assessed"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-3 grid gap-x-8 gap-y-2 text-[13.5px] text-muted-foreground sm:grid-cols-2",
				children: later.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex items-baseline gap-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-mono text-[11px]",
							children: d.code
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "flex-1",
							children: d.name
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[11px] uppercase tracking-[0.1em]",
							children: "Not yet assessed"
						})
					]
				}, d.code))
			})]
		})
	] });
}
//#endregion
export { AssessmentHub as component };
