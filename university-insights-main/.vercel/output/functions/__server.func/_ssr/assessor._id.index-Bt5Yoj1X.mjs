import { g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { r as useSuspenseQuery } from "../_libs/tanstack__react-query.mjs";
import { yt as ArrowRight } from "../_libs/lucide-react.mjs";
import { _ as queries, c as assessmentStatusLabels, r as StatusBadge, t as PageContainer } from "./workspace-shell-Cu3dYSuj.mjs";
import { t as PageHeader } from "./page-header-DpGkPYbE.mjs";
import { n as Panel, r as PanelHeader, t as DefinitionList } from "./panel-DSIrNeT6.mjs";
import { i as StatTile } from "./domain-viz-CWulz_ug.mjs";
import { t as Route } from "./assessor._id.index-BwV4e1nc.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/assessor._id.index-Bt5Yoj1X.js
var import_jsx_runtime = require_jsx_runtime();
function AssessorOverview() {
	const { id } = Route.useParams();
	const { data: a } = useSuspenseQuery(queries.assessorAssessment(id));
	const c = a.counts;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PageContainer, {
		width: "wide",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				eyebrow: `Assessment ${a.assessmentId}`,
				title: a.institutionName,
				lede: `Cycle ${a.cycle} · ${a.methodologyVersion}`,
				meta: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, {
					tone: "blue",
					dot: true,
					children: assessmentStatusLabels[a.status]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatTile, {
						label: "Responses",
						value: c.responses,
						detail: `${c.notSure} not sure · ${c.naRequested} N/A requested`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatTile, {
						label: "Evidence items",
						value: c.evidence,
						detail: "Awaiting or under review"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatTile, {
						label: "Metrics scored",
						value: `${c.metricsScored} / ${c.metricsTotal}`,
						detail: "M / I / O recorded by assessor"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatTile, {
						label: "Open flags",
						value: c.openFlags,
						detail: "Engine and assessor flags to resolve"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PanelHeader, {
					eyebrow: "Institution profile",
					title: "Context as declared by the institution"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DefinitionList, {
					className: "px-6",
					items: a.profileSummary.map((p) => ({
						term: p.label,
						detail: p.value
					}))
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PanelHeader, {
					eyebrow: "Applicability",
					title: "Domain applicability decisions"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "divide-y divide-border",
					children: a.applicability.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex items-start gap-4 px-6 py-3.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "w-9 font-mono text-[11px] text-muted-foreground",
								children: d.domainCode
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "min-w-0 flex-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "block text-sm text-foreground",
									children: d.domainName
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "block text-xs text-muted-foreground",
									children: d.rationale
								})]
							}),
							d.applicable === null ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, {
								tone: "neutral",
								children: "Pending"
							}) : d.applicable ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, {
								tone: "teal",
								children: d.accepted ? "Applicable" : "Applicable · unconfirmed"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, {
								tone: "amber",
								children: "N/A"
							})
						]
					}, d.domainCode))
				})] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
				tone: "muted",
				className: "mt-8 px-6 py-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "eyebrow",
					children: "Workflow"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
					className: "mt-3 grid gap-3 text-sm text-muted-foreground md:grid-cols-5",
					children: [
						["Responses", "/assessor/$id/responses"],
						["Evidence", "/assessor/$id/evidence"],
						["Metric scoring", "/assessor/$id/scoring"],
						["Context", "/assessor/$id/context"],
						["Score runs", "/assessor/$id/runs"]
					].map(([label, to], i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to,
						params: { id },
						className: "group flex items-center gap-2 text-foreground hover:underline",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-mono text-[11px] text-muted-foreground",
								children: i + 1
							}),
							label,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "size-3.5 text-muted-foreground transition-transform group-hover:translate-x-0.5" })
						]
					}) }, to))
				})]
			})
		]
	});
}
//#endregion
export { AssessorOverview as component };
