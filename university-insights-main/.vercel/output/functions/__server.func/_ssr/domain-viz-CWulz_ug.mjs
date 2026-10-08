import { t as cn } from "./utils-C_uf36nf.mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { g as maturityLabels, r as StatusBadge } from "./workspace-shell-Cu3dYSuj.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/domain-viz-CWulz_ug.js
var import_jsx_runtime = require_jsx_runtime();
var STEPS = [
	1,
	2,
	3,
	4,
	5
];
var confidenceTone = {
	low: "rose",
	moderate: "amber",
	high: "teal"
};
var confidenceLabel = {
	low: "Low confidence",
	moderate: "Moderate confidence",
	high: "High confidence"
};
/** Maturity scale 0–5: level 0 shows no filled segment; current filled, required marked. */
function MaturityScale({ current, required, size = "default", className, inverse }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: cn("flex items-center gap-1", className),
		"aria-label": `Current ${maturityLabels[current]}${required !== void 0 ? `, required ${maturityLabels[required]}` : ""}`,
		children: STEPS.map((b) => {
			const filled = b <= current;
			const isRequired = required === b;
			const gap = required !== void 0 && b > current && b <= required;
			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: cn("relative flex-1 rounded-[2px] transition-colors", size === "large" ? "h-3" : "h-2", inverse ? filled ? "bg-primary-foreground" : gap ? "bg-primary-foreground/30" : "bg-primary-foreground/12" : filled ? "bg-navy" : gap ? "bg-blue/20" : "bg-border/80", isRequired && (inverse ? "ring-1 ring-inset ring-primary-foreground/80" : "ring-1 ring-inset ring-blue")),
				children: isRequired && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: cn("absolute -top-1.5 left-1/2 size-0 -translate-x-1/2 border-x-[4px] border-b-[5px] border-x-transparent", inverse ? "border-b-primary-foreground" : "border-b-blue"),
					"aria-hidden": true
				})
			}, b);
		})
	});
}
function ScaleLegend({ className }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: cn("flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted-foreground", className),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "inline-flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-2 w-5 rounded-[2px] bg-navy" }), " Current position"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "inline-flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-2 w-5 rounded-[2px] bg-blue/20 ring-1 ring-inset ring-blue" }), " Required maturity for this context"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "inline-flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-2 w-5 rounded-[2px] bg-border" }), " Transformation distance"]
			})
		]
	});
}
function DomainPositionRow({ domain, showConfidence = true }) {
	if (!(domain.assessed && domain.current !== void 0 && domain.required !== void 0 && domain.confidence !== void 0)) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid items-center gap-x-5 gap-y-2 py-3.5 opacity-60 md:grid-cols-[3.25rem_minmax(0,14rem)_1fr_minmax(0,9rem)_minmax(0,10rem)]",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "font-mono text-[11px] tracking-wide text-muted-foreground",
				children: domain.code
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-sm font-medium text-foreground",
				children: domain.name
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-xs text-muted-foreground md:col-span-3",
				children: "Not yet assessed"
			})
		]
	});
	const current = domain.current;
	const required = domain.required;
	const confidence = domain.confidence;
	const distance = domain.transformationDistance ?? required - current;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid items-center gap-x-5 gap-y-2 py-3.5 md:grid-cols-[3.25rem_minmax(0,14rem)_1fr_minmax(0,9rem)_minmax(0,10rem)]",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "font-mono text-[11px] tracking-wide text-muted-foreground",
				children: domain.code
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-sm font-medium text-foreground",
				children: domain.name
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MaturityScale, {
				current,
				required
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "text-xs text-muted-foreground",
				children: [
					maturityLabels[current],
					" → ",
					maturityLabels[required],
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "ml-1.5 text-foreground/70",
						children: distance === 0 ? "at required" : `${distance} level${distance > 1 ? "s" : ""}`
					})
				]
			}),
			showConfidence && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(StatusBadge, {
				tone: confidenceTone[confidence],
				dot: true,
				className: "justify-self-start",
				children: [confidence, " confidence"]
			})
		]
	});
}
function StatTile({ label, value, detail, className }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: cn("rounded-lg border border-border bg-card px-5 py-4 shadow-card", className),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "eyebrow",
				children: label
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 font-serif text-2xl leading-none text-foreground md:text-[1.75rem]",
				children: value
			}),
			detail && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-2 text-xs leading-relaxed text-muted-foreground",
				children: detail
			})
		]
	});
}
//#endregion
export { confidenceLabel as a, StatTile as i, MaturityScale as n, confidenceTone as o, ScaleLegend as r, DomainPositionRow as t };
