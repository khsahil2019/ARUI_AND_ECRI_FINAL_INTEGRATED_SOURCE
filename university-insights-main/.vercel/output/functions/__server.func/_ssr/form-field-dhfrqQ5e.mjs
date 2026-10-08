import { r as __toESM } from "../_runtime.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { at as ChevronUp, ct as Check, st as ChevronDown } from "../_libs/lucide-react.mjs";
import { a as SelectItemIndicator, c as SelectPortal, d as SelectSeparator$1, f as SelectTrigger$1, i as SelectItem$1, l as SelectScrollDownButton$1, m as SelectViewport, n as SelectContent$1, o as SelectItemText, p as SelectValue$1, r as SelectIcon, s as SelectLabel$1, t as Select$1, u as SelectScrollUpButton$1 } from "../_libs/@radix-ui/react-select+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/form-field-dhfrqQ5e.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var Select = Select$1;
var SelectValue = SelectValue$1;
var SelectTrigger = import_react.forwardRef(({ className, children, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectTrigger$1, {
	ref,
	className: cn("flex h-9 w-full items-center justify-between whitespace-nowrap rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm ring-offset-background cursor-pointer data-[placeholder]:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50 [&>span]:line-clamp-1", className),
	...props,
	children: [children, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectIcon, {
		asChild: true,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: "h-4 w-4 opacity-50" })
	})]
}));
SelectTrigger.displayName = SelectTrigger$1.displayName;
var SelectScrollUpButton = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectScrollUpButton$1, {
	ref,
	className: cn("flex cursor-default items-center justify-center py-1", className),
	...props,
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronUp, { className: "h-4 w-4" })
}));
SelectScrollUpButton.displayName = SelectScrollUpButton$1.displayName;
var SelectScrollDownButton = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectScrollDownButton$1, {
	ref,
	className: cn("flex cursor-default items-center justify-center py-1", className),
	...props,
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: "h-4 w-4" })
}));
SelectScrollDownButton.displayName = SelectScrollDownButton$1.displayName;
var SelectContent = import_react.forwardRef(({ className, children, position = "popper", ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectPortal, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent$1, {
	ref,
	className: cn("relative z-50 max-h-(--radix-select-content-available-height) min-w-[8rem] overflow-y-auto overflow-x-hidden rounded-md border bg-popover text-popover-foreground shadow-md data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 origin-(--radix-select-content-transform-origin)", position === "popper" && "data-[side=bottom]:translate-y-1 data-[side=left]:-translate-x-1 data-[side=right]:translate-x-1 data-[side=top]:-translate-y-1", className),
	position,
	...props,
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectScrollUpButton, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectViewport, {
			className: cn("p-1", position === "popper" && "h-[var(--radix-select-trigger-height)] w-full min-w-[var(--radix-select-trigger-width)]"),
			children
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectScrollDownButton, {})
	]
}) }));
SelectContent.displayName = SelectContent$1.displayName;
var SelectLabel = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectLabel$1, {
	ref,
	className: cn("px-2 py-1.5 text-sm font-semibold", className),
	...props
}));
SelectLabel.displayName = SelectLabel$1.displayName;
var SelectItem = import_react.forwardRef(({ className, children, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectItem$1, {
	ref,
	className: cn("relative flex w-full cursor-default select-none items-center rounded-sm py-1.5 pl-2 pr-8 text-sm outline-none focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50", className),
	...props,
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "absolute right-2 flex h-3.5 w-3.5 items-center justify-center",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItemIndicator, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-4 w-4" }) })
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItemText, { children })]
}));
SelectItem.displayName = SelectItem$1.displayName;
var SelectSeparator = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectSeparator$1, {
	ref,
	className: cn("-mx-1 my-1 h-px bg-muted", className),
	...props
}));
SelectSeparator.displayName = SelectSeparator$1.displayName;
function Field({ label, hint, optional, children, className }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: cn("space-y-2.5", className),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-baseline justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-sm font-medium text-foreground",
					children: label
				}), optional && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-xs text-muted-foreground",
					children: "Optional"
				})]
			}),
			children,
			hint && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-[13px] leading-relaxed text-muted-foreground",
				children: hint
			})
		]
	});
}
function SelectField({ options, value, onChange, placeholder = "Select…", ariaLabel }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
		...value ? { value } : {},
		onValueChange: onChange,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
			"aria-label": ariaLabel,
			className: "h-11 bg-card text-[15px] shadow-card",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder })
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: options.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
			value: o.value,
			className: "text-[14px]",
			children: o.label
		}, o.value)) })]
	});
}
function TextInput(props) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
		...props,
		className: cn("h-11 w-full rounded-md border border-input bg-card px-3.5 text-[15px] text-foreground shadow-card placeholder:text-muted-foreground/70 focus:outline-none focus:ring-2 focus:ring-ring/60", props.className)
	});
}
function TextArea(props) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
		...props,
		className: cn("w-full resize-none rounded-md border border-input bg-card px-3.5 py-3 text-[15px] leading-relaxed text-foreground shadow-card placeholder:text-muted-foreground/70 focus:outline-none focus:ring-2 focus:ring-ring/60", props.className)
	});
}
/** Bounded text — always shows the remaining allowance. The only free-text control in respondent inputs. */
function ShortText({ value, onChange, maxLength, placeholder, ariaLabel, disabled, lines = 1, className }) {
	const left = maxLength - value.length;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: cn("relative", className),
		children: [lines === 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
			value,
			maxLength,
			placeholder,
			"aria-label": ariaLabel,
			disabled,
			onChange: (e) => onChange(e.target.value),
			className: "pr-14"
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextArea, {
			rows: lines,
			value,
			maxLength,
			placeholder,
			"aria-label": ariaLabel,
			disabled,
			onChange: (e) => onChange(e.target.value),
			className: "pr-14"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			"aria-hidden": true,
			className: cn("pointer-events-none absolute right-3 top-2.5 font-mono text-[10.5px] tabular-nums", left < 20 ? "text-amber" : "text-muted-foreground/70"),
			children: left
		})]
	});
}
function MonthInput({ value, onChange, ariaLabel, disabled, className }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
		type: "month",
		value,
		"aria-label": ariaLabel,
		disabled,
		onChange: (e) => onChange(e.target.value),
		className: cn("w-auto min-w-[11rem]", className)
	});
}
/** Multi-select rendered as toggle chips — fast to scan, no typing. */
function ChipGroup({ options, value, onChange, max, size = "default", ariaLabel, disabled }) {
	const toggle = (v) => {
		if (value.includes(v)) return onChange(value.filter((x) => x !== v));
		if (max !== void 0 && value.length >= max) return;
		onChange([...value, v]);
	};
	const full = max !== void 0 && value.length >= max;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		role: "group",
		"aria-label": ariaLabel,
		className: "flex flex-wrap gap-1.5",
		children: options.map((o) => {
			const on = value.includes(o.value);
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				role: "checkbox",
				"aria-checked": on,
				disabled: disabled || !on && full,
				onClick: () => toggle(o.value),
				title: o.description,
				className: cn("inline-flex cursor-pointer items-center gap-1.5 rounded-full border text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50", size === "default" ? "px-3 py-1.5 text-[13px]" : "px-2.5 py-1 text-xs", on ? "border-navy bg-navy text-primary-foreground" : "border-input bg-card text-foreground hover:border-navy/50"),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: cn("size-1.5 rounded-full", on ? "bg-primary-foreground" : "bg-border") }), o.label]
			}, o.value);
		})
	});
}
/** Compact single choice for 2–4 short options (Yes / No / Not sure). */
function SegmentedChoice({ options, value, onChange, ariaLabel, disabled }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		role: "radiogroup",
		"aria-label": ariaLabel,
		className: "inline-flex rounded-md border border-input bg-card p-0.5 shadow-card",
		children: options.map((o) => {
			const on = value === o.value;
			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				role: "radio",
				"aria-checked": on,
				disabled,
				onClick: () => onChange(o.value),
				className: cn("cursor-pointer rounded-[5px] px-3 py-1.5 text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", on ? "bg-navy text-primary-foreground" : "text-muted-foreground hover:text-foreground"),
				children: o.label
			}, o.value);
		})
	});
}
var yesNoUnsureOptions = [
	{
		value: "yes",
		label: "Yes"
	},
	{
		value: "no",
		label: "No"
	},
	{
		value: "unsure",
		label: "Not sure"
	}
];
//#endregion
export { SelectField as a, TextInput as c, SegmentedChoice as i, yesNoUnsureOptions as l, Field as n, ShortText as o, MonthInput as r, TextArea as s, ChipGroup as t };
