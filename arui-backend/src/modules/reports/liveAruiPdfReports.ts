import { AruiVectorReportBuilder, ARUI_PALETTE, type AruiReportMeta } from './aruiReportBuilder.js';

function maturityName(level: number | null | undefined): string {
  if (level === null || level === undefined) return 'Withheld';
  const rounded = Math.round(Number(level));
  const map: Record<number, string> = {
    0: 'Level 0 · Absent',
    1: 'Level 1 · Ad-hoc / Emerging',
    2: 'Level 2 · Developing / Reactive',
    3: 'Level 3 · Structured & Operational',
    4: 'Level 4 · Integrated & Scaling',
    5: 'Level 5 · Adaptive & Resilient',
  };
  return map[rounded] || `Level ${rounded}`;
}

function formatFinding(item: any): string {
  if (!item) return '';
  if (typeof item === 'string') return item;
  const title = item.title || item.domainName || item.area || item.code || '';
  const body = item.body || item.description || item.reason || item.summary || item.message || '';
  const domains = Array.isArray(item.between) && item.between.length > 0 ? ` [${item.between.join(' - ')}]` : '';
  if (title && body) return `${title}${domains}: ${body}`;
  if (title) return `${title}${domains}`;
  if (body) return `${body}${domains}`;
  try {
    return JSON.stringify(item);
  } catch {
    return String(item);
  }
}

function formatDate(iso?: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toISOString().slice(0, 10);
}

function scoreColor(score: number | null | undefined): string {
  if (score === null || score === undefined) return ARUI_PALETTE.MUTED;
  if (score >= 75) return ARUI_PALETTE.EMERALD;
  if (score >= 55) return ARUI_PALETTE.TEAL;
  return ARUI_PALETTE.AMBER;
}

function gateResultColor(res: string): string {
  const u = String(res || '').toUpperCase();
  if (u === 'PASS' || u === 'NA_APPROVED') return ARUI_PALETTE.EMERALD;
  if (u === 'FAIL') return ARUI_PALETTE.ROSE;
  if (u === 'CONDITIONAL') return ARUI_PALETTE.AMBER;
  return ARUI_PALETTE.MUTED;
}

function buildLiveMeta(
  payload: any,
  reportSubtitle: string,
  reportCode: string,
  audience: string
): AruiReportMeta {
  const inst = payload.institution || {};
  const asm = payload.assessment || {};
  const exec = payload.executiveSummary || {};
  const isPartial = Boolean(exec.isPartial);
  const isProvisional = Boolean(exec.isProvisional);
  const overallScore =
    exec.overallScore !== null && exec.overallScore !== undefined ? Number(exec.overallScore) : null;
  const assessedCount = Array.isArray(payload.domains)
    ? payload.domains.filter((d: any) => d.assessed).length
    : 0;
  const totalMetrics = Array.isArray(payload.metricAuditAppendix)
    ? payload.metricAuditAppendix.length
    : 143;

  const statusUpper = String(asm.status || 'ASSESSED').toUpperCase();
  const isAuthoritative = ['LOCKED', 'REPORT_PUBLISHED', 'COMPLETED', 'ACCEPTED'].includes(statusUpper);
  const badgeLabel =
    overallScore === null || isPartial || isProvisional
      ? 'PROVISIONAL · WITHHELD'
      : isAuthoritative
        ? 'AUTHORITATIVE BASELINE'
        : 'LIVE ASSESSMENT';
  const badgeColor =
    overallScore === null || isPartial || isProvisional
      ? ARUI_PALETTE.AMBER
      : isAuthoritative
        ? ARUI_PALETTE.EMERALD
        : ARUI_PALETTE.BLUE;

  const latestRunCount = Array.isArray(payload.transformationTracking?.scoreRuns)
    ? payload.transformationTracking.scoreRuns.length
    : 1;

  return {
    productCode: asm.productCode || 'arii',
    productName: 'Institutional AI Resilience Index (ARII)',
    productSubtitle: reportSubtitle,
    institutionName: inst.name || 'Evaluated Institution',
    institutionMeta: `${inst.state || 'State N/A'}, ${inst.district || 'District N/A'} · Profile: ${String(inst.profileCompleteness || 'submitted').toUpperCase()} · Status: ${statusUpper}`,
    assessmentId: asm.id || 'assessment-live',
    reportId: `${reportCode}-${String(asm.id || '0000').slice(0, 8).toUpperCase()}`,
    assessmentPeriod: asm.cycle || '2026 Baseline',
    methodologyVersion: payload.branding?.methodologyVersion || 'ARII v4.0 Master (11D / 143M)',
    scoreRun: `Run #${latestRunCount} (${isAuthoritative ? 'Authoritative' : 'Live'})`,
    assessmentStatus: statusUpper,
    generatedDate: formatDate(payload.report?.generatedAt) || formatDate(new Date().toISOString()),
    audience,
    overallScore,
    overallLevel: maturityName(exec.currentMaturityLevel),
    coverageLabel: `${assessedCount}/11 DOMAINS ASSESSED (${totalMetrics} METRICS)`,
    sampleBadgeLabel: badgeLabel,
    badgeColor,
    isPartial,
  };
}

