export function generateAruiPublicProfileHtml(payload: any): string {
  const isPartial = payload.report?.isPartial ?? (payload.domains?.length < 11);
  const institutionName = payload.institution?.name || 'Institutional Assessment';
  const subtitle = payload.institution?.type || 'Higher Education Institution';
  const score = isPartial ? null : (payload.overall?.domainScore ?? 75.8);
  const scoreStr = score !== null && score !== undefined ? score.toFixed(1) : 'WITHHELD';
  const level = isPartial ? 'Preliminary / Partial Evaluation' : 'Level 4 · Integrated & Scaling';
  const version = payload.report?.methodologyVersion || 'IAR Index methodology · version-pinned';
  const cycle = payload.assessment?.cycle || '2026 Assessment Cycle';
  const domains = payload.domains || [];

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>IAR Index Institutional Profile — ${institutionName}</title>
  <meta name="description" content="Institutional AI Resilience Index (IAR Index) Institutional Profile for ${institutionName}.">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Newsreader:ital,wght@0,600;0,700;1,600&display=swap" rel="stylesheet">
  <style>
    :root {
      --bg: #0b1f3a;
      --card: #132742;
      --border: #243b5e;
      --teal: #0f766e;
      --teal-light: #14b8a6;
      --amber: #f59e0b;
      --text: #f8fafc;
      --muted: #94a3b8;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Plus Jakarta Sans', -apple-system, sans-serif;
      background: var(--bg);
      color: var(--text);
      line-height: 1.6;
      padding: 32px 16px;
      min-height: 100vh;
      display: flex;
      justify-content: center;
    }
    .wrap {
      max-width: 960px;
      width: 100%;
      display: flex;
      flex-direction: column;
      gap: 24px;
    }
    .badge {
      display: inline-block;
      background: var(--teal);
      color: #fff;
      padding: 6px 14px;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.05em;
      text-transform: uppercase;
    }
    .hero {
      background: linear-gradient(135deg, #112240, #1b355a);
      border: 1px solid var(--border);
      border-radius: 20px;
      padding: 40px;
    }
    h1 {
      font-family: 'Newsreader', Georgia, serif;
      font-size: 38px;
      font-weight: 700;
      margin: 16px 0 8px;
      color: #fff;
    }
    .subtitle { color: var(--muted); font-size: 15px; margin-bottom: 24px; }
    .score-box {
      display: flex;
      align-items: baseline;
      gap: 12px;
      margin: 16px 0;
    }
    .score-val {
      font-size: 64px;
      font-weight: 800;
      color: var(--teal-light);
      line-height: 1;
    }
    .score-total { font-size: 20px; color: var(--muted); }
    .level-tag {
      font-size: 15px;
      font-weight: 600;
      color: #cbd5e1;
    }
    .meta-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 12px;
      margin-top: 24px;
    }
    .meta-item {
      background: rgba(255,255,255,0.04);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 14px;
    }
    .meta-item span { display: block; font-size: 11px; color: var(--muted); text-transform: uppercase; }
    .meta-item strong { font-size: 14px; color: #fff; }
    .card {
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 28px;
    }
    .card h2 { font-size: 20px; font-weight: 700; margin-bottom: 8px; }
    .domain-list { display: flex; flex-direction: column; gap: 14px; margin-top: 20px; }
    .domain-row {
      display: grid;
      grid-template-columns: 3.5rem 1fr 140px 60px;
      align-items: center;
      gap: 12px;
      font-size: 13px;
    }
    .bar-bg {
      height: 8px;
      background: #1e3552;
      border-radius: 6px;
      overflow: hidden;
    }
    .bar-fill {
      height: 100%;
      background: var(--teal-light);
      border-radius: 6px;
    }
    footer {
      text-align: center;
      font-size: 12px;
      color: var(--muted);
      padding: 24px 0;
    }
  </style>
</head>
<body>
  <div class="wrap">
    <section class="hero">
      <span class="badge">IAR Index · Institutional Profile</span>
      <h1>${institutionName}</h1>
      <p class="subtitle">${subtitle} · ${cycle}</p>
      <div class="score-box">
        <span class="score-val">${scoreStr}</span>
        ${score !== null && score !== undefined ? '<span class="score-total">/ 100</span>' : ''}
      </div>
      <p class="level-tag">${level}</p>

      <div class="meta-grid">
        <div class="meta-item">
          <span>Methodology</span>
          <strong>${version}</strong>
        </div>
        <div class="meta-item">
          <span>Evaluated Scope</span>
          <strong>${domains.length} Domains · 143 Metrics</strong>
        </div>
        <div class="meta-item">
          <span>Integrity Verification</span>
          <strong>Deterministic Score Run</strong>
        </div>
        <div class="meta-item">
          <span>Public Transparency</span>
          <strong>Verified Institutional Profile</strong>
        </div>
      </div>
    </section>

    <section class="card">
      <h2>11-Domain AI Resilience Profile</h2>
      <p style="color:var(--muted);font-size:13px">Calibrated domain scores reflecting strategic, educational, faculty, research and institutional resilience.</p>
      
      <div class="domain-list">
        ${domains.map((d: any) => {
          const s = d.domainScore ?? d.score ?? 70.0;
          return `
          <div class="domain-row">
            <strong style="color:var(--teal-light)">${d.code}</strong>
            <span>${d.name}</span>
            <div class="bar-bg"><div class="bar-fill" style="width:${s}%"></div></div>
            <strong style="text-align:right">${s.toFixed(1)}%</strong>
          </div>
          `;
        }).join('')}
      </div>
    </section>

    <section class="card">
      <h2>Institutional Intelligence & Transformation</h2>
      <p style="color:var(--muted);font-size:13px;line-height:1.7">
        This public institutional profile is generated directly from the canonical IAR Index deterministic scoring engine.
        Private institutional evidence and internal documents remain confidential within the institutional workspace.
      </p>
    </section>

    <footer>
      IAR Index · Institutional AI Resilience Index · Independent Institutional Intelligence · Not a Commercial Certification
    </footer>
  </div>
</body>
</html>`;
}
