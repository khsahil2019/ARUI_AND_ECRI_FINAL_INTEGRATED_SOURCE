import { query } from '../db/index.js';

async function check() {
  const arui = (await query("SELECT id, product_code, title, methodology_version_id FROM assessments WHERE product_code = 'arui' LIMIT 1")).rows[0];
  const ecri = (await query("SELECT id, product_code, title, methodology_version_id FROM assessments WHERE product_code = 'ecri' LIMIT 1")).rows[0];

  for (const a of [arui, ecri]) {
    if (!a) continue;
    const dRes = await query('SELECT count(*) FROM domains WHERE methodology_version_id = $1', [a.methodology_version_id]);
    const mRes = await query('SELECT count(*) FROM metrics WHERE methodology_version_id = $1', [a.methodology_version_id]);
    const erRes = await query('SELECT count(*) FROM evidence_requirements WHERE methodology_version_id = $1', [a.methodology_version_id]);
    const qRes = await query('SELECT count(DISTINCT metric_link) FROM questions WHERE methodology_version_id = $1 AND metric_link IS NOT NULL AND BTRIM(metric_link) <> \'\'', [a.methodology_version_id]);
    
    const reqsRes = await query(
      `SELECT e.*, m.name as metric_name
       FROM evidence_requirements e
       LEFT JOIN metrics m ON m.full_code = e.metric_link AND m.methodology_version_id = $1
       WHERE e.methodology_version_id = $1`,
      [a.methodology_version_id]
    );

    const explicitlyCoveredMetricLinks = new Set(
      reqsRes.rows.map((row: any) => String(row.metric_link || '')).filter(Boolean)
    );

    const metricsRes = await query(
      `SELECT m.full_code, m.name, m.domain_code FROM metrics m WHERE m.methodology_version_id = $1`,
      [a.methodology_version_id]
    );

    const fallbackMetrics = metricsRes.rows.filter(m => !explicitlyCoveredMetricLinks.has(m.full_code));
    const totalRequests = reqsRes.rows.length + fallbackMetrics.length;

    console.log(`\n========================================`);
    console.log(`Engine: ${a.product_code?.toUpperCase()} | Assessment ID: ${a.id}`);
    console.log(`Title: ${a.title}`);
    console.log(`Methodology Version ID: ${a.methodology_version_id}`);
    console.log(`Total Domains / Dimensions: ${dRes.rows[0].count}`);
    console.log(`Total Canonical Metrics: ${mRes.rows[0].count}`);
    console.log(`Questions with metric_link: ${qRes.rows[0].count}`);
    console.log(`Explicit Evidence Requirements: ${erRes.rows[0].count}`);
    console.log(`Generated Fallback Evidence Requests: ${fallbackMetrics.length}`);
    console.log(`Total Evidence Requests in Consolidated Workspace: ${totalRequests}`);
    if (fallbackMetrics.length > 0) {
      console.log(`Sample Fallback Metrics (first 5 of ${fallbackMetrics.length}):`);
      fallbackMetrics.slice(0, 5).forEach(f => console.log(`  - [${f.domain_code}] ${f.full_code}: ${f.name}`));
    }
    console.log(`========================================\n`);
  }
  process.exit(0);
}

check().catch(console.error);
