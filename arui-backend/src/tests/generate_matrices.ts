import { query } from '../db/index.js';
import fs from 'fs';
import path from 'path';

async function generateMatrices() {
  const ARTIFACTS_DIR = '/Users/sahilkhan/.gemini/antigravity-ide/brain/7974b2bf-4857-44e5-aa9e-daf79c73543f';
  
  // 1. ARUI MATRIX
  const aruiVersionRes = await query("SELECT id FROM methodology_versions WHERE product_code = 'arui' AND is_active = true LIMIT 1");
  const aruiVerId = aruiVersionRes.rows[0]?.id;
  
  const aruiMetricsRes = await query(`
    SELECT m.full_code, m.domain_code, m.name as metric_name, m.explanation, m.what_measured,
           d.name as domain_name
    FROM metrics m
    JOIN domains d ON d.code = m.domain_code AND d.methodology_version_id = m.methodology_version_id
    WHERE m.methodology_version_id = $1
    ORDER BY m.domain_code, m.sort_order, m.full_code
  `, [aruiVerId]);

  const aruiReqsRes = await query(`
    SELECT e.code, e.title, e.metric_link, e.domain_code
    FROM evidence_requirements e
    WHERE e.methodology_version_id = $1
  `, [aruiVerId]);

  const aruiExplicitMap = new Map();
  for (const r of aruiReqsRes.rows) {
    if (r.metric_link) aruiExplicitMap.set(r.metric_link, r);
  }

  const aruiQuestionsRes = await query(`
    SELECT DISTINCT metric_link FROM questions
    WHERE methodology_version_id = $1 AND metric_link IS NOT NULL AND BTRIM(metric_link) <> ''
  `, [aruiVerId]);
  const aruiQuestionSet = new Set(aruiQuestionsRes.rows.map((r: any) => r.metric_link));

  let aruiCsv = 'Domain Code,Domain Name,Canonical Metric Code,Metric Name,What Measured,Has Question Mapping,Has Explicit Evidence Req,Evidence Requirement Label,Is Fallback Generated,Status\n';
  
  for (const m of aruiMetricsRes.rows) {
    const hasQ = aruiQuestionSet.has(m.full_code) ? 'YES' : 'NO (Unmapped)';
    const exp = aruiExplicitMap.get(m.full_code);
    const hasExp = exp ? 'YES' : 'NO';
    const reqLabel = exp ? exp.title.replace(/,/g, ';') : 'Generated Fallback Request';
    const isFallback = exp ? 'NO' : 'YES';
    const status = exp ? 'Explicit Requirement' : 'Coverage Fallback';
    aruiCsv += `${m.domain_code},"${m.domain_name}",${m.full_code},"${m.metric_name.replace(/"/g, '""')}","${(m.what_measured || '').replace(/"/g, '""')}",${hasQ},${hasExp},"${reqLabel}",${isFallback},${status}\n`;
  }
  fs.writeFileSync(path.join(ARTIFACTS_DIR, 'arui_metric_coverage_matrix.csv'), aruiCsv);
  console.log('✅ Generated arui_metric_coverage_matrix.csv');

  // 2. ECRI MATRIX
  const ecriVersionRes = await query("SELECT id FROM methodology_versions WHERE product_code = 'ecri' AND is_active = true LIMIT 1");
  const ecriVerId = ecriVersionRes.rows[0]?.id;

  const ecriMetricsRes = await query(`
    SELECT m.full_code, m.domain_code, m.name as metric_name, m.explanation, m.what_measured,
           d.name as domain_name
    FROM metrics m
    JOIN domains d ON d.code = m.domain_code AND d.methodology_version_id = m.methodology_version_id
    WHERE m.methodology_version_id = $1
    ORDER BY m.domain_code, m.sort_order, m.full_code
  `, [ecriVerId]);

  const ecriReqsRes = await query(`
    SELECT e.code, e.title, e.metric_link, e.domain_code
    FROM evidence_requirements e
    WHERE e.methodology_version_id = $1
  `, [ecriVerId]);

  const ecriExplicitMap = new Map();
  for (const r of ecriReqsRes.rows) {
    if (r.metric_link) ecriExplicitMap.set(r.metric_link, r);
  }

  const ecriQuestionsRes = await query(`
    SELECT DISTINCT metric_link FROM questions
    WHERE methodology_version_id = $1 AND metric_link IS NOT NULL AND BTRIM(metric_link) <> ''
  `, [ecriVerId]);
  const ecriQuestionSet = new Set(ecriQuestionsRes.rows.map((r: any) => r.metric_link));

  let ecriCsv = 'Dimension Code,Dimension Name,Canonical Metric Code,Metric Name,What Measured,Has Question Mapping,Has Explicit Evidence Req,Evidence Requirement Label,Is Fallback Generated,Status\n';

  for (const m of ecriMetricsRes.rows) {
    const hasQ = ecriQuestionSet.has(m.full_code) ? 'YES' : 'NO (Unmapped)';
    const exp = ecriExplicitMap.get(m.full_code);
    const hasExp = exp ? 'YES' : 'NO';
    const reqLabel = exp ? exp.title.replace(/,/g, ';') : 'Generated Fallback Request';
    const isFallback = exp ? 'NO' : 'YES';
    const status = exp ? 'Explicit Requirement' : 'Coverage Fallback';
    ecriCsv += `${m.domain_code},"${m.domain_name}",${m.full_code},"${m.metric_name.replace(/"/g, '""')}","${(m.what_measured || '').replace(/"/g, '""')}",${hasQ},${hasExp},"${reqLabel}",${isFallback},${status}\n`;
  }
  fs.writeFileSync(path.join(ARTIFACTS_DIR, 'ecri_metric_coverage_matrix.csv'), ecriCsv);
  console.log('✅ Generated ecri_metric_coverage_matrix.csv');

  process.exit(0);
}

generateMatrices().catch(err => { console.error(err); process.exit(1); });
