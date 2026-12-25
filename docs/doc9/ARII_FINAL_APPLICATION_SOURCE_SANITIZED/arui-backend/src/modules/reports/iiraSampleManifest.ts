import fs from 'node:fs';
import path from 'node:path';
import { countPdfPages } from './manifest.js';

export function buildIiraSampleManifest(samplesDir: string) {
  const defs = [
    ['RPT-IIRA-EXEC-001','EXECUTIVE','IIRA Executive Assessment Report','IIRA_Sample_Executive_Report.pdf','Vice-Chancellor, Academic Council & Executive Governing Board'],
    ['RPT-IIRA-DET-002','DETAILED_55_METRIC','IIRA Detailed 55-Metric Diagnostic','IIRA_Sample_Detailed_55_Metric_Diagnostic.pdf','Deans of Faculty, Heads of Department & Industry Liaisons'],
    ['RPT-IIRA-BRD-003','BOARD_SCORECARD','IIRA Board & Leadership Scorecard','IIRA_Sample_Board_Scorecard.pdf','Institution Council, Board of Governors & Trustees'],
    ['RPT-IIRA-EVI-004','EVIDENCE_DOSSIER','IIRA Evidence Integrity & Verification Dossier','IIRA_Sample_Evidence_Integrity_Dossier.pdf','Quality Assurance Units, Accreditation Teams & Auditors'],
    ['RPT-IIRA-TRF-005','TRANSFORMATION_REPORT','IIRA Institutional Transformation Report','IIRA_Sample_Transformation_Report.pdf','Vice-Chancellor & Transformation Steering Committee'],
    ['RPT-IIRA-RDM-006','TRANSFORMATION_ROADMAP','IIRA Strategic 3-Horizon Transformation Roadmap','IIRA_Sample_Transformation_Roadmap.pdf','Transformation Taskforces & Academic Leadership'],
    ['RPT-IIRA-PAR-007','PARENT_REPORT','IIRA Parent Interpretation Report','IIRA_Sample_Parent_Report.pdf','Prospective & Current Students, Parents & Families'],
    ['RPT-IIRA-STU-008','STUDENT_REPORT','IIRA Student Interpretation Report','IIRA_Sample_Student_Report.pdf','Undergraduate & Postgraduate Student Cohorts'],
    ['RPT-IIRA-EMP-009','EMPLOYER_REPORT','IIRA Industry Partner & Employer Report','IIRA_Sample_Industry_Partner_Report.pdf','Corporate Partners, Industry Advisory Boards & Recruiters'],
  ] as const;

  const reports = defs.map(([reportId, reportType, title, filename, audience]) => {
    const p = path.join(samplesDir, filename);
    const b = fs.existsSync(p) ? fs.readFileSync(p) : Buffer.alloc(0);
    return {
      reportId,
      reportType,
      title,
      filename,
      pageCount: countPdfPages(b),
      fileSizeBytes: b.length,
      generatedAt: fs.existsSync(p) ? fs.statSync(p).mtime.toISOString() : new Date().toISOString(),
      institution: 'Metropolitan Apex Institution',
      assessmentId: 'IIRA-2026-MAU-BASE01',
      methodologyVersion: 'IIRA v3.0',
      overallScore: 75.8,
      audience,
      publicUrl: `/samples/${filename}`,
    };
  });

  return {
    product: 'IIRA',
    methodologyVersion: 'IIRA v3.0 (11 Dimensions · 55 Metrics · 25 Evidence Packs)',
    institution: 'Metropolitan Apex Institution',
    assessmentId: 'IIRA-2026-MAU-BASE01',
    overallScore: 75.8,
    synthetic: true,
    reports,
  };
}
