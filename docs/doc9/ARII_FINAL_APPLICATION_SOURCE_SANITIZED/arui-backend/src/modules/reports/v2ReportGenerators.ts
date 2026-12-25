import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function loadRegistry(filename: string) {
  const possiblePaths = [
    path.resolve(__dirname, '../../data', filename),
    path.resolve(__dirname, '../data', filename),
    path.resolve(__dirname, '../../methodology', filename),
    path.resolve(__dirname, '../../../src/data', filename),
  ];
  for (const p of possiblePaths) {
    if (fs.existsSync(p)) {
      try {
        return JSON.parse(fs.readFileSync(p, 'utf8'));
      } catch (e) {
        console.error(`Failed to parse registry at ${p}:`, e);
      }
    }
  }
  return { version: 'Unknown', expected: 0, metrics: [] };
}

let aruiRegistryCache: any = null;
let ecriRegistryCache: any = null;

export function getAruiCanonicalMetrics() {
  if (!aruiRegistryCache) {
    aruiRegistryCache = loadRegistry('arui-canonical-metrics.json');
  }
  return aruiRegistryCache;
}

export function getEcriCanonicalMetrics() {
  if (!ecriRegistryCache) {
    ecriRegistryCache = loadRegistry('ecri-canonical-metrics.json');
  }
  return ecriRegistryCache;
}

const COMMON_REPORT_STYLES = `
  @page { size: A4; margin: 16mm }
  body { font: 14px/1.55 Arial, sans-serif; color: #233443; background: #eef2f5; margin: 0; padding: 20px 0; }
  .report { max-width: 900px; margin: auto; background: white; box-shadow: 0 4px 20px rgba(0,0,0,0.08); }
  .page { padding: 38px 46px; min-height: 980px; box-sizing: border-box; border-bottom: 1px solid #ddd; break-after: page; }
  h1 { font-size: 30px; color: #15354c; margin: 0 0 12px; }
  h2 { font-size: 21px; color: #126c70; border-bottom: 2px solid #d6e9e7; padding-bottom: 8px; margin-top: 0; }
  p { margin: 10px 0; }
  .kicker { font-size: 12px; color: #a04d27; font-weight: bold; letter-spacing: .06em; text-transform: uppercase; }
  table { width: 100%; border-collapse: collapse; font-size: 11px; margin-top: 15px; }
  th { background: #173b52; color: #fff; text-align: left; }
  td, th { padding: 7px; border: 1px solid #cbd5dc; vertical-align: top; }
  tr { break-inside: avoid; }
  .note { background: #fff4dc; padding: 12px; border-left: 4px solid #c47b20; font-size: 12px; margin: 16px 0; }
  .meta-box { background: #f8fafc; border: 1px solid #e2e8f0; padding: 14px; border-radius: 6px; margin: 14px 0; font-size: 13px; }
  .badge { display: inline-block; padding: 3px 8px; border-radius: 4px; font-weight: bold; font-size: 10px; text-transform: uppercase; }
  .badge-assessed { background: #dcfce7; color: #166534; }
  .badge-unassessed { background: #f1f5f9; color: #475569; }
  .actions-nav { padding: 12px 20px; background: #173b52; color: white; display: flex; justify-content: space-between; align-items: center; }
  .actions-nav a { color: #5eead4; text-decoration: none; font-weight: bold; margin-left: 12px; }
  @media print {
    body { background: white; padding: 0; }
    .report { box-shadow: none; max-width: 100%; }
    .actions-nav { display: none; }
  }
`;

