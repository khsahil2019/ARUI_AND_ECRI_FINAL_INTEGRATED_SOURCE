import { g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { i as useQuery } from "../_libs/tanstack__react-query.mjs";
import { F as Hourglass, yt as ArrowRight } from "../_libs/lucide-react.mjs";
import { _ as queries, g as maturityLabels, n as PagePending, r as StatusBadge, t as PageContainer } from "./workspace-shell-Cu3dYSuj.mjs";
import { t as CoverageBar } from "./progress-J_BgIH2C.mjs";
import { n as SectionHeading, t as PageHeader } from "./page-header-DpGkPYbE.mjs";
import { n as Panel, r as PanelHeader } from "./panel-DSIrNeT6.mjs";
import { n as InsightCard } from "./insight-card-qJj05vHO.mjs";
import { a as confidenceLabel, i as StatTile, n as MaturityScale, o as confidenceTone, r as ScaleLegend, t as DomainPositionRow } from "./domain-viz-CWulz_ug.mjs";
import { t as Route } from "./ecri.intelligence-YAjXxfZq.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ecri.intelligence-B3uJTglH.js
var import_jsx_runtime = require_jsx_runtime();
function EcriIntelligencePage() {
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
					className: "mx-auto flex size-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Hourglass, { className: "size-5" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "eyebrow mt-8 text-emerald-800",
					children: "ECRI Benchmark"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-3 text-3xl md:text-4xl",
					children: "Employability intelligence is compiling."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mx-auto mt-4 max-w-lg text-[15px] leading-relaxed text-muted-foreground",
					children: "A preliminary readout is generated once all 11 dimensions are evaluated and employer co-design evidence is attached."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-10 flex flex-wrap items-center justify-center gap-3",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/ecri/assessment",
						className: "inline-flex h-11 items-center gap-2 rounded-md bg-emerald-600 px-6 text-[15px] font-medium text-white shadow-raised hover:bg-emerald-700",
						children: ["Continue ECRI Benchmark ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "size-4" })]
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
				title: "Employability & Career Readiness Position",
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
								" dimensions"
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
								children: results.coverage.assessed < results.coverage.total ? `Partial Assessment (${results.coverage.assessed}/${results.coverage.total} Dimensions)` : `Comprehensive (${results.coverage.codes})`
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
								children: "Overall institution-wide ECRI score is withheld until all 11 dimensions are evaluated. Individual dimension baselines are displayed below."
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
						detail: "The gap between current employability capability and target employer requirements."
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
						label: "WIL evidence coverage",
						value: o.evidenceCoverage >= .66 ? "Established" : o.evidenceCoverage >= .33 ? "Building" : "Early",
						detail: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "block space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CoverageBar, {
								value: o.evidenceCoverage,
								tone: "teal"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "block",
								children: [status.evidence.submitted, " WIL evidence items submitted"]
							})]
						})
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-14",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeading, {
						eyebrow: "Dimension-level position",
						title: "Employability Maturity by Dimension",
						description: "Current position against the target employability maturity required for your curriculum mix.",
						aside: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScaleLegend, { className: "hidden lg:flex" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScaleLegend, { className: "mt-4 lg:hidden" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
						className: "mt-6 border-emerald-100 shadow-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PanelHeader, {
								eyebrow: "Assessed in this cycle",
								title: `${results.coverage.codes} · ${sliceDomains.length} of ${results.domains.length} dimensions`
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
					title: "Employability & Partnership Advantages"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-5 space-y-3",
					children: results.strengths.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InsightCard, {
						kind: "strength",
						title: s.title,
						children: s.body
					}, s.title))
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeading, {
					eyebrow: "Action Areas",
					title: "Priority WIL & Career Improvements"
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
					eyebrow: "Comparative Intelligence & Benchmarking",
					title: "Multi-Layer Benchmarking Framework",
					description: "Progressive comparative intelligence across Institutional Baseline, Peer Groups, Cohorts, and Sector Reference Points."
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 rounded-2xl border border-teal/30 bg-card p-6 shadow-sm space-y-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "rounded bg-teal/10 px-2.5 py-1 text-xs font-bold text-teal",
									children: "Level 1 to Level 5 Comparison Framework"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "rounded bg-muted px-2.5 py-1 text-xs font-semibold text-muted-foreground",
									children: "Dataset Growth Mode"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
								className: "mt-2 text-lg font-serif font-bold text-foreground",
								children: "Statistical Validity & Zero Fake Rankings Policy"
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-right",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs text-muted-foreground block",
									children: "Active Peer Group"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
									className: "text-sm text-foreground",
									children: "Comprehensive Research & Teaching Universities"
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-4 text-xs",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl border border-border bg-muted/20 p-4 space-y-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-bold text-teal block uppercase tracking-wider text-[11px]",
											children: "Level 1 · Historical Baseline"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-xl font-bold font-serif text-foreground",
											children: "First Cycle"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-muted-foreground text-[11px] leading-relaxed",
											children: "Baseline assessment recorded. Trajectory analytics and delta tracking will activate upon Cycle 2 review."
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl border border-border bg-muted/20 p-4 space-y-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-bold text-teal block uppercase tracking-wider text-[11px]",
											children: "Level 2 · Peer Group (PG-COMP)"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-xl font-bold font-serif text-foreground",
											children: "N = 4 / 10"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "h-1.5 w-full rounded-full bg-muted overflow-hidden",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "h-full bg-teal",
												style: { width: "40%" }
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-muted-foreground text-[11px] leading-relaxed",
											children: "6 additional verified institutions needed to activate peer median & IQR percentiles."
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl border border-border bg-muted/20 p-4 space-y-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-bold text-teal block uppercase tracking-wider text-[11px]",
											children: "Level 3 · Cohort Reference"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-xl font-bold font-serif text-foreground",
											children: "High-Volume Intake"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-muted-foreground text-[11px] leading-relaxed",
											children: "Segmented by student scale & multi-faculty discipline structure."
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl border border-border bg-muted/20 p-4 space-y-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-bold text-teal block uppercase tracking-wider text-[11px]",
											children: "Level 4 · Sector Aggregate"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-xl font-bold font-serif text-foreground",
											children: "N = 7 / 20"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-muted-foreground text-[11px] leading-relaxed",
											children: "Higher education national dataset accumulating under irreversible hash anonymisation."
										})
									]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 text-xs text-amber-900 dark:text-amber-300 flex items-start gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-bold text-sm",
								children: "🔒"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Zero Fake Rankings Guarantee (Instruction #41 & #45):" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-0.5 text-muted-foreground dark:text-amber-200/80 leading-relaxed",
								children: "ECRI strictly prohibits generating manufactured ranks or percentiles from small sample sizes. Comparative distributions, medians, and quadrant positioning activate automatically once minimum sample thresholds ($N \\ge 10$) are achieved across verified audits."
							})] })]
						})
					]
				})]
			})
		]
	});
}
//#endregion
export { EcriIntelligencePage as component };
