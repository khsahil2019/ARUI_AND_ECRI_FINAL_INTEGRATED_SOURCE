import { r as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { B as FileText, K as Download, S as Mail, U as Eye, V as FileSpreadsheet, X as Compass, a as TrendingUp, c as Sparkles, d as ShieldCheck, f as ShieldAlert, it as CircleCheck, j as Layers, lt as ChartPie, n as X, ot as ChevronRight, p as Send, ut as ChartColumn, x as Map, yt as ArrowRight } from "../_libs/lucide-react.mjs";
import { i as Wordmark } from "./workspace-shell-Cu3dYSuj.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/arui.index-VClMsnnu.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var aruiDomainsData = [
	{
		code: "D01",
		name: "Institutional Strategy, Foresight & AI Direction",
		shortName: "Strategy & Foresight",
		theme: "Strategic Vision & Governance",
		metricCount: 10,
		weight: "10%",
		sampleScore: 76.4,
		sampleMaturity: 4,
		level: "Integrated & Scaling",
		desc: "Future sensing, strategic translation, programme portfolio foresight, experimentation, and institutional learning.",
		strengths: ["Executive AI Steering Committee established under Vice Chancellor charter with quarterly review cadence.", "Dedicated multi-year AI transformation budget allocation and technology horizon scanning."],
		gaps: ["Department-level strategic roadmaps vary widely in alignment with central university foresight.", "Foresight telemetry not yet systematically linked to faculty hiring quotas."],
		implications: "Cascade central AI strategic directives to all academic departments with formal annual milestone reviews."
	},
	{
		code: "D02",
		name: "Governance, Responsible AI & Institutional Risk",
		shortName: "Governance & Risk",
		theme: "Ethics & Compliance",
		metricCount: 14,
		weight: "12%",
		sampleScore: 73.8,
		sampleMaturity: 4,
		level: "Established",
		desc: "Decision rights, responsible AI policies, data integrity, ethical oversight, risk registers, and vendor safety.",
		strengths: ["Comprehensive Responsible AI Policy approved by Academic Council and published publicly.", "Standardized AI tool security review protocol implemented for all procurement."],
		gaps: ["Absence of real-time algorithmic incident tracking and reporting hotline for students.", "Third-party vendor data-processing audits conducted only at onboarding, lacking annual reviews."],
		implications: "Institute an independent AI Ethics & Risk Board with mandatory annual vendor compliance recertification."
	},
	{
		code: "D03",
		name: "Human Capability, Cognitive Readiness & AI-Ready Education",
		shortName: "Cognitive Readiness",
		theme: "Pedagogy & Critical Agency",
		metricCount: 17,
		weight: "12%",
		sampleScore: 79.6,
		sampleMaturity: 4,
		level: "Advanced",
		desc: "What students must know, critique, verify, create, and judge in an AI-ubiquitous environment.",
		strengths: ["Universal AI Literacy & Prompt Critique curriculum integrated across all first-year undergraduate programmes.", "Rigorous emphasis on cognitive independence, hallucination detection, and source verification."],
		gaps: ["Disciplinary depth uneven; business and computing courses significantly outpace humanities in practical exercises.", "Limited faculty-assessed baseline metrics for measuring pre- and post-course critical thinking gains."],
		implications: "Develop discipline-tailored critical AI modules for social sciences, arts, and professional legal studies."
	},
	{
		code: "D04",
		name: "Curriculum & Programme Future Resilience",
		shortName: "Curriculum Resilience",
		theme: "Academic Architecture",
		metricCount: 12,
		weight: "10%",
		sampleScore: 71.2,
		sampleMaturity: 3,
		level: "Developing",
		desc: "Continuous translation of changing disciplinary and occupational realities into adaptive learning architecture.",
		strengths: ["Annual syllabus review mechanism mandated with mandatory industry advisory consultation.", "Over 45 course modules revised to incorporate AI-assisted problem sets and modern computational toolchains."],
		gaps: ["Approval cycles for new interdisciplinary AI programmes face 12–18 month bureaucratic lag.", "Traditional lecture-based coursework still dominates 60% of non-technical degrees."],
		implications: "Establish an accelerated curriculum sandbox allowing accredited micro-credentials to be deployed in 60 days."
	},
	{
		code: "D05",
		name: "Faculty Capability & Academic Workforce Transformation",
		shortName: "Faculty Transformation",
		theme: "Academic Development",
		metricCount: 12,
		weight: "10%",
		sampleScore: 75.4,
		sampleMaturity: 4,
		level: "Integrated",
		desc: "Adaptation of teaching, assessment design, research pipelines, and academic roles as AI alters intellectual labor.",
		strengths: ["Institutional Teaching & Learning Center delivers monthly hands-on generative AI masterclasses.", "Competitive teaching innovation grants awarded to 24 faculty fellows pioneering AI pedagogy."],
		gaps: ["Faculty participation voluntary; senior tenured professors demonstrate lower adoption rates than junior faculty.", "Teaching workloads currently do not account for time required to redesign traditional courses."],
		implications: "Incorporate AI-integrated pedagogical innovation into formal faculty appraisal and promotion rubrics."
	},
	{
		code: "D06",
		name: "Student Capability, Agency & Future Readiness",
		shortName: "Student Agency",
		theme: "Student Experience",
		metricCount: 14,
		weight: "10%",
		sampleScore: 77.1,
		sampleMaturity: 4,
		level: "Integrated",
		desc: "Student agency, ethical autonomy, practical problem-solving capability, portfolio building, and equitable access.",
		strengths: ["Active Student AI Council providing direct feedback to academic leadership on policy implementation.", "University-wide annual Generative AI Innovation Challenge with 1,200+ active participants."],
		gaps: ["Hardware and compute access disparities between scholarship students and general student body.", "Underutilization of digital portfolio registries for non-engineering disciplines."],
		implications: "Provide subsidized high-performance cloud compute vouchers to all enrolled students regardless of discipline."
	},
	{
		code: "D07",
		name: "Learning, Assessment & Evidence of Capability",
		shortName: "Authentic Assessment",
		theme: "Verification & Integrity",
		metricCount: 12,
		weight: "10%",
		sampleScore: 80.3,
		sampleMaturity: 4,
		level: "Advanced",
		desc: "Producing trustworthy, verifiable evidence of genuine human capability through authentic assessment design.",
		strengths: ["Transition from take-home essays to viva voce defenses, in-class synthesis, and verified practicals across 70% of courses.", "Clear, transparent assessment rubrics specifying permitted AI collaboration levels with mandatory disclosure."],
		gaps: ["High grading workload on teaching assistants conducting individualized oral defenses.", "Inconsistent moderation standards across satellite campuses for authentic capstone evaluations."],
		implications: "Deploy scalable peer-critique frameworks and standardized oral evaluation rubrics to streamline assessment workload."
	},
	{
		code: "D08",
		name: "Digital, Data & Institutional Intelligence",
		shortName: "Data & Compute Infrastructure",
		theme: "Infrastructure & Security",
		metricCount: 12,
		weight: "8%",
		sampleScore: 68.9,
		sampleMaturity: 3,
		level: "Developing",
		desc: "Digital foundations, private compute infrastructure, API gateways, and institutional intelligence.",
		strengths: ["Campus-wide deployment of secure, private enterprise AI sandbox ensuring zero student data retention by external models.", "Centralized identity and access management (IAM) enforcing role-based model access."],
		gaps: ["On-premise GPU cluster capacity constrained during peak examination and thesis submission windows.", "Data silos between academic registry, student LMS, and career services hinder real-time analytics."],
		implications: "Invest in elastic cloud GPU bursting and unify disparate student data streams into a secure institutional data lake."
	},
	{
		code: "D09",
		name: "Employability, Industry & Economic Relevance",
		shortName: "Industry Relevance",
		theme: "Workforce & Employers",
		metricCount: 12,
		weight: "9%",
		sampleScore: 74.6,
		sampleMaturity: 4,
		level: "Integrated",
		desc: "Alignment with AI-augmented work realities, employer demand intelligence, and economic relevance.",
		strengths: ["Bi-annual recruiter summits capturing real-time skill demand across 350+ corporate hiring partners.", "Co-designed industry micro-certifications embedded within final-year engineering and business curricula."],
		gaps: ["Limited industry internship partnerships in non-STEM sectors undergoing AI disruption (e.g. media, law, finance).", "Career services staff require upskilling in AI-era portfolio assessment and technical vetting."],
		implications: "Establish cross-disciplinary corporate advisory panels to identify emerging AI roles in creative and professional fields."
	},
	{
		code: "D10",
		name: "Research, Innovation & Knowledge Creation",
		shortName: "Research & Innovation",
		theme: "Intellectual Property & Discovery",
		metricCount: 14,
		weight: "5%",
		sampleScore: 72.5,
		sampleMaturity: 3,
		level: "Established",
		desc: "AI-enabled research, patent disclosures, reproducible science, research ethics oversight, and knowledge creation.",
		strengths: ["Research Ethics Committee requires formal disclosure and methodology verification for AI-assisted publications.", "Seed funding allocated for interdisciplinary AI-driven research labs spanning bioinformatics and humanities."],
		gaps: ["Low percentage of faculty utilizing automated code verification and reproducible research repositories.", "Patent disclosures in AI-applied technologies remain concentrated in a single department."],
		implications: "Create a Central Research Computing Office offering dedicated statistical and machine learning consulting for all faculties."
	},
	{
		code: "D11",
		name: "Institutional Adaptability & AI Resilience",
		shortName: "Adaptability & Resilience",
		theme: "Organizational Agility",
		metricCount: 14,
		weight: "4%",
		sampleScore: 78.2,
		sampleMaturity: 4,
		level: "Integrated & Scaling",
		desc: "Organizational agility, change management velocity, baseline freeze, and continuous reassessment capability.",
		strengths: ["Annual ARUI assessment institutionalized into university strategic performance dashboard.", "Demonstrated transformation velocity: illustrative baseline score improved from 75.8 to 82.1 (+6.3) across reassessment."],
		gaps: ["Budget reallocation cycles remain tied to rigid state fiscal calendars, slowing mid-year strategic pivots.", "Inter-departmental knowledge sharing operates through informal networks rather than institutionalized platforms."],
		implications: "Implement a fast-track strategic contingency fund to rapidly finance high-impact departmental resilience initiatives."
	}
];
function AruiPublicExperiencePage() {
	const [activeTab, setActiveTab] = (0, import_react.useState)("scoreboard");
	const [selectedDimension, setSelectedDimension] = (0, import_react.useState)(aruiDomainsData[0] ?? aruiDomainsData[0]);
	const [consultModalOpen, setConsultModalOpen] = (0, import_react.useState)(false);
	const [consultForm, setConsultForm] = (0, import_react.useState)({
		name: "",
		institutionName: "",
		designation: "",
		email: "",
		phone: "",
		message: ""
	});
	const [consultSubmitted, setConsultSubmitted] = (0, import_react.useState)(false);
	const [consultSubmitting, setConsultSubmitting] = (0, import_react.useState)(false);
	const [consultError, setConsultError] = (0, import_react.useState)(null);
	const handleConsultSubmit = async (e) => {
		e.preventDefault();
		setConsultSubmitting(true);
		setConsultError(null);
		try {
			const envUrl = {
				"BASE_URL": "/",
				"DEV": false,
				"MODE": "production",
				"PROD": true,
				"SSR": true,
				"TSS_DEV_SERVER": "false",
				"TSS_DEV_SSR_STYLES_BASEPATH": "/",
				"TSS_DEV_SSR_STYLES_ENABLED": "true",
				"TSS_DISABLE_CSRF_MIDDLEWARE_WARNING": "false",
				"TSS_INLINE_CSS_ENABLED": "false",
				"TSS_ROUTER_BASEPATH": "",
				"TSS_SERVER_FN_BASE": "/_serverFn/",
				"VITE_ARUI_API_BASE_URL": ""
			}["VITE_ARUI_API_BASE_URL"]?.trim()?.replace(/\/$/, "");
			let root = "";
			if (envUrl) root = envUrl;
			else if (typeof window !== "undefined" && (window.location.port === "8080" || window.location.port === "5173" || window.location.port === "3000")) root = `${window.location.protocol}//${window.location.hostname}:4000`;
			else if (typeof window !== "undefined") root = window.location.origin;
			const res = await fetch(`${root}/api/v1/enquiries`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					...consultForm,
					productCode: "arui"
				})
			});
			if (!res.ok) {
				const errorData = await res.json().catch(() => ({}));
				throw new Error(errorData?.message || `Submission failed with status ${res.status}. Please check backend logs.`);
			}
			setConsultSubmitted(true);
		} catch (err) {
			setConsultError(err.message || "Failed to submit enquiry. Please try again.");
		} finally {
			setConsultSubmitting(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-background text-foreground antialiased selection:bg-teal selection:text-white",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "border-b border-border bg-navy px-4 py-2 text-center text-xs font-semibold text-white",
				children: "MIRA · ARUI v4.0 · AI-Resilient University Index · 11 Canonical Domains · 143 Metrics"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
				className: "sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto flex max-w-7xl items-center justify-between px-6 py-4 md:px-10",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wordmark, {}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "hidden h-5 w-px bg-border sm:block" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "hidden sm:block",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs font-bold uppercase tracking-wider text-teal",
									children: "ARUI Advisory"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[11px] text-muted-foreground",
									children: "Institutional AI Resilience Intelligence"
								})]
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/",
								className: "hidden text-xs font-semibold text-muted-foreground transition-colors hover:text-foreground md:block",
								children: "Master Portal"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: "/arui/sample",
								className: "inline-flex items-center gap-1.5 rounded-lg border border-teal/40 bg-teal/10 px-3.5 py-1.5 text-xs font-bold text-teal transition-all hover:bg-teal hover:text-white",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Sample Suite" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: () => setConsultModalOpen(true),
								className: "inline-flex items-center gap-1.5 rounded-lg bg-teal px-4 py-2 text-xs font-bold text-white shadow-sm transition-all hover:bg-teal/90",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Institutional Consultation" })]
							})
						]
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
				className: "mx-auto max-w-7xl px-6 pb-28 md:px-10",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
						className: "pt-12 pb-8 md:pt-16 md:pb-12",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "max-w-4xl",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "inline-flex items-center gap-2 rounded-full border border-teal/20 bg-teal/5 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-teal mb-4",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "size-3.5 text-teal" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Higher Education Advisory · Institutional Assessment & Transformation" })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
									className: "text-4xl font-serif leading-[1.08] tracking-tight text-foreground md:text-5xl lg:text-6xl",
									children: [
										"AI-Resilient University Index",
										" ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "italic font-serif text-teal",
											children: "(ARUI)"
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-5 text-lg leading-relaxed text-muted-foreground max-w-3xl",
									children: [
										"An authoritative institutional assessment and transformation instrument for higher education leadership. Evaluates universities across ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "11 Canonical Domains" }),
										" and",
										" ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "143 Metrics" }),
										" spanning institutional strategy, governance, human capability, curriculum resilience, faculty transformation, student agency, authentic assessment, and AI-enabled infrastructure."
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-8 flex flex-wrap items-center gap-4",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
										to: "/arui/sample",
										className: "inline-flex items-center justify-center gap-2 rounded-xl bg-teal px-6 py-3 text-sm font-bold text-white shadow-raised transition-all hover:bg-teal/90 hover:shadow-lg",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "size-4" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Explore Complete Sample ARUI" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "size-4" })
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => {
											document.getElementById("enquiry-form-section")?.scrollIntoView({ behavior: "smooth" });
										},
										className: "inline-flex items-center justify-center gap-2 rounded-xl border-2 border-border bg-card px-6 py-3 text-sm font-bold text-foreground transition-colors hover:border-teal hover:text-teal",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, { className: "size-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Discuss ARUI With Our Advisory Team" })]
									})]
								})
							]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						id: "sample-experience-section",
						className: "mt-6 rounded-2xl border-2 border-teal/30 bg-card p-6 shadow-xl md:p-8 relative overflow-hidden",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute top-0 right-0 -mr-24 -mt-24 size-96 rounded-full bg-teal/5 blur-3xl pointer-events-none" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-3.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "flex size-11 items-center justify-center rounded-xl bg-teal font-serif text-lg font-bold text-white shadow-md",
										children: "MU"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
											className: "font-serif text-xl font-bold text-foreground",
											children: "Metropolitan Apex University"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "rounded bg-teal/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-teal",
											children: "Illustrative Sample"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-muted-foreground",
										children: "Autonomous State University · Enrolment: 18,500 · 11 Evaluated Domains · 143 Metrics"
									})] })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs font-semibold text-muted-foreground",
										children: "ARUI Benchmark Version:"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "rounded-md border border-border bg-muted/60 px-2.5 py-1 text-xs font-bold text-foreground",
										children: "ARUI v4.0 Calibrated"
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-6 flex flex-wrap gap-2 border-b border-border pb-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => setActiveTab("scoreboard"),
										className: `flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition-all cursor-pointer ${activeTab === "scoreboard" ? "bg-teal text-white shadow-sm" : "bg-muted/40 text-muted-foreground hover:bg-muted hover:text-foreground"}`,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChartColumn, { className: "size-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "01 — Executive Scoreboard" })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => setActiveTab("dimensions"),
										className: `flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition-all cursor-pointer ${activeTab === "dimensions" ? "bg-teal text-white shadow-sm" : "bg-muted/40 text-muted-foreground hover:bg-muted hover:text-foreground"}`,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Layers, { className: "size-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "02 — 11 Domains Deep Dive" })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => setActiveTab("analytics"),
										className: `flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition-all cursor-pointer ${activeTab === "analytics" ? "bg-teal text-white shadow-sm" : "bg-muted/40 text-muted-foreground hover:bg-muted hover:text-foreground"}`,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChartPie, { className: "size-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "03 — Visual Analytics Hub" })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => setActiveTab("gaps"),
										className: `flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition-all cursor-pointer ${activeTab === "gaps" ? "bg-teal text-white shadow-sm" : "bg-muted/40 text-muted-foreground hover:bg-muted hover:text-foreground"}`,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Map, { className: "size-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "04 — Transformation Gap" })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => setActiveTab("evolution"),
										className: `flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition-all cursor-pointer ${activeTab === "evolution" ? "bg-teal text-white shadow-sm" : "bg-muted/40 text-muted-foreground hover:bg-muted hover:text-foreground"}`,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendingUp, { className: "size-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "05 — Living Assessment & Evolution" })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => setActiveTab("reports"),
										className: `flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition-all cursor-pointer ${activeTab === "reports" ? "bg-teal text-white shadow-sm" : "bg-muted/40 text-muted-foreground hover:bg-muted hover:text-foreground"}`,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileSpreadsheet, { className: "size-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "06 — Boardroom Reports & PDF" })]
									})
								]
							}),
							activeTab === "scoreboard" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-8 space-y-8 animate-in fade-in duration-300",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid gap-6 lg:grid-cols-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-2xl border-2 border-teal/40 bg-teal/[0.04] p-6 flex flex-col justify-between",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-xs font-bold uppercase tracking-wider text-teal",
												children: "Overall ARUI Benchmark Score"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "mt-3 flex items-baseline gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-5xl font-serif font-bold text-foreground",
													children: "75.8"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-sm font-semibold text-muted-foreground",
													children: "/ 100"
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "mt-3 inline-flex items-center gap-1.5 rounded-md bg-teal/15 px-3 py-1 text-xs font-bold text-teal",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Level 4 · Integrated & Scaling" })]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "mt-4 text-xs leading-relaxed text-muted-foreground",
												children: "The institution demonstrates robust cognitive readiness and authentic assessment redesign, with priority transformation required in enterprise GPU computing infrastructure and agile curriculum approval velocity."
											})
										] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-6 pt-4 border-t border-teal/20 flex items-center justify-between text-xs text-muted-foreground font-medium",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "11 Domains Assessed" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "143 Metrics Evaluated" })]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "lg:col-span-2 rounded-2xl border border-border bg-card p-6 flex flex-col justify-between",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
											className: "text-sm font-bold uppercase tracking-wider text-foreground mb-4 flex items-center gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Compass, { className: "size-4 text-teal" }), " Executive Diagnostic Observations"]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "grid gap-3 sm:grid-cols-2 text-xs",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "font-bold text-emerald-800 dark:text-emerald-400 block mb-1",
														children: "Primary Institutional Strength"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
														className: "text-muted-foreground leading-relaxed",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Authentic Assessment (D07: 80.3%):" }), " Transition from rote take-home exams to oral viva defenses and invigilated capstones prevents automated plagiarism across 70% of degree programmes."]
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "rounded-xl border border-amber-500/20 bg-amber-500/5 p-4",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "font-bold text-amber-800 dark:text-amber-400 block mb-1",
														children: "Critical Transformation Opportunity"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
														className: "text-muted-foreground leading-relaxed",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Digital & Data Intelligence (D08: 68.9%):" }), " On-premise GPU clusters suffer bottleneck queues during thesis submissions; departmental student data silos hinder early intervention."]
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "rounded-xl border border-blue-500/20 bg-blue-500/5 p-4",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "font-bold text-blue-800 dark:text-blue-400 block mb-1",
														children: "Cognitive Readiness (D03: 79.6%)"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "text-muted-foreground leading-relaxed",
														children: "Universal prompt critique, verification skills, and cognitive independence mandated across first-year undergraduate curricula."
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "rounded-xl border border-rose-500/20 bg-rose-500/5 p-4",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "font-bold text-rose-800 dark:text-rose-400 block mb-1",
														children: "Curriculum Agility Lag (D04: 71.2%)"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "text-muted-foreground leading-relaxed",
														children: "Lengthy 12–18 month Academic Senate review cycles create friction in rapidly embedding emerging multimodal AI toolchains into coursework."
													})]
												})
											]
										})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-6 pt-4 border-t border-border flex items-center justify-between text-xs text-muted-foreground font-medium",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Evidence Integrity: 92% Verified Source Provenance" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: () => setActiveTab("dimensions"),
												className: "text-teal font-bold hover:underline inline-flex items-center gap-1 cursor-pointer",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Inspect 11 Domains Breakdown" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "size-3.5" })]
											})]
										})]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between mb-4",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
										className: "text-sm font-bold uppercase tracking-wider text-foreground",
										children: "11-Domain Diagnostic Snapshot"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs text-muted-foreground",
										children: "Click any domain card to launch granular diagnostic view"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "grid gap-3 sm:grid-cols-2 lg:grid-cols-4",
									children: aruiDomainsData.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										onClick: () => {
											setSelectedDimension(d);
											setActiveTab("dimensions");
										},
										className: "group rounded-xl border border-border bg-card p-4 transition-all duration-200 hover:border-teal/60 hover:shadow-md cursor-pointer",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-between",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "rounded bg-teal/10 px-2 py-0.5 text-[11px] font-bold text-teal",
													children: d.code
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-xs font-bold text-foreground",
													children: [d.sampleScore, "%"]
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h5", {
												className: "mt-2 text-sm font-bold text-foreground group-hover:text-teal transition-colors",
												children: d.name
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "mt-3 flex items-center justify-between text-[11px] text-muted-foreground",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [d.metricCount, " Metrics"] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "font-medium text-teal flex items-center gap-0.5",
													children: ["Deep Dive ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "size-3" })]
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "mt-2 h-1.5 w-full rounded-full bg-muted overflow-hidden",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "h-full bg-teal rounded-full transition-all duration-500",
													style: { width: `${d.sampleScore}%` }
												})
											})
										]
									}, d.code))
								})] })]
							}),
							activeTab === "dimensions" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-8 space-y-6 animate-in fade-in duration-300",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
										className: "text-base font-serif font-bold text-foreground",
										children: "Domain Diagnostic Deep Dive"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-muted-foreground",
										children: "Select any of the 11 domains to inspect metric distributions, observed strengths, and transformation imperatives."
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex flex-wrap gap-1.5",
										children: aruiDomainsData.map((dim) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => setSelectedDimension(dim),
											className: `rounded px-2.5 py-1 text-xs font-bold transition-all cursor-pointer ${selectedDimension.code === dim.code ? "bg-teal text-white" : "bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground"}`,
											children: dim.code
										}, dim.code))
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-2xl border-2 border-teal/30 bg-card p-6 shadow-sm",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "rounded bg-teal/10 px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-teal",
													children: [
														"Domain ",
														selectedDimension.code,
														" · ",
														selectedDimension.theme
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
													className: "mt-2 text-2xl font-serif font-bold text-foreground",
													children: selectedDimension.name
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "mt-1 text-xs text-muted-foreground max-w-2xl",
													children: selectedDimension.desc
												})
											] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "text-right",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "text-3xl font-serif font-bold text-teal",
													children: [selectedDimension.sampleScore, "%"]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-[11px] font-bold text-muted-foreground uppercase",
													children: [
														"Level ",
														selectedDimension.sampleMaturity,
														" · ",
														selectedDimension.level
													]
												})]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-6 grid gap-6 md:grid-cols-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h5", {
													className: "text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-400 mb-3 flex items-center gap-1.5",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "size-4" }), " Observed Institutional Strengths"]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
													className: "space-y-2.5 text-xs text-foreground/90",
													children: selectedDimension.strengths.map((s, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
														className: "flex items-start gap-2",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "mt-0.5 size-1.5 rounded-full bg-emerald-600 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: s })]
													}, idx))
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "rounded-xl border border-amber-500/20 bg-amber-500/5 p-5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h5", {
													className: "text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400 mb-3 flex items-center gap-1.5",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldAlert, { className: "size-4" }), " Diagnostic Gaps & Vulnerabilities"]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
													className: "space-y-2.5 text-xs text-foreground/90",
													children: selectedDimension.gaps.map((g, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
														className: "flex items-start gap-2",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "mt-0.5 size-1.5 rounded-full bg-amber-600 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: g })]
													}, idx))
												})]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-6 rounded-xl border border-teal/20 bg-teal/5 p-5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h5", {
												className: "text-xs font-bold uppercase tracking-wider text-teal mb-2 flex items-center gap-1.5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "size-4" }), " Executive Transformation Recommendation"]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs text-foreground/90 leading-relaxed",
												children: selectedDimension.implications
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-6 pt-4 border-t border-border flex flex-wrap items-center justify-between text-xs text-muted-foreground gap-4",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-4",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Metric Constructs Evaluated: ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [selectedDimension.metricCount, " Canonical Metrics"] })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Index Weight: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: selectedDimension.weight })] })]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
												to: "/arui/sample/domains",
												className: "text-teal font-bold hover:underline inline-flex items-center gap-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "View all 143 metrics in sample suite" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "size-3" })]
											})]
										})
									]
								})]
							}),
							activeTab === "analytics" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-8 space-y-6 animate-in fade-in duration-300",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid gap-6 lg:grid-cols-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-2xl border border-border bg-card p-6",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
												className: "text-sm font-bold uppercase tracking-wider text-foreground mb-1 flex items-center gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChartColumn, { className: "size-4 text-teal" }), " 11-Domain Performance Distribution"]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs text-muted-foreground mb-6",
												children: "Comparison across evaluated AI resilience constructs vs. Level 4 benchmark threshold (70.0%)."
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "space-y-3.5",
												children: aruiDomainsData.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "space-y-1",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex justify-between text-xs font-medium",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "text-foreground",
															children: [
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: d.code }),
																" — ",
																d.shortName
															]
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "font-bold text-teal",
															children: [d.sampleScore, "%"]
														})]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "h-2 w-full rounded-full bg-muted overflow-hidden relative",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
															className: "absolute top-0 bottom-0 w-0.5 bg-foreground/40 z-10",
															style: { left: "70%" },
															title: "L4 Benchmark Threshold (70%)"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
															className: "h-full bg-teal rounded-full",
															style: { width: `${d.sampleScore}%` }
														})]
													})]
												}, d.code))
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "mt-4 pt-4 border-t border-border flex items-center justify-between text-[11px] text-muted-foreground",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "flex items-center gap-1.5",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "size-2 rounded-full bg-teal inline-block" }), " Institutional Score"]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "flex items-center gap-1.5",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-2 h-0.5 bg-foreground/40 inline-block" }), " Benchmark Line (70%)"]
												})]
											})
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-6",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-2xl border border-border bg-card p-6",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
													className: "text-sm font-bold uppercase tracking-wider text-foreground mb-1 flex items-center gap-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChartPie, { className: "size-4 text-teal" }), " The System–Practice–Evidence Triad"]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-xs text-muted-foreground mb-4",
													children: "ARUI evaluates institutional capability across three distinct operational layers."
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "grid gap-3 sm:grid-cols-3 text-center",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "rounded-xl border border-teal/30 bg-teal/5 p-4",
															children: [
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																	className: "text-xs font-bold uppercase tracking-wider text-muted-foreground",
																	children: "System Capability"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																	className: "mt-2 text-2xl font-serif font-bold text-foreground",
																	children: "75.6%"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																	className: "mt-1 block text-[11px] text-teal font-semibold",
																	children: "Governance & Infrastructure"
																})
															]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "rounded-xl border border-teal/30 bg-teal/5 p-4",
															children: [
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																	className: "text-xs font-bold uppercase tracking-wider text-muted-foreground",
																	children: "Operational Practice"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																	className: "mt-2 text-2xl font-serif font-bold text-foreground",
																	children: "74.2%"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																	className: "mt-1 block text-[11px] text-teal font-semibold",
																	children: "Faculty & Student Adoption"
																})
															]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "rounded-xl border border-teal/30 bg-teal/5 p-4",
															children: [
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																	className: "text-xs font-bold uppercase tracking-wider text-muted-foreground",
																	children: "Observable Outcome"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																	className: "mt-2 text-2xl font-serif font-bold text-foreground",
																	children: "78.1%"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																	className: "mt-1 block text-[11px] text-teal font-semibold",
																	children: "Authentic Capability & Verification"
																})
															]
														})
													]
												})
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-2xl border border-border bg-card p-6",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
													className: "text-sm font-bold uppercase tracking-wider text-foreground mb-1 flex items-center gap-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "size-4 text-teal" }), " Evidence Integrity & Reconciliation"]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-xs text-muted-foreground mb-4",
													children: "All claims reconciled deterministically against verified institutional documentation."
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "space-y-2 text-xs",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "flex justify-between py-1.5 border-b border-border/60",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: "text-muted-foreground",
																children: "Uploaded & Parsed Evidence Artifacts"
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
																className: "text-foreground",
																children: "128 Documents (15 Categories)"
															})]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "flex justify-between py-1.5 border-b border-border/60",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: "text-muted-foreground",
																children: "Verifiable Claim Coverage"
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
																className: "text-emerald-700 dark:text-emerald-400",
																children: "92.4% Verified"
															})]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "flex justify-between py-1.5 border-b border-border/60",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: "text-muted-foreground",
																children: "Provisional / Uncorroborated Claims"
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
																className: "text-amber-700 dark:text-amber-400",
																children: "7.6% (Requires Review)"
															})]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "flex justify-between py-1.5",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: "text-muted-foreground",
																children: "Deterministic Scoring State"
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
																className: "text-teal font-bold",
																children: "100% Deterministic & Frozen"
															})]
														})
													]
												})
											]
										})]
									})]
								})
							}),
							activeTab === "gaps" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-8 space-y-6 animate-in fade-in duration-300",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-2xl border border-border bg-card p-6",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center justify-between gap-4 mb-6",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
											className: "text-base font-serif font-bold text-foreground",
											children: "Strategic Transformation Priority Matrix"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-muted-foreground",
											children: "Action prioritization mapped by diagnostic gap magnitude and institutional return-on-investment."
										})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "rounded-md bg-teal/10 px-3 py-1 text-xs font-bold text-teal",
											children: "Metropolitan Apex University · Horizon 2026–2028"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "grid gap-4 md:grid-cols-3",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "rounded-xl border border-rose-500/20 bg-rose-500/5 p-5",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "text-xs font-bold uppercase tracking-wider text-rose-800 dark:text-rose-400 flex items-center gap-1.5 mb-2",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldAlert, { className: "size-4" }), " Immediate Priority (0–6 Months)"]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h5", {
														className: "font-bold text-sm text-foreground mb-2",
														children: "High Impact / High Urgency"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
														className: "space-y-2 text-xs text-muted-foreground",
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "• Upgrade campus cloud GPU cluster bandwidth to eliminate thesis computation queues." }),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "• Deploy universal assessment disclosure guidelines to standardize viva defenses." }),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "• Unify disparate student academic and placement registries into central data lake." })
														]
													})
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "rounded-xl border border-amber-500/20 bg-amber-500/5 p-5",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400 flex items-center gap-1.5 mb-2",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendingUp, { className: "size-4" }), " Strategic Horizon (6–18 Months)"]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h5", {
														className: "font-bold text-sm text-foreground mb-2",
														children: "Systemic Capability Build"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
														className: "space-y-2 text-xs text-muted-foreground",
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "• Establish accelerated 60-day Academic Senate curriculum approval sandbox." }),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "• Expand AI-integrated teaching fellowships to tenured senior faculty." }),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "• Embed disciplinary AI tools across non-STEM humanities and legal studies." })
														]
													})
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "rounded-xl border border-teal/20 bg-teal/5 p-5",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "text-xs font-bold uppercase tracking-wider text-teal flex items-center gap-1.5 mb-2",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "size-4" }), " Institutional Scaling (18–36 Months)"]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h5", {
														className: "font-bold text-sm text-foreground mb-2",
														children: "Sustainable Sector Leadership"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
														className: "space-y-2 text-xs text-muted-foreground",
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "• Establish University AI Research & Enterprise Incubator with corporate partners." }),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "• Maintain annual continuous ARUI reassessments to measure capability transformation." }),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "• Launch peer-reviewed reproducible research repository across all faculties." })
														]
													})
												]
											})
										]
									})]
								})
							}),
							activeTab === "evolution" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-8 space-y-6 animate-in fade-in duration-300",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-2xl border border-border bg-card p-6",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center justify-between gap-4 mb-6",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
											className: "text-base font-serif font-bold text-foreground",
											children: "The Continuous Living Assessment Model"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-muted-foreground",
											children: "ARUI is engineered as an active institutional operating cycle — not a static one-time inspection."
										})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "rounded-md border border-teal/30 bg-teal/5 px-3 py-1 text-xs font-bold text-teal",
											children: "Transformation Velocity: +6.3 Points Delta"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "grid gap-6 lg:grid-cols-2 items-center",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-4 text-xs text-muted-foreground leading-relaxed",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Frozen Baseline & Repeatable Measurement:" }), " Once an institutional assessment is locked, its scores and underlying evidence artifacts are cryptographically frozen. Subsequent evaluations are executed against this verifiable benchmark."] }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Delta Tracking:" }),
													" In this illustrative demonstration, Metropolitan Apex University achieved an initial baseline score of ",
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "75.8% (Level 4)" }),
													". Following structured intervention in authentic assessment and faculty training, the reassessment run recorded ",
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "82.1% (+6.3)" }),
													"."
												] }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "rounded-xl border border-teal/30 bg-teal/5 p-4 text-foreground",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
															className: "text-xs font-bold text-teal uppercase tracking-wider mb-1",
															children: "Illustrative Transformation Velocity"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "text-3xl font-serif font-bold",
															children: [
																"75.8 ",
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																	className: "text-teal text-xl",
																	children: "→"
																}),
																" 82.1",
																" ",
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																	className: "text-sm font-semibold text-teal font-sans",
																	children: "(+6.3 Delta)"
																})
															]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-[11px] text-muted-foreground mt-1 block",
															children: "Annual Reassessment Cycle · Baseline Frozen at Assessment Run #1"
														})
													]
												})
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-xl border border-border bg-muted/10 p-5 space-y-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h5", {
												className: "font-bold text-xs uppercase tracking-wider text-foreground",
												children: "Continuous Assessment Workflow Cycle"
											}), [
												{
													step: "01",
													title: "Baseline Freeze",
													desc: "Institutional evidence and initial 143-metric score frozen in permanent ledger."
												},
												{
													step: "02",
													title: "Targeted Transformation",
													desc: "Leadership allocates resources using the 5 boardroom reports."
												},
												{
													step: "03",
													title: "Evidence Ingestion",
													desc: "Updated course syllabi, committee minutes, and compute telemetry uploaded."
												},
												{
													step: "04",
													title: "Automated Reconciliation",
													desc: "AI intelligence reconciles updated claims against newly uploaded records."
												},
												{
													step: "05",
													title: "Delta Verification",
													desc: "New score run published with verifiable longitudinal progress deltas."
												}
											].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-start gap-3 text-xs",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "flex size-6 shrink-0 items-center justify-center rounded-md bg-teal/15 font-mono text-[11px] font-bold text-teal",
													children: s.step
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
														className: "text-foreground",
														children: [s.title, ":"]
													}),
													" ",
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-muted-foreground",
														children: s.desc
													})
												] })]
											}, s.step))]
										})]
									})]
								})
							}),
							activeTab === "reports" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-8 space-y-6 animate-in fade-in duration-300",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-2xl border border-border bg-card p-6",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center justify-between gap-4 mb-6",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
											className: "text-base font-serif font-bold text-foreground",
											children: "Five Tailored Boardroom Deliverables"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-muted-foreground",
											children: "Generated deterministically from one canonical institutional evaluation."
										})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
											to: "/arui/sample/reports",
											className: "inline-flex items-center gap-1.5 text-xs font-bold text-teal hover:underline",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "View all sample PDFs" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "size-3.5" })]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "grid gap-4 md:grid-cols-2 lg:grid-cols-3",
										children: [
											{
												num: "01",
												title: "Executive Intelligence Report",
												file: "ARUI_Sample_Executive_Intelligence_Report.pdf",
												desc: "High-level summary engineered for the Vice-Chancellor, Board of Governors, and Academic Council."
											},
											{
												num: "02",
												title: "Detailed 143-Metric Diagnostic",
												file: "ARUI_Sample_Detailed_143_Metric_Diagnostic.pdf",
												desc: "Granular breakdown of every evaluated metric, evidentiary source, scoring rubric, and indicator."
											},
											{
												num: "03",
												title: "Board & Leadership Scorecard",
												file: "ARUI_Sample_Board_Scorecard.pdf",
												desc: "Condensed executive dashboard highlighting strategic risks, governance posture, and maturity."
											},
											{
												num: "04",
												title: "Evidence & Integrity Dossier",
												file: "ARUI_Sample_Evidence_Integrity_Dossier.pdf",
												desc: "Full audit trail detailing document provenance, extraction confidence, and claim reconciliation."
											},
											{
												num: "05",
												title: "Transformation Roadmap",
												file: "ARUI_Sample_Transformation_Roadmap.pdf",
												desc: "Actionable 3-year phased implementation playbook prioritized by impact and feasibility."
											},
											{
												num: "06",
												title: "Standalone HTML Institutional Profile",
												file: "ARUI_Institutional_Profile.html",
												desc: "Website-ready, self-contained public profile suitable for hosting on institutional subdomains."
											}
										].map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-xl border border-border bg-muted/20 p-5 flex flex-col justify-between hover:border-teal/50 transition-all",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center justify-between text-xs font-bold text-teal mb-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Report ", r.num] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, { className: "size-4" })]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h5", {
													className: "font-bold text-sm text-foreground mb-2",
													children: r.title
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-xs text-muted-foreground leading-relaxed",
													children: r.desc
												})
											] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "mt-5 pt-3 border-t border-border flex items-center justify-between",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
													href: `/samples/${r.file}`,
													target: "_blank",
													rel: "noreferrer",
													className: "inline-flex items-center gap-1.5 text-xs font-bold text-teal hover:underline",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Download Sample Document" })]
												})
											})]
										}, r.num))
									})]
								})
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "mt-20 border-t border-border pt-12",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "max-w-3xl mb-8",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs font-bold uppercase tracking-wider text-teal",
									children: "Assessment Architecture"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "mt-2 text-2xl font-serif font-bold text-foreground md:text-3xl",
									children: "From Raw Institutional Records to Verifiable Resilience"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-sm text-muted-foreground",
									children: "A structured 4-phase methodology combining AI evidence analysis with deterministic evaluation."
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid gap-6 md:grid-cols-2 lg:grid-cols-4",
							children: [
								{
									step: "01",
									title: "Context & Intake",
									desc: "Institution profile, academic structure, and governance charters ingested into the secure workspace."
								},
								{
									step: "02",
									title: "Evidence Intelligence",
									desc: "15 simple evidence categories ingested with automated document OCR, text extraction, and claim matching."
								},
								{
									step: "03",
									title: "Deterministic Scoring",
									desc: "Server-side evaluation across 11 canonical domains and 143 metrics with zero hallucination bias."
								},
								{
									step: "04",
									title: "Transformation Outputs",
									desc: "Delivery of 5 executive boardroom reports, verified audit trail, and standalone public HTML profile."
								}
							].map((st) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "rounded-2xl border border-border bg-card p-6 flex flex-col justify-between",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "flex size-10 items-center justify-center rounded-xl bg-teal/10 font-mono text-sm font-bold text-teal mb-4",
										children: st.step
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "font-bold text-base text-foreground mb-2",
										children: st.title
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-muted-foreground leading-relaxed",
										children: st.desc
									})
								] })
							}, st.step))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
						id: "enquiry-form-section",
						className: "mt-20 rounded-2xl border-2 border-teal/40 bg-teal/5 p-8 text-center md:p-12",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "max-w-2xl mx-auto",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs font-bold uppercase tracking-wider text-teal",
									children: "Institutional Engagement"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "mt-2 text-3xl font-serif font-bold text-foreground md:text-4xl",
									children: "Initiate an ARUI Assessment for Your Institution"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-3 text-sm text-muted-foreground leading-relaxed",
									children: "Connect with our higher education advisory team to review institutional readiness, coordinate confidential evidence intake, or schedule an executive walkthrough."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setConsultModalOpen(true),
									className: "mt-8 inline-flex items-center gap-2 rounded-xl bg-teal px-8 py-3.5 text-sm font-bold text-white shadow-raised transition-all hover:bg-teal/90",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, { className: "size-4" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Request Advisory Consultation" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "size-4" })
									]
								})
							]
						})
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("footer", {
				className: "border-t border-border bg-card py-12",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-6 sm:flex-row md:px-10",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wordmark, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs text-muted-foreground",
								children: "· AI-Resilient University Index (ARUI v4.0)"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-6 text-xs text-muted-foreground",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/arui/sample",
									className: "hover:text-foreground",
									children: "Sample Suite"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/arui/sample/methodology",
									className: "hover:text-foreground",
									children: "Methodology"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/arui/sample/domains",
									className: "hover:text-foreground",
									children: "11 Domains"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/arui/login",
									className: "hover:text-foreground",
									children: "Assessment Portal"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-muted-foreground",
							children: [
								"© ",
								(/* @__PURE__ */ new Date()).getFullYear(),
								" MIRA. All rights reserved. Illustrative sample content is synthetic."
							]
						})
					]
				})
			}),
			consultModalOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in duration-200",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-2xl sm:p-8",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => {
							setConsultModalOpen(false);
							setConsultSubmitted(false);
						},
						className: "absolute top-5 right-5 text-muted-foreground hover:text-foreground cursor-pointer",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-5" })
					}), consultSubmitted ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "py-8 text-center space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mx-auto flex size-14 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "size-8" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "font-serif text-2xl font-bold text-foreground",
								children: "Consultation Request Received"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted-foreground max-w-sm mx-auto",
								children: "Thank you for contacting the ARUI Advisory Directorate. A senior higher education advisor will review your institution's request and respond within one business day."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => {
									setConsultModalOpen(false);
									setConsultSubmitted(false);
								},
								className: "rounded-xl bg-teal px-6 py-2.5 text-xs font-bold text-white hover:bg-teal/90",
								children: "Close"
							})
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mb-6",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs font-bold uppercase tracking-wider text-teal",
									children: "Advisory Engagement"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "font-serif text-2xl font-bold text-foreground mt-1",
									children: "Request an ARUI Institutional Consultation"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground mt-1.5",
									children: "Discuss assessment onboarding, institutional benchmarking, or confidential evidence evaluation with our advisory team."
								})
							]
						}),
						consultError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mb-4 rounded-lg bg-rose-500/10 p-3 text-xs text-rose-600 border border-rose-500/20",
							children: consultError
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: handleConsultSubmit,
							className: "space-y-4 text-xs",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "block font-bold text-foreground mb-1",
									children: "Full Name"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									required: true,
									value: consultForm.name,
									onChange: (e) => setConsultForm({
										...consultForm,
										name: e.target.value
									}),
									placeholder: "e.g. Prof. Arvind Sharma",
									className: "w-full rounded-lg border border-border bg-background p-2.5 text-foreground placeholder:text-muted-foreground focus:border-teal focus:outline-none"
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-2 gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block font-bold text-foreground mb-1",
										children: "Institution Name"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										required: true,
										value: consultForm.institutionName,
										onChange: (e) => setConsultForm({
											...consultForm,
											institutionName: e.target.value
										}),
										placeholder: "e.g. State University",
										className: "w-full rounded-lg border border-border bg-background p-2.5 text-foreground placeholder:text-muted-foreground focus:border-teal focus:outline-none"
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block font-bold text-foreground mb-1",
										children: "Designation"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										required: true,
										value: consultForm.designation,
										onChange: (e) => setConsultForm({
											...consultForm,
											designation: e.target.value
										}),
										placeholder: "e.g. Dean / Vice Chancellor",
										className: "w-full rounded-lg border border-border bg-background p-2.5 text-foreground placeholder:text-muted-foreground focus:border-teal focus:outline-none"
									})] })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-2 gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block font-bold text-foreground mb-1",
										children: "Email Address"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "email",
										required: true,
										value: consultForm.email,
										onChange: (e) => setConsultForm({
											...consultForm,
											email: e.target.value
										}),
										placeholder: "institutional email",
										className: "w-full rounded-lg border border-border bg-background p-2.5 text-foreground placeholder:text-muted-foreground focus:border-teal focus:outline-none"
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block font-bold text-foreground mb-1",
										children: "Contact Phone"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "tel",
										value: consultForm.phone,
										onChange: (e) => setConsultForm({
											...consultForm,
											phone: e.target.value
										}),
										placeholder: "optional",
										className: "w-full rounded-lg border border-border bg-background p-2.5 text-foreground placeholder:text-muted-foreground focus:border-teal focus:outline-none"
									})] })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "block font-bold text-foreground mb-1",
									children: "Brief Message or Context"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
									rows: 3,
									value: consultForm.message,
									onChange: (e) => setConsultForm({
										...consultForm,
										message: e.target.value
									}),
									placeholder: "Specific faculties, target assessment timeline, or key transformation priorities...",
									className: "w-full rounded-lg border border-border bg-background p-2.5 text-foreground placeholder:text-muted-foreground focus:border-teal focus:outline-none resize-none"
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "submit",
									disabled: consultSubmitting,
									className: "w-full rounded-xl bg-teal py-3 text-xs font-bold text-white shadow-raised hover:bg-teal/90 disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2",
									children: consultSubmitting ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Submitting Request..." }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Submit Consultation Request" })] })
								})
							]
						})
					] })]
				})
			})
		]
	});
}
//#endregion
export { AruiPublicExperiencePage as component };
