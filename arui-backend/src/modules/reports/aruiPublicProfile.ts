const esc = (v: unknown): string =>
  String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));

function lookupProfileField(payload: any, fieldId: string): string | null {
  const groups = Array.isArray(payload?.institution?.profile) ? payload.institution.profile : [];
  for (const g of groups) {
    const fields = Array.isArray(g?.fields) ? g.fields : [];
    const match = fields.find((f: any) => f?.id === fieldId);
    if (match?.value && match.value !== 'Not provided') {
      return String(match.value);
    }
  }
  return null;
}

function humanizeToken(raw: string | null | undefined): string {
  if (!raw) return '';
  const map: Record<string, string> = {
    comprehensive: 'Comprehensive University',
    technical_stem: 'Technical / STEM Institution',
    medical_health: 'Medical / Health Sciences Institution',
    business_management: 'Business / Management Institution',
    liberal_arts: 'Liberal Arts Institution',
    specialist_other: 'Specialist Higher Education Institution',
    public_state: 'Public / State University',
    private_nonprofit: 'Private (Non-Profit) University',
    private_forprofit: 'Private (For-Profit) University',
    autonomous_deemed: 'Autonomous / Deemed University',
    corroborated: 'Corroborated (E2+ Verified)',
    preliminary: 'Preliminary (Pending E2+ Verification)',
    unverified: 'Unverified / Early Submission',
  };
  const key = String(raw).trim().toLowerCase();
  return map[key] || String(raw).replace(/_/g, ' ');
}

function deriveLevelLabel(params: {
  criticalGateFail: boolean;
  isProvisional: boolean;
  isPartial: boolean;
  score: number | null;
  rawCurrentMaturity: number | null;
}): string {
  const { criticalGateFail, isProvisional, isPartial, score, rawCurrentMaturity } = params;
  if (criticalGateFail) return 'Withheld · Critical Safeguard Remediation Required';
  if (isProvisional) return 'Provisional · Under Integrity / Contradiction Review';
  if (isPartial) return 'Preliminary / Partial Evaluation (Overall Score Withheld)';
  if (score === null) return 'Preliminary Evaluation (Overall Score Withheld)';

  const scoreTier =
    score >= 85
      ? 'Level 5 · Adaptive & Sector-Leading'
      : score >= 65
        ? 'Level 4 · Integrated & Scaling'
        : score >= 45
          ? 'Level 3 · Structured & Operational'
          : score >= 25
            ? 'Level 2 · Emerging Practice'
            : 'Level 1 · Foundational / Evidence-Bounded';

  if (rawCurrentMaturity !== null && rawCurrentMaturity >= 3.5 && score < 60) {
    return `${scoreTier} · Evidence-Bounded (Assessor Maturity L${Math.round(rawCurrentMaturity)} pending E2+ verification)`;
  }
  return scoreTier;
}

function formatFinding(item: any): { title: string; body: string } {
  if (item && typeof item === 'object') {
    const title = String(item.title || item.code || 'Observation').trim();
    const body = String(item.body || item.message || '').trim();
    return { title, body };
  }
  return { title: 'Observation', body: String(item ?? '').trim() };
}