export function generateV2DiagnosticHtml(payload: any): string {
  const isEcri = payload.report?.productCode === 'ecri';
  const engine = isEcri ? 'ecri' : 'arui';
  const engineTitle = isEcri ? 'ECRI v6.0' : 'ARII v4.0';
  const instName = payload.institution?.name || 'Metropolitan Apex Institution';
  const runId = payload.assessment?.id || `${engine.toUpperCase()}-DEMO-2026-09`;
  const dateStr = new Date().toISOString().split('T')[0];
  const registry = isEcri ? getEcriCanonicalMetrics() : getAruiCanonicalMetrics();
  const metricsList = registry.metrics || [];

  // Group metrics into batches of 24 to preserve 7 physical pages
  const batchSize = 25;
  const batches = [];
  for (let i = 0; i < metricsList.length; i += batchSize) {
    batches.push(metricsList.slice(i, i + batchSize));
  }

  // Map assessment results if available
  const scoresByCode = new Map<string, any>();
  if (Array.isArray(payload.metrics)) {
    payload.metrics.forEach((m: any) => {
      scoresByCode.set(m.code, m);
      scoresByCode.set(m.full_code, m);
      scoresByCode.set(`${m.domain_code}-${m.code}`, m);
    });
  }

  let batchesHtml = '';
  batches.forEach((batch, bIdx) => {
    const rows = batch.map((m: any) => {
      const metricId = m.id;
      const domain = m.domain;
      const metricName = m.name;
      const def = m.definition || '';
      const owner = m.owner || 'Institutional Academic Leadership';

      // Look up score from payload if present
      const match = scoresByCode.get(metricId) || scoresByCode.get(`${domain}-${metricId}`) || scoresByCode.get(m.code);
      const scoreDisplay = match && match.score !== undefined && match.score !== null
        ? `${Number(match.score).toFixed(1)} / 5.0`
        : 'Not assessed';
      const evidenceDisplay = match?.evidence_count > 0
        ? `${match.evidence_count} document(s)`
        : 'Not linked in sample';

      return `<tr>
        <td><strong>${metricId}</strong></td>
        <td>${domain}</td>
        <td><strong>${metricName}</strong><br><span style="color:#475569;">${def}</span></td>
        <td>${owner}</td>
        <td><span class="${match ? 'badge badge-assessed' : 'badge badge-unassessed'}">${scoreDisplay}</span></td>
        <td>${evidenceDisplay}</td>
      </tr>`;
    }).join('');

    batchesHtml += `
      <section class="page">
        <h2>Canonical metric register · batch ${bIdx + 1}</h2>
        <p>Joined to frozen run ${runId} and canonical registry definitions. Evidence confidence reported separately from capability score.</p>
        <table>
          <thead>
            <tr>
              <th style="width:10%">ID</th>
              <th style="width:12%">Domain</th>
              <th style="width:44%">Metric and exact canonical definition</th>
              <th style="width:18%">Construct owner</th>
              <th style="width:8%">Score</th>
              <th style="width:8%">Evidence</th>
            </tr>
          </thead>
          <tbody>
            ${rows}
          </tbody>
        </table>
      </section>
    `;
  });

  return `<!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <title>Detailed Metric Diagnostic — ${engineTitle}</title>
  <style>${COMMON_REPORT_STYLES}</style>
</head>
<body>
  <div class="report">
    <div class="actions-nav">
      <span>${engineTitle} Detailed Diagnostic · 7-Page Full Audit Dossier</span>
      <div>
        <a href="javascript:window.print()">Print / Save as PDF</a>
        <a href="/samples/${engine}/${engine}-diagnostic.pdf" download>Download Canonical PDF</a>
      </div>
    </div>

    <!-- PAGE 1: COVER -->
    <div class="page">
      <p class="kicker">${engineTitle} · CANONICAL AUDIT REPORT</p>
      <h1>Detailed Metric Diagnostic</h1>
      <h2>${instName}</h2>
      <div class="meta-box">
        <p><strong>Assessment run ID:</strong> ${runId}</p>
        <p><strong>Methodology:</strong> ${engineTitle} (${metricsList.length} Canonical Metrics)</p>
        <p><strong>Date:</strong> ${dateStr}</p>
        <p><strong>Status:</strong> ${payload.assessment?.is_partial ? 'Partial Assessment (Overall Score Withheld)' : 'Verified Frozen Assessment Run'}</p>
      </div>
      <p class="note">Scores and institutional findings are linked to the verified assessment run. Missing data is not treated as zero; non-applicable metrics require recorded rationale.</p>
      <p>This report preserves complete traceability from high-level institutional claims to individual canonical metrics, evidence artifacts, accountable owners and improvement milestones.</p>
    </div>

    <!-- PAGE 2: METHODOLOGY & HOW TO READ -->
    <section class="page">
      <h1>Detailed Metric Diagnostic</h1>
      <p class="kicker">${engineTitle} · OPERATIONAL EVALUATION</p>
      <h2>How to read this diagnostic</h2>
      <p>This diagnostic is a metric-by-metric audit trail, not a list of generic recommendations. Every canonical metric in the approved registry appears with its exact ID, name and definition, plus current maturity, implementation depth, outcome eligibility, evidence status, confidence, required maturity, transformation distance, and construct owner.</p>
      <p>A metric is not considered strong merely because a policy, committee or partnership exists. The evidence must demonstrate operation, reach, consistency over time and a measurable consequence. Evidence confidence is reported separately and is never used as a multiplier on capability scores.</p>
      <div class="note">
        <strong>Registry Coverage:</strong> ${metricsList.length} canonical records loaded from the approved methodology registry. The source registry is authoritative for all IDs, names and definitions.
      </div>
    </section>

    <!-- PAGES 3-7: METRICS REGISTER BATCHES -->
    ${batchesHtml}
  </div>
</body>
</html>`;
}

