import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/arui.sample.flow-C03IdbeD.js
var import_jsx_runtime = require_jsx_runtime();
function Page() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-5xl",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "text-xs font-bold uppercase tracking-wider text-teal",
				children: "How assessment works"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-2 text-3xl font-bold",
				children: "A controlled evidence-to-intelligence workflow."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-8 space-y-3",
				children: [
					"Institution context",
					"Plain-language screening and diagnostic questions",
					"Evidence upload — 15 simple evidence categories",
					"Document extraction / OCR",
					"AI-assisted structured evidence findings",
					"Claim–evidence reconciliation",
					"Deterministic ARUI scoring",
					"Five reports + public profile",
					"Baseline freeze and reassessment"
				].map((x, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-4 rounded-xl border border-border bg-card p-5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "flex size-8 items-center justify-center rounded-full bg-teal/10 text-xs font-bold text-teal",
						children: i + 1
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: x })]
				}, x))
			})
		]
	});
}
//#endregion
export { Page as component };
