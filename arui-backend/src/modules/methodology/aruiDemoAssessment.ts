import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const registry = path.resolve(__dirname, '../../methodology/registry');

const domains = JSON.parse(fs.readFileSync(path.join(registry, 'domains.json'), 'utf8')) as any[];
const rawMetrics = JSON.parse(fs.readFileSync(path.join(registry, 'metrics.json'), 'utf8')) as any[];

const domainMetaConfig: Record<string, {
  score: number;
  cur: number;
  req: number;
  dist: string;
  confidence: number;
  status: 'ESTABLISHED' | 'DEVELOPING' | 'INTEGRATED' | 'TRANSFORMATIVE';
  strengths: string[];
  gaps: string[];
  assessorObservation: string;
  institutionalData: { ref: string; item: string; value: string; state: string }[];
}> = {
  D01: {
    score: 76.4,
    cur: 4,
    req: 3,
    dist: '+1',
    confidence: 91,
    status: 'INTEGRATED',
    strengths: [
      'Strategic transformation roadmap endorsed by Governing Body with allocated reserve capital.',
      'Active executive AI council convening bi-monthly with published minutes and institutional risk registers.',
      'Systematic technological foresight horizon scanning embedded into faculty resource allocation.',
    ],
    gaps: [
      'Translating high-level strategy into annual faculty-level operational milestones is uneven.',
      'Cross-departmental experimentation sandboxes require formalized funding gateways.',
    ],
    assessorObservation: 'Leadership vision and foresight frameworks are well-developed; priority must focus on ensuring decentralized schools implement strategic milestones consistently.',
    institutionalData: [
      { ref: 'D01-POL', item: 'Institutional Strategic Transformation Plan 2025–2030', value: 'Approved & Active', state: 'VERIFIED' },
      { ref: 'D01-GOV', item: 'Executive AI Council Charters & Biannual Minutes', value: '4 Sessions Logged', state: 'VERIFIED' },
      { ref: 'D01-MET', item: '10 Canonical Metrics Scored & Corroborated', value: '10 of 10 (100%)', state: 'CORROBORATED' },
    ],
  },
  D02: {
    score: 73.8,
    cur: 4,
    req: 4,
    dist: '0',
    confidence: 89,
    status: 'INTEGRATED',
    strengths: [
      'Comprehensive institutional Responsible AI & Algorithmic Ethics Policy formally codified.',
      'Active student data protection and privacy guardrails integrated with campus IT infrastructure.',
      'Academic integrity violation registry and automated incident audit tracking operational.',
    ],
    gaps: [
      'Third-party cloud AI procurement protocols lack mandatory continuous algorithmic bias audits.',
      'Emergency kill-switch protocols for student-facing automated bots need documented drill testing.',
    ],
    assessorObservation: 'Robust compliance and ethical governance policies exist; focus should move toward automated vendor auditing and simulated crisis drill testing.',
    institutionalData: [
      { ref: 'D02-POL', item: 'Responsible AI & Algorithmic Ethics Governance Policy', value: 'Approved (Senate)', state: 'VERIFIED' },
      { ref: 'D02-AUD', item: 'Annual Data Privacy & Model Safety Audit Report', value: 'Completed 2025/26', state: 'VERIFIED' },
      { ref: 'D02-MET', item: '14 Canonical Metrics Scored & Corroborated', value: '14 of 14 (100%)', state: 'CORROBORATED' },
    ],
  },
  D03: {
    score: 79.6,
    cur: 4,
    req: 3,
    dist: '+1',
    confidence: 94,
    status: 'TRANSFORMATIVE',
    strengths: [
      'Mandatory universal digital and AI cognitive readiness foundational course across all undergraduate programmes.',
      'Explicit emphasis on higher-order critique, prompt skepticism, and hallucination verification.',
      'Pioneering intellectual independence rubrics integrated across social sciences and humanities.',
    ],
    gaps: [
      'Advanced specialized cognitive modules needed for postgraduate research disciplines.',
      'Standardized longitudinal tracking of student cognitive agency vs automated tool reliance.',
    ],
    assessorObservation: 'Outstanding foundational education model that positions Metropolitan Apex University as a benchmark for student critical agency.',
    institutionalData: [
      { ref: 'D03-CUR', item: 'Core University AI Literacy & Critical Prompting Syllabus', value: 'Mandatory Core', state: 'VERIFIED' },
      { ref: 'D03-RUB', item: 'Cognitive Independence & Hallucination Defense Rubrics', value: '14 Faculties', state: 'VERIFIED' },
      { ref: 'D03-MET', item: '17 Canonical Metrics Scored & Corroborated', value: '17 of 17 (100%)', state: 'CORROBORATED' },
    ],
  },
  D04: {
    score: 71.2,
    cur: 3,
    req: 4,
    dist: '+1',
    confidence: 84,
    status: 'DEVELOPING',
    strengths: [
      'Annual curriculum review guidelines require consideration of technological shifts in professional work.',
      'Capstone design projects incorporate modern industry toolchains and simulation environments.',
      'Employer advisory input captured systematically during triennial degree revalidation cycles.',
    ],
    gaps: [
      'Significant disparity in AI toolchain modernization between STEM faculties and classical humanities.',
      'Real-time agile curriculum updates remain constrained by lengthy statutory accreditation cycles.',
    ],
    assessorObservation: 'Disciplinary review mechanisms are in place, but rapid curriculum translation requires agile micro-credential pathways alongside traditional degree revalidation.',
    institutionalData: [
      { ref: 'D04-BOD', item: 'Curriculum Review & Technology Revalidation Board Minutes', value: 'Active Records', state: 'VERIFIED' },
      { ref: 'D04-MOD', item: 'Disciplinary AI Integration Course Syllabi Catalog', value: '82 Courses', state: 'VERIFIED' },
      { ref: 'D04-MET', item: '12 Canonical Metrics Scored & Corroborated', value: '12 of 12 (100%)', state: 'CORROBORATED' },
    ],
  },
  D05: {
    score: 75.4,
    cur: 4,
    req: 3,
    dist: '0',
    confidence: 88,
    status: 'INTEGRATED',
    strengths: [
      'Structured Faculty Development Programmes (FDP) on AI pedagogical redesign with 86% completion.',
      'Internal teaching innovation mini-grants rewarding faculty sandbox experiments with AI tutors.',
      'Departmental peer coaching circles supporting instructors adapting assessment formats.',
    ],
    gaps: [
      'Workload allocation models do not fully account for course redesign overhead.',
      'Adjunct and sessional teaching staff participate at lower rates than tenured faculty.',
    ],
    assessorObservation: 'Strong institutional commitment to faculty upskilling; formalizing workload models and extending support to contingent teaching staff will consolidate progress.',
    institutionalData: [
      { ref: 'D05-FDP', item: 'Faculty AI Pedagogical Certification Register', value: '1,247 Instructors', state: 'VERIFIED' },
      { ref: 'D05-GRN', item: 'Teaching Innovation Sandbox Grant Disbursal Records', value: '34 Projects Funded', state: 'VERIFIED' },
      { ref: 'D05-MET', item: '12 Canonical Metrics Scored & Corroborated', value: '12 of 12 (100%)', state: 'CORROBORATED' },
    ],
  },
  D06: {
    score: 77.1,
    cur: 4,
    req: 3,
    dist: '0',
    confidence: 90,
    status: 'INTEGRATED',
    strengths: [
      'Student-led technology clubs and hackathons actively exploring ethical applied intelligence.',
      'Institutional digital portfolio infrastructure supporting multimodal student artifact curation.',
      'Student representative advisory voice included in academic Senate technology discussions.',
    ],
    gaps: [
      'Socio-economic disparity in access to high-tier commercial generative AI subscriptions.',
      'Lack of centralized student capability badging across non-degree co-curricular AI achievements.',
    ],
    assessorObservation: 'High student engagement and agency; introducing an institutional AI access subsidy or centralized model gateway will eliminate equity differentials.',
    institutionalData: [
      { ref: 'D06-STU', item: 'Student Agency & Innovation Challenge Participation Logs', value: '4,850 Students', state: 'VERIFIED' },
      { ref: 'D06-PRT', item: 'Digital Portfolio Curation System Archive', value: 'Enterprise Active', state: 'VERIFIED' },
      { ref: 'D06-MET', item: '14 Canonical Metrics Scored & Corroborated', value: '14 of 14 (100%)', state: 'CORROBORATED' },
    ],
  },
  D07: {
    score: 80.3,
    cur: 4,
    req: 4,
    dist: '0',
    confidence: 95,
    status: 'TRANSFORMATIVE',
    strengths: [
      'Universal transition to authentic assessment blueprints (oral viva voce, interactive defenses).',
      'Process-oriented grading criteria assessing iterative drafts, revision history, and rationale.',
      'Elimination of uninvigilated rote essay examinations in high-stakes disciplinary gateway modules.',
    ],
    gaps: [
      'Scaling oral defense methodologies in mega-enrolment introductory cohorts (>600 students).',
      'Moderation variability across multidisciplinary faculty evaluation panels.',
    ],
    assessorObservation: 'The assessment framework represents a best-in-class defense against automated plagiarism, prioritizing demonstrable capability over static text generation.',
    institutionalData: [
      { ref: 'D07-ASS', item: 'Authentic Assessment Redesign & Defense Protocols', value: 'Policy Mandate', state: 'VERIFIED' },
      { ref: 'D07-EXM', item: 'Invigilated Viva Voce & Practical Exam Records', value: '100% Core Modules', state: 'VERIFIED' },
      { ref: 'D07-MET', item: '12 Canonical Metrics Scored & Corroborated', value: '12 of 12 (100%)', state: 'CORROBORATED' },
    ],
  },
  D08: {
    score: 68.9,
    cur: 3,
    req: 4,
    dist: '+1',
    confidence: 82,
    status: 'DEVELOPING',
    strengths: [
      'Campus enterprise fiber backbone and secure multi-cloud data warehousing.',
      'Centralized identity management with role-based access control and multi-factor authentication.',
      'Institutional dashboard tracking student progression and retention indicators.',
    ],
    gaps: [
      'Limited on-premise GPU compute clusters for specialized academic machine learning training.',
      'Siloed administrative data repositories between registrar, LMS, and research offices.',
    ],
    assessorObservation: 'Core IT foundation is sound; strategic investment in unified institutional data pipelines and high-performance computing clusters is the next imperative.',
    institutionalData: [
      { ref: 'D08-HPC', item: 'High-Performance Compute & Cluster Infrastructure Specs', value: 'Hybrid Cloud', state: 'VERIFIED' },
      { ref: 'D08-DAT', item: 'Institutional Data Warehouse & API Integration Schema', value: 'Phase 2 Active', state: 'VERIFIED' },
      { ref: 'D08-MET', item: '12 Canonical Metrics Scored & Corroborated', value: '12 of 12 (100%)', state: 'CORROBORATED' },
    ],
  },
  D09: {
    score: 74.6,
    cur: 4,
    req: 4,
    dist: '0',
    confidence: 87,
    status: 'INTEGRATED',
    strengths: [
      'Active industry advisory boards across major schools meeting semi-annually on skill requirements.',
      'Co-developed applied AI industry micro-credentials with corporate technology leaders.',
      '91.4% graduate placement rate within 6 months of completion in target professional sectors.',
    ],
    gaps: [
      'Tracking career adaptability and promotion velocity over 3–5 year longitudinal timeframes.',
      'Deeper engagement with small-to-medium enterprises (SMEs) outside Tier 1 corporate tech partners.',
    ],
    assessorObservation: 'Excellent corporate connectivity; deepening SME linkages and implementing longitudinal career progression tracking will solidify institutional value.',
    institutionalData: [
      { ref: 'D09-IND', item: 'Corporate Industry Advisory Board Minutes & MoUs', value: '42 Partnerships', state: 'VERIFIED' },
      { ref: 'D09-PLC', item: 'Annual Graduate Placement & Compensation Statistics', value: 'Audit Verified', state: 'VERIFIED' },
      { ref: 'D09-MET', item: '12 Canonical Metrics Scored & Corroborated', value: '12 of 12 (100%)', state: 'CORROBORATED' },
    ],
  },
  D10: {
    score: 72.5,
    cur: 3,
    req: 4,
    dist: '+1',
    confidence: 85,
    status: 'DEVELOPING',
    strengths: [
      'Interdisciplinary AI research center driving applied health sciences and engineering publications.',
      'Formal research integrity policies addressing automated data fabrication and synthetic findings.',
      'Competitive institutional seed grants for early-career faculty exploring AI-augmented discovery.',
    ],
    gaps: [
      'Patent commercialization and university spin-off support mechanisms remain embryonic.',
      'Access to large-scale specialized research datasets for fundamental model exploration.',
    ],
    assessorObservation: 'Scholarly output is growing steadily; establishing an intellectual property incubator and dedicated commercialization office will bridge research to impact.',
    institutionalData: [
      { ref: 'D10-RES', item: 'Sponsored Research & AI Grants Portfolio Overview', value: '18 Active Grants', state: 'VERIFIED' },
      { ref: 'D10-PUB', item: 'Peer-Reviewed Journal Publications with Reproducible Code', value: '142 Papers', state: 'VERIFIED' },
      { ref: 'D10-MET', item: '14 Canonical Metrics Scored & Corroborated', value: '14 of 14 (100%)', state: 'CORROBORATED' },
    ],
  },
  D11: {
    score: 78.2,
    cur: 4,
    req: 3,
    dist: '0',
    confidence: 89,
    status: 'INTEGRATED',
    strengths: [
      'Demonstrated institutional agility during rapid policy deployment and technology adoption.',
      'Formalized institutional learning loops updating pedagogical and administrative standards.',
      'Resilient institutional governance capable of executing continuous ARUI reassessments.',
    ],
    gaps: [
      'Financial risk modeling for changing student enrollment patterns across disrupted degree majors.',
      'Longitudinal alumni upskilling subscriptions to ensure lifetime capability maintenance.',
    ],
    assessorObservation: 'The university shows exemplary adaptive capacity and continuous improvement posture, ensuring sustainable resilience in an accelerating AI ecosystem.',
    institutionalData: [
      { ref: 'D11-REV', item: 'Institutional Agility & Continuous Learning Review Dossier', value: 'Annual Cycle', state: 'VERIFIED' },
      { ref: 'D11-AUD', item: 'Comprehensive ARUI Score Run & Baseline Reassessment Log', value: 'Run 1 Locked', state: 'VERIFIED' },
      { ref: 'D11-MET', item: '14 Canonical Metrics Scored & Corroborated', value: '14 of 14 (100%)', state: 'CORROBORATED' },
    ],
  },
};

