import { g as Link } from "./_libs/@tanstack/react-router+[...].mjs";
import { o as require_jsx_runtime } from "./_libs/@radix-ui/react-collection+[...].mjs";
import { r as useSuspenseQuery } from "./_libs/tanstack__react-query.mjs";
import { F as Hourglass, yt as ArrowRight } from "./_libs/lucide-react.mjs";
import { _ as queries, g as maturityLabels, r as StatusBadge, t as PageContainer } from "./_ssr/workspace-shell-Cu3dYSuj.mjs";
import { t as CoverageBar } from "./_ssr/progress-J_BgIH2C.mjs";
import { n as SectionHeading, t as PageHeader } from "./_ssr/page-header-DpGkPYbE.mjs";
import { n as Panel, r as PanelHeader } from "./_ssr/panel-DSIrNeT6.mjs";
import { n as InsightCard, t as Chip } from "./_ssr/insight-card-qJj05vHO.mjs";
import { t as Route } from "./_workspace.intelligence-B9aLQTOE.mjs";
import { a as confidenceLabel, i as StatTile, n as MaturityScale, o as confidenceTone, r as ScaleLegend, t as DomainPositionRow } from "./_ssr/domain-viz-CWulz_ug.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/_workspace.intelligence-BA_nXSa2.js
var import_jsx_runtime = require_jsx_runtime();
function ResultsPage() {
	const { assessmentId } = Route.useRouteContext();
	const { data: results } = useSuspenseQuery(queries.results(assessmentId));
	const { data: status } = useSuspenseQuery(queries.status(assessmentId));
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
					children: "Preliminary ARUI Assessment"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-3 text-3xl md:text-4xl",
					children: "Results are not yet available."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mx-auto mt-4 max-w-lg text-[15px] leading-relaxed text-muted-foreground",
					children: "A preliminary position is prepared once the assessed domains are complete, evidence has been submitted and an assessor has recorded the institution's position. You will be notified here."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-10 flex flex-wrap items-center justify-center gap-3",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/assessment",
						className: "inline-flex h-11 items-center gap-2 rounded-md bg-navy px-6 text-[15px] font-medium text-primary-foreground shadow-raised hover:bg-navy-deep",
						children: ["Continue the assessment ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "size-4" })]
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
				title: "Indicative position based on the current assessment scope",
				lede: o.narrative,
				meta: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col items-start gap-2 md:items-end",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, {
							tone: "blue",
							dot: true,
							children: "Preliminary · not verified"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-xs text-muted-foreground",
							children: [
								"Assessment coverage: ",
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
						detail: "The gap between where the institution is and what its context reasonably requires — a direction of travel, not a penalty. Required maturity is set by institutional context, not by comparison with other institutions."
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
								children: [status.evidence.submitted, " evidence items submitted · confidence is reported separately from capability"]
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
				className: "mt-14 grid gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeading, {
					eyebrow: "Early contradiction signals",
					title: "Where the institution's signals do not yet agree",
					description: "Diagnostic observations only. Contradictions never adjust any position; they indicate where a closer look is warranted."
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-5 space-y-3",
					children: [results.contradictions.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InsightCard, {
						kind: "contradiction",
						title: c.title,
						footer: (c.between ?? []).map((b, i, arr) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chip, { children: b }), i < arr.length - 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs text-muted-foreground",
								children: "↔"
							})]
						}, b)),
						children: c.body
					}, c.title)), results.contradictions.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: "No contradiction signals in the current scope."
					})]
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeading, {
					eyebrow: "Areas requiring attention",
					title: "Where to look first"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
					className: "mt-5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
						className: "divide-y divide-border",
						children: results.attention.map((a, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex gap-4 px-5 py-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-serif text-xl leading-none text-muted-foreground/70",
								children: String(i + 1).padStart(2, "0")
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[15px] font-medium text-foreground",
								children: a.area
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-[13px] leading-relaxed text-muted-foreground",
								children: a.reason
							})] })]
						}, a.area))
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "border-t border-border px-5 py-3.5",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "inline-flex items-center gap-1.5 text-[13px] font-medium text-muted-foreground",
							children: ["Transformation planning · later stage ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "size-3.5" })]
						})
					})]
				})] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("footer", {
				className: "mt-14 space-y-2 border-t border-border pt-6 text-xs text-muted-foreground",
				children: [results.caveats.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: c }, c)), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"Score run ",
					results.scoreRunId,
					" · generated",
					" ",
					new Date(results.generatedAt).toLocaleDateString("en-GB", {
						day: "numeric",
						month: "long",
						year: "numeric"
					})
				] })]
			})
		]
	});
}
//#endregion
export { ResultsPage as component };
