export function generateAruiPublicProfileHtml(payload: any): string {
  const isPartial = payload.report?.isPartial ?? (payload.domains?.length < 11);
  const isProvisional = Boolean(payload.report?.isProvisional);
  const safeguardSummary = payload.safeguardGates || null;
  const criticalGateFail = Boolean(safeguardSummary?.anyCriticalFailure);
  const unqualifiedBlocked = Boolean(safeguardSummary?.blocksUnqualifiedReadinessClaim);
  const shouldWithhold = isPartial || isProvisional || criticalGateFail;

  const institutionName = payload.institution?.name || 'Institutional Assessment';
  const subtitle = payload.institution?.type || 'Higher Education Institution';
  const rawScore = payload.overall?.domainScore ?? payload.executiveSummary?.overallScore ?? null;
  const score = shouldWithhold ? null : (typeof rawScore === 'number' ? rawScore : null);
  const scoreStr = score !== null && score !== undefined ? score.toFixed(1) : 'WITHHELD';
  const level = criticalGateFail
    ? 'Withheld · Critical Safeguard Remediation Required'
    : isProvisional
      ? 'Provisional · Under Integrity / Contradiction Review'
      : isPartial
        ? 'Preliminary / Partial Evaluation'
        : score !== null
          ? (payload.overall?.currentMaturity >= 4 ? 'Level 4 · Integrated & Scaling' : `Level ${payload.overall?.currentMaturity ?? 3} · Structured Baseline`)
          : 'Preliminary Evaluation (Overall Score Withheld)';
  const version = payload.report?.methodologyVersion || 'ARII methodology · version-pinned';
  const cycle = payload.assessment?.cycle || '2026 Assessment Cycle';
  const domains = payload.domains || [];
  const disclosures = Array.isArray(safeguardSummary?.disclosures) ? safeguardSummary.disclosures : [];

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>ARII Institutional Profile — ${institutionName}</title>
  <meta name="description" content="Institutional AI Resilience Index (ARII) Institutional Profile for ${institutionName}.">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Playfair+Display:ital,wght@0,600;0,700;1,600&display=swap" rel="stylesheet">
  <style>
    :root {
      --bg: #071b31;
      --card: #0f2744;
      --border: #203c5d;
      --teal: #397f79;
      --teal-light: #4aa39b;
      --accent: #e87524;
      --danger: #e11d48;
      --text: #faf8f3;
      --muted: #94a3b8;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'DM Sans', -apple-system, sans-serif;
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
      background: linear-gradient(135deg, #0b223d, #153152);
      border: 1px solid var(--border);
      border-radius: 20px;
      padding: 40px;
    }
    h1 {
      font-family: 'Playfair Display', Georgia, serif;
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
      font-size: 60px;
      font-weight: 800;
      color: ${shouldWithhold ? 'var(--accent)' : 'var(--teal-light)'};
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
    .card.disclosure {
      border-color: var(--danger);
      background: rgba(225, 29, 72, 0.08);
    }
    .card h2 { font-size: 20px; font-weight: 700; margin-bottom: 8px; }
    .domain-list { display: flex; flex-direction: column; gap: 14px; margin-top: 20px; }
    .domain-row {
      display: grid;
      grid-template-columns: 3.5rem 1fr 140px 80px;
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
      <span class="badge">ARII · Institutional AI Resilience Profile</span>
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
          <strong>${domains.filter((d: any) => d.assessed !== false).length || domains.length} Domains · 143 Metrics</strong>
        </div>
        <div class="meta-item">
          <span>Integrity Verification</span>
          <strong>${isProvisional ? 'Hold / Review Conditions Active' : 'Deterministic Score Run'}</strong>
        </div>
        <div class="meta-item">
          <span>Readiness Qualification</span>
          <strong>${unqualifiedBlocked ? 'Unqualified Claim Blocked Pending Safeguards' : 'Safeguard Gates Verified'}</strong>
        </div>
      </div>
    </section>

    ${disclosures.length > 0 ? `
    <section class="card disclosure">
      <h2>Critical Safeguard Disclosures (Non-Compensable)</h2>
      <p style="color:#fda4af;font-size:13px;margin-bottom:12px">
        High capability scores in other domains cannot offset critical safeguard gate failures or unverified safeguard requirements.
      </p>
      <ul style="padding-left:18px;font-size:13px;display:flex;flex-direction:column;gap:8px;">
        ${disclosures.map((d: any) => `<li><strong>${d.gateId} — ${d.safeguardName} [${d.result}]:</strong> ${d.message} <em>(${d.treatment})</em></li>`).join('')}
      </ul>
    </section>` : ''}

    <section class="card">
      <h2>11-Dimension Institutional AI Resilience Profile</h2>
      <p style="color:var(--muted);font-size:13px">Calibrated domain scores reflecting strategic, educational, faculty, research and institutional resilience.</p>

      <div class="domain-list">
        ${domains.map((d: any) => {
          const s = d.domainScore ?? d.score ?? null;
          const pct = s !== null && s !== undefined && Number.isFinite(Number(s)) ? Number(s) : null;
          return `
          <div class="domain-row">
            <strong style="color:var(--teal-light)">${d.code}</strong>
            <span>${d.name}</span>
            <div class="bar-bg"><div class="bar-fill" style="width:${pct !== null ? Math.max(0, Math.min(100, pct)) : 0}%"></div></div>
            <strong style="text-align:right">${pct !== null ? pct.toFixed(1) + '%' : 'Not Assessed'}</strong>
          </div>
          `;
        }).join('')}
      </div>
    </section>

    <section class="card">
      <h2>Institutional Intelligence & Transformation</h2>
      <p style="color:var(--muted);font-size:13px;line-height:1.7">
        This public institutional profile is generated directly from the canonical ARII deterministic scoring engine.
        Private institutional evidence and internal assessor adjudication notes remain confidential within the institutional workspace.
      </p>
    </section>

    <footer>
      ARII · Institutional AI Resilience Index · Independent Institutional Intelligence · Not a Commercial Certification
    </footer>
  </div>
</body>
</html>`;
}
