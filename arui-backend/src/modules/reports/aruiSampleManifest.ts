import fs from 'node:fs';
import path from 'node:path';
import { countPdfPages } from './manifest.js';

export function buildAruiSampleManifest(samplesDir: string) {
  const defs = [
    ['RPT-ARUI-EXEC-001','EXECUTIVE','ARUI Executive Intelligence Report','ARUI_Sample_Executive_Intelligence_Report.pdf','Vice-Chancellor & Executive Leadership'],
    ['RPT-ARUI-DET-002','DETAILED_143_METRIC','ARUI Detailed 143-Metric Diagnostic','ARUI_Sample_Detailed_143_Metric_Diagnostic.pdf','Academic leaders, deans and programme owners'],
    ['RPT-ARUI-BRD-003','BOARD_SCORECARD','ARUI Board & Leadership Scorecard','ARUI_Sample_Board_Scorecard.pdf','Board, Council and senior leadership'],
    ['RPT-ARUI-EVI-004','EVIDENCE_DOSSIER','ARUI Evidence & Integrity Dossier','ARUI_Sample_Evidence_Integrity_Dossier.pdf','Quality, governance and evidence owners'],
    ['RPT-ARUI-TRF-005','TRANSFORMATION_REPORT','ARUI Institutional Transformation Report','ARUI_Sample_Transformation_Report.pdf','Vice-Chancellor & Transformation Steering'],
    ['RPT-ARUI-RDM-006','TRANSFORMATION_ROADMAP','ARUI Transformation Roadmap','ARUI_Sample_Transformation_Roadmap.pdf','Transformation and institutional leadership'],
    ['RPT-ARUI-PAR-007','PARENT_REPORT','ARUI Parent Interpretation Report','ARUI_Sample_Parent_Report.pdf','Prospective & Current Students, Parents & Families'],
    ['RPT-ARUI-STU-008','STUDENT_REPORT','ARUI Student Interpretation Report','ARUI_Sample_Student_Report.pdf','Undergraduate & Postgraduate Student Cohorts'],
    ['RPT-ARUI-EMP-009','EMPLOYER_REPORT','ARUI Employer Interpretation Report','ARUI_Sample_Employer_Report.pdf','Corporate Partners, Industry Advisory & Recruiters'],
  ] as const;
  const reports = defs.map(([reportId,reportType,title,filename,audience]) => {
    const p=path.join(samplesDir,filename); const b=fs.existsSync(p)?fs.readFileSync(p):Buffer.alloc(0);
    return {reportId,reportType,title,filename,pageCount:countPdfPages(b),fileSizeBytes:b.length,generatedAt:fs.existsSync(p)?fs.statSync(p).mtime.toISOString():new Date().toISOString(),institution:'Metropolitan Apex University',assessmentId:'ARUI-DEMO-2026-001',methodologyVersion:'ARUI v4.0',overallScore:75.8,audience,publicUrl:`/samples/${filename}`};
  });
  return {product:'ARUI',methodologyVersion:'ARUI v4.0',institution:'Metropolitan Apex University',assessmentId:'ARUI-DEMO-2026-001',overallScore:75.8,synthetic:true,reports};
}
