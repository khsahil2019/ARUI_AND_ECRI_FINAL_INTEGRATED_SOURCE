import { g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { r as useSuspenseQuery } from "../_libs/tanstack__react-query.mjs";
import { yt as ArrowRight } from "../_libs/lucide-react.mjs";
import { _ as queries, c as assessmentStatusLabels, r as StatusBadge, t as PageContainer } from "./workspace-shell-Cu3dYSuj.mjs";
import { t as PageHeader } from "./page-header-DpGkPYbE.mjs";
import { n as Panel } from "./panel-DSIrNeT6.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/assessor.index-Cj7KRoUy.js
var import_jsx_runtime = require_jsx_runtime();
function QueuePage() {
	const { data: queue } = useSuspenseQuery(queries.assessorQueue());
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PageContainer, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
		eyebrow: "Assessor",
		title: "Review queue",
		lede: "Institutional assessments assigned for review. Respondent inputs are read and interpreted here; the engine aggregates only what assessors record."
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Panel, {
		className: "mt-10",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
			className: "w-full text-sm",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
				className: "border-b border-border bg-ivory-deep/60 text-left text-[11px] uppercase tracking-[0.1em] text-muted-foreground",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
						className: "px-6 py-3 font-semibold",
						children: "Institution"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
						className: "px-4 py-3 font-semibold",
						children: "Cycle"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
						className: "px-4 py-3 font-semibold",
						children: "Status"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
						className: "px-4 py-3 font-semibold",
						children: "Scope"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
						className: "px-4 py-3 font-semibold",
						children: "Open flags"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
						className: "px-4 py-3 font-semibold",
						children: "Assigned"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { className: "px-4 py-3" })
				]
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", {
				className: "divide-y divide-border",
				children: queue.map((q) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
					className: "hover:bg-ivory-deep/40",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "px-6 py-4 font-medium text-foreground",
							children: q.institutionName
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "px-4 py-4 text-muted-foreground",
							children: q.cycle
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "px-4 py-4",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, {
								tone: "blue",
								dot: true,
								children: assessmentStatusLabels[q.status]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "px-4 py-4 font-mono text-xs text-muted-foreground",
							children: q.domainsInScope.join(" · ")
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "px-4 py-4",
							children: q.openFlags ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, {
								tone: "amber",
								children: q.openFlags
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-muted-foreground",
								children: "—"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "px-4 py-4 text-muted-foreground",
							children: q.assignedTo ?? "Unassigned"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "px-4 py-4 text-right",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: "/assessor/$id",
								params: { id: q.assessmentId },
								className: "inline-flex items-center gap-1.5 text-sm font-medium text-navy hover:underline",
								children: ["Open ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "size-3.5" })]
							})
						})
					]
				}, q.assessmentId))
			})]
		})
	})] });
}
//#endregion
export { QueuePage as component };
