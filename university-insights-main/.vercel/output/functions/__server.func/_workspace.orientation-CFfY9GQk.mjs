import { t as cn } from "./_ssr/utils-C_uf36nf.mjs";
import { g as Link } from "./_libs/@tanstack/react-router+[...].mjs";
import { o as require_jsx_runtime } from "./_libs/@radix-ui/react-collection+[...].mjs";
import { r as useSuspenseQuery } from "./_libs/tanstack__react-query.mjs";
import { $ as Clock, H as FileCheckCorner, L as GitBranch, T as Lock, _ as Radio, nt as CircleQuestionMark, yt as ArrowRight } from "./_libs/lucide-react.mjs";
import { _ as queries, r as StatusBadge, t as PageContainer } from "./_ssr/workspace-shell-Cu3dYSuj.mjs";
import { t as PageHeader } from "./_ssr/page-header-DpGkPYbE.mjs";
import { n as Panel } from "./_ssr/panel-DSIrNeT6.mjs";
import { t as Route } from "./_workspace.orientation-D3u8daS8.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/_workspace.orientation-CFfY9GQk.js
var import_jsx_runtime = require_jsx_runtime();
var principles = [
	{
		icon: Radio,
		title: "It starts with a short pulse",
		body: "A handful of strategic signals gives the assessment an early sense of where the institution stands, so it knows where to look more closely."
	},
	{
		icon: GitBranch,
		title: "Questions adapt to your institution",
		body: "Each domain opens with a core set of questions. Where a response is unclear, incomplete or appears to sit in tension with another, the assessment asks a targeted follow-up. Not every institution sees the same questions."
	},
	{
		icon: CircleQuestionMark,
		title: "“Not sure” is a legitimate answer",
		body: "It is recorded separately and never treated as “no”. Where something genuinely does not apply to your institution, you can say so and explain why; an assessor confirms it."
	},
	{
		icon: FileCheckCorner,
		title: "Evidence strengthens confidence",
		body: "Evidence is optional at first. Missing evidence does not automatically reduce capability. Where the methodology requires evidence for a particular claim, that claim may remain unvalidated until sufficient evidence is available."
	},
	{
		icon: Clock,
		title: "Work in sittings",
		body: "Everything is saved as you go. Contributors can be invited by area; a single institutional lead can also complete the whole assessment."
	},
	{
		icon: Lock,
		title: "Results are preliminary until verified",
		body: "Responses are read by trained assessors who record the institution's position. What you see first is an indicative position based on the current assessment scope."
	}
];
function OrientationPage() {
	const { assessmentId } = Route.useRouteContext();
	const { data: status } = useSuspenseQuery(queries.status(assessmentId));
	const inScope = status.domains.filter((d) => d.inScope);
	const later = status.domains.filter((d) => !d.inScope);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PageContainer, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
		eyebrow: "Orientation",
		title: "How the assessment works.",
		lede: "Five minutes of reading before the assessment begins. Nothing here is a question."
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-10 grid gap-8 lg:grid-cols-[1fr_22rem]",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
			className: "grid gap-4 sm:grid-cols-2",
			children: principles.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "rounded-lg border border-border bg-card px-6 py-6 shadow-card",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "flex size-9 items-center justify-center rounded-md border border-border bg-ivory-deep/70 text-navy",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(p.icon, { className: "size-4" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "mt-4 font-sans text-[15px] font-semibold tracking-normal text-foreground",
						children: p.title
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1.5 text-sm leading-relaxed text-muted-foreground",
						children: p.body
					})
				]
			}, p.title))
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-6",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "border-b border-border px-6 py-4",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "eyebrow",
						children: "Assessment scope · this cycle"
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "divide-y divide-border",
					children: inScope.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex items-baseline gap-3 px-6 py-3.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-mono text-[11px] text-muted-foreground",
							children: d.code
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-sm text-foreground",
							children: d.name
						})]
					}, d.code))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "border-t border-border px-6 py-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "eyebrow mb-3 text-muted-foreground",
						children: "Later cycles"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "space-y-1.5",
						children: later.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: cn("flex items-baseline gap-3 text-[13px] text-muted-foreground"),
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-mono text-[11px]",
									children: d.code
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "flex-1",
									children: d.name
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, {
									tone: "neutral",
									className: "text-[9.5px]",
									children: "Not yet assessed"
								})
							]
						}, d.code))
					})]
				})
			] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/pulse",
				className: "inline-flex h-12 w-full items-center justify-center gap-3 rounded-md bg-navy px-6 text-[15px] font-medium text-primary-foreground shadow-raised transition-colors hover:bg-navy-deep",
				children: ["Begin the Institutional Pulse ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "size-4" })]
			})]
		})]
	})] });
}
//#endregion
export { OrientationPage as component };
