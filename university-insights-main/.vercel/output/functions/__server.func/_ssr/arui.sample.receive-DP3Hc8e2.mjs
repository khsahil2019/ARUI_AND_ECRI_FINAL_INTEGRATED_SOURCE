import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/arui.sample.receive-DP3Hc8e2.js
var import_jsx_runtime = require_jsx_runtime();
function Page() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-5xl",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "text-xs font-bold uppercase tracking-wider text-teal",
				children: "What your institution receives"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-2 text-3xl font-bold",
				children: "Not just a score. A complete institutional intelligence package."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-8 grid gap-4 md:grid-cols-2",
				children: [
					"Executive Intelligence Report",
					"Detailed 143-Metric Diagnostic",
					"Board & Leadership Scorecard",
					"Evidence & Integrity Dossier",
					"Transformation Roadmap",
					"Interactive institutional workspace",
					"Public HTML institutional profile",
					"Continuous reassessment record"
				].map((x) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "rounded-2xl border border-border bg-card p-6 font-bold",
					children: x
				}, x))
			})
		]
	});
}
//#endregion
export { Page as component };