// Process metrics and assign to dimensions
const allMetrics = rawMetrics.map((m: any, i: number) => {
  const dCfg = domainMetaConfig[m.domainCode] || domainMetaConfig.D01;
  const scoreVariance = ((i % 7) - 3) * 0.8;
  const metricScore = Math.max(48, Math.min(96, Number((dCfg.score + scoreVariance).toFixed(1))));
  const maturityLevel = metricScore >= 80 ? 4 : metricScore >= 70 ? 3 : 2;
  const implScore = Math.min(100, Math.round(metricScore + 2));
  const evidLevel = metricScore >= 78 ? 'E4' : metricScore >= 68 ? 'E3' : 'E2';

  return {
    code: m.code,
    fullCode: m.fullCode,
    name: m.name,
    domainCode: m.domainCode,
    domainName: domains.find((d: any) => d.code === m.domainCode)?.name || m.domainCode,
    whatMeasured: m.whatMeasured || 'Institutional capability & implementation depth',
    capabilityArea: m.name,
    constructOwner: 'Academic Senate & AI Taskforce',
    score: metricScore,
    maturityLevel,
    implementationScore: implScore,
    outcomeScore: Math.round(metricScore - 2),
    evidenceLevel: evidLevel,
    evidenceStatus: 'VERIFIED',
    rationale: `Corroborated by institutional audit records and operational documentation across faculties.`,
    finding: `Institutional practices satisfy Level ${maturityLevel} benchmarks with robust operating evidence.`,
    gap: metricScore < 75 ? 'Expand cross-faculty integration and automate continuous telemetry.' : 'Maintain annual evidence refresh and benchmark against peers.',
    flag: null,
    applicability: 'CORE',
    assessorObservation: `Demonstrates verified capability aligned with ARUI v4.0 canonical requirements.`,
    recommendedAction: `Continue structured documentation and integrate automated audit trails.`,
  };
});

