import { r as __toESM } from "../_runtime.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { it as CircleCheck } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/arui.sample.assessor-DKdZNaHR.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var dimensionsList = [
	{
		code: "D01",
		name: "Institutional Strategy, Foresight & AI Direction",
		score: 76.4,
		count: 10
	},
	{
		code: "D02",
		name: "Governance, Responsible AI & Institutional Risk",
		score: 73.8,
		count: 14
	},
	{
		code: "D03",
		name: "Human Capability, Cognitive Readiness & AI-Ready Education",
		score: 79.6,
		count: 17
	},
	{
		code: "D04",
		name: "Curriculum & Programme Future Resilience",
		score: 71.2,
		count: 12
	},
	{
		code: "D05",
		name: "Faculty Capability & Academic Workforce Transformation",
		score: 75.4,
		count: 12
	},
	{
		code: "D06",
		name: "Student Capability, Agency & Future Readiness",
		score: 77.1,
		count: 14
	},
	{
		code: "D07",
		name: "Learning, Assessment & Evidence of Capability",
		score: 80.3,
		count: 12
	},
	{
		code: "D08",
		name: "Digital, Data & Institutional Intelligence",
		score: 68.9,
		count: 12
	},
	{
		code: "D09",
		name: "Employability, Industry & Economic Relevance",
		score: 74.6,
		count: 12
	},
	{
		code: "D10",
		name: "Research, Innovation & Knowledge Creation",
		score: 72.5,
		count: 14
	},
	{
		code: "D11",
		name: "Institutional Adaptability & AI Resilience",
		score: 78.2,
		count: 14
	}
];
var sampleEvidence = [
	{
		id: "EV-01",
		title: "Institutional Responsible AI Policy & Ethics Charter (2025–2028)",
		dim: "D02",
		metric: "I01",
		level: "E3",
		status: "VERIFIED",
		hash: "sha256:7f83b165...9069"
	},
	{
		id: "EV-02",
		title: "Authentic Assessment Redesign & Oral Defense Guidelines (All 14 Faculties)",
		dim: "D07",
		metric: "I03",
		level: "E4",
		status: "VERIFIED",
		hash: "sha256:4a5b28d0...7500"
	},
	{
		id: "EV-03",
		title: "Enterprise AI Compute Sandbox & Data Lake Access Architecture",
		dim: "D08",
		metric: "I01",
		level: "E3",
		status: "CORROBORATED",
		hash: "sha256:1a82f9b8...7a8b"
	},
	{
		id: "EV-04",
		title: "Longitudinal Faculty AI Pedagogical Adoption & Upskilling Registry",
		dim: "D05",
		metric: "I01",
		level: "E4",
		status: "VERIFIED",
		hash: "sha256:9c8d7e6f...9c8d"
	}
];
function AruiSampleAssessorView() {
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
							children: "ARUI Assessor Workspace"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "px-2 py-0.5 rounded bg-blue-500/10 text-blue-500 text-[10px] font-semibold",
							children: "Adjudicator Role · Dr. Sarah Jenkins (Senior Auditor)"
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
							" · ARUI v4.2 · 11 Domains · Exactly 143 Canonical Metrics"
						]
					})
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex items-center gap-2",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-bold flex items-center gap-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "size-4" }), " Score Run Certified (78.4 / 100)"]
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
						label: "Metric Scoring (143 Metrics)"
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
					className: cn("px-4 py-2.5 text-xs font-semibold whitespace-nowrap border-b-2 transition-colors cursor-pointer", activeTab === tab.id ? "border-teal text-teal" : "border-transparent text-muted-foreground hover:text-foreground"),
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
									children: "ID: demo-arui-asm-001"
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
									children: "ARUI v4.2 Baseline"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[10px] text-muted-foreground",
									children: "11 Domains · 143 Metrics"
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
									children: "78.4 / 100 (Level 4)"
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
									children: "38 Artifacts Audited"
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
						children: "Domain Evaluation Matrix"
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
							children: "Select Domain:"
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
									" (",
									d.count,
									" Metrics)"
								]
							}, d.code))
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-xs text-muted-foreground font-semibold",
						children: ["Showing Canonical Metrics for ", selectedDim]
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
								"Domain Score:",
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
								name: "Executive AI Strategy & Foresight Cadence",
								score: 78,
								mat: 4,
								impl: 80,
								e: "E3"
							},
							{
								code: "I02",
								name: "Responsible AI Governance & Ethical Mandate",
								score: 80,
								mat: 4,
								impl: 82,
								e: "E3"
							},
							{
								code: "I03",
								name: "Cognitive Independence & Critical Prompting Framework",
								score: 76,
								mat: 4,
								impl: 78,
								e: "E3"
							},
							{
								code: "I04",
								name: "Curriculum Modular Modernization Feeds",
								score: 82,
								mat: 4,
								impl: 84,
								e: "E4"
							},
							{
								code: "I05",
								name: "Faculty Capability & Teaching Fellowship Matrix",
								score: 74,
								mat: 4,
								impl: 76,
								e: "E3"
							},
							{
								code: "I06",
								name: "Authentic Assessment & Oral Examination Safeguards",
								score: 85,
								mat: 4,
								impl: 88,
								e: "E4"
							},
							{
								code: "I07",
								name: "Enterprise Data Privacy & Local Model Sandbox",
								score: 72,
								mat: 3,
								impl: 75,
								e: "E3"
							},
							{
								code: "I08",
								name: "Industry Co-Design & Corporate Talent Alignment",
								score: 77,
								mat: 4,
								impl: 79,
								e: "E3"
							},
							{
								code: "I09",
								name: "AI-Augmented Scientific Research & Grant Output",
								score: 75,
								mat: 3,
								impl: 77,
								e: "E3"
							},
							{
								code: "I10",
								name: "Agile Leadership Reassessment & Transformation Loops",
								score: 79,
								mat: 4,
								impl: 81,
								e: "E4"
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
							children: "Cryptographically verified institutional policies, syllabus review charters, and faculty adoption logs:"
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
						children: "Required maturity is context-derived based on institutional mandate, research intensity, and disciplinary exposure to AI disruption."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid sm:grid-cols-3 gap-4 pt-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-4 rounded-xl bg-muted/40 border border-border/60",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[10px] font-bold text-muted-foreground uppercase",
										children: "Institutional Scale"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm font-bold text-foreground mt-0.5",
										children: "Comprehensive Research"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-muted-foreground mt-1",
										children: "14 accredited faculties with high disciplinary AI exposure."
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-4 rounded-xl bg-muted/40 border border-border/60",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[10px] font-bold text-muted-foreground uppercase",
										children: "Assessment Risk Mandate"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm font-bold text-foreground mt-0.5",
										children: "High Integrity Rigor"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-muted-foreground mt-1",
										children: "Demands Level 4 required maturity in authentic evaluation & governance."
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-4 rounded-xl bg-muted/40 border border-border/60",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[10px] font-bold text-muted-foreground uppercase",
										children: "Anti-Gaming Safeguards"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm font-bold text-teal mt-0.5",
										children: "Strict E3/E4 Gating"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-muted-foreground mt-1",
										children: "All Level 4+ claims corroborated with audit hashes and meeting records."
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
							children: "Executed: 2026-09-18 · Methodology: ARUI v4.2"
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-right",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-sm font-bold text-teal",
								children: "78.40 / 100"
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
export { AruiSampleAssessorView as component };
