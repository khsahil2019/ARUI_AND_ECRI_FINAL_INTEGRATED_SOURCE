import { g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { i as useQuery } from "../_libs/tanstack__react-query.mjs";
import { F as Hourglass, G as Earth, K as Download, yt as ArrowRight } from "../_libs/lucide-react.mjs";
import { _ as queries, g as maturityLabels, n as PagePending, r as StatusBadge, t as PageContainer } from "./workspace-shell-Cu3dYSuj.mjs";
import { t as CoverageBar } from "./progress-J_BgIH2C.mjs";
import { n as SectionHeading, t as PageHeader } from "./page-header-DpGkPYbE.mjs";
import { n as Panel, r as PanelHeader } from "./panel-DSIrNeT6.mjs";
import { n as InsightCard } from "./insight-card-qJj05vHO.mjs";
import { a as confidenceLabel, i as StatTile, n as MaturityScale, o as confidenceTone, r as ScaleLegend, t as DomainPositionRow } from "./domain-viz-CWulz_ug.mjs";
import { t as Route } from "./arui.intelligence-30cqKMKR.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/arui.intelligence-DlzWCops.js
var import_jsx_runtime = require_jsx_runtime();
function AruiIntelligencePage() {
	const assessmentId = Route.useRouteContext()?.assessmentId;
	const { data: results } = useQuery({
		...queries.results(assessmentId || ""),
		enabled: !!assessmentId
	});
	const { data: status } = useQuery({
		...queries.status(assessmentId || ""),
		enabled: !!assessmentId
	});
	if (!status) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PagePending, {});
	if (!results) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageContainer, {
		width: "narrow",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-2xl py-16 text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "mx-auto flex size-12 items-center justify-center rounded-full bg-blue-soft text-blue",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Hourglass, { className: "size-5" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "eyebrow mt-8",
					children: "ARUI Assessment"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-3 text-3xl md:text-4xl",
					children: "Results are not yet available."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mx-auto mt-4 max-w-lg text-[15px] leading-relaxed text-muted-foreground",
					children: "A preliminary position is prepared once the assessed domains are complete and evidence has been submitted."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-10 flex flex-wrap items-center justify-center gap-3",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/arui/assessment",
						className: "inline-flex h-11 items-center gap-2 rounded-md bg-navy px-6 text-[15px] font-medium text-primary-foreground shadow-raised hover:bg-navy-deep",
						children: ["Continue ARUI Assessment ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "size-4" })]
					})
				})
			]
		})
	});
	const o = results.overall;
	const sliceDomains = results.domains.filter((d) => d.assessed);
	const otherDomains = results.domains.filter((d) => !d.assessed);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PageContainer, {
		width: "wide",
		children: [
			false,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				eyebrow: results.label,
				title: "Institutional AI Resilience Strategic Position",
				lede: o.narrative,
				meta: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col items-start gap-2 md:items-end",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, {
							tone: "blue",
							dot: true,
							children: "Preliminary Analysis"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-xs text-muted-foreground",
							children: [
								"Coverage: ",
								results.coverage.assessed,
								" of ",
								results.coverage.total,
								" domains"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-xs text-muted-foreground",
							children: [
								status.institutionName,
								" · Cycle ",
								status.cycle
							]
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-10 grid gap-5 lg:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,1fr))] lg:items-start",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
						tone: "navy",
						className: "px-7 py-6",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "eyebrow text-primary-foreground/60",
								children: results.coverage.assessed < results.coverage.total ? `Partial Assessment (${results.coverage.assessed}/${results.coverage.total} Domains)` : `Comprehensive (${results.coverage.codes})`
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-3 flex flex-wrap items-baseline gap-x-4 gap-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-serif text-4xl leading-none",
									children: o.current !== null && o.current !== void 0 ? maturityLabels[o.current] : "Withheld"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-sm text-primary-foreground/70",
									children: [
										"Required for this context:",
										" ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-primary-foreground",
											children: maturityLabels[o.required] || "Structured"
										})
									]
								})]
							}),
							o.current !== null && o.current !== void 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MaturityScale, {
								current: o.current,
								required: o.required,
								size: "large",
								inverse: true,
								className: "mt-6"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-4 rounded border border-white/20 bg-white/10 px-3 py-2 text-xs text-primary-foreground/80",
								children: "Overall institution-wide ARUI score is withheld until all 11 domains are evaluated. Individual domain baselines are displayed below."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-3 flex justify-between text-[11px] uppercase tracking-[0.1em] text-primary-foreground/60",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: maturityLabels[1] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: maturityLabels[5] })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-5 text-[13px] leading-relaxed text-primary-foreground/75",
								children: results.scopeNote
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatTile, {
						label: "Transformation distance",
						value: o.transformationDistance !== null && o.transformationDistance !== void 0 ? `${o.transformationDistance} level${o.transformationDistance === 1 ? "" : "s"}` : "Withheld",
						detail: "The gap between current posture and calibrated requirements for high AI resilience."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatTile, {
						label: "Confidence",
						value: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "capitalize",
							children: o.confidence
						}),
						detail: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "flex items-center gap-2",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, {
								tone: confidenceTone[o.confidence],
								dot: true,
								children: confidenceLabel[o.confidence]
							})
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatTile, {
						label: "Evidence coverage",
						value: o.evidenceCoverage >= .66 ? "Established" : o.evidenceCoverage >= .33 ? "Building" : "Early",
						detail: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "block space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CoverageBar, {
								value: o.evidenceCoverage,
								tone: "teal"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "block",
								children: [status.evidence.submitted, " evidence items submitted"]
							})]
						})
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-14",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeading, {
						eyebrow: "Domain-level position",
						title: "Where the institution stands, domain by domain",
						description: "Current position against the maturity this institutional context requires, for the assessed domains only.",
						aside: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScaleLegend, { className: "hidden lg:flex" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScaleLegend, { className: "mt-4 lg:hidden" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
						className: "mt-6",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PanelHeader, {
								eyebrow: "Assessed in this cycle",
								title: `${results.coverage.codes} · ${sliceDomains.length} of ${results.domains.length} domains`
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "divide-y divide-border px-6",
								children: sliceDomains.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DomainPositionRow, { domain: d }, d.code))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PanelHeader, {
								eyebrow: "Not yet assessed",
								title: "Shown for roadmap purposes only — no positions displayed",
								className: "border-t"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "divide-y divide-border px-6",
								children: otherDomains.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DomainPositionRow, { domain: d }, d.code))
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-14 grid gap-10 lg:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeading, {
					eyebrow: "Strengths",
					title: "What the institution can build on"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-5 space-y-3",
					children: results.strengths.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InsightCard, {
						kind: "strength",
						title: s.title,
						children: s.body
					}, s.title))
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeading, {
					eyebrow: "Vulnerabilities",
					title: "Where resilience is thin"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-5 space-y-3",
					children: results.vulnerabilities.map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InsightCard, {
						kind: "vulnerability",
						title: v.title,
						children: v.body
					}, v.title))
				})] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-14 mb-10",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeading, {
					eyebrow: "Canonical Deliverables & Evidence Dossier",
					title: "Institutional Reports & Verified Public Profile",
					description: "Five distinct substantive reports generated directly from the canonical frozen score run. Zero recalculated values."
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl border border-border bg-card p-6 flex flex-col justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs font-bold text-teal",
									children: "REPORT 01"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "mt-2 text-lg font-bold",
									children: "Executive AI Intelligence Report"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-xs text-muted-foreground leading-relaxed",
									children: "Strategic summary for VC and Executive Board covering 11-domain profile, key findings, and transformation priorities."
								})
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
								href: `/api/v1/assessments/${assessmentId}/reports/executive.pdf`,
								target: "_blank",
								rel: "noreferrer",
								className: "mt-5 inline-flex items-center justify-center gap-2 rounded-lg bg-navy px-4 py-2.5 text-xs font-bold text-white hover:bg-navy-deep",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "size-3.5" }), " Download Executive PDF"]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl border border-border bg-card p-6 flex flex-col justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs font-bold text-teal",
									children: "REPORT 02"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "mt-2 text-lg font-bold",
									children: "Detailed 143-Metric Diagnostic"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-xs text-muted-foreground leading-relaxed",
									children: "Exhaustive metric evaluation across D01–D11 for IQAC and implementation teams with M/I/O calibration."
								})
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
								href: `/api/v1/assessments/${assessmentId}/reports/diagnostic.pdf`,
								target: "_blank",
								rel: "noreferrer",
								className: "mt-5 inline-flex items-center justify-center gap-2 rounded-lg bg-navy px-4 py-2.5 text-xs font-bold text-white hover:bg-navy-deep",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "size-3.5" }), " Download 143-Metric PDF"]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl border border-border bg-card p-6 flex flex-col justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs font-bold text-teal",
									children: "REPORT 03"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "mt-2 text-lg font-bold",
									children: "Board & Leadership Scorecard"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-xs text-muted-foreground leading-relaxed",
									children: "High-level governance view designed for University Council: strategic posture, risk flags, and resource envelopes."
								})
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
								href: `/api/v1/assessments/${assessmentId}/reports/board.pdf`,
								target: "_blank",
								rel: "noreferrer",
								className: "mt-5 inline-flex items-center justify-center gap-2 rounded-lg bg-navy px-4 py-2.5 text-xs font-bold text-white hover:bg-navy-deep",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "size-3.5" }), " Download Board PDF"]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl border border-border bg-card p-6 flex flex-col justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs font-bold text-teal",
									children: "REPORT 04"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "mt-2 text-lg font-bold",
									children: "Evidence & Integrity Dossier"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-xs text-muted-foreground leading-relaxed",
									children: "Audit trail answering what evidence supports claims, extracted findings, provenance, and anti-gaming verification."
								})
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
								href: `/api/v1/assessments/${assessmentId}/reports/dossier.pdf`,
								target: "_blank",
								rel: "noreferrer",
								className: "mt-5 inline-flex items-center justify-center gap-2 rounded-lg bg-navy px-4 py-2.5 text-xs font-bold text-white hover:bg-navy-deep",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "size-3.5" }), " Download Evidence Dossier"]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl border border-border bg-card p-6 flex flex-col justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs font-bold text-teal",
									children: "REPORT 05"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "mt-2 text-lg font-bold",
									children: "Transformation Roadmap"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-xs text-muted-foreground leading-relaxed",
									children: "Sequenced 3-horizon action plan connecting diagnostic gaps directly to accountable institutional milestones."
								})
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
								href: `/api/v1/assessments/${assessmentId}/reports/roadmap.pdf`,
								target: "_blank",
								rel: "noreferrer",
								className: "mt-5 inline-flex items-center justify-center gap-2 rounded-lg bg-navy px-4 py-2.5 text-xs font-bold text-white hover:bg-navy-deep",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "size-3.5" }), " Download Roadmap PDF"]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl border border-teal/40 bg-teal/5 p-6 flex flex-col justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs font-bold text-teal",
									children: "PUBLIC DISCLOSURE"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "mt-2 text-lg font-bold text-foreground",
									children: "Verified Institutional Profile"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-xs text-muted-foreground leading-relaxed",
									children: "Deployable standalone HTML profile and offline website package for transparent stakeholder communication."
								})
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-5 flex flex-col gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
									href: `/api/v1/assessments/${assessmentId}/profile/html`,
									target: "_blank",
									rel: "noreferrer",
									className: "inline-flex items-center justify-center gap-2 rounded-lg bg-teal px-4 py-2 text-xs font-bold text-white hover:bg-teal-600",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Earth, { className: "size-3.5" }), " Open Public HTML Profile"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
									href: "/samples/ARUI_Website_Package.zip",
									download: true,
									className: "inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-card px-4 py-2 text-xs font-semibold text-foreground hover:bg-muted",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "size-3.5" }), " Download Website Package (.zip)"]
								})]
							})]
						})
					]
				})]
			})
		]
	});
}
//#endregion
export { AruiIntelligencePage as component };
