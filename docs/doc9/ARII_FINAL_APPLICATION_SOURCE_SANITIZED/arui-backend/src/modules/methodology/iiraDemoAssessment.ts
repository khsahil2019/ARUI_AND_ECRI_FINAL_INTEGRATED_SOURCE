import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const registry = path.resolve(__dirname, '../../methodology/iira_registry');

const dimensions = JSON.parse(fs.readFileSync(path.join(registry, 'dimensions.json'), 'utf8')) as any[];
const capabilities = JSON.parse(fs.readFileSync(path.join(registry, 'capabilities.json'), 'utf8')) as any[];
const rawMetrics = JSON.parse(fs.readFileSync(path.join(registry, 'metrics.json'), 'utf8')) as any[];
const evidencePacks = JSON.parse(fs.readFileSync(path.join(registry, 'evidence_packs.json'), 'utf8')) as any[];

export interface IiraDemoInstitution {
  id: string;
  name: string;
  subtitle: string;
  type: string;
  governance: string;
  location: string;
  studentPopulation: number;
  programmePopulation: number;
  facultyPopulation: number;
  schoolsCount: number;
  mandate: string;
  assessmentCycle: string;
  methodologyVersion: string;
  sampleBadge: string;
}

export interface IiraDemoMetric {
  code: string;
  name: string;
  dimensionCode: string;
  dimensionName: string;
  capabilityId: string;
  capabilityName: string;
  score: number;
  maturityLevel: number; // 1 - 5
  mechanismScore: number;
  implementationScore: number;
  outcomeScore?: number;
  evidencePackId: string;
  evidenceLevel: 'E0' | 'E1' | 'E2' | 'E3' | 'E4';
  evidenceStatus: 'VERIFIED' | 'CORROBORATED' | 'UNDER_REVIEW' | 'FLAGGED';
  finding: string;
  gap: string;
  recommendedAction: string;
  applicableContexts: string[];
}

export interface IiraDemoDimension {
  code: string;
  name: string;
  weight: number;
  score: number;
  currentMaturity: number;
  requiredMaturity: number;
  transformationDistance: string;
  evidenceConfidence: number;
  assessmentCoverage: number;
  status: 'ESTABLISHED' | 'DEVELOPING' | 'INTEGRATED' | 'TRANSFORMATIVE';
  strengths: string[];
  gaps: string[];
  assessorObservation: string;
  metrics: IiraDemoMetric[];
}

export interface IiraDemoReassessmentHistory {
  baselineDate: string;
  baselineScore: number;
  baselineMaturity: string;
  reassessmentDate: string;
  reassessmentScore: number;
  reassessmentMaturity: string;
  scoreDelta: number;
  actionsTotal: number;
  actionsCompleted: number;
  actionsInProgress: number;
  actionsPending: number;
  newEvidenceCorroborated: number;
  unresolvedGaps: number;
}

