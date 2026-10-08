import { r as __toESM } from "../_runtime.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { B as FileText, I as Globe, X as Compass, _t as Award, a as TrendingUp, at as ChevronUp, d as ShieldCheck, ht as BookOpen, it as CircleCheck, j as Layers, l as SlidersVertical, nt as CircleQuestionMark, st as ChevronDown, t as Zap, ut as ChartColumn } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/arui.sample.index-DX4nyLOJ.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var domainsList = [
	{
		code: "D01",
		name: "Institutional Strategy, Foresight & AI Direction",
		score: 76.4,
		cur: 4,
		req: 3,
		dist: "+1",
		simpleQuestion: "Does the institution maintain systematic AI foresight and strategic translation into academic planning?",
		whyItMatters: "Ensures university leadership actively plans for generative AI disruptions, research implications, and future disciplinary trajectories.",
		whatIsExamined: "AI strategy roadmap, institutional AI council minutes, foresight horizon scanning, resource allocation.",
		relevantMetrics: "D01-I01 to D01-I10 (10 Canonical Metrics)",
		evidenceExamples: [
			"Strategic transformation plans & leadership directives",
			"Executive AI council charters and meeting minutes",
			"Technology foresight & workforce scenario reports",
			"Dedicated multi-year AI transformation budget allocations"
		]
	},
	{
		code: "D02",
		name: "Governance, Responsible AI & Institutional Risk",
		score: 73.8,
		cur: 4,
		req: 4,
		dist: "0",
		simpleQuestion: "Are ethical principles, algorithmic accountability, data governance, and risk oversight formally enforced?",
		whyItMatters: "Protects institutional integrity, copyright, student privacy, and prevents algorithmic harms and compliance liabilities.",
		whatIsExamined: "Responsible AI policy, incident response protocols, academic integrity committees, vendor evaluation framework.",
		relevantMetrics: "D02-I01 to D02-I14 (14 Canonical Metrics)",
		evidenceExamples: [
			"Approved institutional Responsible AI policy document",
			"Data protection and AI privacy governance framework",
			"Third-party AI tool safety audit checklists",
			"Academic integrity violation & incident logging records"
		]
	},
	{
		code: "D03",
		name: "Human Capability, Cognitive Readiness & AI-Ready Education",
		score: 79.6,
		cur: 4,
		req: 3,
		dist: "+1",
		simpleQuestion: "Are students taught cognitive independence, prompt critique, verification skills, and foundational AI literacy?",
		whyItMatters: "Prevents uncritical reliance on AI tools and equips graduates with higher-order judgement and analytical independence.",
		whatIsExamined: "Foundational digital literacy curricula, critical thinking modules, verified student work vs AI baselines.",
		relevantMetrics: "D03-I01 to D03-I17 (17 Canonical Metrics)",
		evidenceExamples: [
			"Mandatory AI literacy course syllabus for all faculties",
			"Critical thinking & hallucination detection rubrics",
			"Learning outcome matrices demonstrating cognitive agency",
			"Student assessment samples with declared AI collaboration"
		]
	},
	{
		code: "D04",
		name: "Curriculum & Programme Future Resilience",
		score: 71.2,
		cur: 3,
		req: 4,
		dist: "+1",
		simpleQuestion: "How rapidly and systematically do academic programmes integrate emerging AI workflows into coursework?",
		whyItMatters: "Disciplinary practices are transforming quickly; stagnant curricula result in obsolete graduate skillsets.",
		whatIsExamined: "Annual curriculum review cycles, industry advisory inputs, course learning objectives referencing AI applications.",
		relevantMetrics: "D04-I01 to D04-I12 (12 Canonical Metrics)",
		evidenceExamples: [
			"Curriculum board revision minutes and approval logs",
			"Course outlines incorporating domain-specific AI workflows",
			"Annual academic review reports reflecting technological shifts",
			"Capstone project guidelines requiring real-world toolchains"
		]
	},
	{
		code: "D05",
		name: "Faculty Capability & Academic Workforce Transformation",
		score: 75.4,
		cur: 4,
		req: 3,
		dist: "0",
		simpleQuestion: "Are instructors, teaching assistants, and researchers trained to teach and evaluate in an AI-ubiquitous era?",
		whyItMatters: "Faculty competence directly dictates academic quality and the authenticity of modern teaching delivery.",
		whatIsExamined: "Professional development programmes, faculty adoption incentives, pedagogical sandbox experiments.",
		relevantMetrics: "D05-I01 to D05-I12 (12 Canonical Metrics)",
		evidenceExamples: [
			"Faculty development program (FDP) attendance records",
			"Hands-on pedagogical AI workshop documentation",
			"Peer-reviewed teaching innovation grants and fellowship awards",
			"Staff capability benchmarking survey results"
		]
	},
	{
		code: "D06",
		name: "Student Capability, Agency & Future Readiness",
		score: 77.1,
		cur: 4,
		req: 3,
		dist: "0",
		simpleQuestion: "Do students demonstrate self-directed learning, ethical agency, and career readiness using AI tools?",
		whyItMatters: "Employers demand graduates who leverage AI tools responsibly to produce verified high-value outputs.",
		whatIsExamined: "Student portfolio repositories, extracurricular AI challenges, student advisory councils.",
		relevantMetrics: "D06-I01 to D06-I14 (14 Canonical Metrics)",
		evidenceExamples: [
			"Student-led AI society and hackathon participation datasets",
			"Digital portfolio archives demonstrating authentic student creation",
			"Student advisory board minutes on technological policies",
			"Student agency assessment and independent project showcases"
		]
	},
	{
		code: "D07",
		name: "Learning, Assessment & Evidence of Capability",
		score: 80.3,
		cur: 4,
		req: 4,
		dist: "0",
		simpleQuestion: "How does the university verify genuine student capability and prevent automated plagiarism in evaluations?",
		whyItMatters: "Conventional take-home exams fail in an AI era; trustworthy capability assessment is critical to academic degrees.",
		whatIsExamined: "Authentic assessment design, oral defenses, invigilated practicals, process-oriented grading schemes.",
		relevantMetrics: "D07-I01 to D07-I12 (12 Canonical Metrics)",
		evidenceExamples: [
			"Assessment redesign guidelines (viva voce, interactive defenses)",
			"Course grade moderation records with process-tracking criteria",
			"Authentic assessment blueprints replacing rote exams",
			"Institutional academic integrity committee audit reports"
		]
	},
	{
		code: "D08",
		name: "Digital, Data & Institutional Intelligence",
		score: 68.9,
		cur: 3,
		req: 4,
		dist: "+1",
		simpleQuestion: "Does the institution possess secure cloud computing, enterprise data lakes, and private AI compute infrastructure?",
		whyItMatters: "Secure private AI sandboxes prevent student data leakage to external models while enabling enterprise research.",
		whatIsExamined: "Campus network bandwidth, high-performance computing / GPU access, identity & access management.",
		relevantMetrics: "D08-I01 to D08-I12 (12 Canonical Metrics)",
		evidenceExamples: [
			"High-performance computing (HPC) / GPU cluster access logs",
			"Campus enterprise data architecture & API documentation",
			"Private institutional model gateway & sandbox deployment configs",
			"Security posture reports and access control policies"
		]
	},
	{
		code: "D09",
		name: "Employability, Industry & Economic Relevance",
		score: 74.6,
		cur: 4,
		req: 4,
		dist: "0",
		simpleQuestion: "Are industry partners, internships, and corporate recruiters actively consulted on changing workforce roles?",
		whyItMatters: "Connects institutional learning with the actual market demand for AI-augmented professionals.",
		whatIsExamined: "Placement statistics, employer advisory boards, industry co-developed certifications.",
		relevantMetrics: "D09-I01 to D09-I12 (12 Canonical Metrics)",
		evidenceExamples: [
			"Industry advisory board minutes across major engineering/business programs",
			"Active MoUs with leading AI and technology enterprises",
			"Graduate employment outcome reports segmented by technical roles",
			"Employer satisfaction surveys on graduate cognitive adaptability"
		]
	},
	{
		code: "D10",
		name: "Research, Innovation & Knowledge Creation",
		score: 72.5,
		cur: 3,
		req: 4,
		dist: "+1",
		simpleQuestion: "Is high-impact research, patent development, and interdisciplinary inquiry empowered by AI technologies?",
		whyItMatters: "Sustains institutional research competitiveness and unlocks funding opportunities in cutting-edge science.",
		whatIsExamined: "Research grants incorporating AI tools, peer-reviewed publications, patent disclosures, research ethics reviews.",
		relevantMetrics: "D10-I01 to D10-I14 (14 Canonical Metrics)",
		evidenceExamples: [
			"Sponsored research projects leveraging machine learning/AI methods",
			"Peer-reviewed journal publication indices with verified reproducible code",
			"Patent filings and technological disclosures in AI-applied domains",
			"Institutional research ethics committee clearance records"
		]
	},
	{
		code: "D11",
		name: "Institutional Adaptability & AI Resilience",
		score: 78.2,
		cur: 4,
		req: 3,
		dist: "0",
		simpleQuestion: "Can the university pivot governance, budgeting, and operations quickly as AI advances evolve?",
		whyItMatters: "Institutional agility prevents technological obsolescence and ensures sustainable long-term university survival.",
		whatIsExamined: "Agile governance frameworks, multi-year reassessment cycles, change management initiatives.",
		relevantMetrics: "D11-I01 to D11-I14 (14 Canonical Metrics)",
		evidenceExamples: [
			"Institutional strategic review minutes and agile taskforce charters",
			"Annual ARUI reassessment baseline tracking and delta logs",
			"Budget reallocation records responding to rapid technological shifts",
			"Benchmarking reports against global AI-resilient universities"
		]
	}
];
function AruiSampleOverviewPage() {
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
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Compass, { className: "size-3.5" }), " ARUI Demonstration Environment"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-3xl lg:text-4xl font-serif font-bold text-foreground",
						children: "AI Resilience & University Intelligence (ARUI)"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-base text-muted-foreground max-w-3xl leading-relaxed",
						children: [
							"The complete institutional intelligence package measuring AI readiness, enterprise governance, academic integrity, and operational transformation. All sample views operate from a single canonical baseline assessment:",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: " Metropolitan Apex University (78.4 / 100)" }),
							"."
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid sm:grid-cols-3 gap-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/arui/sample/institution",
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
								children: "Overall score 78.4, 11-domain resilience profile, current vs required maturity, strengths, and priority gaps."
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/arui/sample/assessor",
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
								children: "Isolated ARUI adjudicator workspace evaluating all 143 canonical metrics and E0–E4 evidence dossiers."
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/arui/sample/reports",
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
								children: "Executive Intelligence, Detailed 143-Metric Diagnostic, Board Scorecard, Evidence Dossier, and Roadmap."
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				id: "what-is-arui",
				className: "p-8 rounded-2xl bg-card border border-border space-y-4 scroll-mt-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 text-teal font-semibold text-xs uppercase tracking-wider",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, { className: "size-4" }), " Foundation"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-2xl font-serif font-bold text-foreground",
						children: "What is ARUI?"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-muted-foreground leading-relaxed",
						children: [
							"The ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Artificial Intelligence Resilience & University Intelligence (ARUI)" }),
							" is an institutional diagnostic system designed to measure, validate, and accelerate the AI readiness, governance maturity, and transformative resilience of universities and higher education institutions."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-muted-foreground leading-relaxed",
						children: [
							"ARUI goes far beyond superficial guidelines or generic syllabus policies. It evaluates whether the university possesses the ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "institutional capability chain" }),
							" to govern AI ethically, transform pedagogy safely, protect cognitive independence, and lead future-ready research and operations."
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				id: "why-arui",
				className: "p-8 rounded-2xl bg-card border border-border space-y-4 scroll-mt-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 text-teal font-semibold text-xs uppercase tracking-wider",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Zap, { className: "size-4" }), " Strategic Value"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-2xl font-serif font-bold text-foreground",
						children: "Why ARUI?"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid sm:grid-cols-2 gap-4 pt-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-4 rounded-xl bg-muted/40 border border-border/60 space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
									className: "text-xs font-bold text-foreground",
									children: "Beyond Generative AI Policies"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground",
									children: "Evaluates systemic operational architecture, enterprise compute security, and academic safeguards rather than toothless disclaimers."
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-4 rounded-xl bg-muted/40 border border-border/60 space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
									className: "text-xs font-bold text-foreground",
									children: "Academic Integrity & Capability Verification"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground",
									children: "Quantifies authentic assessment design, invigilated oral defenses, and process-based grading that prevent algorithmic fraud."
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-4 rounded-xl bg-muted/40 border border-border/60 space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
									className: "text-xs font-bold text-foreground",
									children: "Anti-Gaming Evidence Architecture"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground",
									children: "High maturity scores require verified operational records, meeting logs, and syllabus revisions (E0–E4 evidence model)."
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
								children: "ARUI Methodology"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted-foreground leading-relaxed",
								children: "Understanding what ARUI measures and how institutional AI resilience is evaluated across system, practice, and outcome layers."
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-6 rounded-xl bg-muted/30 border border-border/60 space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-xs font-bold text-foreground uppercase tracking-wider",
								children: "The Institutional AI Capability Chain"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground",
								children: "ARUI examines how an institution transforms technological disruption into certified academic and research excellence through 11 linked capability stages:"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex flex-wrap items-center gap-2 pt-2",
								children: [
									"Strategy & Direction",
									"Governance & Ethics",
									"Cognitive Readiness",
									"Curriculum Resilience",
									"Faculty Transformation",
									"Student Agency",
									"Assessment Integrity",
									"Digital & Data Infra",
									"Industry Relevance",
									"Research Innovation",
									"Institutional Adaptability"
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
							children: "The Three Core ARUI Evaluation Layers"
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
											children: "Evaluates approved governance policies, AI councils, dedicated budget lines, and documented operational charters."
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
											children: "Evaluates execution across all faculties, faculty upskilling ratios, authentic assessment redesign, and private compute gateways."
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
											children: "Does it produce resilient capability?"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-muted-foreground leading-relaxed",
											children: "Evaluates student independent critique agency, preserved degree trust, patent innovations, and employer market reputation."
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
								children: "ARUI does not simply ask whether something exists. It considers the level of capability appropriate for the institution's specific context (student size, faculties, research intensity) and calculates the precise distance between current standing and required maturity."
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
								children: "ARUI does not grant higher maturity simply because an institution makes a claim. Claims are corroborated alongside uploaded supporting documents and verified by independent assessors."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: () => setShowTechnicalEvidence(!showTechnicalEvidence),
								className: "text-xs text-teal font-semibold flex items-center gap-1 hover:underline cursor-pointer",
								children: [showTechnicalEvidence ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronUp, { className: "size-3.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: "size-3.5" }), showTechnicalEvidence ? "Hide technical evidence model" : "View technical evidence methodology (E0–E4)"]
							}),
							showTechnicalEvidence && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-4 rounded-xl bg-card border border-border space-y-2 text-xs",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "E0 — None:" }), " No supporting evidence or uncorroborated verbal assertion."] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "E1 — Low:" }), " Isolated departmental statement or unverified draft."] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "E2 — Moderate:" }), " Formal approved policy or institutional guideline."] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "E3 — High:" }), " Triangulated evidence: approved policy + operational meeting records + faculty/student participation data."] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "E4 — Audited:" }), " Independently audited outcomes with longitudinal data and external stakeholder corroboration."] })
								]
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				id: "domains",
				className: "p-8 rounded-2xl bg-card border border-border space-y-6 scroll-mt-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 text-teal font-semibold text-xs uppercase tracking-wider",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Layers, { className: "size-4" }), " 11 Domains"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-2xl font-serif font-bold text-foreground",
							children: "The 11 Canonical Domains (143 Metrics)"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: "Explore the 11 plain-language domains evaluated across the institution. Click any domain to inspect what is examined and sample evidence."
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-3",
					children: domainsList.map((d) => {
						const isExpanded = expandedDim === d.code;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: cn("rounded-xl border transition-all overflow-hidden", isExpanded ? "bg-card border-teal/50 shadow-sm" : "bg-muted/20 border-border/60 hover:border-border"),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: () => setExpandedDim(isExpanded ? null : d.code),
								className: "w-full p-4 text-left flex items-center justify-between gap-4 cursor-pointer",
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
											children: [d.score.toFixed(1), "%"]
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
							children: "Every question is designed in plain, understandable language so executive leads, deans, and taskforce members can answer without technical ambiguity."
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
								children: "Does your university maintain an approved institutional governance policy and risk classification framework for Artificial Intelligence?"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[10px] font-bold text-muted-foreground uppercase tracking-wider",
								children: "2. WHAT ARE WE ASKING?"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-muted-foreground mt-0.5",
								children: "Tell us how your university regulates AI tool deployment, who oversees ethical compliance, and how risks like data privacy, bias, and IP are managed."
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[10px] font-bold text-muted-foreground uppercase tracking-wider",
								children: "3. WHAT TO UPLOAD"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-muted-foreground mt-0.5",
								children: "Please upload 2–3 recent documents or records (from the last 12–24 months) showing active governance oversight in practice."
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[10px] font-bold text-muted-foreground uppercase tracking-wider",
								children: "4. EXAMPLES"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-muted-foreground mt-0.5",
								children: "Approved Responsible AI policy, AI committee charters, incident response logs, or third-party vendor security assessment records."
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
								title: "143-Metric Diagnostic",
								desc: "Understand what is driving every result across all 11 domains and 143 canonical metric constructs.",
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
								title: "Public ARUI Institutional Profile",
								desc: "Publish the certified institutional profile directly on the university website to attract faculty & research partners.",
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
							to: "/arui/sample/institution",
							className: "w-full sm:w-auto px-6 py-3 rounded-lg bg-teal text-white font-semibold text-sm shadow-md hover:bg-teal/90 transition-colors",
							children: "Explore Sample Institution View →"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/arui/overview",
							className: "w-full sm:w-auto px-6 py-3 rounded-lg bg-card border border-border hover:border-teal/50 font-semibold text-sm transition-colors",
							children: "Proceed to ARUI Assessment"
						})]
					})
				]
			})
		]
	});
}
//#endregion
export { AruiSampleOverviewPage as component };
