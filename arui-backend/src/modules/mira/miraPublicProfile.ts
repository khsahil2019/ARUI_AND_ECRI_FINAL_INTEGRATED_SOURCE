export interface MiraPublicProfilePayload {
  institution: {
    id: string;
    name: string;
    institutionCode: string;
    institutionType: string;
    location: string;
    website?: string | null;
  };
  cycle: {
    id: string;
    cycleCode: string;
    cycleTitle: string;
    quarterStage: string;
    closedAt: string;
    snapshotHash: string;
  };
  overallSummary: {
    averageScore: number | null;
    enginesCount: number;
    evidenceCoveragePct: number;
    responseCompletionPct: number;
    confidenceLabel: string;
  };
  engineCards: Array<{
    engineCode: string;
    engineName: string;
    score: number | null;
    maturityBand: string;
    meaning: string;
    assessedDate: string;
    evidenceCoveragePct: number;
    confidenceLabel: string;
  }>;
  stakeholderInterpretations: {
    students: string;
    parents: string;
    employers: string;
    leadership: string;
    facultyAndStaff: string;
    otherStakeholders: string;
  };
  strengths: Array<{ engine: string; area: string; evidenceCount: number }>;
  improvementPriorities: Array<{ engine: string; priority: string; statusNote: string }>;
  quarterlyTimeline: Array<{ quarterStage: string; cycleCode: string; averageScore: number | null; date: string; summary: string }>;
  limitations: string[];
  methodologyNote: string;
  publishedAt: string;
  publicSlug: string;
  embedUrl: string;
}

