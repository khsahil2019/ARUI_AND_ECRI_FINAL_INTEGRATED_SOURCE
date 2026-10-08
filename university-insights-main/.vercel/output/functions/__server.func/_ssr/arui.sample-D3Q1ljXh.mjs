import { t as cn } from "./utils-C_uf36nf.mjs";
import { f as Outlet, g as Link, l as useRouterState } from "../_libs/@tanstack/react-router+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { B as FileText, I as Globe, X as Compass, _t as Award, a as TrendingUp, d as ShieldCheck, ht as BookOpen, j as Layers, l as SlidersVertical, nt as CircleQuestionMark, pt as Briefcase, t as Zap, ut as ChartColumn, yt as ArrowRight } from "../_libs/lucide-react.mjs";
import { i as Wordmark } from "./workspace-shell-Cu3dYSuj.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/arui.sample-D3Q1ljXh.js
var import_jsx_runtime = require_jsx_runtime();
var sampleNavItems = [
	{
		group: "ARUI",
		items: [
			{
				to: "/arui/sample",
				label: "Overview & Scope",
				icon: Compass,
				exact: true
			},
			{
				to: "/arui/sample#what-is-arui",
				label: "What is ARUI?",
				icon: BookOpen
			},
			{
				to: "/arui/sample#why-arui",
				label: "Why ARUI?",
				icon: Zap
			},
			{
				to: "/arui/sample#methodology",
				label: "ARUI Methodology",
				icon: SlidersVertical
			},
			{
				to: "/arui/sample#domains",
				label: "11 Domains",
				icon: Layers
			},
			{
				to: "/arui/sample#how-it-works",
				label: "How the Assessment Works",
				icon: CircleQuestionMark
			},
			{
				to: "/arui/sample#what-you-receive",
				label: "What Your Institution Receives",
				icon: Award
			}
		]
	},
	{
		group: "SAMPLE ASSESSMENT",
		items: [{
			to: "/arui/sample/institution",
			label: "Institution View",
			icon: Briefcase
		}, {
			to: "/arui/sample/assessor",
			label: "Assessor View",
			icon: ShieldCheck
		}]
	},
	{
		group: "SAMPLE OUTPUTS",
		items: [
			{
				to: "/arui/sample/reports",
				label: "Report Centre (All 5 Outputs)",
				icon: FileText
			},
			{
				to: "/samples/ARUI_Sample_Executive_Intelligence_Report.pdf",
				label: "Executive Intelligence Report",
				icon: FileText,
				external: true
			},
			{
				to: "/samples/ARUI_Sample_Detailed_143_Metric_Diagnostic.pdf",
				label: "Detailed 143-Metric Diagnostic",
				icon: ChartColumn,
				external: true
			},
			{
				to: "/samples/ARUI_Sample_Board_Scorecard.pdf",
				label: "Board Scorecard",
				icon: Award,
				external: true
			},
			{
				to: "/samples/ARUI_Sample_Evidence_Integrity_Dossier.pdf",
				label: "Evidence & Integrity",
				icon: ShieldCheck,
				external: true
			},
			{
				to: "/samples/ARUI_Sample_Transformation_Roadmap.pdf",
				label: "Transformation Roadmap",
				icon: TrendingUp,
				external: true
			}
		]
	},
	{
		group: "CONTINUOUS ARUI",
		items: [{
			to: "/arui/sample/continuous",
			label: "Continuous Assessment",
			icon: TrendingUp
		}, {
			to: "/arui/sample/continuous",
			label: "Reassessment & Transformation Delta",
			icon: TrendingUp
		}]
	},
	{
		group: "PUBLIC OUTPUT",
		items: [{
			to: "/arui/sample/profile",
			label: "Public ARUI Institutional Profile",
			icon: Globe
		}]
	},
	{
		group: "START",
		items: [{
			to: "/arui/overview",
			label: "Proceed to ARUI Assessment",
			icon: ArrowRight,
			highlight: true
		}]
	}
];
function AruiSampleLayout() {
	const currentPath = useRouterState({ select: (s) => s.location.pathname });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-background text-foreground flex flex-col lg:flex-row",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
			className: "w-full lg:w-72 border-r border-border bg-card/60 backdrop-blur shrink-0 flex flex-col justify-between p-6",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "pb-6 border-b border-border flex items-center justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/arui",
						className: "block",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wordmark, { engine: "arui" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "px-2 py-0.5 text-[10px] font-bold rounded bg-teal/10 text-teal uppercase tracking-wider",
						children: "DEMO HUB"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "my-4 p-3 rounded-lg bg-teal/5 border border-teal/15",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] font-bold text-teal uppercase tracking-wider",
							children: "Canonical Institution"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-semibold text-foreground mt-0.5",
							children: "Metropolitan Apex University"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[10px] text-muted-foreground mt-0.5",
							children: "ARUI v4.2 · Synthetic / Illustrative Baseline"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
					className: "mt-4 space-y-6",
					children: sampleNavItems.map((group, gIdx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "px-2 text-[10px] font-bold tracking-wider text-muted-foreground uppercase mb-2",
						children: group.group
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-1",
						children: group.items.map((item, idx) => {
							const Icon = item.icon;
							const isActive = item.exact ? currentPath === item.to : currentPath.startsWith(item.to) && item.to !== "/arui/sample";
							if (item.external) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
								href: item.to,
								target: "_blank",
								rel: "noopener noreferrer",
								className: "flex items-center gap-2.5 px-2.5 py-2 rounded-md text-xs font-medium transition-colors text-muted-foreground hover:text-foreground hover:bg-muted/50",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "size-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "truncate",
									children: item.label
								})]
							}, idx);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: item.to,
								className: cn("flex items-center gap-2.5 px-2.5 py-2 rounded-md text-xs font-medium transition-colors", item.highlight ? "bg-teal text-white hover:bg-teal/90 shadow-sm" : isActive ? "bg-teal/10 text-teal font-semibold" : "text-muted-foreground hover:text-foreground hover:bg-muted/50"),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "size-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "truncate",
									children: item.label
								})]
							}, idx);
						})
					})] }, gIdx))
				})
			] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "pt-6 mt-6 border-t border-border text-[11px] text-muted-foreground",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "© 2026 ARUI Global Advisory" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1",
					children: "Single Canonical Assessment Model"
				})]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
			className: "flex-1 min-w-0 bg-background/50 overflow-y-auto",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {})
		})]
	});
}
//#endregion
export { AruiSampleLayout as component };
