import { t as cn } from "./utils-C_uf36nf.mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { X as Compass, c as Sparkles, d as ShieldCheck, i as TriangleAlert, xt as ArrowLeftRight } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/insight-card-qJj05vHO.js
var import_jsx_runtime = require_jsx_runtime();
var styles = {
	early: {
		icon: Sparkles,
		accent: "border-l-blue",
		label: "Early signal — not your final assessment"
	},
	strength: {
		icon: ShieldCheck,
		accent: "border-l-teal",
		label: "Strength"
	},
	vulnerability: {
		icon: TriangleAlert,
		accent: "border-l-rose",
		label: "Vulnerability"
	},
	contradiction: {
		icon: ArrowLeftRight,
		accent: "border-l-amber",
		label: "Contradiction signal"
	},
	attention: {
		icon: Compass,
		accent: "border-l-navy",
		label: "Requires attention"
	}
};
function InsightCard({ kind, title, children, label, footer, className, compact }) {
	const s = styles[kind];
	const Icon = s.icon;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: cn("rounded-lg border border-border border-l-[3px] bg-card shadow-card", s.accent, compact ? "px-4 py-3.5" : "px-5 py-5", className),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "size-3.5 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "eyebrow",
					children: label ?? s.label
				})]
			}),
			title && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: cn("mt-2 font-sans font-semibold tracking-normal text-foreground", compact ? "text-sm" : "text-[15px]"),
				children: title
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: cn("text-muted-foreground leading-relaxed", title ? "mt-1.5" : "mt-2", compact ? "text-[13px]" : "text-sm"),
				children
			}),
			footer && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-3 flex flex-wrap items-center gap-2",
				children: footer
			})
		]
	});
}
function Chip({ children, tone = "neutral", className }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: cn("inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium", tone === "neutral" && "border-border bg-ivory-deep/70 text-foreground/80", tone === "navy" && "border-navy/20 bg-navy/[0.06] text-navy", tone === "teal" && "border-teal/25 bg-teal-soft text-teal", className),
		children
	});
}
//#endregion
export { InsightCard as n, Chip as t };
