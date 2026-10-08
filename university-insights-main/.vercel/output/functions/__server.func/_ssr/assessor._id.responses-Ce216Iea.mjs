import { r as __toESM } from "../_runtime.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { r as useSuspenseQuery } from "../_libs/tanstack__react-query.mjs";
import { _ as queries, h as inScopeDomains, r as StatusBadge, t as PageContainer } from "./workspace-shell-Cu3dYSuj.mjs";
import { t as PageHeader } from "./page-header-DpGkPYbE.mjs";
import { n as Panel } from "./panel-DSIrNeT6.mjs";
import { t as Chip } from "./insight-card-qJj05vHO.mjs";
import { t as SegmentedControl } from "./segmented-control-k0oDvWaB.mjs";
import { t as Route } from "./assessor._id.responses-D4I7BzD0.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/assessor._id.responses-Ce216Iea.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var stateTone = {
	answered: {
		tone: "teal",
		label: "Answered"
	},
	not_sure: {
		tone: "blue",
		label: "Not sure"
	},
	not_applicable_requested: {
		tone: "amber",
		label: "N/A requested"
	},
	not_answered: {
		tone: "neutral",
		label: "Not answered"
	}
};
function ResponseReview() {
	const { id } = Route.useParams();
	const { data: items } = useSuspenseQuery(queries.responseReview(id));
	const [domain, setDomain] = (0, import_react.useState)("screening");
	const [open, setOpen] = (0, import_react.useState)(null);
	const filtered = items.filter((i) => domain === "screening" ? i.domainCode === null : i.domainCode === domain);
	const options = [{
		value: "screening",
		label: "Screening"
	}, ...inScopeDomains.map((d) => ({
		value: d,
		label: d
	}))];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PageContainer, {
		width: "wide",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
			eyebrow: "Response review",
			title: "Institutional responses",
			lede: "Responses are inputs for assessor interpretation. Nothing here scores automatically; the metrics listed are those each response may inform.",
			meta: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SegmentedControl, {
				options,
				value: domain,
				onChange: setDomain,
				ariaLabel: "Domain"
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Panel, {
			className: "mt-8",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
				className: "divide-y divide-border",
				children: [filtered.map((r) => {
					const st = r.response ? stateTone[r.response.state] : stateTone.not_answered;
					const expanded = open === r.promptId;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setOpen(expanded ? null : r.promptId),
						className: "flex w-full cursor-pointer items-start gap-4 px-6 py-4 text-left hover:bg-ivory-deep/40",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "w-20 shrink-0 font-mono text-[11px] text-muted-foreground",
								children: r.promptId
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "min-w-0 flex-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "block text-xs text-muted-foreground",
									children: [r.theme, r.origin === "targeted" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "ml-2 text-amber",
										children: "targeted"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "block text-sm text-foreground",
									children: r.prompt
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, {
								tone: st.tone,
								dot: true,
								children: st.label
							})
						]
					}), expanded && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-6 border-t border-border bg-ivory-deep/30 px-6 py-5 lg:grid-cols-[minmax(0,1fr)_18rem]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "eyebrow",
							children: "Recorded response"
						}), r.response?.state === "answered" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", {
							className: "mt-2 max-h-80 overflow-auto whitespace-pre-wrap rounded-md border border-border bg-card p-4 font-sans text-[13px] leading-relaxed text-foreground",
							children: formatValue(r.response.value)
						}) : r.response?.state === "not_applicable_requested" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-2 text-sm text-foreground",
							children: [
								"Not-applicable requested. Rationale:",
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("em", { children: r.response.notApplicableRationale })
							]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-sm text-muted-foreground",
							children: r.response ? "Institution indicated it is not sure / needs to check." : "No response recorded."
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "eyebrow",
								children: "Informs metrics"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-2 flex flex-wrap gap-1.5",
								children: [r.informsMetricIds.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chip, {
									tone: "navy",
									children: m
								}, m)), r.informsMetricIds.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs text-muted-foreground",
									children: "Screening — informs routing only"
								})]
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "eyebrow",
									children: "Review state"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: cn("mt-1 text-sm capitalize", r.reviewState === "unreviewed" ? "text-muted-foreground" : "text-foreground"),
									children: r.reviewState.replace("_", " ")
								}),
								r.reviewNote && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-xs text-muted-foreground",
									children: r.reviewNote
								})
							] })]
						})]
					})] }, r.promptId);
				}), filtered.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "px-6 py-10 text-center text-sm text-muted-foreground",
					children: [
						"No prompts served for ",
						domain,
						" yet."
					]
				})]
			})
		})]
	});
}
function formatValue(v) {
	if (v === null || v === void 0) return "—";
	if (typeof v === "string") return v;
	if (Array.isArray(v) && v.every((x) => typeof x === "string")) return v.join("\n");
	return JSON.stringify(v, null, 2);
}
//#endregion
export { ResponseReview as component };