function drawStandardScoreAndPosture(builder: AruiVectorReportBuilder, payload: any, introText?: string): void {
  const exec = payload.executiveSummary || {};
  const ev = payload.evidence || {};
  const gates = payload.safeguardGates?.gates || [];
  const overallScore =
    exec.overallScore !== null && exec.overallScore !== undefined ? Number(exec.overallScore) : null;
  const isWithheld = overallScore === null || Boolean(exec.isPartial) || Boolean(exec.isProvisional);

  const curM =
    exec.currentMaturityLevel !== null && exec.currentMaturityLevel !== undefined
      ? `L${Math.round(Number(exec.currentMaturityLevel))}`
      : 'Withheld';
  const reqM =
    exec.requiredMaturityLevel !== null && exec.requiredMaturityLevel !== undefined
      ? `L${Math.round(Number(exec.requiredMaturityLevel))}`
      : 'L3';
  const dist =
    exec.transformationDistance !== null && exec.transformationDistance !== undefined
      ? `${exec.transformationDistance} lv`
      : '—';

  const passGates = gates.filter((g: any) => g.result === 'PASS' || g.result === 'NA_APPROVED').length;
  const confLabel = String(exec.evidenceConfidence || 'unverified').toUpperCase();

  builder.drawKpiRow(builder.cursorY, [
    {
      label: 'COMPOSITE ARII INDEX',
      value: isWithheld ? 'WITHHELD' : `${overallScore!.toFixed(1)} / 100`,
      sub: isWithheld ? 'Pending gate / coverage clearance' : maturityName(exec.currentMaturityLevel),
    },
    {
      label: 'MATURITY VS TARGET',
      value: `${curM} to ${reqM}`,
      sub: `Transformation distance: ${dist}`,
    },
    {
      label: 'EVIDENCE INTEGRITY',
      value: confLabel,
      sub: `${ev.submittedCount ?? 0} submitted · ${ev.verifiedCount ?? 0} verified`,
    },
    {
      label: 'SAFEGUARD GATES',
      value: gates.length > 0 ? `${passGates} / ${gates.length}` : 'Pending',
      sub: payload.safeguardGates?.blocksUnqualifiedReadinessClaim
        ? 'Qualification disclosures active'
        : 'All evaluated gates cleared',
    },
  ]);

  builder.drawScoreOrWithheldCard(
    overallScore,
    isWithheld ? 'Provisional / Withheld Index Status' : `${maturityName(exec.currentMaturityLevel)} · Institutional Posture`,
    exec.narrative || introText || 'Evidence-bounded evaluation across the 11 institutional AI resilience domains.',
    isWithheld
  );

  if (introText) {
    builder.drawParagraph(introText);
  }
}

function drawDomainsSection(builder: AruiVectorReportBuilder, payload: any, includeTable: boolean = true): void {
  const domains: any[] = Array.isArray(payload.domains) ? payload.domains : [];
  builder.drawSubheading('11-Domain Performance & Maturity Profile', `${domains.filter((d) => d.assessed).length}/11 ASSESSED`);
  for (const d of domains) {
    builder.drawDomainBarRow(
      d.code,
      d.name,
      d.assessed && d.domainScore !== null ? Number(d.domainScore) : null,
      d.currentMaturity ?? null,
      d.requiredMaturity ?? null,
      String(d.evidenceConfidence || 'unverified')
    );
  }
  builder.cursorY += 4;

  if (includeTable && domains.length > 0) {
    builder.drawTable(
      [
        { header: 'Code', width: 34, align: 'center' },
        { header: 'Domain', width: 162 },
        { header: 'Score', width: 50, align: 'right' },
        { header: 'Observed', width: 56, align: 'center' },
        { header: 'Target', width: 52, align: 'center' },
        { header: 'Confidence', width: 95, align: 'center' },
        { header: 'Metrics', width: 58, align: 'right' },
      ],
      domains.map((d: any) => [
        { text: d.code, bold: true, color: ARUI_PALETTE.TEAL },
        { text: d.name, bold: true, color: ARUI_PALETTE.NAVY_TEXT },
        {
          text: d.assessed && d.domainScore !== null ? `${Number(d.domainScore).toFixed(1)}%` : 'Pending',
          bold: true,
          color: scoreColor(d.domainScore),
        },
        { text: d.currentMaturity !== null && d.currentMaturity !== undefined ? `Level ${d.currentMaturity}` : '—' },
        { text: d.requiredMaturity !== null && d.requiredMaturity !== undefined ? `Level ${d.requiredMaturity}` : '—' },
        { text: String(d.evidenceConfidence || 'unverified').toUpperCase() },
        { text: `${d.assessedMetricsCount ?? 0} / ${d.totalMetricsCount ?? 0}` },
      ]),
      { fontSize: 6.9, padY: 3.4 }
    );
  }
}

function drawSafeguardGatesSection(builder: AruiVectorReportBuilder, payload: any): void {
  const gates: any[] = payload.safeguardGates?.gates || [];
  if (gates.length === 0) return;

  builder.drawSubheading('Non-Compensable Safeguard Gates (GATE-01 to GATE-06)');
  builder.drawTable(
    [
      { header: 'Gate', width: 56, align: 'center' },
      { header: 'Safeguard Control', width: 130 },
      { header: 'Result', width: 76, align: 'center' },
      { header: 'Source', width: 75, align: 'center' },
      { header: 'Verification Basis & Disclosures', width: 170 },
    ],
    gates.map((g: any) => [
      { text: g.gateId, bold: true, color: ARUI_PALETTE.NAVY_TEXT },
      { text: g.safeguardName || g.gateId, bold: true },
      { text: String(g.result || 'NOT_EVIDENCED'), bold: true, color: gateResultColor(g.result) },
      { text: g.source === 'REVIEWER_EXPLICIT' ? 'Reviewer' : 'Automated' },
      {
        text:
          g.disclosureText ||
          (Array.isArray(g.reasons) && g.reasons.length > 0 ? g.reasons.join('; ') : g.passCondition || 'Evaluated'),
      },
    ]),
    { fontSize: 7.2 }
  );
}

