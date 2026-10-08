import { g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { i as useQuery } from "../_libs/tanstack__react-query.mjs";
import { _t as Award, d as ShieldCheck, pt as Briefcase, yt as ArrowRight } from "../_libs/lucide-react.mjs";
import { _ as queries, n as PagePending, t as PageContainer } from "./workspace-shell-Cu3dYSuj.mjs";
import { t as Button } from "./button-PJVP9td7.mjs";
import { t as PageHeader } from "./page-header-DpGkPYbE.mjs";
import { n as Panel } from "./panel-DSIrNeT6.mjs";
import { t as Route } from "./ecri.orientation-uKkJHaVW.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ecri.orientation--o9QXqmA.js
var import_jsx_runtime = require_jsx_runtime();
function EcriOrientationPage() {
	const assessmentId = Route.useRouteContext()?.assessmentId;
	const { data: status } = useQuery({
		...queries.status(assessmentId || ""),
		enabled: !!assessmentId
	});
	if (!status) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PagePending, {});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PageContainer, {
		width: "wide",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				eyebrow: "ECRI Orientation",
				title: "Assessment Scope & Employability Protocol.",
				lede: "Understand the 11 employability dimensions, the role of Work-Integrated Learning (WIL) evidence, and employer co-design standards."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-10 grid gap-6 md:grid-cols-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
						className: "p-6 border-emerald-100 shadow-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Briefcase, { className: "size-6 text-emerald-700 mb-3" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-base font-semibold text-foreground",
								children: "11 Employability Dimensions"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-xs text-muted-foreground leading-relaxed",
								children: "Covers employer co-design, industry tools, WIL internships, soft skills, and longitudinal career tracking."
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
						className: "p-6 border-emerald-100 shadow-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Award, { className: "size-6 text-emerald-700 mb-3" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-base font-semibold text-foreground",
								children: "Calibrated ECRI Benchmark (0–5)"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-xs text-muted-foreground leading-relaxed",
								children: "Evaluates capability against national employer demand baselines calibrated to your institution's degree mix."
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
						className: "p-6 border-emerald-100 shadow-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "size-6 text-emerald-700 mb-3" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-base font-semibold text-foreground",
								children: "Verified WIL Audit Standards"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-xs text-muted-foreground leading-relaxed",
								children: "Institutional WIL metrics and partnership claims are validated against independent employer feedback and logs."
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-10 flex justify-end",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					className: "bg-emerald-600 text-white hover:bg-emerald-700",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/ecri/assessment",
						children: ["Enter 11 Dimensions Assessment ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "ml-2 size-4" })]
					})
				})
			})
		]
	});
}
//#endregion
export { EcriOrientationPage as component };
