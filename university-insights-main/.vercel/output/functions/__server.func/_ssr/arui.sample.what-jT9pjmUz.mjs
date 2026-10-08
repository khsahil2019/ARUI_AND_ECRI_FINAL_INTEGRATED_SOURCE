import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/arui.sample.what-jT9pjmUz.js
var import_jsx_runtime = require_jsx_runtime();
function Page() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-4xl",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "text-xs font-bold uppercase tracking-wider text-teal",
				children: "What is ARUI?"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-2 text-3xl font-bold",
				children: "A structured view of institutional AI resilience."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-5 text-muted-foreground leading-8",
				children: "ARUI asks whether AI-related capability is present, operating, evidenced and adaptable across the university. It combines a versioned 143-metric registry with evidence intelligence and deterministic scoring."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-8 grid gap-4 md:grid-cols-3",
				children: [
					["Capability", "What exists?"],
					["Implementation", "What is actually happening?"],
					["Evidence", "What records support the claim?"]
				].map(([a, b]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-2xl border border-border p-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: a }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-muted-foreground",
						children: b
					})]
				}, a))
			})
		]
	});
}
//#endregion
export { Page as component };