function drawInstitutionalProfileSection(builder: AruiVectorReportBuilder, payload: any): void {
  const profileGroups: any[] = Array.isArray(payload.institution?.profile) ? payload.institution.profile : [];
  if (profileGroups.length === 0) return;

  builder.drawSubheading('25-Field Institutional Baseline Context');
  const pairs: Array<{ label: string; value: string }> = [];
  for (const grp of profileGroups) {
    for (const f of grp.fields || []) {
      const val = Array.isArray(f.value) ? f.value.join(', ') : String(f.value ?? 'Not provided');
      pairs.push({ label: f.label || f.code, value: val });
    }
  }
  if (pairs.length > 0) {
    builder.drawKeyValueGrid(pairs, 2);
  }
}

function drawStrengthsAndRisksSection(builder: AruiVectorReportBuilder, payload: any): void {
  const strengths: string[] = (payload.strengths || []).map(formatFinding).filter(Boolean);
  const risks: string[] = (payload.vulnerabilities || []).map(formatFinding).filter(Boolean);
  const cross: string[] = (payload.crossDomain?.findings || []).map(formatFinding).filter(Boolean);

  builder.drawSubheading('Verified Institutional Strengths');
  builder.drawBulletList(
    strengths.length > 0 ? strengths : ['No strengths materialized yet; complete metric scoring across D01–D11.'],
    { bulletColor: ARUI_PALETTE.EMERALD }
  );

  builder.drawSubheading('Priority Vulnerabilities & Capability Gaps');
  builder.drawBulletList(
    risks.length > 0 ? risks : ['No material vulnerabilities flagged above threshold.'],
    { bulletColor: ARUI_PALETTE.ROSE }
  );

  if (cross.length > 0) {
    builder.drawSubheading('Cross-Domain Diagnostic Interactions');
    builder.drawBulletList(cross, { bulletColor: ARUI_PALETTE.BLUE });
  }
}

function drawGovernanceFooterSection(builder: AruiVectorReportBuilder, payload: any): void {
  builder.drawSubheading('Methodological Boundaries & Reassessment Governance');
  builder.drawCallout(
    builder.cursorY,
    payload.methodologyNote?.title || 'ARII Measurement & Evidence-Bounded Integrity',
    payload.methodologyNote?.description ||
      'Evaluated strictly through M/I/O rubric calibration and Evidence Guard verification ceilings. Fees or institutional tier never modify scores.',
    'blue'
  );
  const limits: string[] = Array.isArray(payload.limitations) ? payload.limitations : [];
  if (limits.length > 0) {
    builder.drawBulletList(limits, { bulletColor: ARUI_PALETTE.MUTED });
  }
  if (payload.reassessment) {
    builder.drawParagraph(
      `Next Scheduled Review Cadence: ${payload.reassessment.recommendedCycle || 'Quarterly check-ins & Annual Renewal'}${
        Array.isArray(payload.reassessment.focusAreas) && payload.reassessment.focusAreas.length > 0
          ? ` · Priority Focus Areas: ${payload.reassessment.focusAreas.join(', ')}`
          : ''
      }`,
      { italic: true, color: ARUI_PALETTE.MUTED }
    );
  }
}

