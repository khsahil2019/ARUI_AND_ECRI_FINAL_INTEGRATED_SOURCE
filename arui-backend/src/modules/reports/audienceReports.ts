import PDFDocument from 'pdfkit';

export type AudienceKey = 'parents' | 'students' | 'employers';

const AUDIENCES: Record<AudienceKey, { title: string; subtitle: string; questions: string[]; lens: string; actions: string[] }> = {
  parents: {
    title: 'Parent Perspective Report',
    subtitle: 'What the institution’s current capabilities mean for families',
    questions: ['What is the institution currently doing well?', 'Which capability gaps may affect the student experience?', 'What improvements are planned, and how will progress be demonstrated?'],
    lens: 'Interpret the findings through learning quality, responsible use of AI, student support, capability development, safety and future opportunities. Do not interpret the index as a guarantee of an individual student’s outcome or admission prospects.',
    actions: ['Review the institution’s published strengths and clearly stated improvement priorities.', 'Look for dated progress updates and evidence of completed changes.', 'Ask the institution how planned changes will be experienced by students and families.'],
  },
  students: {
    title: 'Student Perspective Report',
    subtitle: 'What the findings mean for learning, skills and future readiness',
    questions: ['What opportunities are available to students today?', 'Which skills and learning experiences are being strengthened?', 'How can students participate in the transformation?'],
    lens: 'Interpret the findings through practical learning, AI literacy, critical thinking, responsible decision-making, projects, research exposure, career preparation and student agency. Clearly separate opportunities already operating from planned initiatives.',
    actions: ['Identify current programmes and practical opportunities available to you.', 'Participate in relevant feedback, skills-baseline and improvement activities.', 'Review future updates for demonstrated outcomes rather than announcements alone.'],
  },
  employers: {
    title: 'Employer Perspective Report',
    subtitle: 'What institutional capabilities may mean for future talent and collaboration',
    questions: ['Which capabilities is the institution developing?', 'What evidence exists of practical learning and student outcomes?', 'Where could employers collaborate on projects, internships or curriculum?'],
    lens: 'Interpret the findings through applied AI capability, critical thinking, adaptability, responsible judgement, practical learning, industry engagement and work-readiness initiatives. An institutional index is not proof that every graduate possesses a particular skill; programme-level and student-outcome evidence should support talent claims.',
    actions: ['Review demonstrated outcomes and distinguish them from planned programmes.', 'Explore clearly scoped projects, internships, curriculum input or capability assessments.', 'Agree on measurable outcomes and review them with the institution over time.'],
  },
};

const ECRI_AUDIENCES: Record<AudienceKey, { title: string; subtitle: string; questions: string[]; lens: string; actions: string[] }> = {
  parents: {
    title: 'Parent Perspective Report',
    subtitle: 'What the institution’s career-readiness capabilities mean for students and families',
    questions: ['What learning and career-preparation opportunities are operating today?', 'Where are student support or work-readiness capabilities being strengthened?', 'How will the institution show progress and outcomes?'],
    lens: 'Interpret findings through practical learning, student support, skills development, work-integrated learning, career guidance and verified graduate outcomes. Institutional results do not guarantee an individual student’s placement or career outcome.',
    actions: ['Ask which work-readiness and career-support opportunities are currently available.', 'Review dated evidence of implementation and student participation.', 'Look for measured outcomes and clearly identified improvement plans.'],
  },
  students: {
    title: 'Student Perspective Report',
    subtitle: 'What the findings mean for skills, practical experience and career preparation',
    questions: ['Which skills and experiences can students access now?', 'How can students participate in work-integrated learning and career support?', 'What outcomes are being measured and improved?'],
    lens: 'Interpret findings through curriculum relevance, practical projects, internships and work-integrated learning, career guidance, digital workplace skills, professional behaviours and graduate outcomes. Separate opportunities already operating from those only planned.',
    actions: ['Identify current internships, projects, career services and skills-development opportunities.', 'Participate in feedback and skills-baseline activities where offered.', 'Check future progress updates for participation and outcome evidence, not announcements alone.'],
  },
  employers: {
    title: 'Employer Perspective Report',
    subtitle: 'What institutional capabilities mean for talent development and industry collaboration',
    questions: ['How does the institution gather and act on employer demand?', 'What evidence demonstrates applied learning and work readiness?', 'Where can employers collaborate on curriculum, projects or internships?'],
    lens: 'Interpret findings through employer engagement, curriculum co-design, work-integrated learning, applied skills, professional readiness and verified career outcomes. An institutional index is not proof that every graduate has a particular competency; programme-level and student-level evidence should support specific talent claims.',
    actions: ['Review evidence of implemented curriculum input, projects, internships and student work.', 'Identify a scoped collaboration with named owners and measurable outcomes.', 'Agree how outcomes will be tracked and reviewed with the institution.'],
  },
};

