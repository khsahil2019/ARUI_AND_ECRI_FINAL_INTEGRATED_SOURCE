import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/arui.sample.why-BFKY6zxV.js
var import_jsx_runtime = require_jsx_runtime();
function Page() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-4xl",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "text-xs font-bold uppercase tracking-wider text-teal",
				children: "Why ARUI?"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-2 text-3xl font-bold",
				children: "Because AI resilience is bigger than an AI policy."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-7 space-y-4",
				children: [
					"Leadership needs a common institutional picture.",
					"Policies must connect to real implementation.",
					"Evidence must be traceable to the underlying source.",
					"AI change requires capability, not only technology.",
					"Improvement needs a frozen baseline and repeatable reassessment."
				].map((x) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-xl border border-border bg-card p-5 font-semibold",
					children: ["✓ ", x]
				}, x))
			})
		]
	});
}
//#endregion
export { Page as component };