// ============================================================================
// 1. LIVE EXECUTIVE INTELLIGENCE REPORT
// ============================================================================
export async function renderLiveAruiExecutiveReport(payload: any, outStream: NodeJS.WritableStream): Promise<void> {
  const meta = buildLiveMeta(
    payload,
    'Executive Institutional Assessment Report',
    'RPT-ARII-EXEC',
    'Vice-Chancellor, Academic Council & Governing Board'
  );
  const builder = new AruiVectorReportBuilder(meta, 1);

  builder.drawCoverPage(
    'Executive AI Resilience\nAssessment Report',
    `Authoritative multi-domain evaluation for ${meta.institutionName} covering institutional posture, safeguard gates, verified evidence, and transformation priorities.`
  );

  builder.startSectionPage(
    'Section 01 · Executive Posture',
    `${meta.institutionName} — Executive Overview`,
    'Verified institutional position across all 11 domains, maturity targets, evidence confidence, and non-compensable safeguards.'
  );
  drawStandardScoreAndPosture(builder, payload);
  drawSafeguardGatesSection(builder, payload);

  builder.startSectionPage(
    'Section 02 · Domain Architecture',
    '11-Domain Performance & Gap Profile',
    'Observed score, evidence-bounded maturity, calibrated context target, and metric evaluation counts per domain.'
  );
  drawDomainsSection(builder, payload, true);

  builder.startSectionPage(
    'Section 03 · Institutional Profile & Findings',
    'Institutional Context, Strengths & Risk Register',
    '25-field baseline profile attributes, empirical strengths, transformation vulnerabilities, and cross-domain signals.'
  );
  drawStrengthsAndRisksSection(builder, payload);
  drawInstitutionalProfileSection(builder, payload);

  builder.startSectionPage(
    'Section 04 · Governance & Next Cycle',
    'Continuity Cadence & Immediate Priorities',
    'Prioritized institutional actions, 90-day focus items, and methodological governance boundaries.'
  );
  const actions: string[] = Array.isArray(payload.priorities?.immediateActions)
    ? payload.priorities.immediateActions
    : [];
  if (actions.length > 0) {
    builder.drawSubheading('Immediate Priority Actions');
    builder.drawBulletList(actions, { bulletColor: ARUI_PALETTE.TEAL });
  }
  const cycles: any[] = payload.continuityReport?.cycles || [];
  if (cycles.length > 0) {
    builder.drawSubheading('Longitudinal Continuity Schedule');
    builder.drawTable(
      [
        { header: 'Cycle', width: 48, align: 'center' },
        { header: 'Type', width: 82 },
        { header: 'Status', width: 88, align: 'center' },
        { header: 'Opens', width: 92, align: 'center' },
        { header: 'Closes', width: 92, align: 'center' },
        { header: 'Completed', width: 105, align: 'center' },
      ],
      cycles.map((c: any) => [
        { text: `#${c.cycle_number}`, bold: true },
        { text: c.cycle_type || 'CYCLE' },
        { text: c.status || 'SCHEDULED', bold: true, color: c.status === 'COMPLETED' ? ARUI_PALETTE.EMERALD : ARUI_PALETTE.BLUE },
        { text: formatDate(c.window_opens_at) },
        { text: formatDate(c.window_closes_at) },
        { text: formatDate(c.completed_at) },
      ])
    );
  }
  drawGovernanceFooterSection(builder, payload);

  await builder.finalize(outStream);
}

// ============================================================================
// 2. LIVE DETAILED 143-METRIC DIAGNOSTIC REPORT
// ============================================================================
export async function renderLiveAruiDetailedDiagnosticReport(payload: any, outStream: NodeJS.WritableStream): Promise<void> {
  const meta = buildLiveMeta(
    payload,
    'Detailed 143-Metric Diagnostic Report',
    'RPT-ARII-DIAG',
    'Provost, Deans, AI Task Force & Internal Quality Assurance Cell'
  );
  const builder = new AruiVectorReportBuilder(meta, 1);

  builder.drawCoverPage(
    'Detailed 143-Metric\nDiagnostic Report',
    `Complete metric-level audit appendix and domain-by-domain capability diagnostics for ${meta.institutionName}.`
  );

  builder.startSectionPage(
    'Section 01 · Diagnostic Summary',
    `${meta.institutionName} — Capability Baseline`,
    'Evidence-bounded maturity alignment across all 11 domains and calibrated institutional targets.'
  );
  drawStandardScoreAndPosture(builder, payload);
  builder.startSectionPage(
    'Section 01B · Domain Matrix Overview',
    '11-Domain Performance Bars & Calibrated Targets',
    'Side-by-side maturity scores, evidence confidence levels, and metric coverage.'
  );
  drawDomainsSection(builder, payload, true);

  builder.startSectionPage(
    'Section 02 · Domain Gap Diagnostics',
    'Domain-by-Domain Observations & Remediation Targets',
    'Actionable findings per domain derived directly from rubric scoring and evidence triangulation.'
  );
  const gapRows: any[] = Array.isArray(payload.gapAnalysis) ? payload.gapAnalysis : [];
  if (gapRows.length > 0) {
    builder.drawTable(
      [
        { header: 'Code', width: 36, align: 'center' },
        { header: 'Domain', width: 112 },
        { header: 'Gap / Priority', width: 72, align: 'center' },
        { header: 'Horizon', width: 92 },
        { header: 'Recommended Intervention & Success Measure', width: 195 },
      ],
      gapRows.map((g: any) => [
        { text: g.domainCode, bold: true, color: ARUI_PALETTE.TEAL },
        { text: g.domainName, bold: true },
        {
          text: `${g.priority || 'Monitor'} (G:${g.gap ?? 0})`,
          bold: true,
          color: g.priority === 'High' ? ARUI_PALETTE.ROSE : g.priority === 'Moderate' ? ARUI_PALETTE.AMBER : ARUI_PALETTE.EMERALD,
        },
        { text: g.targetHorizon || '90 days' },
        { text: `${g.recommendedAction || ''} ${g.successMeasure ? `Measure: ${g.successMeasure}` : ''}`.trim() },
      ]),
      { fontSize: 6.6, padY: 3.0 }
    );
  }

  builder.startSectionPage(
    'Section 03 · 143-Metric Traceability Appendix',
    'Complete Canonical Metric Register (D01–D11)',
    'Every canonical ARII metric showing Maturity (M), Implementation (I), Outcome (O), calculated score, assessment status, and linked evidence.'
  );
  const appendix: any[] = Array.isArray(payload.metricAuditAppendix) ? payload.metricAuditAppendix : [];
  if (appendix.length > 0) {
    builder.drawTable(
      [
        { header: 'Metric', width: 52 },
        { header: 'Dom', width: 32, align: 'center' },
        { header: 'Metric Name', width: 152 },
        { header: 'M / I / O', width: 50, align: 'center' },
        { header: 'Score', width: 46, align: 'right' },
        { header: 'Status', width: 77, align: 'center' },
        { header: 'Evidence Link', width: 98 },
      ],
      appendix.map((m: any) => {
        const rawM = m.maturity;
        const hasM = rawM !== null && rawM !== undefined && rawM !== '—' && rawM !== '-';
        const rawOut = m.outcomes ?? m.outcome;
        const mioTxt = hasM
          ? `${rawM}/${m.implementation ?? '-'}/${rawOut !== null && rawOut !== undefined && rawOut !== '—' ? rawOut : 'NA'}`
          : '-';

        const rawScoreStr = m.score;
        let scoreTxt = '-';
        let scoreNum: number | null = null;
        if (typeof rawScoreStr === 'number' && !Number.isNaN(rawScoreStr)) {
          scoreNum = rawScoreStr;
          scoreTxt = `${rawScoreStr.toFixed(1)}%`;
        } else if (typeof rawScoreStr === 'string') {
          const parsed = Number.parseFloat(rawScoreStr.replace('%', '').trim());
          if (!Number.isNaN(parsed) && /^[\d.]/.test(rawScoreStr.trim())) {
            scoreNum = parsed;
            scoreTxt = `${parsed.toFixed(1)}%`;
          } else if (rawScoreStr && rawScoreStr !== 'Pending') {
            scoreTxt = rawScoreStr;
          }
        }

        const evTxt = m.evidenceReference || m.evidence || 'None submitted';
        return [
          { text: m.metricCode, bold: true, color: ARUI_PALETTE.NAVY_TEXT },
          { text: m.domainCode, bold: true, color: ARUI_PALETTE.TEAL },
          { text: m.metricName || m.name || '-' },
          { text: mioTxt },
          {
            text: scoreTxt,
            bold: scoreNum !== null,
            color: scoreColor(scoreNum),
          },
          {
            text: m.assessorStatus || m.status || 'unassessed',
            color:
              m.status === 'Assessed'
                ? ARUI_PALETTE.EMERALD
                : m.status === 'Held'
                  ? ARUI_PALETTE.ROSE
                  : ARUI_PALETTE.MUTED,
          },
          { text: evTxt },
        ];
      }),
      { fontSize: 6.6, padY: 3.6 }
    );
  }
  drawGovernanceFooterSection(builder, payload);

  await builder.finalize(outStream);
}