const esc = (v: unknown) =>
  String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));

function formatFindingObject(item: unknown): { title: string | null; body: string } {
  if (item && typeof item === 'object') {
    const rec = item as Record<string, unknown>;
    const title = rec['title'] ? String(rec['title']).trim() : null;
    const body = String(rec['body'] ?? rec['message'] ?? '').trim();
    if (title || body) return { title, body: body || title || '' };
  }
  return { title: null, body: String(item ?? '').trim() };
}

const list = (items: unknown[]) => {
  if (!items.length) return '<p class="muted">No findings have been recorded for this section yet.</p>';
  return `<ul>${items
    .map((x) => {
      const f = formatFindingObject(x);
      return f.title && f.body && f.title !== f.body
        ? `<li><strong>${esc(f.title)}:</strong> ${esc(f.body)}</li>`
        : `<li>${esc(f.body || f.title || '')}</li>`;
    })
    .join('')}</ul>`;
};

const findingCards = (items: unknown[], emptyMessage: string) => {
  if (!items.length) return `<p class="muted">${esc(emptyMessage)}</p>`;
  return `<div class="finding-stack">${items
    .map((x) => {
      const f = formatFindingObject(x);
      return `<div class="finding-box">${f.title ? `<strong>${esc(f.title)}</strong>` : ''}<p>${esc(f.body)}</p></div>`;
    })
    .join('')}</div>`;
};

function audienceContent(payload: any, audience: AudienceKey) {
  const isEcri = payload?.report?.productCode === 'ecri';
  const config = (isEcri ? ECRI_AUDIENCES : AUDIENCES)[audience];
  const institution = payload?.institution?.name || 'Institution';
  const domains = Array.isArray(payload?.domains) ? payload.domains : [];
  const assessed = domains.filter((d: any) => d.assessed);
  const strengths = Array.isArray(payload?.strengths) ? payload.strengths : [];
  const vulnerabilities = Array.isArray(payload?.vulnerabilities) ? payload.vulnerabilities : [];
  const actions = Array.isArray(payload?.priorities?.immediateActions) ? payload.priorities.immediateActions : [];
  const gaps = domains
    .filter((d: any) => Number(d.transformationDistance || 0) > 0)
    .sort((a: any, b: any) => Number(b.transformationDistance || 0) - Number(a.transformationDistance || 0));
  const score = payload?.executiveSummary?.overallIndex;
  const p09Items = Array.isArray(payload?.p09Snapshot?.roadmapByHorizon?.['90_DAY'])
    ? payload.p09Snapshot.roadmapByHorizon['90_DAY'].slice(0, 5)
    : [];
  const transformationActions = Array.isArray(payload?.transformationTracking?.cycles?.[0]?.actions)
    ? payload.transformationTracking.cycles[0].actions
    : [];
  return {
    config,
    institution,
    domains,
    assessed,
    strengths,
    vulnerabilities,
    actions,
    gaps,
    score,
    isEcri,
    p09Items,
    transformationActions,
  };
}