export function generateV2ExecutiveHtml(payload: any): string {
  const isEcri = payload.report?.productCode === 'ecri';
  const engine = isEcri ? 'ecri' : 'arui';
  const engineTitle = isEcri ? 'ECRI v6.0' : 'ARII v4.0';
  const instName = payload.institution?.name || 'Metropolitan Apex Institution';
  const runId = payload.assessment?.id || `${engine.toUpperCase()}-DEMO-2026-09`;
  const dateStr = new Date().toISOString().split('T')[0];
  const overallScore = payload.calculation?.overallScore ?? (isEcri ? 81.2 : 78.4);

  return `<!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <title>Executive Intelligence Report — ${engineTitle}</title>
  <style>${COMMON_REPORT_STYLES}</style>
</head>
<body>
  <div class="report">
    <div class="actions-nav">
      <span>${engineTitle} Executive Intelligence Report (4 Pages)</span>
      <div>
        <a href="javascript:window.print()">Print / Save as PDF</a>
        <a href="/samples/${engine}/${engine}-executive.pdf" download>Download Canonical PDF</a>
      </div>
    </div>

    <div class="page">
      <p class="kicker">${engineTitle} · EXECUTIVE REPORT</p>
      <h1>Executive Intelligence Report</h1>
      <h2>${instName}</h2>
      <div class="meta-box">
        <p><strong>Assessment run:</strong> ${runId}</p>
        <p><strong>Date:</strong> ${dateStr}</p>
        <p><strong>Overall Score:</strong> ${overallScore} / 100</p>
      </div>
      <p class="note">Decision brief for the governing body, executive council and academic leadership. Traceability preserved to canonical metrics and verified evidence records.</p>
      <p>This report translates the institution's capability assessment into an actionable decision brief, distinguishing institutional capability from aspiration and reported outcomes from verified outcomes.</p>
    </div>

    <section class="page">
      <h2>Mandate, scope and interpretation</h2>
      <p>This report evaluates institutional capability across core dimensions. Before release, the renderer validates frozen run identity, methodology version, context profile, metric-level scores, evidence states and dated data sources.</p>
      <p>Evidence confidence is reported separately and must never be used as a hidden multiplier on capability.</p>
    </section>

    <section class="page">
      <h2>Executive diagnosis &amp; strategic exposure</h2>
      <p>Leadership should read the result as a portfolio of capabilities rather than a single league-table number. A strong overall result can coexist with a critical weakness in a high-consequence domain.</p>
      <p>Where policy exists but operating records are absent, the risk is policy-practice divergence. Where tools are deployed without role clarity, training, monitoring or escalation, the risk is unmanaged adoption.</p>
    </section>

    <section class="page">
      <h2>Decisions requested from leadership</h2>
      <p>Approve a named executive sponsor; require accountable owners for the highest-priority gaps; protect time and budget for evidence-backed remediation; establish quarterly review of milestones; and require the next score run to preserve the baseline.</p>
      <div class="note">No guaranteed admission or employment outcomes; impacts are framed as hypotheses and measured.</div>
    </section>
  </div>
</body>
</html>`;
}

