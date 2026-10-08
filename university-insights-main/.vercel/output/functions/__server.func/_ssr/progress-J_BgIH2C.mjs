import { t as cn } from "./utils-C_uf36nf.mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { D as LoaderCircle, Q as CloudCheck, ct as Check } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/progress-J_BgIH2C.js
var import_jsx_runtime = require_jsx_runtime();
/** Meaningful progress: segments per signal, never "Question X of 143". */
function SignalProgress({ label, caption, current, total, className, align = "left" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: cn("flex flex-col gap-2", align === "right" && "items-end", className),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: cn("flex items-baseline gap-3", align === "right" && "flex-row-reverse"),
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "eyebrow text-foreground/70",
				children: label
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-xs text-muted-foreground",
				children: caption
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex w-full max-w-[16rem] gap-1",
			"aria-hidden": true,
			children: Array.from({ length: total }).map((_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: cn("h-[3px] flex-1 rounded-full transition-colors duration-500", i < current ? "bg-navy" : i === current ? "bg-blue/50" : "bg-border") }, i))
		})]
	});
}
/** Vertical step rail for guided setup flows. */
function StepList({ steps, currentIndex, completed, onSelect, className }) {
	const done = new Set(completed);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
		className: cn("space-y-1", className),
		children: steps.map((s, i) => {
			const isCurrent = i === currentIndex;
			const isDone = done.has(s.id);
			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: () => onSelect?.(i),
				disabled: !onSelect,
				className: cn("flex w-full cursor-pointer items-start gap-3 rounded-md px-3 py-2.5 text-left transition-colors disabled:cursor-default", isCurrent ? "bg-card shadow-card" : "hover:bg-ivory-deep/70"),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: cn("mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border text-[10px] font-semibold", isDone ? "border-teal bg-teal text-primary-foreground" : isCurrent ? "border-navy text-navy" : "border-border text-muted-foreground"),
					children: isDone ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
						className: "size-3",
						strokeWidth: 3
					}) : i + 1
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: cn("block text-sm font-medium", isCurrent ? "text-foreground" : "text-muted-foreground"),
						children: s.label || s.title
					}), s.description && isCurrent && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "mt-0.5 block text-xs text-muted-foreground",
						children: s.description
					})]
				})]
			}) }, s.id);
		})
	});
}
function SaveIndicator({ state, time, className }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: cn("inline-flex items-center gap-1.5 text-xs text-muted-foreground", className),
		"aria-live": "polite",
		children: state === "saving" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-3.5 animate-spin" }), " Saving…"] }) : state === "saved" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CloudCheck, { className: "size-3.5 text-teal" }),
			" Saved",
			time ? ` · ${time}` : ""
		] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CloudCheck, { className: "size-3.5" }), " Autosave on"] })
	});
}
function CoverageBar({ value, className, tone = "navy" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: cn("h-1.5 w-full overflow-hidden rounded-full bg-border/80", className),
		role: "progressbar",
		"aria-valuenow": Math.round(value * 100),
		"aria-valuemin": 0,
		"aria-valuemax": 100,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: cn("h-full rounded-full transition-[width] duration-700", tone === "navy" && "bg-navy", tone === "teal" && "bg-teal", tone === "blue" && "bg-blue"),
			style: { width: `${Math.round(value * 100)}%` }
		})
	});
}
//#endregion
export { StepList as i, SaveIndicator as n, SignalProgress as r, CoverageBar as t };