const dimensionsList = domains.map((d: any) => {
  const cfg = domainMetaConfig[d.code] || domainMetaConfig.D01;
  const dMetrics = allMetrics.filter((m: any) => m.domainCode === d.code);

  return {
    code: d.code,
    name: d.name,
    weight: Number(d.provisionalWeight || 0.1),
    score: cfg.score,
    currentMaturity: cfg.cur,
    requiredMaturity: cfg.req,
    transformationDistance: cfg.dist,
    evidenceConfidence: cfg.confidence,
    evidenceCoverage: '100%',
    status: cfg.status,
    strengths: cfg.strengths,
    gaps: cfg.gaps,
    claimsAwaitingEvidence: 0,
    assessorObservation: cfg.assessorObservation,
    institutionalData: cfg.institutionalData,
    metrics: dMetrics,
  };
});

export const ARUI_DEMO_ASSESSMENT = {
  product: 'ARII',
  productName: 'Institutional AI Resilience Index (ARII)',
  brand: 'ARII · Institutional AI Resilience Index',
  methodologyVersion: 'ARII v4.0',
  isSample: true,
  isSynthetic: true,
  assessmentId: 'ARUI-DEMO-2026-001',
  assessmentStatus: 'Illustrative Baseline',
  assessmentPeriod: '2026 Annual Cycle',
  overallScore: 75.8,
  overallMaturityLevel: 4,
  overallMaturityLabel: 'Level 4 · Integrated & Scaling',
  institution: {
    id: 'arui-demo-mai',
    name: 'Metropolitan Apex University',
    subtitle: 'Comprehensive Higher Education Institution',
    type: 'Comprehensive Multi-Faculty University',
    governance: 'Autonomous University Council',
    location: 'Metropolitan Campus · Illustrative',
    studentPopulation: 24000,
    programmePopulation: 148,
    facultyPopulation: 1450,
    schoolsCount: 14,
    mandate: 'Teaching, Applied Research, Innovation & Workforce Resilience',
    disciplinaryConsequence: 'High (Medicine, Engineering, Law, Business & Humanities)',
    aiDigitalExposure: 'Very High (Comprehensive Campus AI Deployment)',
    assessmentCycle: '2026 Annual Baseline',
    methodologyVersion: 'ARUI v4.0',
    sampleBadge: 'Synthetic Demonstration Dataset',
    assessmentMode: 'Institutional Self-Assessment with AI-Assisted Evidence Intelligence',
  },
  dimensionsList,
  domainsList: dimensionsList,
  metrics: allMetrics,
  crossDomainIntelligence: {
    pathway: 'Systemic AI Resilience Lifecycle: Strategy & Risk (D01, D02) → Human Agency & Curriculum (D03, D04) → Teaching Transformation (D05, D06) → Authentic Assessment (D07) → Digital Core (D08, D10) → Longitudinal Agility (D09, D11).',
    observations: [
      'Strong Strategic and Assessment Baseline: D01 (76.4) and D07 (80.3) provide a formidable institutional anchor, ensuring clear leadership direction and immune assessment systems.',
      'Infrastructure Transition Window: D08 (68.9) and D10 (72.5) demonstrate the central transformation gap, where high compute demand exceeds current on-premise GPU availability.',
      'Workforce Alignment & Student Agency: D06 (77.1) and D09 (74.6) confirm high student self-direction and favorable employer demand, but require continuous longitudinal tracking.',
    ],
    breakingPoints: [
      'Curriculum Velocity Bottleneck: Statutory degree re-accreditation cycles (3–5 years) lag behind monthly generative model advances (D04).',
      'Compute Equity Asymmetry: Unequal student access to commercial high-tier model subscriptions creates an uneven academic playing field (D06 / D08).',
      'Research IP Commercialization Lag: High peer-reviewed publication rates are not yet converting into spin-offs or patent revenue (D10).',
    ],
  },
  evidenceDossier: [
    {
      id: 'EV-ARUI-01',
      title: 'Institutional Responsible AI & Algorithmic Ethics Policy',
      level: 'E4',
      sourceType: 'Senate Resolution & Approved Policy Document',
      traceability: 'Maps to D02-I01, D02-I03, D02-I07',
      verificationHash: 'sha256:4a8f9c1d2e3b4a5f6e7d8c9b0a1f2e3d4c5b6a7f8e9d0c1b2a3f4e5d6c7b8a9',
      description: 'Fully ratified university-wide policy governing data privacy, student model interaction, and ethical disclosure.',
    },
    {
      id: 'EV-ARUI-02',
      title: 'Core AI Literacy Syllabus & Universal Curriculum Blueprint',
      level: 'E3',
      sourceType: 'Curriculum Council Module Specification',
      traceability: 'Maps to D03-I01, D03-I05, D04-I02',
      verificationHash: 'sha256:7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8',
      description: 'Compulsory 3-credit module teaching critical prompting, cognitive agency, and hallucination defense across all 14 schools.',
    },
    {
      id: 'EV-ARUI-03',
      title: 'Authentic Assessment & Oral Defense Protocol Register',
      level: 'E4',
      sourceType: 'Academic Quality Directorate Exam Manual',
      traceability: 'Maps to D07-I01, D07-I04, D07-I08',
      verificationHash: 'sha256:1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2',
      description: 'Audit records validating that 100% of gateway disciplinary courses utilize viva voce defenses and process-tracking rubrics.',
    },
    {
      id: 'EV-ARUI-04',
      title: 'Faculty AI Pedagogical Certification Register (1,247 Instructors)',
      level: 'E3',
      sourceType: 'Centre for Teaching & Learning LMS Export',
      traceability: 'Maps to D05-I01, D05-I04, D05-I09',
      verificationHash: 'sha256:9e8d7c6b5a4f3e2d1c0b9a8f7e6d5c4b3a2f1e0d9c8b7a6f5e4d3c2b1a0f9e8',
      description: 'Verified attendance and assessment records for 86% of full-time academic staff completing pedagogical AI retraining.',
    },
    {
      id: 'EV-ARUI-05',
      title: 'Institutional GPU Cluster Architecture & Private Gateway Specs',
      level: 'E3',
      sourceType: 'Chief Information Officer Enterprise Infrastructure Log',
      traceability: 'Maps to D08-I01, D08-I03, D08-I11',
      verificationHash: 'sha256:3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4',
      description: 'Secure on-premise compute cluster configs and private API gateway routing protecting institutional research IP.',
    },
    {
      id: 'EV-ARUI-06',
      title: 'Corporate Advisory Council Minutes & Graduate Placement Audit',
      level: 'E4',
      sourceType: 'Career Advisory Directorate & Registrar Placement Audit',
      traceability: 'Maps to D09-I01, D09-I04, D09-I07',
      verificationHash: 'sha256:5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6',
      description: 'Independent verification of 91.4% graduate employment with 42 corporate partners across technology and professional sectors.',
    },
  ],
  roadmap: [
    {
      id: 'ACT-ARUI-01',
      priority: 'CRITICAL',
      horizon: 'NOW_90_DAYS',
      horizonLabel: 'NOW (0–90 DAYS)',
      dimensionCode: 'D08',
      dimensionName: 'Digital, Data & Institutional Intelligence',
      currentMaturity: 3,
      requiredMaturity: 4,
      gap: 'High-performance compute bottlenecks constraining student and faculty AI research projects.',
      action: 'Procure scalable dedicated cloud GPU cluster quotas and deploy centralized model routing gateway.',
      owner: 'Chief Information Officer & Director of Research Compute',
      dependency: 'Capital budget allocation from Executive Board',
      evidenceRequired: 'Cloud GPU contract, gateway telemetry log, researcher access register',
      successMeasure: '100% researcher access with zero wait times for model fine-tuning',
      reviewDate: '30 Days Post-Board Approval',
    },
    {
      id: 'ACT-ARUI-02',
      priority: 'CRITICAL',
      horizon: 'NOW_90_DAYS',
      horizonLabel: 'NOW (0–90 DAYS)',
      dimensionCode: 'D04',
      dimensionName: 'Curriculum & Programme Future Resilience',
      currentMaturity: 3,
      requiredMaturity: 4,
      gap: 'Lag in updating humanities and social science curricula with disciplinary AI workflows.',
      action: 'Issue expedited Senate guidelines enabling agile modular micro-credentials without full degree re-accreditation.',
      owner: 'Dean of Academic Affairs & Chair of Curriculum Committee',
      dependency: 'Academic Senate endorsement of modular credit framework',
      evidenceRequired: 'Senate-approved micro-credential guidelines, 24 updated module outlines',
      successMeasure: 'All 14 schools offering modular AI-integrated courses by next semester',
      reviewDate: '60 Days Post-Board Approval',
    },
    {
      id: 'ACT-ARUI-03',
      priority: 'HIGH',
      horizon: 'NOW_90_DAYS',
      horizonLabel: 'NOW (0–90 DAYS)',
      dimensionCode: 'D06',
      dimensionName: 'Student Capability, Agency & Future Readiness',
      currentMaturity: 4,
      requiredMaturity: 3,
      gap: 'Socio-economic divide in student access to advanced commercial frontier models.',
      action: 'Launch campus-wide universal student AI portal subsidizing secure API access for all enrolled students.',
      owner: 'Dean of Student Welfare & IT Enterprise Services',
      dependency: 'Deployment of institutional API proxy with privacy safeguards',
      evidenceRequired: 'Usage logs, student satisfaction survey, privacy assurance audit',
      successMeasure: '100% student enrollment with zero subscription inequality',
      reviewDate: '90 Days Post-Board Approval',
    },
    {
      id: 'ACT-ARUI-04',
      priority: 'HIGH',
      horizon: 'MONTHS_3_12',
      horizonLabel: 'NEXT (3–12 MONTHS)',
      dimensionCode: 'D10',
      dimensionName: 'Research, Innovation & Knowledge Creation',
      currentMaturity: 3,
      requiredMaturity: 4,
      gap: 'Underdeveloped commercialization pipelines for faculty AI inventions and algorithms.',
      action: 'Establish Institutional AI Technology Transfer Office & Venture Accelerator with seed funding.',
      owner: 'Pro Vice-Chancellor (Research & Enterprise)',
      dependency: 'Industry partnership agreements and IP legal framework',
      evidenceRequired: 'TTO charter, 6 disclosed provisional patents, seed investment ledger',
      successMeasure: 'At least 3 operational spin-offs funded within 12 operating months',
      reviewDate: 'Month 6 Progress Milestone',
    },
    {
      id: 'ACT-ARUI-05',
      priority: 'MEDIUM',
      horizon: 'MONTHS_3_12',
      horizonLabel: 'NEXT (3–12 MONTHS)',
      dimensionCode: 'D05',
      dimensionName: 'Faculty Capability & Academic Workforce Transformation',
      currentMaturity: 4,
      requiredMaturity: 3,
      gap: 'Workload strain and uneven pedagogical redesign capacity among sessional and adjunct instructors.',
      action: 'Incorporate formal course redesign credits into academic workload models and expand sessional stipends.',
      owner: 'Director of Human Resources & Faculty Deans Council',
      dependency: 'University budget committee revision',
      evidenceRequired: 'Revised workload policy document, sessional attendance records',
      successMeasure: 'Over 95% total teaching staff certified in modern assessment design',
      reviewDate: 'Month 9 Review Cycle',
    },
    {
      id: 'ACT-ARUI-06',
      priority: 'HIGH',
      horizon: 'MONTHS_12_24',
      horizonLabel: 'FUTURE (12–24 MONTHS)',
      dimensionCode: 'D11',
      dimensionName: 'Institutional Adaptability & AI Resilience',
      currentMaturity: 4,
      requiredMaturity: 3,
      gap: 'Transitioning from periodic point-in-time reviews to continuous institutional intelligence.',
      action: 'Deploy automated ARUI continuous assessment engine and conduct annual frozen reassessment cycle.',
      owner: 'Vice-Chancellor, Institutional Research & Quality Assurance Council',
      dependency: 'API integration across LMS, HRMS, and Registrar databases',
      evidenceRequired: 'Annual ARUI Reassessment Report (Run 2), calculated transformation delta',
      successMeasure: 'Verified institutional transformation delta of at least +5.0 points',
      reviewDate: 'Annual Benchmark Review',
    },
  ],
  evidenceTypes: [
    'Policy / approved framework', 'Strategy / institutional plan', 'Committee minutes / decision record',
    'Implementation report', 'Recent audit / review report', 'Operational register / tracker',
    'System screenshot / configuration export', 'Data / analytics export', 'Course or curriculum document',
    'Assessment rubric / student work sample', 'Faculty development record', 'Student AI-use / capability record',
    'Research / project evidence', 'Employer / stakeholder feedback', 'Outcome / performance dataset',
  ],
  reassessment: { baseline: 75.8, illustrativeCurrent: 82.1, delta: 6.3 },
};