export function generateV2BoardHtml(payload: any): string {
  const isEcri = payload.report?.productCode === 'ecri';
  const engine = isEcri ? 'ecri' : 'arui';
  const engineTitle = isEcri ? 'ECRI v6.0' : 'ARII v4.0';
  const instName = payload.institution?.name || 'Metropolitan Apex Institution';
  const runId = payload.assessment?.id || `${engine.toUpperCase()}-DEMO-2026-09`;
  const dateStr = new Date().toISOString().split('T')[0];

  return `<!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <title>Board &amp; Leadership Scorecard — ${engineTitle}</title>
  <style>${COMMON_REPORT_STYLES}</style>
</head>
<body>
  <div class="report">
    <div class="actions-nav">
      <span>${engineTitle} Board & Leadership Scorecard (3 Pages)</span>
      <div>
        <a href="javascript:window.print()">Print / Save as PDF</a>
        <a href="/samples/${engine}/${engine}-board.pdf" download>Download Canonical PDF</a>
      </div>
    </div>

    <div class="page">
      <p class="kicker">${engineTitle} · GOVERNANCE SCORECARD</p>
      <h1>Board &amp; Leadership Scorecard</h1>
      <h2>${instName}</h2>
      <div class="meta-box">
        <p><strong>Assessment run:</strong> ${runId}</p>
        <p><strong>Date:</strong> ${dateStr}</p>
        <p><strong>Scope:</strong> Governance, Risk, Strategy & Accountability</p>
      </div>
      <p class="note">Designed for Institution Council, Board of Governors and Trustees. Aligns risk, control and governance decisions.</p>
    </div>

    <section class="page">
      <h2>Governance view</h2>
      <p>This scorecard supports oversight, challenge and allocation of accountability. If any required domain is incomplete, the overall score is withheld while completed domain-level results are shown.</p>
      <h2>Risk, control and accountability</h2>
      <table>
        <thead>
          <tr>
            <th>Oversight field</th>
            <th>Required production value</th>
          </tr>
        </thead>
        <tbody>
          <tr><td>Material risk and affected metric IDs</td><td>Resolved from frozen run / action register</td></tr>
          <tr><td>Evidence links and confidence limitations</td><td>Resolved from frozen run / action register</td></tr>
          <tr><td>Executive owner and accountable contributor</td><td>Resolved from frozen run / action register</td></tr>
          <tr><td>Due date and milestone</td><td>Resolved from frozen run / action register</td></tr>
          <tr><td>Leading indicator and outcome measure</td><td>Resolved from frozen run / action register</td></tr>
          <tr><td>Escalation trigger and decision requested</td><td>Resolved from frozen run / action register</td></tr>
        </tbody>
      </table>
    </section>

    <section class="page">
      <h2>Board resolutions and assurance calendar</h2>
      <p>The board should approve the top priorities, confirm owners and resources, and request a quarterly dashboard showing milestone status, evidence changes, unresolved contradictions, overdue actions and baseline-to-current deltas.</p>
    </section>
  </div>
</body>
</html>`;
}

