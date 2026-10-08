import { t as cn } from "./utils-C_uf36nf.mjs";
import { g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { i as useQuery } from "../_libs/tanstack__react-query.mjs";
import { ct as Check, yt as ArrowRight } from "../_libs/lucide-react.mjs";
import { _ as queries, n as PagePending, o as aruiDomainNames, r as StatusBadge, t as PageContainer } from "./workspace-shell-Cu3dYSuj.mjs";
import { t as CoverageBar } from "./progress-J_BgIH2C.mjs";
import { t as PageHeader } from "./page-header-DpGkPYbE.mjs";
import { t as Route } from "./arui.assessment.index-BnVWfiEP.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/arui.assessment.index-B5aC3jX4.js
var import_jsx_runtime = require_jsx_runtime();
function AruiAssessmentHub() {
	const assessmentId = Route.useRouteContext()?.assessmentId;
	const { data: status } = useQuery({
		...queries.status(assessmentId || ""),
		enabled: !!assessmentId
	});
	if (!status) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PagePending, {});
	const inScope = status.domains.filter((d) => d.inScope);
	const next = inScope.find((d) => d.state !== "complete");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PageContainer, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
		eyebrow: "ARUI Framework · Assessment Matrix",
		title: "The 11 Domains of Institutional AI Resilience",
		lede: "Each domain opens with core questions grouped by theme. Where responses indicate higher exposure, targeted follow-ups trigger automatically. Complete in any order.",
		meta: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(StatusBadge, {
			tone: "outline",
			children: [
				"Coverage · ",
				inScope.length,
				" of ",
				status.domains.length,
				" Domains Active"
			]
		})
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mt-10 grid gap-4",
		children: inScope.map((d) => {
			const pct = d.themesTotal ? d.themesExplored / d.themesTotal : 0;
			const name = aruiDomainNames[d.code] || d.name;
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/arui/assessment/$domain",
				params: { domain: d.code },
				className: cn("group grid gap-5 rounded-xl border bg-card px-6 py-6 shadow-card transition-colors hover:border-navy/40 md:grid-cols-[4rem_1fr_14rem_auto] md:items-center", next?.code === d.code ? "border-navy/40" : "border-border"),
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-mono text-sm font-bold text-navy",
						children: d.code
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "block font-serif text-xl leading-snug text-foreground",
						children: name
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "mt-1 block text-[13px] text-muted-foreground",
						children: [
							d.state === "not_started" && "Not started",
							d.state === "in_progress" && `Exploring theme ${Math.min(d.themesExplored + 1, d.themesTotal)} of ${d.themesTotal}`,
							d.state === "complete" && `All ${d.themesTotal} themes explored`,
							d.targetedFollowUp && " · targeted follow-up added"
						]
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CoverageBar, {
						value: pct,
						tone: d.state === "complete" ? "teal" : "navy"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "mt-1.5 block text-[11px] text-muted-foreground",
						children: [
							d.themesExplored,
							" of ",
							d.themesTotal,
							" themes"
						]
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "inline-flex items-center gap-2 text-sm font-medium text-navy",
						children: [d.state === "complete" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-4 text-teal" }), " Review"] }) : d.state === "in_progress" ? "Continue" : "Begin", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "size-4 transition-transform group-hover:translate-x-0.5" })]
					})
				]
			}, d.code);
		})
	})] });
}
//#endregion
export { AruiAssessmentHub as component };
