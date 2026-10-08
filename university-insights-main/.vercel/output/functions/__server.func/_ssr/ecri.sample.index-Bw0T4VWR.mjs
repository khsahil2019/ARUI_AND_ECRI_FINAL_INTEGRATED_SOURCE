import { r as __toESM } from "../_runtime.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { B as FileText, I as Globe, X as Compass, _t as Award, a as TrendingUp, at as ChevronUp, d as ShieldCheck, ht as BookOpen, it as CircleCheck, j as Layers, l as SlidersVertical, nt as CircleQuestionMark, st as ChevronDown, t as Zap, ut as ChartColumn } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ecri.sample.index-Bw0T4VWR.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var dimensionsList = [
	{
		code: "D01",
		name: "Employer Demand Intelligence",
		score: 78,
		cur: 4,
		req: 3,
		dist: "+1",
		simpleQuestion: "Does your institution systematically capture real-time employer demand, skill shifts, and occupational requirements?",
		whyItMatters: "Ensures university leadership and faculties actively align programme offerings and funding with evolving market and industry skill requirements.",
		whatIsExamined: "Methods for capturing employer feedback, labor market forecasting, dedicated career budgets, and regular review cadences.",
		relevantMetrics: "D01-I01 to D01-I12 (12 Canonical Metrics)",
		evidenceExamples: [
			"Employer surveys / labor-market datasets",
			"Vacancy & emerging skills analysis reports",
			"Industry advisory council minutes",
			"Programme modification records based on demand"
		]
	},
	{
		code: "D02",
		name: "Employability Capability Framework",
		score: 72,
		cur: 4,
		req: 3,
		dist: "+1",
		simpleQuestion: "Does your institution maintain a comprehensive capability taxonomy defining graduate employability competencies?",
		whyItMatters: "Provides a common institutional language and curriculum framework for career readiness, student learning outcomes, and graduate attributes.",
		whatIsExamined: "Institutional capability taxonomy, progression matrices, assessment rubrics, and employer validation of core capabilities.",
		relevantMetrics: "D02-I01 to D02-I12 (12 Canonical Metrics)",
		evidenceExamples: [
			"Institutional graduate attribute framework",
			"Programme capability outcome mappings",
			"Assessed competency progression rubrics",
			"Employer validation sign-off records"
		]
	},
	{
		code: "D03",
		name: "Industry-Aligned Curriculum",
		score: 81,
		cur: 4,
		req: 4,
		dist: "0",
		simpleQuestion: "Are course syllabi co-designed with industry experts to reflect contemporary technologies and professional practices?",
		whyItMatters: "Prevents graduates from entering the job market with outdated theoretical knowledge by embedding industry-relevant competencies directly into academic credit.",
		whatIsExamined: "Industry advisory boards, syllabus co-creation cadences, modern tool integration, and modular course architecture.",
		relevantMetrics: "D03-I01 to D03-I12 (12 Canonical Metrics)",
		evidenceExamples: [
			"Board of Studies minutes with industry members",
			"Recent syllabus updates reflecting emerging tools",
			"Industry co-designed module course outlines",
			"Biennial curriculum review cycle reports"
		]
	},
	{
		code: "D04",
		name: "Experiential & Practice-Based Learning",
		score: 67,
		cur: 3,
		req: 4,
		dist: "+1",
		simpleQuestion: "Do students complete authentic, supervised work-integrated learning, internships, and live industry capstone projects?",
		whyItMatters: "Work-Integrated Learning (WIL) bridges academic theory and workplace practice, dramatically elevating graduate employability.",
		whatIsExamined: "Mandatory internship credit policies, student cohort coverage (>80%), industry capstones, and employer supervisor evaluations.",
		relevantMetrics: "D04-I01 to D04-I12 (12 Canonical Metrics)",
		evidenceExamples: [
			"Mandatory credit-bearing internship academic policy",
			"Cohort internship completion logs with company records",
			"Employer supervisor evaluation rubrics",
			"Live industry capstone project deliverables"
		]
	},
	{
		code: "D05",
		name: "Career Development Infrastructure",
		score: 76,
		cur: 4,
		req: 3,
		dist: "0",
		simpleQuestion: "Does the institution provide professional career navigation, interview readiness clinics, and 1-on-1 career coaching?",
		whyItMatters: "Empowers students with career self-efficacy, tailored career navigation, and structured interview preparation across all academic disciplines.",
		whatIsExamined: "Career advisor ratios, 1-on-1 counseling logs, interview clinics, career navigation software, and alumni mentorship networks.",
		relevantMetrics: "D05-I01 to D05-I12 (12 Canonical Metrics)",
		evidenceExamples: [
			"Career center staffing organogram and counselor ratios",
			"1-on-1 student career guidance logs / CRM records",
			"Industry mentorship program roster",
			"Interview simulation clinics schedule and feedback"
		]
	},
	{
		code: "D06",
		name: "Professional & Human Capabilities",
		score: 74,
		cur: 4,
		req: 3,
		dist: "0",
		simpleQuestion: "Are inquiry, critical thinking, teamwork, ethical reasoning, and professional communication assessed across all disciplines?",
		whyItMatters: "Employers prioritize transversal capabilities (adaptability, problem decomposition, communication) alongside technical degree knowledge.",
		whatIsExamined: "Communication mastery modules, critical thinking evaluation rubrics, teamwork assessments, and ethical reasoning courses.",
		relevantMetrics: "D06-I01 to D06-I12 (12 Canonical Metrics)",
		evidenceExamples: [
			"Transversal capability assessment rubrics",
			"Student marked work samples with critical thinking rubrics",
			"Oral defense and presentation scorecards",
			"Interdisciplinary collaboration project briefs"
		]
	},
	{
		code: "D07",
		name: "Digital & AI-Era Work Readiness",
		score: 79,
		cur: 4,
		req: 4,
		dist: "0",
		simpleQuestion: "Are applied AI productivity workflows, data literacy, and modern digital collaboration tools embedded into domain teaching?",
		whyItMatters: "Future workplaces demand that all graduates possess verified digital tool fluencies and critical AI verification capability.",
		whatIsExamined: "Domain AI toolchain integration, data literacy courses for non-STEM majors, cyber/privacy readiness, and workflow automation.",
		relevantMetrics: "D07-I01 to D07-I12 (12 Canonical Metrics)",
		evidenceExamples: [
			"Campus-wide AI literacy syllabus and completion stats",
			"Course modules integrating domain AI toolchains",
			"Cross-faculty data interpretation assignments",
			"Student digital artifact evaluation rubrics"
		]
	},
	{
		code: "D08",
		name: "Portfolio & Capability Signalling",
		score: 69,
		cur: 3,
		req: 3,
		dist: "0",
		simpleQuestion: "Do students graduate with an evidence-backed digital portfolio showcasing verified artifacts, capstones, and skill credentials?",
		whyItMatters: "Portfolios provide authentic, verifiable capability signalling to recruiters far superior to static CVs or degree certificates alone.",
		whatIsExamined: "Digital portfolio platform adoption, verifiable skill credentials, work-sample quality rubrics, and employer-facing profiles.",
		relevantMetrics: "D08-I01 to D08-I12 (12 Canonical Metrics)",
		evidenceExamples: [
			"Digital portfolio platform adoption logs",
			"W3C verifiable digital credential registry",
			"Sample student capstone project repositories",
			"Employer-accessible graduate talent directory"
		]
	},
	{
		code: "D09",
		name: "Employer Engagement & Recruitment Ecosystem",
		score: 77,
		cur: 4,
		req: 4,
		dist: "0",
		simpleQuestion: "How broad, active, and diversified is the institution's corporate recruiting network and employer partnership ecosystem?",
		whyItMatters: "A diversified corporate network ensures resilient recruitment pipelines, high-trust hiring relationships, and strong offer conversion.",
		whatIsExamined: "Active corporate partner register, recruiter diversity, on-campus talent summits, and joint industry co-creation facilities.",
		relevantMetrics: "D09-I01 to D09-I12 (12 Canonical Metrics)",
		evidenceExamples: [
			"Active corporate partner directory (450+ verified firms)",
			"Recruiter roster with sector diversification",
			"Campus recruitment summits attendance ledgers",
			"Joint industry lab and co-branded facility agreements"
		]
	},
	{
		code: "D10",
		name: "Employment Outcome Quality",
		score: 73,
		cur: 3,
		req: 4,
		dist: "+1",
		simpleQuestion: "What verified 6-month graduate employment rates, median starting salaries, and role alignment metrics are achieved?",
		whyItMatters: "Employment outcomes, compensation premiums, and role relevance represent the definitive market validation of institutional quality.",
		whatIsExamined: "Audited placement reports, verified destination surveys, salary distributions, role alignment, and underemployment monitoring.",
		relevantMetrics: "D10-I01 to D10-I12 (12 Canonical Metrics)",
		evidenceExamples: [
			"Audited 6-month graduate placement ledger (89.2% rate)",
			"Starting compensation distribution and benchmark reports",
			"Employer satisfaction audit reports (94.2% repeat hire)",
			"Graduate role relevance and sector distribution data"
		]
	},
	{
		code: "D11",
		name: "Career Adaptability, Lifelong Readiness & Employability Intelligence",
		score: 77.7,
		cur: 3,
		req: 3,
		dist: "0",
		simpleQuestion: "Does the institution track longitudinal alumni career trajectories at 3 and 5 years to drive continuous curriculum transformation?",
		whyItMatters: "Closes the loop between long-term career durability and continuous institutional learning design and alumni upskilling.",
		whatIsExamined: "Alumni destination datasets, lifelong reskilling access, longitudinal tracking at 3/5 years, and institutional feedback loops.",
		relevantMetrics: "D11-I01 to D11-I12 (12 Canonical Metrics)",
		evidenceExamples: [
			"3 and 5-year alumni career trajectory survey datasets",
			"Alumni modular upskilling entitlement registry",
			"Employability intelligence curriculum review minutes",
			"Annual alumni destination intelligence reports"
		]
	}
];
function EcriSampleOverviewPage() {
	const [showTechnicalEvidence, setShowTechnicalEvidence] = (0, import_react.useState)(false);
	const [expandedDim, setExpandedDim] = (0, import_react.useState)("D01");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-5xl mx-auto px-6 py-10 space-y-16",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal/10 border border-teal/20 text-teal text-xs font-semibold uppercase tracking-wider",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Compass, { className: "size-3.5" }), " ECRI Demonstration Environment"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-3xl lg:text-4xl font-serif font-bold text-foreground",
						children: "Employability & Career Readiness Intelligence (ECRI)"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-base text-muted-foreground max-w-3xl leading-relaxed",
						children: [
							"The complete institutional intelligence package measuring graduate employability, employer demand integration, and career readiness capability. All sample views operate from a single canonical baseline assessment:",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: " Metropolitan Apex University (74.8 / 100)" }),
							"."
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid sm:grid-cols-3 gap-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/ecri/sample/institution",
						className: "p-5 rounded-xl bg-card border border-border hover:border-teal/50 hover:shadow-md transition-all group",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "size-10 rounded-lg bg-teal/10 text-teal flex items-center justify-center mb-3",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChartColumn, { className: "size-5" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "font-semibold text-sm group-hover:text-teal transition-colors",
								children: "Institution View →"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground mt-1",
								children: "Overall score 74.8, 11-dimension profile, current vs required maturity, strengths, and priority gaps."
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/ecri/sample/assessor",
						className: "p-5 rounded-xl bg-card border border-border hover:border-teal/50 hover:shadow-md transition-all group",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "size-10 rounded-lg bg-teal/10 text-teal flex items-center justify-center mb-3",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "size-5" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "font-semibold text-sm group-hover:text-teal transition-colors",
								children: "Assessor View →"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground mt-1",
								children: "Isolated ECRI adjudicator workspace evaluating all 132 canonical metrics and E0–E4 evidence dossiers."
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/ecri/sample/reports",
						className: "p-5 rounded-xl bg-card border border-border hover:border-teal/50 hover:shadow-md transition-all group",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "size-10 rounded-lg bg-teal/10 text-teal flex items-center justify-center mb-3",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, { className: "size-5" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "font-semibold text-sm group-hover:text-teal transition-colors",
								children: "Report Centre (5 PDFs) →"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground mt-1",
								children: "Executive Intelligence, Detailed 132-Metric Diagnostic, Board Scorecard, Evidence Dossier, and Roadmap."
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				id: "what-is-ecri",
				className: "p-8 rounded-2xl bg-card border border-border space-y-4 scroll-mt-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 text-teal font-semibold text-xs uppercase tracking-wider",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, { className: "size-4" }), " Foundation"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-2xl font-serif font-bold text-foreground",
						children: "What is ECRI?"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-muted-foreground leading-relaxed",
						children: [
							"The ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Employability & Career Readiness Index (ECRI)" }),
							" is an institutional diagnostic system designed to measure, validate, and accelerate the employability capabilities of universities and higher education institutions."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-muted-foreground leading-relaxed",
						children: [
							"ECRI goes far beyond superficial statistics like placement percentages, number of recruiters, average starting salaries, or headcounts placed. It evaluates whether the university possesses the ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "institutional capability chain" }),
							" to deliver enduring, lifelong graduate career resilience."
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				id: "why-ecri",
				className: "p-8 rounded-2xl bg-card border border-border space-y-4 scroll-mt-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 text-teal font-semibold text-xs uppercase tracking-wider",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Zap, { className: "size-4" }), " Strategic Value"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-2xl font-serif font-bold text-foreground",
						children: "Why ECRI?"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid sm:grid-cols-2 gap-4 pt-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-4 rounded-xl bg-muted/40 border border-border/60 space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
									className: "text-xs font-bold text-foreground",
									children: "Beyond Placement Percentages"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground",
									children: "Measures foundational capability, curriculum co-design, and pedagogical authenticity rather than volatile short-term hiring spikes."
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-4 rounded-xl bg-muted/40 border border-border/60 space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
									className: "text-xs font-bold text-foreground",
									children: "Employer Co-Design Alignment"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground",
									children: "Quantifies real-time industry voice participation and curriculum modernization across all academic faculties."
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-4 rounded-xl bg-muted/40 border border-border/60 space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
									className: "text-xs font-bold text-foreground",
									children: "Anti-Gaming Evidence Architecture"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground",
									children: "High maturity scores require verified operational records, meeting logs, and student participation data (E0–E4 model)."
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-4 rounded-xl bg-muted/40 border border-border/60 space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
									className: "text-xs font-bold text-foreground",
									children: "3-Horizon Transformation Roadmap"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground",
									children: "Translates diagnostic findings directly into actionable 90-day, 12-month, and 24-month executive interventions."
								})]
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				id: "methodology",
				className: "p-8 rounded-2xl bg-card border border-border space-y-8 scroll-mt-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 text-teal font-semibold text-xs uppercase tracking-wider",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SlidersVertical, { className: "size-4" }), " Intellectual Framework"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-2xl lg:text-3xl font-serif font-bold text-foreground",
								children: "ECRI Methodology"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted-foreground leading-relaxed",
								children: "Understanding what ECRI measures and how institutional capability is evaluated across system, practice, and outcome layers."
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-6 rounded-xl bg-muted/30 border border-border/60 space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-xs font-bold text-foreground uppercase tracking-wider",
								children: "The Institutional Capability Chain"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground",
								children: "ECRI examines how an institution transforms labor market intelligence into verified graduate career outcomes through 11 linked capability stages:"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex flex-wrap items-center gap-2 pt-2",
								children: [
									"Employer Demand",
									"Capability Definition",
									"Curriculum",
									"Practice",
									"Career Development",
									"Student Capability",
									"Capability Signalling",
									"Employer Ecosystem",
									"Employment Quality",
									"Career Trajectory",
									"Institutional Learning"
								].map((node, nIdx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "px-2.5 py-1.5 rounded-lg bg-card border border-border text-xs font-semibold text-foreground shadow-xs",
										children: node
									}), nIdx < 10 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-teal font-bold text-xs",
										children: "→"
									})]
								}, nIdx))
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-xs font-bold text-foreground uppercase tracking-wider",
							children: "The Three Core ECRI Evaluation Layers"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid md:grid-cols-3 gap-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-5 rounded-xl bg-card border-2 border-teal/40 space-y-2 shadow-xs",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs font-mono font-bold text-teal",
											children: "01 — SYSTEM"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
											className: "text-sm font-bold text-foreground",
											children: "Does the institution have the system?"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-muted-foreground leading-relaxed",
											children: "Evaluates approved governance policies, dedicated budget lines, assigned leadership roles, and documented operating procedures."
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-5 rounded-xl bg-card border-2 border-teal/40 space-y-2 shadow-xs",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs font-mono font-bold text-teal",
											children: "02 — IMPLEMENTATION"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
											className: "text-sm font-bold text-foreground",
											children: "Does the system actually operate in practice?"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-muted-foreground leading-relaxed",
											children: "Evaluates execution across all faculties, student cohort coverage (>80%), active advisory boards, and authentic curriculum modernization."
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-5 rounded-xl bg-card border-2 border-teal/40 space-y-2 shadow-xs",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs font-mono font-bold text-teal",
											children: "03 — OUTCOME"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
											className: "text-sm font-bold text-foreground",
											children: "Does it produce meaningful outcomes?"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-muted-foreground leading-relaxed",
											children: "Evaluates employer satisfaction indices, verified placement ledgers, median salary trajectories, and longitudinal alumni career mobility."
										})
									]
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-xs font-bold text-foreground uppercase tracking-wider",
							children: "The 0–5 Capability Maturity Model"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5",
							children: [
								{
									level: "0",
									label: "Absent",
									desc: "The capability is not in place."
								},
								{
									level: "1",
									label: "Isolated",
									desc: "Exists only in individual or limited areas."
								},
								{
									level: "2",
									label: "Selected",
									desc: "Operates in some areas but not consistently."
								},
								{
									level: "3",
									label: "Repeatable",
									desc: "Defined, owned and operating across full scope."
								},
								{
									level: "4",
									label: "Integrated",
									desc: "Embedded in institutional systems & decisions."
								},
								{
									level: "5",
									label: "Adaptive",
									desc: "Measures, learns and continuously improves."
								}
							].map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-3.5 rounded-xl bg-muted/40 border border-border/60 text-center space-y-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xl font-serif font-bold text-teal",
										children: m.level
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs font-bold text-foreground",
										children: m.label
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] text-muted-foreground leading-tight",
										children: m.desc
									})
								]
							}, m.level))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-6 rounded-xl bg-muted/30 border border-border/60 space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-xs font-bold text-foreground uppercase tracking-wider",
								children: "Required Maturity & Transformation Distance"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center gap-3 py-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "px-3 py-1.5 rounded bg-card border border-border text-xs font-bold text-foreground",
										children: "Current Maturity (Level 4.0)"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-teal font-bold",
										children: "→"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "px-3 py-1.5 rounded bg-teal/10 border border-teal/30 text-xs font-bold text-teal",
										children: "Required Maturity (Level 3.6 Context-Derived)"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-teal font-bold",
										children: "→"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "px-3 py-1.5 rounded bg-emerald-500/10 border border-emerald-500/30 text-xs font-bold text-emerald-600 dark:text-emerald-400",
										children: "Transformation Distance (Achieved)"
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground leading-relaxed",
								children: "ECRI does not simply ask whether something exists. It considers the level of capability appropriate for the institution's specific context (student size, faculties, research intensity) and calculates the precise distance between current standing and required maturity."
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-xs font-bold text-foreground uppercase tracking-wider",
								children: "Evidence & Verification Architecture"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex flex-wrap items-center justify-between gap-2 p-4 rounded-xl bg-muted/40 border border-border/60 text-center",
								children: [
									"Claim",
									"Evidence",
									"Verification",
									"Assessment",
									"Score"
								].map((step, sIdx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "px-3 py-1 rounded-md bg-card border border-border text-xs font-bold text-foreground",
										children: step
									}), sIdx < 4 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-teal font-bold",
										children: "↓"
									})]
								}, sIdx))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground leading-relaxed",
								children: "ECRI does not grant higher maturity simply because an institution makes a claim. Claims are corroborated alongside uploaded supporting documents and verified by independent assessors."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: () => setShowTechnicalEvidence(!showTechnicalEvidence),
								className: "text-xs text-teal font-semibold flex items-center gap-1 hover:underline",
								children: [showTechnicalEvidence ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronUp, { className: "size-3.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: "size-3.5" }), showTechnicalEvidence ? "Hide technical evidence model" : "View technical evidence methodology (E0–E4)"]
							}),
							showTechnicalEvidence && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-4 rounded-xl bg-card border border-border space-y-2 text-xs",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "E0 — None:" }), " No supporting evidence or uncorroborated verbal assertion."] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "E1 — Low:" }), " Isolated departmental statement or unverified draft."] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "E2 — Moderate:" }), " Formal approved policy or institutional guideline."] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "E3 — High:" }), " Triangulated evidence: approved policy + operational meeting records + student participation data."] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "E4 — Audited:" }), " Independently audited outcomes with longitudinal data and external stakeholder corroboration."] })
								]
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				id: "dimensions",
				className: "p-8 rounded-2xl bg-card border border-border space-y-6 scroll-mt-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 text-teal font-semibold text-xs uppercase tracking-wider",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Layers, { className: "size-4" }), " 11 Dimensions"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-2xl font-serif font-bold text-foreground",
							children: "The 11 Canonical Dimensions (132 Metrics)"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: "Explore the 11 plain-language dimensions evaluated across the institution. Click any dimension to inspect what is examined and sample evidence."
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-3",
					children: dimensionsList.map((d) => {
						const isExpanded = expandedDim === d.code;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: cn("rounded-xl border transition-all overflow-hidden", isExpanded ? "bg-card border-teal/50 shadow-sm" : "bg-muted/20 border-border/60 hover:border-border"),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: () => setExpandedDim(isExpanded ? null : d.code),
								className: "w-full p-4 text-left flex items-center justify-between gap-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "px-2 py-0.5 rounded bg-teal/10 text-teal text-xs font-bold font-mono",
										children: d.code
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
										className: "text-sm font-bold text-foreground",
										children: d.name
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-muted-foreground mt-0.5",
										children: d.simpleQuestion
									})] })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-4 shrink-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-right hidden sm:block",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-sm font-bold text-teal",
											children: [d.score, "%"]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-[10px] text-muted-foreground block",
											children: ["Maturity L", d.cur]
										})]
									}), isExpanded ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronUp, { className: "size-4 text-muted-foreground" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: "size-4 text-muted-foreground" })]
								})]
							}), isExpanded && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-5 pt-0 border-t border-border/40 space-y-3 text-xs bg-muted/10",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-bold text-foreground",
										children: "Why this matters: "
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-muted-foreground",
										children: d.whyItMatters
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-bold text-foreground",
										children: "What is examined: "
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-muted-foreground",
										children: d.whatIsExamined
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-bold text-foreground",
										children: "Relevant Metrics: "
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-teal font-mono",
										children: d.relevantMetrics
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-bold text-foreground",
										children: "Evidence Examples:"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
										className: "list-disc list-inside mt-1 space-y-0.5 text-muted-foreground",
										children: d.evidenceExamples.map((ex, exIdx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: ex }, exIdx))
									})] })
								]
							})]
						}, d.code);
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				id: "how-it-works",
				className: "p-8 rounded-2xl bg-card border border-border space-y-6 scroll-mt-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 text-teal font-semibold text-xs uppercase tracking-wider",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleQuestionMark, { className: "size-4" }), " Assessment Experience"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-2xl font-serif font-bold text-foreground",
							children: "How the Assessment Works"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: "Every question is designed in plain, understandable language so faculty, career teams, and registrars can answer without jargon."
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-6 rounded-xl bg-muted/30 border border-border/60 space-y-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-xs font-bold text-teal uppercase tracking-wider",
						children: "Example: The 4 Simple Question Layers"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-5 rounded-lg bg-card border border-border space-y-3 text-xs",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[10px] font-bold text-teal uppercase tracking-wider",
								children: "1. QUESTION"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm font-bold text-foreground mt-0.5",
								children: "Does your university have a regular process for understanding what employers currently need?"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[10px] font-bold text-muted-foreground uppercase tracking-wider",
								children: "2. WHAT ARE WE ASKING?"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-muted-foreground mt-0.5",
								children: "Tell us how your university collects information about employer needs, who is responsible for it, and how often it is updated."
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[10px] font-bold text-muted-foreground uppercase tracking-wider",
								children: "3. WHAT TO UPLOAD"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-muted-foreground mt-0.5",
								children: "Please upload 2–3 recent documents or records (from the last 12–24 months) showing this process is actively used."
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[10px] font-bold text-muted-foreground uppercase tracking-wider",
								children: "4. EXAMPLES"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-muted-foreground mt-0.5",
								children: "Employer survey report, advisory board meeting notes, labour market review, or proof of a curriculum change based on employer feedback."
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "pt-2 border-t border-border flex flex-wrap gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "px-3 py-1 rounded bg-teal/10 text-teal text-xs font-semibold",
										children: "✓ Yes — Fully in place"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "px-3 py-1 rounded bg-muted text-muted-foreground text-xs font-medium",
										children: "Partly — In some areas"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "px-3 py-1 rounded bg-muted text-muted-foreground text-xs font-medium",
										children: "No — Not in place"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "px-3 py-1 rounded bg-muted text-muted-foreground text-xs font-medium",
										children: "Not applicable"
									})
								]
							})
						]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				id: "what-you-receive",
				className: "p-8 rounded-2xl bg-card border border-border space-y-8 scroll-mt-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 text-teal font-semibold text-xs uppercase tracking-wider",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Award, { className: "size-4" }), " Comprehensive Intelligence & Transformation Package"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-2xl lg:text-3xl font-serif font-bold text-foreground",
								children: "Not Just a Report. An Institutional Intelligence & Transformation Package."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted-foreground leading-relaxed max-w-3xl",
								children: "One assessment. Multiple institutional outputs. Continuous improvement. Public institutional visibility."
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "p-5 rounded-xl bg-muted/30 border border-border/60",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-wrap items-center justify-between gap-2 text-center text-xs font-bold",
							children: [
								"ASSESS",
								"DIAGNOSE",
								"TRANSFORM",
								"DOCUMENT",
								"REPORT",
								"PUBLISH",
								"REASSESS",
								"COMPARE"
							].map((step, sIdx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "px-2.5 py-1 rounded bg-card border border-border text-foreground",
									children: step
								}), sIdx < 7 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-teal font-bold",
									children: "→"
								})]
							}, sIdx))
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid sm:grid-cols-2 gap-4",
						children: [
							{
								num: "01",
								title: "Executive Intelligence",
								desc: "Know exactly where the institution stands with high-level scores, percentile rank, and capability benchmarks.",
								icon: ChartColumn
							},
							{
								num: "02",
								title: "132-Metric Diagnostic",
								desc: "Understand what is driving every result across all 11 dimensions and 132 canonical metric constructs.",
								icon: Layers
							},
							{
								num: "03",
								title: "Transformation Roadmap",
								desc: "Know what to improve and what to do next with prescribed 90-day, 12-month, and 24-month action steps.",
								icon: TrendingUp
							},
							{
								num: "04",
								title: "Public ECRI Institutional Profile",
								desc: "Publish the certified institutional profile directly on the university website to attract students & recruiters.",
								icon: Globe
							},
							{
								num: "05",
								title: "Continuous Reassessment",
								desc: "Improve, add evidence, and request updated evaluations over the 12-month validity period without overwriting baseline.",
								icon: SlidersVertical
							},
							{
								num: "06",
								title: "Evidence & Verification",
								desc: "Understand what supports the institutional position with transparent E0–E4 audit trails and anti-gaming protection.",
								icon: ShieldCheck
							},
							{
								num: "07",
								title: "Board & Leadership Scorecard",
								desc: "Turn assessment findings into executive decisions with concise governance scorecards and radar balance profiles.",
								icon: Award
							},
							{
								num: "08",
								title: "Transformation Record",
								desc: "Track baseline → reassessment → improvement with certified year-over-year Transformation Delta reporting.",
								icon: CircleCheck
							}
						].map((card) => {
							const Icon = card.icon;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-5 rounded-xl bg-card border border-border/80 hover:border-teal/50 transition-all space-y-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs font-mono font-bold text-teal",
											children: card.num
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "size-4 text-teal" })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
										className: "text-sm font-bold text-foreground",
										children: card.title
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-muted-foreground leading-relaxed",
										children: card.desc
									})
								]
							}, card.num);
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "pt-6 flex flex-col sm:flex-row items-center justify-center gap-4 text-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/ecri/sample/institution",
							className: "w-full sm:w-auto px-6 py-3 rounded-lg bg-teal text-white font-semibold text-sm shadow-md hover:bg-teal/90 transition-colors",
							children: "Explore Sample Institution View →"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/ecri/engagement",
							className: "w-full sm:w-auto px-6 py-3 rounded-lg bg-card border border-border hover:border-teal/50 font-semibold text-sm transition-colors",
							children: "Proceed to ECRI Assessment"
						})]
					})
				]
			})
		]
	});
}
//#endregion
export { EcriSampleOverviewPage as component };