// ============================================================================
// 3. LIVE BOARD & LEADERSHIP SCORECARD
// ============================================================================
export async function renderLiveAruiBoardScorecard(payload: any, outStream: NodeJS.WritableStream): Promise<void> {
  const meta = buildLiveMeta(
    payload,
    'Boardroom Governance & Risk Scorecard',
    'RPT-ARII-BRD',
    'Board of Governors, Chancellor & Audit Committee'
  );
  const builder = new AruiVectorReportBuilder(meta, 1);

  builder.drawCoverPage(
    'Board & Leadership\nGovernance Scorecard',
    `Concise executive governance summary, safeguard compliance status, and risk priorities for ${meta.institutionName}.`
  );

  builder.startSectionPage(
    'Section 01 · Governing Board Brief',
    `${meta.institutionName} — Board Scorecard`,
    'Headline resilience posture, statutory/safeguard gate compliance, and priority fiduciary oversight areas.'
  );
  drawStandardScoreAndPosture(builder, payload);
  drawSafeguardGatesSection(builder, payload);

  builder.startSectionPage(
    'Section 02 · Strategic Matrix & Oversight',
    '11-Domain Board Summary & Immediate Actions',
    'Domain posture vs. calibrated board targets with immediate risk controls.'
  );
  drawDomainsSection(builder, payload, true);
  drawStrengthsAndRisksSection(builder, payload);
  drawGovernanceFooterSection(builder, payload);

  await builder.finalize(outStream);
}

