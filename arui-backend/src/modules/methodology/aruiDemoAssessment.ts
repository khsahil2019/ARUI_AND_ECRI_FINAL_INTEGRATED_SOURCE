import fs from 'node:fs';
import path from 'node:path';

const registry = path.resolve(process.cwd(), 'src/methodology/registry');
const domains = JSON.parse(fs.readFileSync(path.join(registry, 'domains.json'), 'utf8')) as any[];
const metrics = JSON.parse(fs.readFileSync(path.join(registry, 'metrics.json'), 'utf8')) as any[];

const scores: Record<string, number> = { D01:76.4,D02:73.8,D03:79.6,D04:71.2,D05:75.4,D06:77.1,D07:80.3,D08:68.9,D09:74.6,D10:72.5,D11:78.2 };
const evidence: Record<string,string> = { D01:'E3',D02:'E3',D03:'E4',D04:'E3',D05:'E3',D06:'E3',D07:'E4',D08:'E2',D09:'E3',D10:'E3',D11:'E2' };

export const ARUI_DEMO_ASSESSMENT = {
  product: 'ARUI',
  productName: 'AI-Resilient University Index',
  brand: 'MIRA · ARUI Assessment Engine',
  methodologyVersion: 'ARUI v4.0',
  isSample: true,
  isSynthetic: true,
  assessmentId: 'ARUI-DEMO-2026-001',
  assessmentStatus: 'ILLUSTRATIVE_SAMPLE',
  assessmentPeriod: '2026 Illustrative Baseline Cycle',
  overallScore: 75.8,
  overallMaturityLevel: 4,
  overallMaturityLabel: 'Integrated & Scaling',
  institution: {
    id: 'arui-demo-mai',
    name: 'Metropolitan Apex University',
    subtitle: 'Illustrative Demonstration Institution',
    type: 'Comprehensive Higher Education Institution',
    governance: 'Autonomous university',
    location: 'India · Illustrative',
    studentPopulation: 24000,
    facultyPopulation: 1450,
    schoolsCount: 14,
    assessmentMode: 'Institutional Self-Assessment with AI-Assisted Evidence Intelligence',
  },
  dimensions: domains.map((d:any) => ({
    code:d.code,
    name:d.name,
    weight:Number(d.provisionalWeight || 0),
    score:scores[d.code] ?? 70,
    maturity: (scores[d.code] ?? 70) >= 78 ? 4 : (scores[d.code] ?? 70) >= 68 ? 3 : 2,
    evidenceConfidence: evidence[d.code] || 'E2',
    metricsCount: metrics.filter((m:any)=>m.domainCode===d.code).length,
  })),
  metrics: metrics.map((m:any, i:number) => ({
    code:m.fullCode,
    domainCode:m.domainCode,
    name:m.name,
    score:Number(((scores[m.domainCode] ?? 70) + ((i%7)-3)*0.7).toFixed(1)),
    maturity:(scores[m.domainCode] ?? 70)>=78?4:3,
    evidenceLevel:evidence[m.domainCode] || 'E2',
    status:'ILLUSTRATIVE',
    question:`How does your institution currently manage ${m.name.toLowerCase()} in practice?`,
    whatWeAreAsking:`We are looking for the actual institutional process, not only a policy or intention.`,
    whatShouldIProvide:`Please upload 2–3 recent records showing this is being used in practice.`,
    whyThisMatters:`This helps determine how resilient and usable the institution's AI capability is in real conditions.`,
  })),
  evidenceTypes: [
    'Policy / approved framework','Strategy / institutional plan','Committee minutes / decision record','Implementation report','Recent audit / review report',
    'Operational register / tracker','System screenshot / configuration export','Data / analytics export','Course or curriculum document','Assessment rubric / student work sample',
    'Faculty development record','Student AI-use / capability record','Research / project evidence','Employer / stakeholder feedback','Outcome / performance dataset'
  ],
  reassessment: { baseline:75.8, illustrativeCurrent:82.1, delta:6.3 },
};
