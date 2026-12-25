import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { query } from '../../src/db/index.js';
import { calculateScoreRun } from '../../src/modules/scoring/engine.js';
import { buildAssessmentReportPayload } from '../../src/modules/reports/payload.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function main() {
  const v = (await query("SELECT id FROM methodology_versions WHERE product_code = 'arui' AND is_active = true LIMIT 1")).rows[0].id;

  // 1. Preliminary Assessment (10/11 domains, zero contradictions)
  const inst1 = (await query("INSERT INTO institutions (name, slug, country, state, district) VALUES ('Representative Preliminary University', 'rep-prelim-inst', 'India', 'Delhi', 'New Delhi') RETURNING id")).rows[0].id;
  const a1 = (await query("INSERT INTO assessments (product_code, institution_id, methodology_version_id, title, status, stage, scope_domains_json) VALUES ('arui', $1, $2, 'Representative Preliminary Assessment (10 of 11 Dimensions)', 'ASSESSOR_REVIEW', 'evaluation', $3::jsonb) RETURNING id", [inst1, v, JSON.stringify(['D01', 'D02', 'D03', 'D04', 'D05', 'D06', 'D07', 'D08', 'D09', 'D10'])])).rows[0].id;
  for (let d = 1; d <= 10; d++) {
    const dCode = 'D' + String(d).padStart(2, '0');
    await query("INSERT INTO metric_assessments (assessment_id, metric_full_code, domain_code, maturity, implementation, outcomes, is_na, score) VALUES ($1, $2, $3, 3, 3, NULL, false, NULL)", [a1, dCode + '-I01', dCode]);
  }
  await calculateScoreRun(a1, v, { enforceEvidenceGuard: true });
  const prelimPayload = await buildAssessmentReportPayload(a1);

  // 2. Partial and Provisional Assessment (2 domains + contradiction)
  const inst2 = (await query("INSERT INTO institutions (name, slug, country, state, district) VALUES ('Representative Partial & Provisional University', 'rep-part-prov-inst', 'India', 'Maharashtra', 'Mumbai') RETURNING id")).rows[0].id;
  const a2 = (await query("INSERT INTO assessments (product_code, institution_id, methodology_version_id, title, status, stage, scope_domains_json) VALUES ('arui', $1, $2, 'Representative Partial & Provisional Assessment', 'ASSESSOR_REVIEW', 'evaluation', $3::jsonb) RETURNING id", [inst2, v, JSON.stringify(['D01', 'D02'])])).rows[0].id;
  await query("INSERT INTO metric_assessments (assessment_id, metric_full_code, domain_code, maturity, implementation, outcomes, is_na, score) VALUES ($1, 'D01-I01', 'D01', 4, 4, 4, false, NULL), ($1, 'D02-I01', 'D02', 3, 3, 3, false, NULL)", [a2]);
  await query("INSERT INTO reconciliation_records (assessment_id, metric_code, reconciliation_status, institution_claim, extracted_values) VALUES ($1, 'D01-I01', 'UNRECONCILED', 'Mismatch in verification', '{\"numerator\": 10, \"denominator\": 100}'::jsonb)", [a2]);
  await calculateScoreRun(a2, v, { enforceEvidenceGuard: true });
  const partProvPayload = await buildAssessmentReportPayload(a2);

  const outDir = path.resolve(__dirname, '../output/representative_payloads');
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'preliminary_assessment_report.json'), JSON.stringify(prelimPayload, null, 2));
  fs.writeFileSync(path.join(outDir, 'partial_and_provisional_assessment_report.json'), JSON.stringify(partProvPayload, null, 2));

  // Copy final and provisional from synthetic outputs
  const suiteDir = path.resolve(__dirname, '..');
  fs.copyFileSync(path.join(suiteDir, 'output/report_payloads/SYN-01_arui_report.json'), path.join(outDir, 'final_assessment_report.json'));
  fs.copyFileSync(path.join(suiteDir, 'output/report_payloads/SYN-05_arui_report.json'), path.join(outDir, 'provisional_assessment_report.json'));

  // Cleanup DB fixtures
  await query("DELETE FROM institutions WHERE slug IN ('rep-prelim-inst', 'rep-part-prov-inst')");
  console.log('Representative payloads generated successfully in:', outDir);
  process.exit(0);
}

main().catch(e => {
  console.error('Failed to generate representative payloads:', e);
  process.exit(1);
});