// ============================================================================
// 4. LIVE EVIDENCE & INTEGRITY DOSSIER
// ============================================================================
export async function renderLiveAruiEvidenceDossier(payload: any, outStream: NodeJS.WritableStream): Promise<void> {
  const meta = buildLiveMeta(
    payload,
    'Evidence Integrity & Verification Dossier',
    'RPT-ARII-EVI',
    'External Verification Panel, Internal Audit & Accreditation Office'
  );
  const builder = new AruiVectorReportBuilder(meta, 1);

  builder.drawCoverPage(
    'Evidence & Verification\nIntegrity Dossier',
    `Cryptographic provenance register, assessor verification levels (E0–E4), authenticity checks, and metric linkage for ${meta.institutionName}.`
  );

  const items: any[] = Array.isArray(payload.evidence?.items) ? payload.evidence.items : [];
  const reviewedCount = items.filter((i) => ['REVIEWED', 'CORROBORATED'].includes(i.status)).length;
  const e2PlusCount = items.filter((i) => ['E2', 'E3', 'E4'].includes(i.evidenceLevel)).length;

  builder.startSectionPage(
    'Section 01 · Evidence Provenance Overview',
    `${meta.institutionName} — Evidence Integrity Register`,
    'Verification status across all submitted institutional artifacts under P0-6 Evidence Guard rules.'
  );
  builder.drawKpiRow(builder.cursorY, [
    { label: 'SUBMITTED ARTIFACTS', value: `${payload.evidence?.submittedCount ?? items.length}`, sub: 'Documents, links & records' },
    { label: 'ASSESSOR REVIEWED', value: `${reviewedCount}`, sub: `${payload.evidence?.verifiedCount ?? 0} valid metric links` },
    { label: 'OPERATIONAL (E2+)', value: `${e2PlusCount}`, sub: 'Meets operational threshold' },
    { label: 'GUIDELINE RATING', value: `${payload.evidence?.guidelineCompliance || 'Emerging'}`, sub: `Confidence: ${String(payload.executiveSummary?.evidenceConfidence || 'unverified').toUpperCase()}` },
  ]);

  builder.drawCallout(
    builder.cursorY,
    'Evidence Guard Integrity Standard',
    'ARII separates capability claims from supporting evidence. High maturity claims (Level 3+) require dated operating artifacts (E2+), independent corroboration, and absence of material contradictions.',
    'teal'
  );

  builder.drawSubheading('Submitted Institutional Artifacts & Verification Ledger');
  if (items.length > 0) {
    builder.drawTable(
      [
        { header: 'Artifact Title & Kind', width: 135 },
        { header: 'File / SHA-256 Prefix', width: 98 },
        { header: 'Lvl', width: 34, align: 'center' },
        { header: 'Auth / Currency', width: 76, align: 'center' },
        { header: 'Linked Metrics', width: 74 },
        { header: 'Assessor Finding', width: 90 },
      ],
      items.map((it: any) => [
        { text: `${it.title}\n[${String(it.kind || 'document').toUpperCase()} · ${it.status}]`, bold: true },
        {
          text: `${it.fileName || it.url || 'Descriptor'}\n${it.fileHash ? `SHA256:${String(it.fileHash).slice(0, 12)}` : 'Non-file record'}`,
        },
        { text: it.evidenceLevel || 'E1', bold: true, color: ['E3', 'E4'].includes(it.evidenceLevel) ? ARUI_PALETTE.EMERALD : ARUI_PALETTE.TEAL },
        {
          text: `${it.authenticityStatus || 'pending'}\n(${it.temporalValidityStatus || 'valid'})`,
          color: ['verified', 'passed'].includes(it.authenticityStatus) ? ARUI_PALETTE.EMERALD : ARUI_PALETTE.AMBER,
        },
        { text: Array.isArray(it.linkedMetrics) && it.linkedMetrics.length > 0 ? it.linkedMetrics.join(', ') : 'General / Pending' },
        { text: it.assessorComments || 'Pending detailed comment' },
      ]),
      { fontSize: 6.9, padY: 4 }
    );
  } else {
    builder.drawParagraph('No evidence items have been uploaded for this assessment cycle yet.');
  }

  drawSafeguardGatesSection(builder, payload);
  drawGovernanceFooterSection(builder, payload);

  await builder.finalize(outStream);
}

// ============================================================================
// 5 & 6. LIVE TRANSFORMATION ROADMAP & TRANSFORMATION REPORT
// ============================================================================
export async function renderLiveAruiTransformationRoadmap(payload: any, outStream: NodeJS.WritableStream): Promise<void> {
  await renderTransformationCore(payload, outStream, 'roadmap');
}

export async function renderLiveAruiTransformationReport(payload: any, outStream: NodeJS.WritableStream): Promise<void> {
  await renderTransformationCore(payload, outStream, 'report');
}

