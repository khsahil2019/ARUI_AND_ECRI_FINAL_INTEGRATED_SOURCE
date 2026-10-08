import { t as cn } from "./utils-C_uf36nf.mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { nt as CircleQuestionMark } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/answer-card-Be_EM7UB.js
var import_jsx_runtime = require_jsx_runtime();
function AnswerCard({ option, selected, onSelect, size = "default", name }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		role: "radio",
		"aria-checked": selected,
		name,
		onClick: () => onSelect(option.value),
		className: cn("group relative flex w-full cursor-pointer items-start gap-4 rounded-lg border bg-card text-left transition-[border-color,background-color,box-shadow] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background", size === "default" ? "px-5 py-4" : "px-4 py-3", selected ? "border-navy bg-navy/[0.035] shadow-card" : "border-border hover:border-navy/40 hover:bg-ivory-deep/40"),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			"aria-hidden": true,
			className: cn("mt-[3px] flex size-[18px] shrink-0 items-center justify-center rounded-full border transition-colors", selected ? "border-navy bg-navy" : "border-input bg-background group-hover:border-navy/50"),
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: cn("size-[7px] rounded-full bg-primary-foreground transition-opacity", selected ? "opacity-100" : "opacity-0") })
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "min-w-0 flex-1",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: cn("block font-medium text-foreground", size === "default" ? "text-[15px]" : "text-sm"),
				children: option.label
			}), option.description && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "mt-1 block text-[13px] leading-relaxed text-muted-foreground",
				children: option.description
			})]
		})]
	});
}
function AnswerCardGroup({ options, value, onChange, columns = 1, size, allowUnsure, unsureLabel = "Not sure / Need to check", ariaLabel }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		role: "radiogroup",
		"aria-label": ariaLabel,
		className: "space-y-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: cn("grid gap-2.5", columns === 2 && "sm:grid-cols-2"),
			children: options.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnswerCard, {
				option: o,
				selected: value === o.value,
				onSelect: onChange,
				size
			}, o.value))
		}), allowUnsure && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			role: "radio",
			"aria-checked": value === "__unsure__",
			onClick: () => onChange("__unsure__"),
			className: cn("flex w-full cursor-pointer items-center gap-3 rounded-lg border border-dashed px-5 py-3 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", value === "__unsure__" ? "border-teal bg-teal-soft/60 text-foreground" : "border-input text-muted-foreground hover:border-teal/60 hover:text-foreground"),
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleQuestionMark, { className: "size-4 shrink-0 text-teal" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "font-medium",
					children: unsureLabel
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "ml-auto hidden text-xs text-muted-foreground sm:inline",
					children: "Recorded separately — never treated as “no”"
				})
			]
		})]
	});
}
//#endregion
export { AnswerCardGroup as n, AnswerCard as t };