const dimensionMetaConfig: Record<string, {
  score: number;
  cur: number;
  req: number;
  dist: string;
  confidence: number;
  status: 'ESTABLISHED' | 'DEVELOPING' | 'INTEGRATED' | 'TRANSFORMATIVE';
  strengths: string[];
  gaps: string[];
  assessorObservation: string;
}> = {
  D1: {
    score: 78.5,
    cur: 4,
    req: 3,
    dist: '+1',
    confidence: 92,
    status: 'INTEGRATED',
    strengths: [
      'Institutional Strategic Foresight & Industry Intelligence Directorate active with continuous labor demand feeds.',
      'Active biannual executive corporate advisory council with formal governance charter.',
      'Systematic technological horizon scanning embedded in curriculum modernization gateways.',
    ],
    gaps: [
      'Translating emerging industry technology signals into decentralized department syllabi takes up to 12 months.',
      'SME and regional startup demand signals are currently under-represented compared to multinationals.',
    ],
    assessorObservation: 'Strategic intelligence capabilities are robust and executive-led; priority should focus on accelerating syllabus absorption cycles for regional industrial clusters.',
  },
  D2: {
    score: 74.2,
    cur: 4,
    req: 4,
    dist: '0',
    confidence: 89,
    status: 'INTEGRATED',
    strengths: [
      'Comprehensive institutional Partnership Framework & IP Commercialization Policy formally codified.',
      'Formal multi-tiered partner classification system (Tier 1 Strategic, Tier 2 Project, Tier 3 Emerging).',
      'Dedicated legal counsel desk for expedited industry NDA and intellectual property negotiation.',
    ],
    gaps: [
      'Annual review of inactive corporate MOUs lacks automated sunsetting protocols.',
      'Inter-faculty transparency regarding corporate partnership pipelines requires unified CRM integration.',
    ],
    assessorObservation: 'Institutional partnership governance is solid with strong contract standardization; recommend deploying automated partner health analytics.',
  },
  D3: {
    score: 81.0,
    cur: 4,
    req: 3,
    dist: '+1',
    confidence: 94,
    status: 'TRANSFORMATIVE',
    strengths: [
      'Mandatory employer advisory committee review for 100% of undergraduate degree programmes.',
      '38 active corporate-sponsored specialized minors and industry-verified micro-credentials.',
      'Co-designed capstone problem briefs sourced directly from verified corporate engineering and business partners.',
    ],
    gaps: [
      'Postgraduate research curricula have fewer formalized industry co-design touchpoints than undergraduate courses.',
      'Faculty documentation of industry advisory board recommendations and subsequent curricular edits is variable.',
    ],
    assessorObservation: 'Curriculum co-design is an institutional standout strength, demonstrating genuine employer integration across STEM, Business, and Health faculties.',
  },
  D4: {
    score: 72.8,
    cur: 3,
    req: 4,
    dist: '-1',
    confidence: 88,
    status: 'DEVELOPING',
    strengths: [
      'Structured 3-way work-integrated learning (WIL) agreements covering 84% of enrolled students.',
      'Comprehensive university liability insurance and occupational health and safety verification protocols.',
      'Faculty-monitored midterm placement visits and structured employer assessment rubrics.',
    ],
    gaps: [
      'Humanities and social science programmes exhibit lower credit-bearing internship uptake than engineering.',
      'Standardized pre-placement professional ethics and workplace culture briefing requires institutional expansion.',
    ],
    assessorObservation: 'Strong experiential foundations; priority intervention is closing the internship gap for non-STEM disciplines through creative industry partnerships.',
  },
  D5: {
    score: 75.4,
    cur: 4,
    req: 3,
    dist: '+1',
    confidence: 90,
    status: 'INTEGRATED',
    strengths: [
      'Active Industry Fellows and Professor-of-Practice programme with 42 distinguished resident industry experts.',
      'Faculty industry sabbatical and summer corporate residency incentives with protected academic tenure credits.',
      'Joint teaching models pairing academic professors with senior industry engineering architects.',
    ],
    gaps: [
      'Junior tenure-track faculty have fewer opportunities for structured industrial secondment.',
      'Cross-faculty sharing of corporate guest lectures and collaborative briefs is informal.',
    ],
    assessorObservation: 'High degree of faculty-industry mobility with clear executive sponsorship and transparent credit structures.',
  },
  D6: {
    score: 77.0,
    cur: 4,
    req: 3,
    dist: '+1',
    confidence: 91,
    status: 'INTEGRATED',
    strengths: [
      'Active joint applied research clusters with 24 major industrial research partners.',
      'Formal patent commercialization acceleration fund providing proof-of-concept prototyping grants.',
      'Transparent intellectual property revenue sharing policy (40% inventor / 30% faculty / 30% university).',
    ],
    gaps: [
      'Translating discovery research into commercial enterprise spin-offs requires dedicated venture mentoring.',
      'Cross-disciplinary technology transfer between biomedical sciences and computing needs dedicated scouting.',
    ],
    assessorObservation: 'Applied research co-creation shows strong commercial focus with verifiable industry co-investment and active licensing pipelines.',
  },
  D7: {
    score: 69.5,
    cur: 3,
    req: 4,
    dist: '-1',
    confidence: 85,
    status: 'DEVELOPING',
    strengths: [
      'Dedicated on-campus university incubator and technology prototyping fab-lab with corporate sponsorship.',
      'Active annual hackathons and enterprise challenge funds funded by industry partners.',
      'Student venture incubation pipeline with verified angel network investor pitch days.',
    ],
    gaps: [
      'Incubator access is currently concentrated in engineering and business faculties.',
      'Longitudinal tracking of student startup survival, capitalization, and revenue beyond 24 months is limited.',
    ],
    assessorObservation: 'Vibrant innovation ecosystem; key development milestone is broadening access across all faculties and establishing longitudinal enterprise tracking.',
  },
  D8: {
    score: 80.2,
    cur: 4,
    req: 3,
    dist: '+1',
    confidence: 93,
    status: 'TRANSFORMATIVE',
    strengths: [
      '89.4% full-time graduate employment rate within 6 months corroborated with national tax and social registries.',
      '+16.2% starting salary premium for graduates participating in verified co-designed programmes.',
      'Automated employer satisfaction surveys with 92% satisfaction regarding graduate day-one capability.',
    ],
    gaps: [
      'Longitudinal career progression and 5-year alumni mobility tracking is conducted manually every three years.',
      'Alumni working in non-traditional gig and entrepreneurial ventures require specialized tracking rubrics.',
    ],
    assessorObservation: 'Graduate employability and outcome quality are exemplary, strongly corroborated by independent external employment datasets.',
  },
  D9: {
    score: 73.6,
    cur: 4,
    req: 3,
    dist: '+1',
    confidence: 89,
    status: 'INTEGRATED',
    strengths: [
      'Executive industry advisory senate with direct reporting access to the University Governing Council.',
      'Quarterly partnership governance dashboards tracking mutual commitments, internships, and research grants.',
      'Comprehensive risk registry for strategic commercial partnerships including conflict of interest controls.',
    ],
    gaps: [
      'Faculty-level partnership oversight committees lack standardized performance reporting templates.',
      'Periodic partner feedback surveys should be automated to ensure continuous partner voice in governance.',
    ],
    assessorObservation: 'Governance and relationship management demonstrate strong executive commitment and robust compliance oversight.',
  },
  D10: {
    score: 76.1,
    cur: 4,
    req: 4,
    dist: '0',
    confidence: 90,
    status: 'INTEGRATED',
    strengths: [
      'Agile fast-track curriculum revision gateway permitting 20% syllabus modification within 60 days.',
      'University-wide continuous industry alignment review cycle operating every 12 months.',
      'Dedicated institutional innovation fund for agile development of emerging technology credentials.',
    ],
    gaps: [
      'Regulatory accreditation requirements sometimes slow the formal approval of newly co-designed degrees.',
      'Inter-departmental credit transfer for rapid industry micro-credentials requires policy streamlining.',
    ],
    assessorObservation: 'Institutional adaptability is significantly higher than sector average, supported by dedicated agile governance mechanisms.',
  },
  D11: {
    score: 75.8,
    cur: 4,
    req: 3,
    dist: '+1',
    confidence: 91,
    status: 'INTEGRATED',
    strengths: [
      'Transnational education agreements with 18 international partner universities and global enterprise sponsors.',
      'International industry internship and global capstone programmes operating across 12 countries.',
      'Alignment with global skill taxonomies (OECD, World Economic Forum, and European Qualifications Framework).',
    ],
    gaps: [
      'Participation in international corporate internships is restricted by international student visa regulations.',
      'Virtual global industry project briefs need expansion for students unable to travel internationally.',
    ],
    assessorObservation: 'Strong international positioning with high-value multinational partnerships; recommend expanding virtual cross-border team capstones.',
  },
};