async function renderTransformationCore(
  payload: any,
  outStream: NodeJS.WritableStream,
  variant: 'roadmap' | 'report'
): Promise<void> {
  const isRoadmap = variant === 'roadmap';
  const meta = buildLiveMeta(
    payload,
    isRoadmap ? 'Strategic 3-Horizon Transformation Roadmap' : 'Institutional Transformation & Continuity Report',
    isRoadmap ? 'RPT-ARII-RDM' : 'RPT-ARII-TRF',
    'Vice-Chancellor, Transformation PMO, Deans & CIO'
  );
  const builder = new AruiVectorReportBuilder(meta, 1);

  builder.drawCoverPage(
    isRoadmap ? 'Strategic Transformation\nRoadmap (P0-9)' : 'Institutional Transformation\n& Continuity Report',
    `Sequenced 90-day, 12-month, and 3-year remediation milestones, score trajectory, and gap closure plan for ${meta.institutionName}.`
  );

  builder.startSectionPage(
    'Section 01 · Transformation Trajectory',
    `${meta.institutionName} — Remediation & Score Trajectory`,
    'Live capability trajectory across score runs, active 90-day milestones, and institutional transformation actions.'
  );
  drawStandardScoreAndPosture(builder, payload);

  // Live Score Runs Trajectory Table
  const runs: any[] = Array.isArray(payload.transformationTracking?.scoreRuns)
    ? payload.transformationTracking.scoreRuns
    : [];
  if (runs.length > 0) {
    builder.drawSubheading('Assessment Score Run History & Delta');
    builder.drawTable(
      [
        { header: 'Run', width: 42, align: 'center' },
        { header: 'Status', width: 76, align: 'center' },
        { header: 'Overall Score', width: 78, align: 'right' },
        { header: 'Confidence', width: 82, align: 'center' },
        { header: 'Recorded Date', width: 88, align: 'center' },
        { header: 'Progression Summary', width: 141 },
      ],
      runs.map((r: any, idx: number) => {
        const prev = idx > 0 ? runs[idx - 1] : null;
        const delta =
          prev && prev.overallScore !== null && r.overallScore !== null
            ? Number(r.overallScore) - Number(prev.overallScore)
            : null;
        return [
          { text: `#${r.runNumber ?? idx + 1}`, bold: true },
          { text: r.scoreStatus || (r.isProvisional ? 'PROVISIONAL' : 'COMPUTED'), bold: true },
          {
            text: r.overallScore !== null && r.overallScore !== undefined ? `${Number(r.overallScore).toFixed(1)}%` : 'Withheld',
            bold: true,
            color: scoreColor(r.overallScore),
          },
          { text: String(r.evidenceConfidence || '—').toUpperCase() },
          { text: formatDate(r.createdAt) },
          {
            text:
              delta !== null
                ? `Delta vs Run #${prev.runNumber ?? idx}: ${delta >= 0 ? '+' : ''}${delta.toFixed(2)} pts`
                : 'Baseline score run',
          },
        ];
      })
    );
  }

  // P0-9 Sequenced Roadmap Items (prioritize active/completed + top 25 priority milestones)
  builder.startSectionPage(
    'Section 02 · P0-9 Sequenced Roadmap Milestones',
    'Prioritized 90-Day, 12-Month & 3-Year Interventions',
    'Milestones generated from verified metric gaps and institutional root-cause diagnostics (active/completed items prioritized).'
  );
  const rawP09Items: any[] = Array.isArray(payload.p09Snapshot?.roadmapItems)
    ? payload.p09Snapshot.roadmapItems
    : Array.isArray(payload.p09Snapshot?.roadmap)
      ? payload.p09Snapshot.roadmap
      : [];
  const p09Items = [...rawP09Items]
    .sort((a: any, b: any) => {
      const rankStatus = (s: string) => (s === 'COMPLETED' ? 0 : s === 'IN_PROGRESS' ? 1 : 2);
      return rankStatus(String(a.action_status || a.status || 'PLANNED')) - rankStatus(String(b.action_status || b.status || 'PLANNED'));
    })
    .slice(0, 24);
  if (p09Items.length > 0) {
    builder.drawParagraph(
      `Showing top ${p09Items.length} of ${rawP09Items.length} P0-9 sequenced institutional milestones across 90-day, 12-month, and 3-year horizons.`,
      { italic: true, color: ARUI_PALETTE.MUTED, gapAfter: 6 }
    );
    builder.drawTable(
      [
        { header: 'Horizon', width: 62, align: 'center' },
        { header: 'Metric', width: 58, align: 'center' },
        { header: 'Intervention Milestone', width: 197 },
        { header: 'Accountable Owner', width: 98 },
        { header: 'Status', width: 92, align: 'center' },
      ],
      p09Items.map((it: any) => {
        const st = String(it.action_status || it.actionStatus || it.status || 'PLANNED');
        return [
          { text: String(it.horizon || '90_DAY').replace('_', ' '), bold: true },
          { text: it.metricCode || it.metric_code || '-', color: ARUI_PALETTE.TEAL, bold: true },
          { text: it.title || it.interventionTitle || it.intervention_title || 'Target Intervention' },
          { text: it.ownerRole || it.owner_role || 'Designated Lead' },
          {
            text: st,
            bold: true,
            color:
              st === 'COMPLETED'
                ? ARUI_PALETTE.EMERALD
                : st === 'IN_PROGRESS'
                  ? ARUI_PALETTE.BLUE
                  : ARUI_PALETTE.MUTED,
          },
        ];
      }),
      { fontSize: 6.9, padY: 3.6 }
    );
  } else {
    const seqHorizons: any[] = Array.isArray(payload.transformationRoadmap) ? payload.transformationRoadmap : [];
    for (const h of seqHorizons) {
      builder.drawSubheading(`${h.horizon}: ${h.title}`);
      builder.drawBulletList(h.interventions || []);
    }
  }

  // Custom Transformation Actions
  const customActions: any[] = Array.isArray(payload.transformationTracking?.actions)
    ? payload.transformationTracking.actions
    : [];
  if (customActions.length > 0) {
    builder.drawSubheading('Institutional Transformation Action Register');
    builder.drawTable(
      [
        { header: 'Domain', width: 46, align: 'center' },
        { header: 'Action Title', width: 170 },
        { header: 'Owner', width: 95 },
        { header: 'Measurable Result', width: 120 },
        { header: 'Status', width: 76, align: 'center' },
      ],
      customActions.map((a: any) => [
        { text: a.domainCode || 'ALL', bold: true, color: ARUI_PALETTE.TEAL },
        { text: a.title || 'Action', bold: true },
        { text: a.ownerName || 'Assigned Lead' },
        { text: a.measurableResult || 'Milestone verification' },
        { text: String(a.status || 'PLANNED') },
      ]),
      { fontSize: 7.0 }
    );
  }

  // Domain Gap Closure Table
  const gapRows: any[] = Array.isArray(payload.gapAnalysis) ? payload.gapAnalysis : [];
  if (gapRows.length > 0) {
    builder.drawSubheading('11-Domain Gap Analysis & Remediation Schedule');
    builder.drawTable(
      [
        { header: 'Code', width: 38, align: 'center' },
        { header: 'Domain', width: 120 },
        { header: 'Maturity', width: 68, align: 'center' },
        { header: 'Horizon', width: 88 },
        { header: 'Recommended Action', width: 193 },
      ],
      gapRows.map((g: any) => [
        { text: g.domainCode, bold: true, color: ARUI_PALETTE.TEAL },
        { text: g.domainName, bold: true },
        { text: `L${g.observedMaturity} to L${g.requiredMaturity}` },
        { text: g.targetHorizon || 'Next Cycle' },
        { text: g.recommendedAction || 'Maintain capability' },
      ]),
      { fontSize: 6.7, padY: 3.2 }
    );
  }

  drawGovernanceFooterSection(builder, payload);
  await builder.finalize(outStream);
}