export function generateAruiPublicProfileHtml(payload: any): string {
  const isPartial = payload.report?.isPartial ?? (payload.domains?.length < 11);
  const isProvisional = Boolean(payload.report?.isProvisional);
  const safeguardSummary = payload.safeguardGates || null;
  const criticalGateFail = Boolean(safeguardSummary?.anyCriticalFailure);
  const unqualifiedBlocked = Boolean(safeguardSummary?.blocksUnqualifiedReadinessClaim);
  const shouldWithhold = isPartial || isProvisional || criticalGateFail;

  const institutionName = payload.institution?.name || 'Institutional Assessment';
  const instType = humanizeToken(payload.institution?.type || lookupProfileField(payload, 'IP02')) || 'Higher Education Institution';
  const state = payload.institution?.state && payload.institution.state !== 'Not provided' ? payload.institution.state : null;
  const district = payload.institution?.district && payload.institution.district !== 'Not provided' ? payload.institution.district : null;
  const locationLabel = [district, state].filter(Boolean).join(', ');
  const subtitle = [instType, locationLabel].filter(Boolean).join(' · ');

  const rawScore = payload.overall?.domainScore ?? payload.executiveSummary?.overallScore ?? null;
  const score = shouldWithhold ? null : (typeof rawScore === 'number' ? rawScore : null);
  const scoreStr = score !== null && score !== undefined ? score.toFixed(1) : 'WITHHELD';

  const rawCurrentMaturity =
    typeof payload.overall?.currentMaturity === 'number' ? payload.overall.currentMaturity : null;
  const requiredMaturity =
    typeof payload.overall?.requiredMaturity === 'number' ? payload.overall.requiredMaturity : 3;

  const level = deriveLevelLabel({
    criticalGateFail,
    isProvisional,
    isPartial,
    score,
    rawCurrentMaturity,
  });

  const version = payload.report?.methodologyVersion || 'ARII methodology · version-pinned';
  const reportId = payload.report?.id || 'ARII-PROFILE';
  const generatedDate = payload.report?.generatedAt
    ? new Date(payload.report.generatedAt).toISOString().slice(0, 10)
    : new Date().toISOString().slice(0, 10);
  const cycle = payload.assessment?.cycle || '2026 Assessment Cycle';
  const assessmentStatus = payload.assessment?.status || 'ASSESSMENT';
  const domains: any[] = Array.isArray(payload.domains) ? payload.domains : [];
  const assessedCount = domains.filter((d: any) => d.assessed !== false).length || domains.length;
  const disclosures: any[] = Array.isArray(safeguardSummary?.disclosures) ? safeguardSummary.disclosures : [];
  const gates: any[] = Array.isArray(safeguardSummary?.gates) ? safeguardSummary.gates : [];

  const evSubmitted = Number(payload.evidence?.submittedCount ?? 0);
  const evVerified = Number(payload.evidence?.verifiedCount ?? 0);
  const evConfidenceRaw = payload.overall?.evidenceConfidence || payload.executiveSummary?.evidenceConfidence || 'preliminary';
  const evConfidenceLabel = humanizeToken(evConfidenceRaw);

  const strengths: Array<{ title: string; body: string }> = (Array.isArray(payload.strengths) ? payload.strengths : []).map(formatFinding);
  const vulnerabilities: Array<{ title: string; body: string }> = (Array.isArray(payload.vulnerabilities) ? payload.vulnerabilities : []).map(formatFinding);
  const continuityCycles: any[] = Array.isArray(payload.continuityReport?.cycles) ? payload.continuityReport.cycles : [];
  const p09Top90 = Array.isArray(payload.p09Snapshot?.roadmapByHorizon?.['90_DAY'])
    ? payload.p09Snapshot.roadmapByHorizon['90_DAY'].slice(0, 4)
    : [];

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>ARII Institutional Profile — ${esc(institutionName)}</title>
  <meta name="description" content="Institutional AI Resilience Index (ARII) Institutional Profile for ${esc(institutionName)}.">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Playfair+Display:ital,wght@0,600;0,700;1,600&display=swap" rel="stylesheet">
  <style>
    :root {
      --bg: #071b31;
      --card: #0f2744;
      --card-soft: #132f50;
      --border: #203c5d;
      --teal: #397f79;
      --teal-light: #4aa39b;
      --accent: #e87524;
      --amber: #f59e0b;
      --danger: #e11d48;
      --text: #faf8f3;
      --muted: #94a3b8;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif;
      background: radial-gradient(circle at top right, #102d4f 0%, var(--bg) 55%);
      color: var(--text);
      line-height: 1.6;
      padding: 32px 16px;
      min-height: 100vh;
      display: flex;
      justify-content: center;
    }
    .wrap {
      max-width: 1000px;
      width: 100%;
      display: flex;
      flex-direction: column;
      gap: 22px;
    }
    .top-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }
    .badge {
      display: inline-block;
      background: var(--teal);
      color: #fff;
      padding: 6px 14px;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.06em;
      text-transform: uppercase;
    }
    .pill {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 5px 12px;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      border: 1px solid var(--border);
      background: rgba(255,255,255,0.05);
      color: #e2e8f0;
    }
    .pill.warn { border-color: rgba(245, 158, 11, 0.5); background: rgba(245, 158, 11, 0.12); color: #fcd34d; }
    .pill.danger { border-color: rgba(225, 29, 72, 0.6); background: rgba(225, 29, 72, 0.16); color: #fda4af; }
    .pill.ok { border-color: rgba(74, 163, 155, 0.5); background: rgba(74, 163, 155, 0.16); color: #99f6e4; }
    .hero {
      background: linear-gradient(135deg, #0b223d, #153152);
      border: 1px solid var(--border);
      border-radius: 20px;
      padding: 36px;
      box-shadow: 0 20px 50px rgba(0, 0, 0, 0.25);
    }
    h1 {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: clamp(28px, 4vw, 38px);
      font-weight: 700;
      margin: 16px 0 6px;
      color: #fff;
      line-height: 1.15;
    }
    .subtitle { color: var(--muted); font-size: 15px; margin-bottom: 22px; }
    .score-row {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-end;
      justify-content: space-between;
      gap: 20px;
      padding: 20px;
      border-radius: 16px;
      background: rgba(7, 27, 49, 0.55);
      border: 1px solid var(--border);
    }
    .score-box {
      display: flex;
      align-items: baseline;
      gap: 10px;
    }
    .score-val {
      font-size: 56px;
      font-weight: 800;
      color: ${shouldWithhold ? 'var(--accent)' : 'var(--teal-light)'};
      line-height: 1;
      letter-spacing: -0.02em;
    }
    .score-total { font-size: 20px; color: var(--muted); }
    .level-tag {
      margin-top: 8px;
      font-size: 14px;
      font-weight: 600;
      color: #e2e8f0;
    }
    .evidence-mini {
      display: grid;
      grid-template-columns: repeat(3, minmax(95px, 1fr));
      gap: 10px;
      min-width: 280px;
    }
    .ev-stat {
      background: rgba(255,255,255,0.03);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 10px 12px;
    }
    .ev-stat span { display: block; font-size: 10px; text-transform: uppercase; letter-spacing: 0.06em; color: var(--muted); }
    .ev-stat strong { display: block; margin-top: 2px; font-size: 14px; color: #fff; }
    .meta-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(185px, 1fr));
      gap: 12px;
      margin-top: 20px;
    }
    .meta-item {
      background: rgba(255,255,255,0.04);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 12px 14px;
    }
    .meta-item span { display: block; font-size: 10px; color: var(--muted); text-transform: uppercase; letter-spacing: 0.06em; }
    .meta-item strong { display: block; margin-top: 3px; font-size: 13px; color: #fff; }
    .card {
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 26px 28px;
    }
    .card.disclosure {
      border-color: var(--danger);
      background: rgba(225, 29, 72, 0.08);
    }
    .card h2 { font-size: 19px; font-weight: 700; margin-bottom: 6px; color: #fff; }
    .lead-muted { color: var(--muted); font-size: 13px; }
    .gate-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
      gap: 10px;
      margin-top: 14px;
    }
    .gate-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 10px 12px;
      border-radius: 10px;
      border: 1px solid var(--border);
      background: rgba(7, 27, 49, 0.45);
      font-size: 12.5px;
    }
    .domain-list { display: flex; flex-direction: column; gap: 12px; margin-top: 18px; }
    .domain-row {
      display: grid;
      grid-template-columns: 3.2rem minmax(180px, 1fr) 110px 150px 72px;
      align-items: center;
      gap: 12px;
      font-size: 13px;
      padding: 8px 10px;
      border-radius: 10px;
      background: rgba(255,255,255,0.02);
      border: 1px solid rgba(32, 60, 93, 0.6);
    }
    .domain-meta {
      font-size: 11px;
      color: var(--muted);
      text-align: right;
      white-space: nowrap;
    }
    .bar-bg {
      height: 8px;
      background: #1e3552;
      border-radius: 6px;
      overflow: hidden;
    }
    .bar-fill {
      height: 100%;
      background: linear-gradient(90deg, var(--teal), var(--teal-light));
      border-radius: 6px;
    }
    .two-col {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 18px;
    }
    .finding-list {
      margin-top: 14px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .finding-item {
      padding: 12px 14px;
      border-radius: 10px;
      border: 1px solid var(--border);
      background: rgba(255,255,255,0.03);
      font-size: 13px;
    }
    .finding-item strong { display: block; color: #fff; margin-bottom: 3px; }
    .finding-item p { color: #cbd5e1; font-size: 12.5px; line-height: 1.5; }
    .cycle-pills { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
    footer {
      text-align: center;
      font-size: 12px;
      color: var(--muted);
      padding: 18px 0 8px;
    }
    @media (max-width: 760px) {
      .domain-row { grid-template-columns: 3rem 1fr 72px; }
      .domain-meta, .bar-bg { display: none; }
    }
    @media print {
      body { background: #fff; color: #0f172a; padding: 12px; }
      .hero, .card { background: #fff; color: #0f172a; border-color: #cbd5e1; box-shadow: none; }
      h1, h2, .meta-item strong, .finding-item strong { color: #0f172a; }
      .subtitle, .lead-muted, .meta-item span, .finding-item p { color: #475569; }
      .score-row { background: #f8fafc; border-color: #cbd5e1; }
    }
  </style>
</head>
<body>
  <div class="wrap">
    <section class="hero">
      <div class="top-row">
        <span class="badge">ARII · Institutional AI Resilience Profile</span>
        <span class="pill ${criticalGateFail ? 'danger' : unqualifiedBlocked ? 'warn' : 'ok'}">
          ${criticalGateFail ? 'Critical Safeguard Fail' : unqualifiedBlocked ? 'Unqualified Claim Blocked · Pending Safeguards' : 'Safeguard Gates Verified'}
        </span>
      </div>
      <h1>${esc(institutionName)}</h1>
      <p class="subtitle">${esc(subtitle)} · ${esc(cycle)}</p>

      <div class="score-row">
        <div>
          <div class="score-box">
            <span class="score-val">${esc(scoreStr)}</span>
            ${score !== null && score !== undefined ? '<span class="score-total">/ 100</span>' : ''}
          </div>
          <p class="level-tag">${esc(level)}</p>
        </div>
        <div class="evidence-mini">
          <div class="ev-stat">
            <span>Assessor Maturity</span>
            <strong>${rawCurrentMaturity !== null ? `Level ${rawCurrentMaturity} / 5` : 'Pending'}</strong>
          </div>
          <div class="ev-stat">
            <span>Target Maturity</span>
            <strong>Level ${requiredMaturity} / 5</strong>
          </div>
          <div class="ev-stat">
            <span>Evidence Items</span>
            <strong>${evSubmitted} submitted · ${evVerified} verified</strong>
          </div>
        </div>
      </div>

      <div class="meta-grid">
        <div class="meta-item">
          <span>Methodology & Report ID</span>
          <strong>${esc(version)} · ${esc(reportId)}</strong>
        </div>
        <div class="meta-item">
          <span>Evaluated Scope</span>
          <strong>${assessedCount} of 11 Domains · 143 Metrics</strong>
        </div>
        <div class="meta-item">
          <span>Evidence Confidence</span>
          <strong>${esc(evConfidenceLabel)}</strong>
        </div>
        <div class="meta-item">
          <span>Status & Generated</span>
          <strong>${esc(assessmentStatus)} · ${esc(generatedDate)}</strong>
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
        ${disclosures.map((d: any) => `<li><strong>${esc(d.gateId)} — ${esc(d.safeguardName)} [${esc(d.result)}]:</strong> ${esc(d.message)} <em>(${esc(d.treatment)})</em></li>`).join('')}
      </ul>
      ${gates.length > 0 ? `
      <div class="gate-grid">
        ${gates.map((g: any) => `
          <div class="gate-item">
            <span><strong>${esc(g.gateId)}</strong> · ${esc(g.safeguardName)}</span>
            <span class="pill ${g.result === 'PASS' ? 'ok' : g.result === 'FAIL' ? 'danger' : 'warn'}">${esc(g.result)}</span>
          </div>
        `).join('')}
      </div>` : ''}
    </section>` : gates.length > 0 ? `
    <section class="card">
      <h2>Non-Compensable Safeguard Gates (GATE-01..GATE-06)</h2>
      <p class="lead-muted">All critical safeguard requirements verified.</p>
      <div class="gate-grid">
        ${gates.map((g: any) => `
          <div class="gate-item">
            <span><strong>${esc(g.gateId)}</strong> · ${esc(g.safeguardName)}</span>
            <span class="pill ok">${esc(g.result)}</span>
          </div>
        `).join('')}
      </div>
    </section>` : ''}

    <section class="card">
      <h2>11-Dimension Institutional AI Resilience Profile</h2>
      <p class="lead-muted">Calibrated domain scores reflecting strategic, educational, faculty, research and institutional resilience. Evidence confidence bounds permissible claims separately from capability scoring.</p>

      <div class="domain-list">
        ${domains.map((d: any) => {
          const s = d.domainScore ?? d.score ?? null;
          const pct = s !== null && s !== undefined && Number.isFinite(Number(s)) ? Number(s) : null;
          const curM = d.currentMaturity !== null && d.currentMaturity !== undefined ? `L${d.currentMaturity}` : '—';
          const reqM = d.requiredMaturity !== null && d.requiredMaturity !== undefined ? `Req L${d.requiredMaturity}` : '';
          return `
          <div class="domain-row">
            <strong style="color:var(--teal-light)">${esc(d.code)}</strong>
            <span>${esc(d.name)}</span>
            <span class="domain-meta">${esc(curM)}${reqM ? ` / ${esc(reqM)}` : ''}</span>
            <div class="bar-bg"><div class="bar-fill" style="width:${pct !== null ? Math.max(0, Math.min(100, pct)) : 0}%"></div></div>
            <strong style="text-align:right">${pct !== null ? pct.toFixed(1) + '%' : 'Not Assessed'}</strong>
          </div>
          `;
        }).join('')}
      </div>
    </section>

    ${(strengths.length > 0 || vulnerabilities.length > 0) ? `
    <div class="two-col">
      <section class="card">
        <h2>Verified Strengths</h2>
        <p class="lead-muted">Highest-performing capability domains observed in this evaluation.</p>
        <div class="finding-list">
          ${strengths.length > 0
            ? strengths.map((s) => `<div class="finding-item"><strong>${esc(s.title)}</strong><p>${esc(s.body)}</p></div>`).join('')
            : '<div class="finding-item"><p>Strength observations are populated once domain evaluation completes.</p></div>'}
        </div>
      </section>
      <section class="card">
        <h2>Priority Focus Areas</h2>
        <p class="lead-muted">Domains requiring evidence corroboration or targeted maturity lift.</p>
        <div class="finding-list">
          ${vulnerabilities.length > 0
            ? vulnerabilities.map((v) => `<div class="finding-item"><strong>${esc(v.title)}</strong><p>${esc(v.body)}</p></div>`).join('')
            : '<div class="finding-item"><p>No domain-level vulnerability lag identified in current evaluated scope.</p></div>'}
        </div>
      </section>
    </div>` : ''}

    <section class="card">
      <h2>Institutional Intelligence, Continuity & Transformation</h2>
      <p class="lead-muted" style="line-height:1.7">
        This public institutional profile is generated directly from the canonical ARII deterministic scoring engine (${esc(payload.report?.scoreRunId || 'score-run')}).
        Private institutional evidence files and internal assessor adjudication notes remain confidential within the institutional workspace.
      </p>
      ${continuityCycles.length > 0 ? `
      <div class="cycle-pills">
        ${continuityCycles.map((c: any) => `<span class="pill ${c.status === 'COMPLETED' ? 'ok' : ''}">#${esc(c.cycle_number)} ${esc(c.cycle_type)} · ${esc(c.status)}</span>`).join('')}
      </div>` : ''}
      ${p09Top90.length > 0 ? `
      <div class="finding-list" style="margin-top:16px">
        ${p09Top90.map((it: any) => `<div class="finding-item"><strong>${esc(it.metricCode || it.metric_code)} · ${esc(it.title)} [${esc(it.actionStatus || it.action_status || 'PLANNED')}]</strong><p>Planned 90-day priority · Proof required before re-scoring: ${esc(it.requiredEvidenceOfChange || it.required_evidence_of_change || 'Verified operational record')}</p></div>`).join('')}
      </div>` : ''}
    </section>

    <footer>
      ARII · Institutional AI Resilience Index · Independent Institutional Intelligence · Generated ${esc(generatedDate)} · Not a Commercial Certification or Ranking
    </footer>
  </div>
</body>
</html>`;
}