function esc(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function renderMiraPublicProfileHtml(payload: MiraPublicProfilePayload): string {
  const engineCardsHtml = payload.engineCards
    .map(
      (e) => `
      <article class="card engine-card">
        <div class="engine-top">
          <span class="badge">${esc(e.engineCode)}</span>
          <span class="band">${esc(e.maturityBand)}</span>
        </div>
        <h3>${esc(e.engineName)}</h3>
        <div class="score-row">
          <div class="score-num">${e.score !== null ? `${e.score.toFixed(1)}<span class="out-of">/100</span>` : 'Pending Baseline'}</div>
          <div class="meta-pills">
            <span>Evidence Coverage: ${e.evidenceCoveragePct.toFixed(0)}%</span>
            <span>Confidence: ${esc(e.confidenceLabel)}</span>
          </div>
        </div>
        <p class="meaning">${esc(e.meaning)}</p>
        <p class="assessed-date">Assessed on ${esc(new Date(e.assessedDate).toLocaleDateString('en-GB', { year: 'numeric', month: 'short', day: 'numeric' }))}</p>
      </article>`
    )
    .join('\n');

  const strengthsHtml = payload.strengths.length > 0
    ? payload.strengths.map((s) => `<li><strong>${esc(s.engine)}:</strong> ${esc(s.area)} <span class="ev-tag">${s.evidenceCount} verified evidence link(s)</span></li>`).join('')
    : '<li>Baseline evidence ingestion recorded; strengths expand as verified departmental artifacts reach corroboration threshold.</li>';

  const prioritiesHtml = payload.improvementPriorities.length > 0
    ? payload.improvementPriorities.map((p) => `<li><strong>${esc(p.engine)}:</strong> ${esc(p.priority)} <span class="plan-tag">${esc(p.statusNote)}</span></li>`).join('')
    : '<li>Maintain quarterly monitoring and resolve any disclosed missing-information items.</li>';

  const timelineHtml = payload.quarterlyTimeline
    .map(
      (q) => `
      <div class="timeline-item">
        <div class="q-badge">${esc(q.quarterStage.replace(/_/g, ' '))}</div>
        <div class="q-body">
          <div class="q-head"><strong>${esc(q.cycleCode)}</strong> · <span>${q.averageScore !== null ? `${q.averageScore.toFixed(1)} / 100` : 'Captured'}</span> · <time>${esc(new Date(q.date).toLocaleDateString('en-GB'))}</time></div>
          <p>${esc(q.summary)}</p>
        </div>
      </div>`
    )
    .join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${esc(payload.institution.name)} — MIRA Verified Institutional Profile</title>
<style>
  :root {
    --bg: #f8fafc;
    --surface: #ffffff;
    --ink: #0f172a;
    --muted: #475569;
    --border: #e2e8f0;
    --accent: #0f4c5c;
    --accent-soft: #ecfeff;
    --gold: #9a6b2f;
  }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, sans-serif;
    background: var(--bg);
    color: var(--ink);
    line-height: 1.6;
  }
  .container { max-width: 1120px; margin: 0 auto; padding: 28px 20px 64px; }
  .hero {
    background: var(--surface);
    border: 1px solid var(--border);
    border-top: 5px solid var(--accent);
    border-radius: 16px;
    padding: 36px;
    box-shadow: 0 8px 30px rgba(15, 23, 42, 0.04);
  }
  .kicker {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--accent);
    background: var(--accent-soft);
    padding: 5px 12px;
    border-radius: 999px;
  }
  h1 {
    font-family: Georgia, "Times New Roman", serif;
    font-size: clamp(1.8rem, 3vw, 2.5rem);
    margin: 14px 0 8px;
    line-height: 1.15;
  }
  .sub { color: var(--muted); max-width: 780px; margin: 0 0 22px; font-size: 15px; }
  .meta-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
    gap: 14px;
    padding-top: 18px;
    border-top: 1px solid var(--border);
  }
  .meta-item label { display: block; font-size: 11px; text-transform: uppercase; letter-spacing: 0.06em; color: var(--muted); }
  .meta-item span { font-weight: 700; font-size: 15px; }
  section { margin-top: 32px; }
  section h2 {
    font-family: Georgia, "Times New Roman", serif;
    font-size: 1.35rem;
    margin: 0 0 14px;
  }
  .grid-2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 18px; }
  .grid-3 { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 16px; }
  .card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 14px;
    padding: 22px;
  }
  .engine-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
  .badge { background: var(--ink); color: #fff; font-size: 11px; font-weight: 700; padding: 3px 9px; border-radius: 6px; letter-spacing: 0.05em; }
  .band { font-size: 12px; font-weight: 600; color: var(--accent); }
  .engine-card h3 { margin: 0 0 10px; font-size: 17px; }
  .score-row { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; flex-wrap: wrap; }
  .score-num { font-size: 28px; font-weight: 800; color: var(--ink); }
  .out-of { font-size: 14px; font-weight: 500; color: var(--muted); }
  .meta-pills { display: flex; gap: 10px; font-size: 12px; color: var(--muted); flex-wrap: wrap; }
  .meaning { font-size: 14px; color: var(--muted); margin: 12px 0 8px; }
  .assessed-date { font-size: 12px; color: var(--muted); margin: 0; }
  .aud-card h4 { margin: 0 0 8px; font-size: 15px; color: var(--accent); }
  .aud-card p { margin: 0; font-size: 14px; color: var(--muted); }
  ul.clean { margin: 0; padding-left: 18px; }
  ul.clean li { margin-bottom: 10px; font-size: 14px; }
  .ev-tag, .plan-tag {
    display: inline-block; font-size: 11px; padding: 2px 8px; border-radius: 999px;
    background: #f1f5f9; color: #334155; margin-left: 6px;
  }
  .timeline-item { display: flex; gap: 14px; align-items: flex-start; padding: 12px 0; border-bottom: 1px solid var(--border); }
  .timeline-item:last-child { border-bottom: 0; }
  .q-badge { min-width: 140px; font-size: 11px; font-weight: 700; text-transform: uppercase; color: var(--accent); }
  .q-body p { margin: 4px 0 0; font-size: 13.5px; color: var(--muted); }
  footer { margin-top: 38px; padding-top: 20px; border-top: 1px solid var(--border); font-size: 12.5px; color: var(--muted); }
  @media (max-width: 640px) { .hero { padding: 22px; } .timeline-item { flex-direction: column; } }
</style>
</head>
<body>
  <main class="container">
    <header class="hero">
      <div class="kicker">MIRA · Approved Institutional Transformation Profile</div>
      <h1>${esc(payload.institution.name)}</h1>
      <p class="sub">
        Independent evidence-backed assessment published under MIRA institutional governance (${esc(payload.institution.institutionCode)} · ${esc(payload.institution.institutionType)} · ${esc(payload.institution.location)}).
        MIRA measures capability maturity, operational implementation, and verified evidence coverage across approved institutional engines.
      </p>
      <div class="meta-grid">
        <div class="meta-item"><label>Assessment Cycle</label><span>${esc(payload.cycle.cycleCode)} (${esc(payload.cycle.quarterStage.replace(/_/g, ' '))})</span></div>
        <div class="meta-item"><label>Overall Readiness Composite</label><span>${payload.overallSummary.averageScore !== null ? `${payload.overallSummary.averageScore.toFixed(1)} / 100` : 'Recorded'}</span></div>
        <div class="meta-item"><label>Response Completion</label><span>${payload.overallSummary.responseCompletionPct.toFixed(0)}%</span></div>
        <div class="meta-item"><label>Verified Evidence Coverage</label><span>${payload.overallSummary.evidenceCoveragePct.toFixed(0)}% (${esc(payload.overallSummary.confidenceLabel)})</span></div>
      </div>
    </header>

    <section>
      <h2>Selected MIRA Engine Results</h2>
      <div class="grid-3">${engineCardsHtml}</div>
    </section>

    <section>
      <h2>What This Means for Stakeholders</h2>
      <div class="grid-3">
        <div class="card aud-card"><h4>Students</h4><p>${esc(payload.stakeholderInterpretations.students)}</p></div>
        <div class="card aud-card"><h4>Parents &amp; Families</h4><p>${esc(payload.stakeholderInterpretations.parents)}</p></div>
        <div class="card aud-card"><h4>Employers &amp; Recruiters</h4><p>${esc(payload.stakeholderInterpretations.employers)}</p></div>
        <div class="card aud-card"><h4>Academic Leadership</h4><p>${esc(payload.stakeholderInterpretations.leadership)}</p></div>
        <div class="card aud-card"><h4>Faculty &amp; Staff</h4><p>${esc(payload.stakeholderInterpretations.facultyAndStaff)}</p></div>
        <div class="card aud-card"><h4>Community &amp; Partners</h4><p>${esc(payload.stakeholderInterpretations.otherStakeholders)}</p></div>
      </div>
    </section>

    <section class="grid-2">
      <div class="card">
        <h2>Evidence-Supported Strengths</h2>
        <ul class="clean">${strengthsHtml}</ul>
      </div>
      <div class="card">
        <h2>Improvement Priorities (Planned Direction vs Verified State)</h2>
        <ul class="clean">${prioritiesHtml}</ul>
      </div>
    </section>

    <section class="card">
      <h2>Quarterly Progress &amp; Comparability Timeline</h2>
      ${timelineHtml}
    </section>

    <footer>
      <p><strong>Methodology &amp; Limitations:</strong> ${esc(payload.methodologyNote)} ${payload.limitations.map(esc).join(' ')}</p>
      <p><strong>Publication Governance:</strong> Approved for public release by Authorised Institutional Representative on ${esc(new Date(payload.publishedAt).toUTCString())}. Snapshot hash: <code>${esc(payload.cycle.snapshotHash.slice(0, 16))}</code>. Private departmental documents and personal contact details are never disclosed publicly.</p>
    </footer>
  </main>
</body>
</html>`;
}
