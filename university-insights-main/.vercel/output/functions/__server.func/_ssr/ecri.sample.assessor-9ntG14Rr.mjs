import { r as __toESM } from "../_runtime.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { it as CircleCheck } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ecri.sample.assessor-9ntG14Rr.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var dimensionsList = [
	{
		code: "D01",
		name: "Employer Demand Intelligence",
		score: 78,
		count: 12
	},
	{
		code: "D02",
		name: "Industry Ecosystem & Partnerships",
		score: 72,
		count: 12
	},
	{
		code: "D03",
		name: "Curriculum Co-Design & Modernization",
		score: 81,
		count: 12
	},
	{
		code: "D04",
		name: "Experiential & Practice-Based Learning",
		score: 67,
		count: 12
	},
	{
		code: "D05",
		name: "Career Development Infrastructure",
		score: 76,
		count: 12
	},
	{
		code: "D06",
		name: "Applied Competencies & Transversal Skills",
		score: 74,
		count: 12
	},
	{
		code: "D07",
		name: "Assessment Integrity & Authentic Evaluation",
		score: 79,
		count: 12
	},
	{
		code: "D08",
		name: "Entrepreneurship & Venture Creation",
		score: 69,
		count: 12
	},
	{
		code: "D09",
		name: "Placement Architecture & Corporate Relations",
		score: 77,
		count: 12
	},
	{
		code: "D10",
		name: "Employment Outcome Quality",
		score: 73,
		count: 12
	},
	{
		code: "D11",
		name: "Continuous Improvement & Labor Market Calibration",
		score: 77.7,
		count: 12
	}
];
var sampleEvidence = [
	{
		id: "EV-01",
		title: "Institutional WIL Governance & Supervision Policy (2025–2028)",
		dim: "D04",
		metric: "I01",
		level: "E3",
		status: "VERIFIED",
		hash: "sha256:7f83b165...9069"
	},
	{
		id: "EV-02",
		title: "Industry Advisory Council Curriculum Co-Design Audits (14 Faculties)",
		dim: "D03",
		metric: "I03",
		level: "E4",
		status: "VERIFIED",
		hash: "sha256:4a5b28d0...7500"
	},
	{
		id: "EV-03",
		title: "Real-Time Labor Market Intelligence Integration Specification",
		dim: "D01",
		metric: "I01",
		level: "E3",
		status: "CORROBORATED",
		hash: "sha256:1a82f9b8...7a8b"
	},
	{
		id: "EV-04",
		title: "Longitudinal Graduate Outcome Destination & Salary Census",
		dim: "D10",
		metric: "I01",
		level: "E4",
		status: "VERIFIED",
		hash: "sha256:9c8d7e6f...9c8d"
	}
];
function EcriSampleAssessorView() {
	const [activeTab, setActiveTab] = (0, import_react.useState)("overview");
	const [selectedDim, setSelectedDim] = (0, import_react.useState)("D01");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-5xl mx-auto px-6 py-10 space-y-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "px-2.5 py-0.5 rounded bg-teal/10 text-teal text-[11px] font-bold uppercase tracking-wider",
							children: "ECRI Assessor Workspace"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "px-2 py-0.5 rounded bg-blue-500/10 text-blue-500 text-[10px] font-semibold",
							children: "Adjudicator Role · Dr. Robert Sterling"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-3xl font-serif font-bold text-foreground mt-2",
						children: "Assessment Calibration Queue"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-muted-foreground mt-1",
						children: [
							"Evaluating ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Metropolitan Apex University" }),
							" · ECRI v6.0 · 11 Dimensions · Exactly 132 Canonical Metrics"
						]
					})
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex items-center gap-2",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-bold flex items-center gap-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "size-4" }), " Score Run Certified (74.8 / 100)"]
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex items-center gap-1 border-b border-border overflow-x-auto pb-px",
				children: [
					{
						id: "overview",
						label: "Assessment Overview"
					},
					{
						id: "scoring",
						label: "Metric Scoring (132 Metrics)"
					},
					{
						id: "evidence",
						label: "Evidence Review (E0–E4)"
					},
					{
						id: "context",
						label: "Context & Required Maturity"
					},
					{
						id: "runs",
						label: "Score Runs & Determinism"
					}
				].map((tab) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: () => setActiveTab(tab.id),
					className: cn("px-4 py-2.5 text-xs font-semibold whitespace-nowrap border-b-2 transition-colors", activeTab === tab.id ? "border-teal text-teal" : "border-transparent text-muted-foreground hover:text-foreground"),
					children: tab.label
				}, tab.id))
			}),
			activeTab === "overview" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid sm:grid-cols-4 gap-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-4 rounded-xl bg-card border border-border",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[10px] text-muted-foreground uppercase font-semibold",
									children: "Institution"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm font-bold text-foreground mt-0.5",
									children: "Metropolitan Apex Univ."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[10px] text-muted-foreground",
									children: "ID: demo-ecri-asm-001"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-4 rounded-xl bg-card border border-border",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[10px] text-muted-foreground uppercase font-semibold",
									children: "Methodology"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm font-bold text-foreground mt-0.5",
									children: "ECRI v6.0 Baseline"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[10px] text-muted-foreground",
									children: "11 Dimensions · 132 Metrics"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-4 rounded-xl bg-card border border-border",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[10px] text-muted-foreground uppercase font-semibold",
									children: "Overall Score"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm font-bold text-teal mt-0.5",
									children: "74.8 / 100 (Level 4)"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[10px] text-muted-foreground",
									children: "Certified Deterministic"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-4 rounded-xl bg-card border border-border",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[10px] text-muted-foreground uppercase font-semibold",
									children: "Evidence Items"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm font-bold text-foreground mt-0.5",
									children: "36 Artifacts Audited"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold",
									children: "100% Corroborated"
								})
							]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-6 rounded-2xl bg-card border border-border space-y-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-sm font-bold text-foreground uppercase tracking-wider",
						children: "Dimension Evaluation Matrix"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "divide-y divide-border",
						children: dimensionsList.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "py-3 flex items-center justify-between text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-mono font-bold text-teal",
									children: d.code
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-semibold text-foreground",
									children: d.name
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-6",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-muted-foreground",
										children: [d.count, " Canonical Metrics Scored"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "font-bold text-foreground",
										children: [d.score.toFixed(1), " / 100"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "px-2 py-0.5 rounded bg-teal/10 text-teal text-[10px] font-bold",
										children: "VERIFIED"
									})
								]
							})]
						}, d.code))
					})]
				})]
			}),
			activeTab === "scoring" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs font-semibold text-muted-foreground",
							children: "Select Dimension:"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							value: selectedDim,
							onChange: (e) => setSelectedDim(e.target.value),
							className: "px-3 py-1.5 rounded-lg bg-card border border-border text-xs font-semibold text-foreground",
							children: dimensionsList.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
								value: d.code,
								children: [
									d.code,
									" — ",
									d.name,
									" (12 Metrics)"
								]
							}, d.code))
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-xs text-muted-foreground font-semibold",
						children: "Showing 12 of 132 Canonical Metrics"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-6 rounded-2xl bg-card border border-border space-y-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between pb-3 border-b border-border",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
							className: "text-sm font-bold text-foreground",
							children: [
								selectedDim,
								" — ",
								dimensionsList.find((d) => d.code === selectedDim)?.name
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "px-2.5 py-1 rounded bg-teal/10 text-teal text-xs font-bold",
							children: [
								"Dimension Score:",
								" ",
								dimensionsList.find((d) => d.code === selectedDim)?.score.toFixed(1),
								" / 100"
							]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-3",
						children: [
							{
								code: "I01",
								name: "Demand Sensing & Labour Telemetry",
								score: 78,
								mat: 4,
								impl: 80,
								e: "E3"
							},
							{
								code: "I02",
								name: "Employer Voice Architecture",
								score: 80,
								mat: 4,
								impl: 82,
								e: "E3"
							},
							{
								code: "I03",
								name: "Occupational Demand Mapping",
								score: 76,
								mat: 4,
								impl: 78,
								e: "E3"
							},
							{
								code: "I04",
								name: "Emerging Skill Detection Feeds",
								score: 82,
								mat: 4,
								impl: 84,
								e: "E4"
							},
							{
								code: "I05",
								name: "Regional Labour Market Relevance",
								score: 74,
								mat: 4,
								impl: 76,
								e: "E3"
							},
							{
								code: "I06",
								name: "Sector Demand Diversity Matrix",
								score: 77,
								mat: 4,
								impl: 79,
								e: "E3"
							},
							{
								code: "I07",
								name: "Employer Signal Reliability Check",
								score: 79,
								mat: 4,
								impl: 81,
								e: "E3"
							},
							{
								code: "I08",
								name: "Demand-to-Programme Translation",
								score: 81,
								mat: 4,
								impl: 83,
								e: "E4"
							},
							{
								code: "I09",
								name: "Future Demand Scenario Modeling",
								score: 75,
								mat: 4,
								impl: 77,
								e: "E3"
							},
							{
								code: "I10",
								name: "Decision Use of Labour Data",
								score: 78,
								mat: 4,
								impl: 80,
								e: "E3"
							},
							{
								code: "I11",
								name: "Demand Data Governance & Integrity",
								score: 83,
								mat: 4,
								impl: 85,
								e: "E4"
							},
							{
								code: "I12",
								name: "Continuous Intelligence Improvement",
								score: 76,
								mat: 4,
								impl: 78,
								e: "E3"
							}
						].map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-3.5 rounded-xl bg-muted/40 border border-border/60 flex items-center justify-between text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-mono font-bold text-teal",
									children: [
										selectedDim,
										"-",
										m.code
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-semibold text-foreground ml-2",
									children: m.name
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-[11px] text-muted-foreground mt-0.5",
									children: [
										"Maturity Anchor Level ",
										m.mat,
										" · Implementation Depth ",
										m.impl,
										"% · Verified Evidence Level ",
										m.e
									]
								})
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-right",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-sm font-bold text-foreground",
									children: [m.score, " / 100"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "block text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold",
									children: "VERIFIED"
								})]
							})]
						}, m.code))
					})]
				})]
			}),
			activeTab === "evidence" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-6",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-6 rounded-2xl bg-card border border-border space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-sm font-bold text-foreground uppercase tracking-wider",
							children: "Audited Institutional Evidence Dossier"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							children: "Cryptographically verified institutional policies, syllabus review charters, and graduate census data:"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-3 pt-2",
							children: sampleEvidence.map((ev) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-4 rounded-xl bg-muted/40 border border-border/60 space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between text-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-bold text-teal",
											children: ev.id
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-semibold text-foreground",
											children: ev.title
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 text-[10px] font-bold",
										children: [
											ev.status,
											" [Level: ",
											ev.level,
											"]"
										]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-[11px] font-mono text-muted-foreground",
									children: [
										"Target: ",
										ev.dim,
										"-",
										ev.metric,
										" | Verification Hash: ",
										ev.hash
									]
								})]
							}, ev.id))
						})
					]
				})
			}),
			activeTab === "context" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-6 rounded-2xl bg-card border border-border space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-sm font-bold text-foreground uppercase tracking-wider",
						children: "Context Calibration & Required Maturity Architecture"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground",
						children: "Required maturity is context-derived based on institutional mandate, disciplinary consequence, and AI exposure. It does not alter raw capability scores."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid sm:grid-cols-3 gap-4 pt-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-4 rounded-xl bg-muted/40 border border-border/60",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[10px] font-bold text-muted-foreground uppercase",
										children: "Mandate Weight"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm font-bold text-foreground mt-0.5",
										children: "High Professional WIL"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-muted-foreground mt-1",
										children: "14 accredited faculties requiring industry licensing."
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-4 rounded-xl bg-muted/40 border border-border/60",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[10px] font-bold text-muted-foreground uppercase",
										children: "Disciplinary Exposure"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm font-bold text-foreground mt-0.5",
										children: "Advanced STEM & Health"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-muted-foreground mt-1",
										children: "Demands Level 4 required maturity in WIL & Outcomes."
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-4 rounded-xl bg-muted/40 border border-border/60",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[10px] font-bold text-muted-foreground uppercase",
										children: "Anti-Gaming Threshold"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm font-bold text-teal mt-0.5",
										children: "Strict E3/E4 Gating"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-muted-foreground mt-1",
										children: "All Level 4+ claims corroborated with audit hashes."
									})
								]
							})
						]
					})
				]
			}),
			activeTab === "runs" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-6 rounded-2xl bg-card border border-border space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "text-sm font-bold text-foreground uppercase tracking-wider",
					children: "Deterministic Score Runs"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "p-4 rounded-xl bg-muted/40 border border-border/60 space-y-2",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between text-xs",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-bold text-foreground",
							children: "Score Run #1 (Certified Baseline)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] text-muted-foreground mt-0.5",
							children: "Executed: 2026-09-18 · Methodology: ECRI v6.0"
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-right",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-sm font-bold text-teal",
								children: "74.80 / 100"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block text-[10px] text-emerald-600 font-semibold",
								children: "100% REPRODUCIBLE"
							})]
						})]
					})
				})]
			})
		]
	});
}
//#endregion
export { EcriSampleAssessorView as component };