export function generateAudienceReportHtml(payload: any, audience: AudienceKey): string {
  const d = audienceContent(payload, audience);
  const scoreLabel =
    d.score === null || d.score === undefined
      ? 'Not reported for this assessment scope'
      : `${esc(d.score)} / 100 (institutional index; not a ranking)`;
  const evSubmitted = Number(payload?.evidence?.submittedCount ?? 0);
  const evVerified = Number(payload?.evidence?.verifiedCount ?? 0);
  const evConfidence = String(payload?.executiveSummary?.evidenceConfidence || 'preliminary').replace(/_/g, ' ');
  const blocksClaim = Boolean(payload?.safeguardGates?.blocksUnqualifiedReadinessClaim);
  const anyCriticalFail = Boolean(payload?.safeguardGates?.anyCriticalFailure);
  const generatedDate = payload?.report?.generatedAt
    ? new Date(payload.report.generatedAt).toISOString().slice(0, 10)
    : new Date().toISOString().slice(0, 10);

  const domainCards = d.assessed
    .map((x: any) => {
      const hasScore = x.domainScore !== null && x.domainScore !== undefined;
      const pct = hasScore ? Math.max(0, Math.min(100, Number(x.domainScore))) : 0;
      const curM = x.currentMaturity !== null && x.currentMaturity !== undefined ? `Level ${esc(x.currentMaturity)}` : 'Pending';
      const reqM = x.requiredMaturity !== null && x.requiredMaturity !== undefined ? `Level ${esc(x.requiredMaturity)}` : '—';
      const gapVal = Number(x.transformationDistance || 0);
      const gapBadge = gapVal > 0 ? `<span class="badge warn">Gap: +${esc(gapVal)} level(s)</span>` : `<span class="badge ok">Target met</span>`;
      const confBadge = x.evidenceConfidence ? `<span class="badge">${esc(String(x.evidenceConfidence))}</span>` : '';
      return `<article class="domain">
        <div class="domain-head">
          <h3>${esc(x.code)} · ${esc(x.name)}</h3>
          <div class="badges">${gapBadge}${confBadge}</div>
        </div>
        <div class="bar-wrap"><div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div><strong class="bar-num">${hasScore ? `${esc(x.domainScore)}%` : '—'}</strong></div>
        <p class="domain-meta">Observed maturity: <strong>${curM}</strong> · Context target: <strong>${reqM}</strong></p>
        <p class="muted" style="margin:6px 0 0;font-size:13.5px">${gapVal > 0 ? `Improvement priority: current maturity is ${esc(gapVal)} level(s) below the context-calibrated target.` : 'No positive maturity gap is recorded in the current assessment.'}</p>
      </article>`;
    })
    .join('');

  const safeguardDisclosures = Array.isArray(payload?.safeguardGates?.disclosures) ? payload.safeguardGates.disclosures : [];
  const safeguardBlock = safeguardDisclosures.length
    ? `<section class="notice danger">
        <strong>Critical Safeguard Disclosures (Non-Compensable):</strong>
        <p style="margin:6px 0 8px;font-size:14px">High capability scores elsewhere cannot compensate for incomplete or failing safeguard requirements.</p>
        <ul>${safeguardDisclosures.map((sg: any) => `<li><strong>${esc(sg.gateId)} · ${esc(sg.safeguardName)} [${esc(sg.result)}]:</strong> ${esc(sg.message)}</li>`).join('')}</ul>
      </section>`
    : '';

  const plannedItems: string[] = [
    ...d.gaps.map((g: any) => `${g.code} ${g.name}: close the recorded ${g.transformationDistance}-level maturity gap through defined interventions and measurable evidence.`),
    ...d.p09Items.map((p: any) => `${p.metricCode || p.metric_code}: ${p.title} [${p.actionStatus || p.action_status || 'PLANNED'}] — proof required: ${p.requiredEvidenceOfChange || p.required_evidence_of_change || 'Operational verification record'}.`),
    ...d.transformationActions.map((a: any) => `${a.title} (Owner: ${a.ownerRole || 'Assigned lead'} · Status: ${a.status})`),
    ...d.actions,
  ];

  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(d.config.title)} — ${esc(d.institution)}</title><meta name="description" content="Institution-specific ${esc(d.config.title)} generated from the canonical assessment result."><style>
    :root{font-family:Inter,-apple-system,BlinkMacSystemFont,Arial,sans-serif;color:#172b3a;background:#f5f7f8}
    *{box-sizing:border-box}
    body{margin:0}
    .hero{background:linear-gradient(135deg,#0c293c,#14465e);color:white;padding:42px max(24px,calc((100vw - 1080px)/2))}
    .hero-top{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px}
    .hero .eyebrow{text-transform:uppercase;letter-spacing:.13em;font-size:12px;color:#a7d9d0;font-weight:700}
    .print-btn{background:rgba(255,255,255,0.14);border:1px solid rgba(255,255,255,0.3);color:#fff;border-radius:8px;padding:7px 14px;font-size:12px;font-weight:600;cursor:pointer}
    .print-btn:hover{background:rgba(255,255,255,0.22)}
    .hero h1{font-size:clamp(28px,4vw,42px);line-height:1.12;margin:14px 0 10px}
    .hero p{max-width:780px;line-height:1.65;color:#e2edf0;margin:6px 0}
    .wrap{max-width:1080px;margin:auto;padding:28px 20px 60px}
    .summary-strip{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px;margin-bottom:16px}
    .kpi{background:white;border:1px solid #dce4e8;border-radius:14px;padding:16px 18px}
    .kpi span{display:block;font-size:11px;text-transform:uppercase;letter-spacing:.08em;color:#526774;font-weight:700}
    .kpi strong{display:block;margin-top:6px;font-size:16px;color:#0f2d3f}
    .kpi.accent{background:#e4f4ef;border-color:#b7e2d5}
    .kpi.accent strong{color:#145b4c}
    .kpi.warn{background:#fff7e7;border-color:#f1d396}
    .kpi.warn strong{color:#8a4f0c}
    .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:14px}
    .card,.domain{background:white;border:1px solid #dce4e8;border-radius:14px;padding:20px;margin:14px 0}
    .card h2,.domain h3{margin-top:0;color:#0f2d3f}
    .card p,.domain p,li{line-height:1.65}
    .muted{color:#526774}
    .finding-stack{display:flex;flex-direction:column;gap:10px}
    .finding-box{background:#f8fafb;border:1px solid #e3eaee;border-radius:10px;padding:12px 14px}
    .finding-box strong{display:block;color:#0f2d3f;margin-bottom:3px}
    .finding-box p{margin:0;font-size:14px;color:#354b58}
    .domain-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px}
    .domain-head h3{margin:0;font-size:17px}
    .badges{display:flex;flex-wrap:wrap;gap:6px}
    .badge{display:inline-block;padding:3px 9px;border-radius:999px;font-size:11px;font-weight:700;background:#eef3f6;color:#365060;text-transform:capitalize}
    .badge.ok{background:#e4f4ef;color:#145b4c}
    .badge.warn{background:#fff2db;color:#8a4f0c}
    .bar-wrap{display:flex;align-items:center;gap:12px;margin:6px 0}
    .bar-track{flex:1;height:9px;background:#e4ecef;border-radius:999px;overflow:hidden}
    .bar-fill{height:100%;background:linear-gradient(90deg,#1c7c73,#2fa397);border-radius:999px}
    .bar-num{font-size:14px;color:#0f2d3f;min-width:44px;text-align:right}
    .domain-meta{margin:6px 0 0;font-size:13.5px;color:#334a58}
    .notice{border-left:4px solid #d39b39;background:#fff7e7;padding:16px 18px;border-radius:8px;line-height:1.6;margin:14px 0}
    .notice.danger{border-left-color:#be123c;background:#fff1f2}
    .foot{border-top:1px solid #dce4e8;margin-top:32px;padding-top:16px;font-size:12px;color:#526774}
    h2{margin-top:30px;color:#0f2d3f}
    a{color:#145b72}
    @media print{body{background:white}.hero{padding:24px}.wrap{padding:16px}.card,.domain,.kpi{break-inside:avoid}.print-btn{display:none}}
  </style></head><body>
  <header class="hero">
    <div class="hero-top">
      <div class="eyebrow">${d.isEcri ? 'ECRI · Employability & Career Readiness' : 'ARII · Institutional AI Resilience'} · Audience Report</div>
      <button class="print-btn" type="button" onclick="window.print()">Print / Save PDF</button>
    </div>
    <h1>${esc(d.config.title)}</h1>
    <p>${esc(d.config.subtitle)}</p>
    <p><strong>Institution:</strong> ${esc(d.institution)} &nbsp; · &nbsp; <strong>Assessment:</strong> ${esc(payload?.assessment?.cycle || 'Current assessment')} &nbsp; · &nbsp; <strong>Report ID:</strong> ${esc(payload?.report?.id || 'ARII')}</p>
  </header>
  <main class="wrap">
    <section class="summary-strip">
      <div class="kpi accent">
        <span>${d.isEcri ? 'ECRI Index' : 'ARII Index'}</span>
        <strong>${scoreLabel}</strong>
      </div>
      <div class="kpi">
        <span>Assessment Coverage</span>
        <strong>${d.assessed.length} of ${d.domains.length || 11} domains evaluated</strong>
      </div>
      <div class="kpi">
        <span>Evidence Corroboration</span>
        <strong>${evSubmitted} submitted (${evVerified} verified) · ${esc(evConfidence)}</strong>
      </div>
      <div class="kpi ${anyCriticalFail || blocksClaim ? 'warn' : 'accent'}">
        <span>Safeguard Qualification</span>
        <strong>${anyCriticalFail ? 'Critical Safeguard Fail' : blocksClaim ? 'Unqualified Claim Blocked' : 'All Safeguards Verified'}</strong>
      </div>
    </section>

    <p class="muted">Findings below are generated from this institution’s canonical assessment result (${esc(generatedDate)}), not a peer comparison or commercial league table.</p>
    ${safeguardBlock}

    <section class="card">
      <h2>How to interpret this report</h2>
      <p>${esc(d.config.lens)}</p>
      <p class="muted">This is a developmental interpretation, not an accreditation, certification, guarantee of employment, guarantee of admission growth or prediction of individual outcomes. Unassessed areas must not be read as evidence of strength or weakness.</p>
    </section>

    <section class="card">
      <h2>Questions this report should answer</h2>
      ${list(d.config.questions)}
    </section>

    <div class="grid">
      <section class="card">
        <h2>Current strengths</h2>
        ${findingCards(d.strengths, 'No strength highlights have been recorded yet.')}
      </section>
      <section class="card">
        <h2>Areas requiring attention</h2>
        ${findingCards(d.vulnerabilities, 'No priority vulnerability gaps have been flagged yet.')}
      </section>
    </div>

    <section>
      <h2>Institution-specific capability picture</h2>
      ${domainCards || '<p class="muted">No assessed dimensions are available yet. Complete the assessment before interpreting the institutional profile.</p>'}
    </section>

    <section class="card">
      <h2>Transformation priorities (Planned — Proof Required)</h2>
      ${list(plannedItems)}
    </section>

    <section class="card">
      <h2>Practical next steps for this audience</h2>
      ${list(d.config.actions)}
    </section>

    <section class="notice">
      <strong>How to read planned improvements:</strong> a roadmap describes intended actions, not completed achievements. Progress should be reported only when the institution can show implementation evidence and relevant outcomes. Any projected admission, employment or student-success impact must be labelled as a scenario with assumptions, then checked against actual results.
    </section>

    <footer class="foot">
      Generated from the canonical institutional assessment result. Evidence confidence is distinct from capability. This report is institution-specific and non-comparative. Generated ${esc(generatedDate)}.
    </footer>
  </main></body></html>`;
}

export function generateAudienceReportPdf(payload: any, audience: AudienceKey, res: any) {
  const d = audienceContent(payload, audience);
  const doc = new PDFDocument({ size: 'A4', margins: { top: 52, bottom: 52, left: 52, right: 52 }, bufferPages: true });
  doc.pipe(res);
  doc.fontSize(10).fillColor('#23766b').text(`${d.isEcri ? 'ECRI · EMPLOYABILITY & CAREER READINESS' : 'INSTITUTIONAL AI RESILIENCE INDEX'} · AUDIENCE REPORT`, { characterSpacing: 1.2 });
  doc.moveDown(1.5).fontSize(25).fillColor('#10364b').text(d.config.title);
  doc.moveDown(.5).fontSize(13).fillColor('#344e5c').text(d.config.subtitle);
  doc.moveDown().fontSize(11).fillColor('#172b3a').text(`Institution: ${d.institution}`);
  doc.text(`Assessment cycle: ${payload?.assessment?.cycle || 'Current assessment'}`);
  doc.text(`${d.isEcri ? 'ECRI Index' : 'ARII Index'}: ${d.score === null || d.score === undefined ? 'Not reported for this scope' : `${d.score} (not a ranking)`}`);
  doc.moveDown().fontSize(15).fillColor('#10364b').text('How to interpret this report');
  doc.moveDown(.4).fontSize(10).fillColor('#172b3a').text(d.config.lens, { lineGap: 4 });
  const sections: [string, unknown[]][] = [
    ['Questions this report should answer', d.config.questions],
    ['Current strengths', d.strengths],
    ['Areas requiring attention', d.vulnerabilities],
    ['Transformation priorities', d.gaps.map((g: any) => `${g.code} ${g.name}: address the recorded ${g.transformationDistance}-level maturity gap.`).concat(d.actions)],
    ['Practical next steps', d.config.actions],
  ];
  for (const [title, items] of sections) {
    doc.moveDown().fontSize(15).fillColor('#10364b').text(title);
    doc.moveDown(.3).fontSize(10).fillColor('#172b3a');
    const resolved = items.length ? items : ['No findings recorded in this section yet.'];
    for (const item of resolved) {
      const f = formatFindingObject(item);
      const line = f.title && f.body && f.title !== f.body ? `${f.title}: ${f.body}` : (f.body || f.title || '');
      doc.text(`• ${line}`, { indent: 12, lineGap: 3 });
    }
  }
  doc.moveDown().fontSize(9).fillColor('#526774').text('Developmental and non-comparative report. This is not accreditation or certification. Planned changes are not completed achievements; projected admission, employment and student outcomes are not guaranteed. Unassessed areas must not be interpreted as strengths or weaknesses.', { lineGap: 3 });
  doc.end();
}

export function generateTransformationRoadmapHtml(payload: any): string {
  const isEcri = payload?.report?.productCode === 'ecri';
  const brand = isEcri ? 'ECRI' : 'ARII';
  const institution = payload?.institution?.name || 'Institution';
  const gaps = (Array.isArray(payload?.gapAnalysis) ? payload.gapAnalysis : []).filter((g: any) => Number(g.gap || 0) > 0).sort((a: any, b: any) => Number(b.gap || 0) - Number(a.gap || 0));
  const rows = gaps.map((g: any, i: number) => {
    const urgency = Number(g.gap) >= 2 ? 'Critical' : 'High';
    return `<article class="action"><span class="priority">${urgency} priority · ${esc(g.domainCode)}</span><h3>${esc(g.domainName)}</h3><p><strong>Observed gap:</strong> ${esc(g.gap)} maturity level(s) below the context-calibrated target.</p><p><strong>Recommended intervention:</strong> ${esc(g.recommendedAction || `Define and implement a targeted improvement for ${g.domainName}.`)}</p><p><strong>Accountable role:</strong> Institutional leadership to assign an accountable dean/director or functional owner.</p><p><strong>Success measure:</strong> Record a baseline now; define a measurable target, coverage denominator and evidence source before the action starts.</p><p><strong>Potential specialist support:</strong> Where internal capacity is limited, consider optional support for capability baseline design, process design, faculty development, implementation planning or outcome measurement. Scope and cost should be agreed separately.</p><p><strong>Review:</strong> Check action status and supporting evidence at the next 90-day review.</p></article>`;
  }).join('');
  const immediate = Array.isArray(payload?.priorities?.immediateActions) ? payload.priorities.immediateActions : [];
  const medium = Array.isArray(payload?.priorities?.mediumTermActions) ? payload.priorities.mediumTermActions : [];
  const strategic = Array.isArray(payload?.priorities?.strategicActions) ? payload.priorities.strategicActions : [];
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${brand} Transformation Roadmap — ${esc(institution)}</title><style>body{margin:0;background:#f4f7f8;color:#173042;font:16px/1.6 Arial,sans-serif}.hero{background:#10364b;color:#fff;padding:36px max(20px,calc((100vw - 1000px)/2))}.wrap{max-width:1000px;margin:auto;padding:24px 18px 60px}.hero h1{font-size:34px;line-height:1.15}.hero p{color:#e0ecef}.panel,.action{background:#fff;border:1px solid #d9e3e7;border-radius:12px;padding:20px;margin:16px 0}.action h3{margin:8px 0}.priority{font-size:12px;text-transform:uppercase;letter-spacing:.08em;color:#8b4d12;font-weight:700}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:14px}.grid .panel{margin:0}.note{background:#fff7e7;border-left:4px solid #d39b39;padding:16px}.muted{color:#526774}@media print{body{background:white}.hero{padding:24px}.action,.panel{break-inside:avoid}}</style></head><body><header class="hero"><div>${brand} · Transformation Roadmap</div><h1>From capability gaps to a measurable transformation programme</h1><p>${esc(institution)} · ${esc(payload?.assessment?.cycle || 'Current assessment')} · Quarterly review cadence</p><p>Scope: ${esc(payload?.report?.assessedDomainsCount ?? 0)} of 11 dimensions assessed. Roadmap recommendations are prioritised using the current canonical assessment payload.</p></header><main class="wrap"><section class="panel"><h2>How to use this roadmap</h2><p>Assign an accountable owner and target date to each action. Define the baseline, intended result, coverage denominator and evidence source before implementation. Review progress every 90 days. Do not report a planned action as a completed outcome.</p><p class="muted">Consultancy is optional. Where useful, specialist support may be scoped around the specific capability gap, implementation deliverable and success measure.</p></section><div class="grid"><section class="panel"><h2>First 90 days</h2>${list(immediate)}</section><section class="panel"><h2>Next 3–12 months</h2>${list(medium)}</section><section class="panel"><h2>12–36 month direction</h2>${list(strategic)}</section></div><h2>Prioritised transformation actions</h2>${rows || '<section class="panel"><p>No positive maturity gap is recorded in the assessed data. Confirm evidence coverage and define maintenance/improvement actions with institutional owners.</p></section>'}<section class="note"><strong>Impact and admissions:</strong> Potential impact on student experience, parent perception, admissions or employer engagement should be treated as a hypothesis until measured. Define relevant baseline indicators (for example enquiry-to-application conversion, offer acceptance, retention, student feedback or employer satisfaction), document assumptions, and report actual results separately. The ARII does not guarantee admission growth or employment outcomes.</section><footer class="muted" style="border-top:1px solid #d9e3e7;margin-top:30px;padding-top:16px;font-size:12px">Generated from the canonical institutional assessment. Evidence confidence is separate from capability. This is a developmental, non-comparative roadmap.</footer></main></body></html>`;
}

export function generateTransformationRoadmapPdf(payload: any, res: any) {
  const isEcri = payload?.report?.productCode === 'ecri';
  const brand = isEcri ? 'ECRI' : 'ARII';
  const institution = payload?.institution?.name || 'Institution';
  const gaps = (Array.isArray(payload?.gapAnalysis) ? payload.gapAnalysis : []).filter((g: any) => Number(g.gap || 0) > 0).sort((a: any, b: any) => Number(b.gap || 0) - Number(a.gap || 0));
  const doc = new PDFDocument({ size: 'A4', margins: { top: 48, bottom: 48, left: 48, right: 48 }, bufferPages: true });
  doc.pipe(res);
  doc.fontSize(10).fillColor('#23766b').text(`${brand.toUpperCase()} · TRANSFORMATION ROADMAP`, { characterSpacing: 1.1 });
  doc.moveDown().fontSize(25).fillColor('#10364b').text('From capability gaps to measurable change');
  doc.moveDown().fontSize(12).fillColor('#344e5c').text(`${institution} · ${payload?.assessment?.cycle || 'Current assessment'}`);
  doc.moveDown().fontSize(10).fillColor('#172b3a').text(`Assessment coverage: ${payload?.report?.assessedDomainsCount ?? 0} of 11 dimensions. Actions should be assigned owners, dates, success measures and evidence sources. Review every 90 days.`, { lineGap: 4 });
  const blocks: [string, unknown[]][] = [
    ['First 90 days', payload?.priorities?.immediateActions || []],
    ['Next 3–12 months', payload?.priorities?.mediumTermActions || []],
    ['12–36 month direction', payload?.priorities?.strategicActions || []],
  ];
  for (const [heading, items] of blocks) { doc.moveDown().fontSize(16).fillColor('#10364b').text(heading); doc.moveDown(.3).fontSize(10).fillColor('#172b3a'); for (const item of (items.length ? items : ['No specific actions recorded; assign a baseline and owner during planning.'])) doc.text(`• ${String(item)}`, { indent: 12, lineGap: 3 }); }
  doc.addPage().fontSize(19).fillColor('#10364b').text('Prioritised transformation actions');
  for (const g of gaps) { doc.moveDown().fontSize(12).fillColor('#10364b').text(`${g.domainCode} · ${g.domainName} — ${g.priority || 'Priority'}`); doc.moveDown(.25).fontSize(10).fillColor('#172b3a').text(`Observed maturity gap: ${g.gap} level(s). ${g.recommendedAction || 'Define a targeted intervention.'}`, { lineGap: 3 }); doc.text('Owner: assign an accountable dean/director or functional lead. Success measure: define a baseline, target, denominator and evidence source before work begins. Review at the next 90-day checkpoint.'); doc.text('Optional specialist support: capability baseline design, process design, faculty development, implementation planning or outcome measurement. Scope and fees are agreed separately.'); }
  doc.moveDown().fontSize(10).fillColor('#8b4d12').text('Admissions and employment impact must be treated as a hypothesis until measured. Record assumptions and baseline indicators; do not present projected impact as guaranteed. Consultancy is optional.');
  doc.end();
}
