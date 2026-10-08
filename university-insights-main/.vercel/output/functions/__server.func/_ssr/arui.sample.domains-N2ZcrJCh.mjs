import { r as __toESM } from "../_runtime.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { at as ChevronUp, j as Layers, st as ChevronDown } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/arui.sample.domains-N2ZcrJCh.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var domainsList = [
	{
		code: "D01",
		name: "Institutional Strategy, Foresight & AI Direction",
		score: 76.4,
		cur: 4,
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
function Page() {
	const [expandedDim, setExpandedDim] = (0, import_react.useState)("D01");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-5xl space-y-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-2",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 text-teal font-semibold text-xs uppercase tracking-wider",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Layers, { className: "size-4" }), " 11 Canonical Domains"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-3xl font-serif font-bold text-foreground",
					children: "The 11 Canonical Domains (143 Metrics)"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground max-w-3xl",
					children: "Explore the 11 plain-language domains evaluated across the university. Click any domain to inspect its evaluated construct, institutional question, maturity level, and sample evidence artifacts."
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			id: "arui-domains-list",
			className: "space-y-3",
			children: domainsList.map((d) => {
				const isExpanded = expandedDim === d.code;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: cn("rounded-xl border transition-all overflow-hidden", isExpanded ? "bg-card border-teal/50 shadow-sm" : "bg-muted/20 border-border/60 hover:border-border"),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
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
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-bold text-foreground",
									children: "Why this matters: "
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-muted-foreground",
									children: d.whyItMatters
								})]
							}),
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
								className: "font-bold text-foreground block mb-1",
								children: "Illustrative Evidence Examples:"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "grid sm:grid-cols-2 gap-1.5 pl-4 list-disc text-muted-foreground",
								children: d.evidenceExamples.map((ex) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: ex }, ex))
							})] })
						]
					})]
				}, d.code);
			})
		})]
	});
}
//#endregion
export { Page as component };
