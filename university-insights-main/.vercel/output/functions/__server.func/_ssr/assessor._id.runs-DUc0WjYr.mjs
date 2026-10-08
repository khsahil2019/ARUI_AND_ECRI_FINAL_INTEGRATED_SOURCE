import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { r as useSuspenseQuery } from "../_libs/tanstack__react-query.mjs";
import { y as Play } from "../_libs/lucide-react.mjs";
import { _ as queries, r as StatusBadge, t as PageContainer, x as useRequestScoreRun } from "./workspace-shell-Cu3dYSuj.mjs";
import { t as Button } from "./button-PJVP9td7.mjs";
import { t as PageHeader } from "./page-header-DpGkPYbE.mjs";
import { n as Panel, r as PanelHeader } from "./panel-DSIrNeT6.mjs";
import { t as Route } from "./assessor._id.runs-3CSQzLZR.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/assessor._id.runs-DUc0WjYr.js
var import_jsx_runtime = require_jsx_runtime();
function RunsPage() {
	const { id } = Route.useParams();
	const { data: runs } = useSuspenseQuery(queries.scoreRuns(id));
	const { data: log } = useSuspenseQuery(queries.executionLog(id));
	const request = useRequestScoreRun(id);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PageContainer, {
		width: "wide",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				eyebrow: "Score runs",
				title: "Preliminary score runs and execution log",
				lede: "A run asks the engine to aggregate what assessors have recorded, under the pinned methodology version. Runs are traceable; nothing is computed in this interface.",
				actions: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					className: "h-10",
					disabled: request.isPending,
					onClick: () => request.mutate("preliminary"),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, {}),
						" ",
						request.isPending ? "Requesting…" : "Request preliminary run"
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
				className: "mt-8",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PanelHeader, {
					eyebrow: "Runs",
					title: `${runs.length} run${runs.length === 1 ? "" : "s"}`
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "divide-y divide-border",
					children: runs.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "grid gap-2 px-6 py-4 md:grid-cols-[10rem_8rem_1fr_auto] md:items-center",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-mono text-xs text-foreground",
								children: r.id
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, {
								tone: r.status === "complete" ? "teal" : r.status === "failed" ? "rose" : "blue",
								dot: true,
								className: "justify-self-start",
								children: r.status
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-sm text-muted-foreground",
								children: [
									r.kind,
									" · ",
									r.methodologyVersion,
									" · ",
									r.scope.join(", "),
									" · by ",
									r.triggeredBy,
									r.summary && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "block text-xs",
										children: r.summary
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs text-muted-foreground",
								children: new Date(r.createdAt).toLocaleString("en-GB")
							})
						]
					}, r.id))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
				className: "mt-8",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PanelHeader, {
					eyebrow: "Execution log",
					title: "Assessment · stage · domain · metric/rule · status · evidence · actor · decision"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "overflow-x-auto",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
						className: "w-full min-w-[56rem] text-xs",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: "border-b border-border bg-ivory-deep/60 text-left uppercase tracking-[0.1em] text-muted-foreground",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-6 py-2.5 font-semibold",
									children: "Time"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-3 py-2.5 font-semibold",
									children: "Stage"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-3 py-2.5 font-semibold",
									children: "Domain"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-3 py-2.5 font-semibold",
									children: "Metric / rule"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-3 py-2.5 font-semibold",
									children: "Status"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-3 py-2.5 font-semibold",
									children: "Evidence"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-3 py-2.5 font-semibold",
									children: "Actor"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-3 py-2.5 font-semibold",
									children: "Decision"
								})
							]
						}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", {
							className: "divide-y divide-border",
							children: [...log].reverse().map((e) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "whitespace-nowrap px-6 py-2 text-muted-foreground",
									children: new Date(e.timestamp).toLocaleString("en-GB")
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-3 py-2",
									children: e.stage
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-3 py-2 font-mono",
									children: e.domainCode ?? "—"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-3 py-2 font-mono",
									children: e.metricOrRule ?? "—"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-3 py-2",
									children: e.status
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-3 py-2 font-mono",
									children: e.evidenceRef ?? "—"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-3 py-2",
									children: e.actor
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-3 py-2 text-foreground",
									children: e.decision
								})
							] }, e.id))
						})]
					})
				})]
			})
		]
	});
}
//#endregion
export { RunsPage as component };
