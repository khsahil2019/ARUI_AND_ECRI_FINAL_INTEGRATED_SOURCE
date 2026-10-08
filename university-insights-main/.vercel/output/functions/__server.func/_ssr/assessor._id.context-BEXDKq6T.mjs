import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { r as useSuspenseQuery } from "../_libs/tanstack__react-query.mjs";
import { _ as queries, g as maturityLabels, r as StatusBadge, t as PageContainer } from "./workspace-shell-Cu3dYSuj.mjs";
import { t as PageHeader } from "./page-header-DpGkPYbE.mjs";
import { n as Panel } from "./panel-DSIrNeT6.mjs";
import { n as MaturityScale } from "./domain-viz-CWulz_ug.mjs";
import { t as Route } from "./assessor._id.context-CZr_zmpX.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/assessor._id.context-BEXDKq6T.js
var import_jsx_runtime = require_jsx_runtime();
function ContextPage() {
	const { id } = Route.useParams();
	const { data: rows } = useSuspenseQuery(queries.context(id));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PageContainer, {
		width: "wide",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
			eyebrow: "Context calibration",
			title: "Required maturity and transformation distance",
			lede: "Required maturity is derived by the engine from the institution's context profile. Transformation distance is Required − Current and is diagnostic only — it never adjusts a score. Overrides need a reason, evidence and second review."
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Panel, {
			className: "mt-8",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
				className: "w-full text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
					className: "border-b border-border bg-ivory-deep/60 text-left text-[11px] uppercase tracking-[0.1em] text-muted-foreground",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "px-6 py-3 font-semibold",
							children: "Domain"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "px-4 py-3 font-semibold",
							children: "Scale"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "px-4 py-3 font-semibold",
							children: "Required"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "px-4 py-3 font-semibold",
							children: "Current"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "px-4 py-3 font-semibold",
							children: "Distance"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "px-4 py-3 font-semibold",
							children: "Source"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "px-4 py-3 font-semibold",
							children: "Second review"
						})
					]
				}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", {
					className: "divide-y divide-border",
					children: rows.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "align-top",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
								className: "px-6 py-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "block font-mono text-[11px] text-muted-foreground",
										children: r.domainCode
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "block text-foreground",
										children: r.domainName
									}),
									r.rationale && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "mt-1 block max-w-md text-xs leading-relaxed text-muted-foreground",
										children: r.rationale
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "w-48 px-4 py-4",
								children: r.currentMaturity !== null && r.requiredMaturity !== null ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MaturityScale, {
									current: r.currentMaturity,
									required: r.requiredMaturity,
									className: "mt-1.5"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs text-muted-foreground",
									children: "Pending"
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-4 py-4",
								children: r.requiredMaturity !== null ? `${r.requiredMaturity} · ${maturityLabels[r.requiredMaturity]}` : "—"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-4 py-4",
								children: r.currentMaturity !== null ? `${r.currentMaturity} · ${maturityLabels[r.currentMaturity]}` : "—"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-4 py-4 font-mono",
								children: r.transformationDistance ?? "—"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
								className: "px-4 py-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, {
									tone: r.source === "engine" ? "teal" : r.source === "assessor_override" ? "amber" : "neutral",
									children: r.source.replace("_", " ")
								}), r.overrideRequested && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "mt-1 block text-[11px] text-amber",
									children: "Override requested"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-4 py-4 text-muted-foreground capitalize",
								children: r.secondReview.replace("_", " ")
							})
						]
					}, r.domainCode))
				})]
			})
		})]
	});
}
//#endregion
export { ContextPage as component };
