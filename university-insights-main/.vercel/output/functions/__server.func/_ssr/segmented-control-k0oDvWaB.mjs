import { t as cn } from "./utils-C_uf36nf.mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/segmented-control-k0oDvWaB.js
var import_jsx_runtime = require_jsx_runtime();
function SegmentedControl({ options, value, onChange, className, ariaLabel }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		role: "radiogroup",
		"aria-label": ariaLabel,
		className: cn("inline-flex max-w-full flex-wrap gap-px overflow-hidden rounded-md border border-input bg-input/60 p-px", className),
		children: options.map((o) => {
			const active = value === o.value;
			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				role: "radio",
				"aria-checked": active,
				onClick: () => onChange(o.value),
				className: cn("cursor-pointer rounded-[5px] px-3.5 py-2 text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", active ? "bg-navy text-primary-foreground shadow-card" : "bg-card text-muted-foreground hover:bg-ivory-deep hover:text-foreground"),
				children: o.label
			}, o.value);
		})
	});
}
//#endregion
export { SegmentedControl as t };