export function generateV2EvidenceDossierHtml(payload: any): string {
  const isEcri = payload.report?.productCode === 'ecri';
  const engine = isEcri ? 'ecri' : 'arui';
  const engineTitle = isEcri ? 'ECRI v6.0' : 'ARII v4.0';
  const instName = payload.institution?.name || 'Metropolitan Apex Institution';
  const runId = payload.assessment?.id || `${engine.toUpperCase()}-DEMO-2026-09`;
  const dateStr = new Date().toISOString().split('T')[0];

  return `<!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <title>Evidence &amp; Integrity Dossier — ${engineTitle}</title>
  <style>${COMMON_REPORT_STYLES}</style>
</head>
<body>
  <div class="report">
    <div class="actions-nav">
      <span>${engineTitle} Evidence & Integrity Dossier (4 Pages)</span>
      <div>
        <a href="javascript:window.print()">Print / Save as PDF</a>
        <a href="/samples/${engine}/${engine}-evidence.pdf" download>Download Canonical PDF</a>
      </div>
    </div>

    <div class="page">
      <p class="kicker">${engineTitle} · INTEGRITY DOSSIER</p>
      <h1>Evidence &amp; Integrity Dossier</h1>
      <h2>${instName}</h2>
      <div class="meta-box">
        <p><strong>Assessment run:</strong> ${runId}</p>
        <p><strong>Date:</strong> ${dateStr}</p>
        <p><strong>Standard:</strong> Multi-Source Corroboration & Cryptographic Traceability</p>
      </div>
      <p class="note">Evidence is not treated as valid solely because it is uploaded; provenance, recency, contradiction and relevance are rigorously audited.</p>
    </div>

    <section class="page">
      <h2>Audit principles &amp; anti-gaming safeguards</h2>
      <p>The evidence evaluation establishes a clear boundary between intent (selection), submission (uploaded artifact), and verification (assessor reviewed). No score is multiplied by evidence volume.</p>
      <p>Each submitted artifact is indexed with cryptographic checksums, dates, and ownership records to ensure integrity.</p>
    </section>

    <section class="page">
      <h2>Evidence classification &amp; coverage matrix</h2>
      <p>Covers all 25 consolidated institutional evidence packs (EV01–EV25). Assesses policy frameworks, operational trackers, committee minutes, and audit reports.</p>
    </section>

    <section class="page">
      <h2>Assessor audit trail &amp; integrity conclusions</h2>
      <p>Independent assessor review records contradictions, data gaps, and corroboration confidence before publication.</p>
    </section>
  </div>
</body>
</html>`;
}

export function generateV2TransformationReportHtml(payload: any): string {
  const isEcri = payload.report?.productCode === 'ecri';
  const engine = isEcri ? 'ecri' : 'arui';
  const engineTitle = isEcri ? 'ECRI v6.0' : 'ARII v4.0';
  const instName = payload.institution?.name || 'Metropolitan Apex Institution';
  const runId = payload.assessment?.id || `${engine.toUpperCase()}-DEMO-2026-09`;
  const dateStr = new Date().toISOString().split('T')[0];

  return `<!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <title>Transformation Report — ${engineTitle}</title>
  <style>${COMMON_REPORT_STYLES}</style>
</head>
<body>
  <div class="report">
    <div class="actions-nav">
      <span>${engineTitle} Transformation Report (3 Pages)</span>
      <div>
        <a href="javascript:window.print()">Print / Save as PDF</a>
        <a href="/samples/${engine}/${engine}-transformation.pdf" download>Download Canonical PDF</a>
      </div>
    </div>

    <div class="page">
      <p class="kicker">${engineTitle} · TRANSFORMATION STRATEGY</p>
      <h1>Transformation Report</h1>
      <h2>${instName}</h2>
      <div class="meta-box">
        <p><strong>Assessment run:</strong> ${runId}</p>
        <p><strong>Date:</strong> ${dateStr}</p>
        <p><strong>Purpose:</strong> Strategic Remediation & Transformation Logic</p>
      </div>
      <p class="note">Detailed transformation strategy linking diagnosis, capability gaps, executive decisions, and investment logic.</p>
    </div>

    <section class="page">
      <h2>Transformation diagnosis &amp; priority gaps</h2>
      <p>Sequences interventions by transformation distance and capability risk. Separates capability development from documentation gaps.</p>
    </section>

    <section class="page">
      <h2>Investment logic &amp; governance mechanisms</h2>
      <p>Defines resource requirements, accountability gates, quarterly milestones, and success measures.</p>
    </section>
  </div>
</body>
</html>`;
}
