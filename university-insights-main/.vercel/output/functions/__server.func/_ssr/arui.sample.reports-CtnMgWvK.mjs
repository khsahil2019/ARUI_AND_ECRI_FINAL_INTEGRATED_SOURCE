import { g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { B as FileText, I as Globe, K as Download, U as Eye } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/arui.sample.reports-CtnMgWvK.js
var import_jsx_runtime = require_jsx_runtime();
var reportCards = [
	{
		id: "RPT-ARUI-EXEC-001",
		title: "1. Executive Assessment Report",
		filename: "ARUI_Sample_Executive_Intelligence_Report.pdf",
		pageCount: "20 Pages (Exact Physical Count)",
		purpose: "Comprehensive executive briefing detailing institutional AI resilience positioning, strengths, priority gaps, cross-domain pathways, and 3-horizon action roadmap.",
		audience: "Vice-Chancellor, Executive Board & Academic Council",
		url: "/samples/ARUI_Sample_Executive_Intelligence_Report.pdf",
		badge: "20-Page Full Dossier"
	},
	{
		id: "RPT-ARUI-DET-002",
		title: "2. Detailed 143-Metric Taxonomy Diagnostic",
		filename: "ARUI_Sample_Detailed_143_Metric_Diagnostic.pdf",
		pageCount: "14 Pages (Exact Physical Count)",
		purpose: "Exhaustive rubric-level audit documenting all 11 Domains × Canonical Metrics (143 total metrics) with implementation scores and evidence levels.",
		audience: "Deans of Faculty, Heads of Department & Academic Integrity Committees",
		url: "/samples/ARUI_Sample_Detailed_143_Metric_Diagnostic.pdf",
		badge: "143 Canonical Metrics"
	},
	{
		id: "RPT-ARUI-BRD-003",
		title: "3. Boardroom Governance & Risk Scorecard",
		filename: "ARUI_Sample_Board_Scorecard.pdf",
		pageCount: "4 Pages (Exact Physical Count)",
		purpose: "High-level governance summary synthesizing AI resilience radar balance, transformation distance matrix, and strategic board risk decisions.",
		audience: "University Council, Board of Governors & Trustees",
		url: "/samples/ARUI_Sample_Board_Scorecard.pdf",
		badge: "Board Briefing"
	},
	{
		id: "RPT-ARUI-EVI-004",
		title: "4. Evidence Integrity & Verification Dossier",
		filename: "ARUI_Sample_Evidence_Integrity_Dossier.pdf",
		pageCount: "4 Pages (Exact Physical Count)",
		purpose: "Audit trail report demonstrating multi-source artifact corroboration, cryptographic verification hashes, and anti-gaming safeguards.",
		audience: "Quality Assurance Units, Accreditation Teams & Institutional Leadership",
		url: "/samples/ARUI_Sample_Evidence_Integrity_Dossier.pdf",
		badge: "Audit & Traceability"
	},
	{
		id: "RPT-ARUI-RDM-005",
		title: "5. Strategic 3-Horizon Transformation Roadmap",
		filename: "ARUI_Sample_Transformation_Roadmap.pdf",
		pageCount: "4 Pages (Exact Physical Count)",
		purpose: "Actionable management blueprint phasing AI capability interventions across Now (90 days), Next (12 months), and Future (24 months) horizons.",
		audience: "Transformation Taskforces & Academic Leadership",
		url: "/samples/ARUI_Sample_Transformation_Roadmap.pdf",
		badge: "Action Blueprint"
	}
];
function AruiSampleReportsView() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-5xl mx-auto px-6 py-10 space-y-8",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-2 pb-6 border-b border-border",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "inline-flex items-center gap-2 px-2.5 py-0.5 rounded bg-teal/10 text-teal text-[11px] font-bold uppercase tracking-wider",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, { className: "size-3.5" }), " ARUI Report Centre"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-3xl font-serif font-bold text-foreground",
					children: "Your ARUI Assessment Package"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-xs text-muted-foreground",
					children: [
						"Five distinct institutional intelligence outputs generated from the single canonical assessment for ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Metropolitan Apex University (ARUI v4.2 · 78.4 / 100)" }),
						"."
					]
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-4",
			children: [reportCards.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "p-6 rounded-2xl bg-card border border-border hover:border-teal/50 transition-all space-y-4 shadow-sm",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col sm:flex-row sm:items-start justify-between gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "px-2 py-0.5 rounded bg-teal/10 text-teal text-[10px] font-bold uppercase tracking-wider",
								children: r.badge
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[11px] font-mono text-muted-foreground",
								children: r.id
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-lg font-bold text-foreground mt-1.5",
							children: r.title
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground mt-1 leading-relaxed max-w-2xl",
							children: r.purpose
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-4 mt-3 text-[11px] text-muted-foreground",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Audience:" }),
									" ",
									r.audience
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "•" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Scope:" }),
									" ",
									r.pageCount
								] })
							]
						})
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex items-center gap-2 shrink-0",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
							href: r.url,
							target: "_blank",
							rel: "noreferrer",
							className: "px-4 py-2 rounded-lg bg-teal text-white text-xs font-semibold flex items-center gap-1.5 hover:bg-teal/90 transition-colors shadow-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "size-3.5" }), " Download PDF"]
						})
					})]
				})
			}, r.id)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "p-6 rounded-2xl bg-gradient-to-br from-card to-teal/5 border-2 border-teal/40 space-y-4 shadow-md",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col sm:flex-row sm:items-start justify-between gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "px-2 py-0.5 rounded bg-teal text-white text-[10px] font-bold uppercase tracking-wider",
								children: "Digital Web Deliverable"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[11px] font-mono text-muted-foreground",
								children: "RPT-ARUI-HTML-006"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
							className: "text-xl font-serif font-bold text-foreground mt-1.5 flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Globe, { className: "size-5 text-teal" }), " Public ARUI Institutional Profile"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground mt-1 leading-relaxed max-w-2xl",
							children: "Receive a ready-to-publish, certified institutional HTML profile that can be placed directly on your university website or public disclosures portal to showcase verified AI resilience leadership."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-4 mt-3 text-[11px] text-muted-foreground",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Format:" }), " Standalone Responsive HTML5 + Full Web Package (.zip)"] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "•" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Audience:" }), " Prospective Students, Research Sponsors, Accreditors & Public"] })
							]
						})
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: "/arui/sample/profile",
								className: "px-4 py-2 rounded-lg bg-teal text-white text-xs font-semibold flex items-center gap-1.5 hover:bg-teal/90 transition-colors shadow-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "size-3.5" }), " Preview Profile"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
								href: "/samples/ARUI_Institutional_Profile.html",
								download: "ARUI_Institutional_Profile.html",
								className: "px-4 py-2 rounded-lg bg-card border border-border hover:border-teal/50 text-xs font-semibold flex items-center gap-1.5 transition-colors",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "size-3.5 text-teal" }), " Download HTML"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
								href: "/samples/ARUI_Website_Package.zip",
								download: "ARUI_Website_Package.zip",
								className: "px-4 py-2 rounded-lg bg-card border border-border hover:border-teal/50 text-xs font-semibold flex items-center gap-1.5 transition-colors",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "size-3.5 text-teal" }), " Website Package (.zip)"]
							})
						]
					})]
				})
			})]
		})]
	});
}
//#endregion
export { AruiSampleReportsView as component };
