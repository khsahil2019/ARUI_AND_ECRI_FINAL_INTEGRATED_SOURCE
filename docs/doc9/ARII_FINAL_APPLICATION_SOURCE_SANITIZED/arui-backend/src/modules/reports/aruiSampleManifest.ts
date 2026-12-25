import fs from 'node:fs';
import path from 'node:path';
import { countPdfPages } from './manifest.js';

export function buildAruiSampleManifest(samplesDir: string) {
  const defs = [
    ['RPT-ARII-EXEC-001','EXECUTIVE','ARII Executive Intelligence Report','ARUI_Sample_Executive_Intelligence_Report.pdf','Vice-Chancellor & Executive Leadership'],
    ['RPT-ARII-DET-002','DETAILED_143_METRIC','ARII Detailed 143-Metric Diagnostic','ARUI_Sample_Detailed_143_Metric_Diagnostic.pdf','Academic leaders, deans and programme owners'],
    ['RPT-ARII-BRD-003','BOARD_SCORECARD','ARII Board & Leadership Scorecard','ARUI_Sample_Board_Scorecard.pdf','Board, Council and senior leadership'],
    ['RPT-ARII-EVI-004','EVIDENCE_DOSSIER','ARII Evidence & Integrity Dossier','ARUI_Sample_Evidence_Integrity_Dossier.pdf','Quality, governance and evidence owners'],
    ['RPT-ARII-TRF-005','TRANSFORMATION_REPORT','ARII Institutional Transformation Report','ARUI_Sample_Transformation_Report.pdf','Vice-Chancellor & Transformation Steering'],
    ['RPT-ARII-RDM-006','TRANSFORMATION_ROADMAP','ARII Transformation Roadmap','ARUI_Sample_Transformation_Roadmap.pdf','Transformation and institutional leadership'],
    ['RPT-ARII-PAR-007','PARENT_REPORT','ARII Parent Interpretation Report','ARUI_Sample_Parent_Report.pdf','Prospective & Current Students, Parents & Families'],
    ['RPT-ARII-STU-008','STUDENT_REPORT','ARII Student Interpretation Report','ARUI_Sample_Student_Report.pdf','Undergraduate & Postgraduate Student Cohorts'],
    ['RPT-ARII-EMP-009','EMPLOYER_REPORT','ARII Employer Interpretation Report','ARUI_Sample_Employer_Report.pdf','Corporate Partners, Industry Advisory & Recruiters'],
  ] as const;
  const reports = defs.map(([reportId,reportType,title,filename,audience]) => {
    const p=path.join(samplesDir,filename); const b=fs.existsSync(p)?fs.readFileSync(p):Buffer.alloc(0);
    return {reportId,reportType,title,filename,pageCount:countPdfPages(b),fileSizeBytes:b.length,generatedAt:fs.existsSync(p)?fs.statSync(p).mtime.toISOString():new Date().toISOString(),institution:'Metropolitan Apex Institution',assessmentId:'ARII-DEMO-2026-001',methodologyVersion:'ARII v4.0',overallScore:75.8,audience,publicUrl:`/samples/${filename}`};
  });
  return {product:'ARII',methodologyVersion:'ARII v4.0',institution:'Metropolitan Apex Institution',assessmentId:'ARII-DEMO-2026-001',overallScore:75.8,synthetic:true,reports};
}