// ============================================================================
// 7, 8, 9. LIVE AUDIENCE PERSPECTIVE PDF REPORTS (PARENT, STUDENT, EMPLOYER)
// ============================================================================
export async function renderLiveAruiParentReport(payload: any, outStream: NodeJS.WritableStream): Promise<void> {
  await renderLiveAudienceCore(payload, outStream, 'parents');
}

export async function renderLiveAruiStudentReport(payload: any, outStream: NodeJS.WritableStream): Promise<void> {
  await renderLiveAudienceCore(payload, outStream, 'students');
}

export async function renderLiveAruiEmployerReport(payload: any, outStream: NodeJS.WritableStream): Promise<void> {
  await renderLiveAudienceCore(payload, outStream, 'employers');
}

async function renderLiveAudienceCore(
  payload: any,
  outStream: NodeJS.WritableStream,
  audienceKey: 'parents' | 'students' | 'employers'
): Promise<void> {
  const config = {
    parents: {
      subtitle: 'Parent Interpretation Report',
      code: 'RPT-ARII-PAR',
      coverTitle: 'Parent & Family\nAI Readiness Perspective',
      coverSub: 'Clear institutional transparency on academic integrity, safe AI governance, faculty mentorship, and graduate readiness.',
      audience: 'Parents, Families & Prospective Applicants',
      lensTitle: 'What This Verified Evaluation Means for Families',
      lensBody:
        'Parents and families need trustworthy confirmation that the university is adapting curricula responsibly, protecting assessment fairness, governing student data privacy, and preparing graduates with durable critical thinking alongside practical AI literacy.',
    },
    students: {
      subtitle: 'Student Interpretation Report',
      code: 'RPT-ARII-STU',
      coverTitle: 'Student Experience &\nAI Capability Perspective',
      coverSub: 'Insights into ethical AI tool access, learning assessment redesign, career-aligned skills, and student voice in governance.',
      audience: 'Current Students, Student Unions & Prospective Learners',
      lensTitle: 'What This Verified Evaluation Means for Students',
      lensBody:
        'Students benefit from transparent rules on permitted AI assistance, equitable access to modern tools and computing resources, authentic project-based learning, and credible skill portfolios respected by employers.',
    },
    employers: {
      subtitle: 'Employer Interpretation Report',
      code: 'RPT-ARII-EMP',
      coverTitle: 'Employer & Talent Partner\nReadiness Perspective',
      coverSub: 'Evidence-backed evaluation of graduate AI fluency, applied problem-solving, research integrity, and industry co-design.',
      audience: 'Corporate Recruiters, R&D Partners & Workforce Leaders',
      lensTitle: 'What This Verified Evaluation Means for Employers',
      lensBody:
        'Employers rely on evidence—not marketing claims—showing how rigorously an institution trains students to work alongside AI tools safely, verify outputs critically, safeguard proprietary data, and ship real-world outcomes.',
    },
  }[audienceKey];

  const meta = buildLiveMeta(payload, config.subtitle, config.code, config.audience);
  const builder = new AruiVectorReportBuilder(meta, 1);

  builder.drawCoverPage(config.coverTitle, `${config.coverSub} (${meta.institutionName})`);

  builder.startSectionPage(
    `Section 01 · ${config.subtitle}`,
    `${meta.institutionName} — Verified Snapshot`,
    config.coverSub
  );
  drawStandardScoreAndPosture(builder, payload, config.lensBody);
  drawSafeguardGatesSection(builder, payload);

  builder.startSectionPage(
    'Section 02 · Domain Capability Overview',
    'How the Institution Performs Across All 11 Domains',
    'Evidence-bounded scores and verified maturity progress compared against context targets.'
  );
  drawDomainsSection(builder, payload, true);

  builder.startSectionPage(
    'Section 03 · Strengths, Focus Areas & Commitments',
    'Transparent Priorities & Next-Cycle Commitments',
    'Verified institutional strengths, areas receiving structured investment, and active 90-day roadmap milestones.'
  );
  drawStrengthsAndRisksSection(builder, payload);

  const rawRoadmap: any[] = Array.isArray(payload.p09Snapshot?.roadmapItems)
    ? payload.p09Snapshot.roadmapItems
    : Array.isArray(payload.p09Snapshot?.roadmap)
      ? payload.p09Snapshot.roadmap
      : [];
  const ninetyDay: any[] = rawRoadmap.filter(
    (r: any) => (r.horizon || '90_DAY') === '90_DAY'
  );
  if (ninetyDay.length > 0) {
    builder.drawSubheading('Active 90-Day Improvement Commitments');
    builder.drawBulletList(
      ninetyDay.slice(0, 6).map(
        (r: any) =>
          `${r.metricCode || r.metric_code}: ${r.title || r.interventionTitle || r.intervention_title} (${r.action_status || r.actionStatus || r.status || 'PLANNED'})`
      ),
      { bulletColor: ARUI_PALETTE.BLUE }
    );
  }

  drawGovernanceFooterSection(builder, payload);
  await builder.finalize(outStream);
}