export const IIRA_DEMO_ASSESSMENT = {
  institution: {
    id: 'inst-mau-001',
    name: 'Metropolitan Apex University',
    subtitle: 'Comprehensive Multidisciplinary Research & Innovation University',
    type: 'Comprehensive State Chartered Research University',
    governance: 'Autonomous Public Research Institution',
    location: 'Victoria & New South Wales, Australia',
    studentPopulation: 24500,
    programmePopulation: 142,
    facultyPopulation: 1850,
    schoolsCount: 14,
    mandate: 'Industry-Integrated Higher Education, Translational Applied Research & Regional Talent Development',
    assessmentCycle: '2026 Academic Baseline (Cycle 1)',
    methodologyVersion: 'IIRA v3.0 Master Architecture',
    sampleBadge: 'ILLUSTRATIVE SAMPLE · METROPOLITAN APEX UNIVERSITY',
  } as IiraDemoInstitution,

  assessmentId: 'IIRA-2026-MAU-BASE01',
  assessmentPeriod: 'Academic Year 2025/2026',
  methodologyVersion: 'IIRA v3.0 (11 Dimensions · 55 Metrics · 25 Evidence Packs)',
  overallScore: 75.8,
  overallMaturityLevel: 3,
  overallMaturityLabel: 'Level 3 · Established Practice (Advancing to Integrated)',
  targetScore: 82.5,
  targetMaturityLabel: 'Level 4 · Integrated & Transformative Ecosystem',
  overallTransformationDistance: '-6.7 Points (+1 Maturity Level Target)',
  confidenceScore: 90.5,
  evidenceCutoffAt: '2026-09-30',
  isProvisional: false,
  releaseDecision: 'GO' as 'GO' | 'NO_GO' | 'PROVISIONAL',

  dimensions: dimensions.map((d: any) => {
    const meta = dimensionMetaConfig[d.code] || {
      score: 75.0,
      cur: 3,
      req: 3,
      dist: '0',
      confidence: 90,
      status: 'ESTABLISHED' as const,
      strengths: ['Demonstrated institutional commitment and established operating procedures.'],
      gaps: ['Requires structured documentation and cross-faculty integration.'],
      assessorObservation: 'Operating at established industry baseline with active development initiatives.',
    };

    const dMetrics = rawMetrics
      .filter((m: any) => m.dimensionId === d.code)
      .map((m: any) => {
        const cap = capabilities.find((c: any) => c.capabilityId === m.capabilityId) || { capabilityName: m.metricName };
        const ep = evidencePacks.find((p: any) => p.packId === m.evidencePackId) || { packId: 'EP01', packName: 'General Institutional Evidence' };
        
        return {
          code: m.metricId,
          name: m.metricName,
          dimensionCode: d.code,
          dimensionName: d.name,
          capabilityId: m.capabilityId,
          capabilityName: cap.capabilityName,
          score: Math.round((meta.score + ((Math.sin(parseInt(m.metricId.replace(/\D/g, '') || '1')) * 8))) * 10) / 10,
          maturityLevel: meta.cur,
          mechanismScore: Math.round(meta.score + 2),
          implementationScore: Math.round(meta.score - 1),
          outcomeScore: Math.round(meta.score - 3),
          evidencePackId: ep.packId,
          evidenceLevel: (meta.confidence >= 90 ? 'E3' : 'E2') as 'E0' | 'E1' | 'E2' | 'E3' | 'E4',
          evidenceStatus: 'VERIFIED' as const,
          finding: `Audited evidence in ${ep.packId} corroborates active institutional operating procedures across faculties.`,
          gap: 'Documentation could be further harmonized between main campus and regional satellite facilities.',
          recommendedAction: `Standardize ${m.metricName} across all 14 academic faculties.`,
          applicableContexts: m.applicableContexts || ['CTX-TEACH', 'CTX-RESEARCH', 'CTX-INNOVATION'],
        };
      });

    return {
      code: d.code,
      name: d.name,
      weight: Number(d.provisionalWeight) || 0.0909,
      score: meta.score,
      currentMaturity: meta.cur,
      requiredMaturity: meta.req,
      transformationDistance: meta.dist,
      evidenceConfidence: meta.confidence,
      assessmentCoverage: 100,
      status: meta.status,
      strengths: meta.strengths,
      gaps: meta.gaps,
      assessorObservation: meta.assessorObservation,
      metrics: dMetrics,
    } as IiraDemoDimension;
  }),

  // Assessment Continuity & Longitudinal History Record
  continuityHistory: {
    baselineDate: '2026-03-31',
    baselineScore: 71.6,
    baselineMaturity: 'Level 3 · Developing / Established',
    reassessmentDate: '2026-09-30',
    reassessmentScore: 75.8,
    reassessmentMaturity: 'Level 3 · Established Practice (Approaching Level 4 Integrated)',
    scoreDelta: +4.2,
    actionsTotal: 24,
    actionsCompleted: 15,
    actionsInProgress: 7,
    actionsPending: 2,
    newEvidenceCorroborated: 18,
    unresolvedGaps: 6,
  } as IiraDemoReassessmentHistory,

  // 3-Horizon Transformation Roadmap
  transformationRoadmap: {
    horizon1_90Days: [
      {
        id: 'ACT-90-01',
        dimension: 'D04 (WIL)',
        action: 'Extend credit-bearing WIL internship agreements to Arts, Humanities and Social Sciences faculties.',
        owner: 'Director of Work-Integrated Learning & Faculty Deans',
        targetDate: '2026-Q4',
        metricRef: 'M16, M17',
        status: 'IN_PROGRESS',
        expectedLift: '+1.8% in D04',
      },
      {
        id: 'ACT-90-02',
        dimension: 'D02 (Partnerships)',
        action: 'Implement centralized institutional CRM to track inactive MOUs and automated sunsetting triggers.',
        owner: 'Head of Industry Partnerships Legal Desk',
        targetDate: '2026-Q4',
        metricRef: 'M06, M07',
        status: 'COMPLETED',
        expectedLift: '+2.1% in D02',
      },
      {
        id: 'ACT-90-03',
        dimension: 'D07 (Innovation)',
        action: 'Establish cross-faculty student innovation grants with sponsored prototyping access.',
        owner: 'Dean of Innovation & Entrepreneurship',
        targetDate: '2026-Q4',
        metricRef: 'M31, M32',
        status: 'IN_PROGRESS',
        expectedLift: '+2.4% in D07',
      },
    ],
    horizon2_12Months: [
      {
        id: 'ACT-12M-01',
        dimension: 'D01 (Foresight)',
        action: 'Shorten curriculum revision lag from 12 months to 60 days via agile fast-track academic Senate protocols.',
        owner: 'Academic Registrar & Senate Curriculum Committee',
        targetDate: '2027-Q2',
        metricRef: 'M01, M05',
        status: 'PLANNED',
        expectedLift: '+3.5% in D01',
      },
      {
        id: 'ACT-12M-02',
        dimension: 'D05 (Faculty)',
        action: 'Establish structured industry sabbaticals for 50 junior tenure-track professors annually.',
        owner: 'Deputy Vice-Chancellor (Academic)',
        targetDate: '2027-Q2',
        metricRef: 'M21, M22',
        status: 'PLANNED',
        expectedLift: '+2.8% in D05',
      },
      {
        id: 'ACT-12M-03',
        dimension: 'D06 (Research)',
        action: 'Launch 5 multi-disciplinary translational industry research centers in CleanTech and Applied AI.',
        owner: 'Deputy Vice-Chancellor (Research & Enterprise)',
        targetDate: '2027-Q3',
        metricRef: 'M26, M27',
        status: 'PLANNED',
        expectedLift: '+3.0% in D06',
      },
    ],
    horizon3_24Months: [
      {
        id: 'ACT-24M-01',
        dimension: 'D11 (International)',
        action: 'Deploy global virtual capstone exchange network across 25 international university partners.',
        owner: 'Director of Global Engagement',
        targetDate: '2028-Q2',
        metricRef: 'M51, M55',
        status: 'STRATEGIC_TARGET',
        expectedLift: '+4.0% in D11',
      },
      {
        id: 'ACT-24M-02',
        dimension: 'D08 (Employability)',
        action: 'Achieve top-5 national ranking in graduate day-one capability and enterprise co-design reputation.',
        owner: 'Vice-Chancellor & University Council',
        targetDate: '2028-Q4',
        metricRef: 'M36, M40',
        status: 'STRATEGIC_TARGET',
        expectedLift: '+5.0% Overall',
      },
    ],
  },
};
