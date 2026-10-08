import { t as cn } from "./utils-C_uf36nf.mjs";
import { g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { i as useQuery } from "../_libs/tanstack__react-query.mjs";
import { ct as Check, yt as ArrowRight } from "../_libs/lucide-react.mjs";
import { _ as queries, n as PagePending, r as StatusBadge, t as PageContainer, u as ecriDimensionNames } from "./workspace-shell-Cu3dYSuj.mjs";
import { t as CoverageBar } from "./progress-J_BgIH2C.mjs";
import { t as PageHeader } from "./page-header-DpGkPYbE.mjs";
import { t as Route } from "./ecri.assessment.index-CxK4X9ae.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ecri.assessment.index-NONlxDpn.js
var import_jsx_runtime = require_jsx_runtime();
function EcriAssessmentHub() {
	const assessmentId = Route.useRouteContext()?.assessmentId;
	const { data: status } = useQuery({
		...queries.status(assessmentId || ""),
		enabled: !!assessmentId
	});
	if (!status) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PagePending, {});
	const inScope = status.domains.filter((d) => d.inScope);
	const next = inScope.find((d) => d.state !== "complete");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PageContainer, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
		eyebrow: "ECRI Benchmark · Assessment Matrix",
		title: "The 11 Dimensions of Graduate Employability",
		lede: "Exhaustive institutional evaluation of graduate employability, employer integration, and curriculum co-design across 132 canonical metrics.",
		meta: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(StatusBadge, {
			tone: "teal",
			children: [
				"Coverage · ",
				inScope.length,
				" of ",
				status.domains.length,
				" Dimensions Active"
			]
		})
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mt-10 grid gap-4",
		children: inScope.map((d) => {
			const pct = d.themesTotal ? d.themesExplored / d.themesTotal : 0;
			const name = ecriDimensionNames[d.code] || d.name;
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/ecri/assessment/$domain",
				params: { domain: d.code },
				className: cn("group grid gap-5 rounded-xl border bg-card px-6 py-6 shadow-card transition-colors hover:border-teal/40 md:grid-cols-[4rem_1fr_14rem_auto] md:items-center", next?.code === d.code ? "border-teal/40" : "border-border"),
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-mono text-sm font-bold text-teal",
						children: d.code
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "block font-serif text-xl leading-snug text-foreground",
						children: name
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "mt-1 block text-[13px] text-muted-foreground",
						children: [
							d.state === "not_started" && "Not started",
							d.state === "in_progress" && `Exploring metric group ${Math.min(d.themesExplored + 1, d.themesTotal)} of ${d.themesTotal}`,
							d.state === "complete" && `All ${d.themesTotal} metric cards evaluated`,
							d.targetedFollowUp && " · targeted calibration added"
						]
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CoverageBar, {
						value: pct,
						tone: "teal"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "mt-1.5 block text-[11px] text-muted-foreground",
						children: [
							d.themesExplored,
							" of ",
							d.themesTotal,
							" themes explored"
						]
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "inline-flex items-center gap-2 text-sm font-medium text-teal",
						children: [d.state === "complete" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-4 text-teal" }), " Review"] }) : d.state === "in_progress" ? "Continue" : "Begin", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "size-4 transition-transform group-hover:translate-x-0.5" })]
					})
				]
			}, d.code);
		})
	})] });
}
//#endregion
export { EcriAssessmentHub as component };
