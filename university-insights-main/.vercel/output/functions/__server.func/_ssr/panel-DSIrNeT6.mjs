import { t as cn } from "./utils-C_uf36nf.mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/panel-DSIrNeT6.js
var import_jsx_runtime = require_jsx_runtime();
/** Base surface used by cards across the product. */
function Panel({ className, children, tone = "card", ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: cn("rounded-lg border", tone === "card" && "border-border bg-card shadow-card", tone === "muted" && "border-border/70 bg-ivory-deep/60", tone === "navy" && "border-navy-deep bg-navy text-primary-foreground", tone === "plain" && "border-transparent", className),
		...props,
		children
	});
}
function PanelHeader({ eyebrow, title, aside, className }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: cn("flex items-start justify-between gap-4 border-b border-border px-6 py-4", className),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [eyebrow && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "eyebrow",
			children: eyebrow
		}), title && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
			className: "mt-1 font-sans text-[15px] font-semibold tracking-normal text-foreground",
			children: title
		})] }), aside]
	});
}
function DefinitionList({ items, className }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dl", {
		className: cn("divide-y divide-border", className),
		children: items.map((it, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid grid-cols-[minmax(0,9rem)_1fr] gap-4 py-3 text-sm",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
				className: "text-muted-foreground",
				children: it.term
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
				className: "text-foreground",
				children: it.detail
			})]
		}, i))
	});
}
//#endregion
export { Panel as n, PanelHeader as r, DefinitionList as t };
