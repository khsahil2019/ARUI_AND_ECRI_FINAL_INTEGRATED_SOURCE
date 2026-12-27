import { query } from '../../db/index.js';
import { calculateScoreRun } from '../scoring/engine.js';
import { buildContinuityReport } from '../arii/continuity.service.js';
import { generateAndPersistP09Snapshot, getLatestP09Snapshot } from '../arii/diagnosisRoadmap.service.js';

export async function buildAssessmentReportPayload(
  assessmentId: string,
  options: { previewOnly?: boolean; calculationOverride?: any } = {}
): Promise<any> {
  const aRes = await query(
    `SELECT a.*, i.name as institution_name, i.state as institution_state, i.district as institution_district, 
            m.version as methodology_version, m.product_code as mv_product_code, p.name as product_name, p.tagline as product_tagline
     FROM assessments a
     JOIN institutions i ON i.id = a.institution_id
     JOIN methodology_versions m ON m.id = a.methodology_version_id
     LEFT JOIN products p ON p.code = a.product_code
     WHERE a.id = $1`,
    [assessmentId]
  );

  if (aRes.rows.length === 0) {
    throw new Error('Assessment not found');
  }

  const assessment = aRes.rows[0];
  const isEcri = assessment.product_code === 'ecri' || assessment.mv_product_code === 'ecri';
  const productCode = isEcri ? 'ecri' : 'arui';
  const productName = isEcri ? 'Employability & Career Readiness Index (ECRI)' : 'Institutional AI Resilience Index (ARII)';
  // Keep productCode='arui' internally for backward compatibility; ARII is the user-facing brand.
  const productAcronym = isEcri ? 'ECRI' : 'ARII';

  // 1. Fetch Dynamic Brand Configuration (Admin Controlled)
  const brandRes = await query(
    `SELECT * FROM brand_configs 
     WHERE product_code = $1 AND (institution_id = $2 OR institution_id IS NULL)
     ORDER BY institution_id DESC NULLS LAST LIMIT 1`,
    [productCode, assessment.institution_id]
  );
  const brandConfig = brandRes.rows[0] || {
    logo_url: null,
    header_text: isEcri ? 'ECRI — Employability & Career Readiness Index' : 'ARII — Institutional AI Resilience Index',
    footer_text: isEcri ? 'Confidential & Proprietary © ECRI Global Institutional Benchmark' : 'Institutional AI Resilience Index (ARII) · Developmental Assessment',
    contact_email: isEcri ? 'evaluations@ecri.org' : 'institutional-assessment-contact@example.org',
    contact_phone: '+1 (800) 555-ARII',
  };

  // 2. Fetch 25-Field Institutional Profile
  const profRes = await query(
    `SELECT values_json FROM institution_profiles WHERE assessment_id = $1 ORDER BY updated_at DESC LIMIT 1`,
    [assessmentId]
  );
  const pValues = profRes.rows[0]?.values_json || {};

  // 3. Calculate Server-Side Scoring & Diagnostics
  const rawCalculation = await calculateScoreRun(assessmentId, assessment.methodology_version_id, { enforceEvidenceGuard: true });
  const calculation = options.calculationOverride ? { ...rawCalculation, ...options.calculationOverride } : rawCalculation;

  // 4. Fetch Metrics, Capabilities & Evidence Links for Metric Traceability pinned to methodology version
  const metricsRes = await query(
    `SELECT m.*, d.name as domain_name, c.name as capability_name
     FROM metrics m
     JOIN domains d ON d.code = m.domain_code AND (d.methodology_version_id = $1 OR d.methodology_version_id IS NULL)
     LEFT JOIN capabilities c ON c.full_code = CONCAT(m.domain_code, '-', m.code) AND (c.methodology_version_id = $1 OR c.methodology_version_id IS NULL)
     WHERE m.methodology_version_id = $1 OR m.methodology_version_id IS NULL
     ORDER BY m.domain_code, m.sort_order ASC`,
    [assessment.methodology_version_id]
  );

  const evidenceRes = await query(
    `SELECT e.*,
            er.level as reviewed_level,
            er.authenticity_status,
            er.temporal_validity_status,
            er.comments as assessor_comments
     FROM evidence_items e
     LEFT JOIN LATERAL (
       SELECT level, authenticity_status, temporal_validity_status, comments
       FROM evidence_reviews
       WHERE evidence_id = e.id
       ORDER BY created_at DESC, id DESC
       LIMIT 1
     ) er ON true
     WHERE e.assessment_id = $1
     ORDER BY e.created_at DESC`,
    [assessmentId]
  );
  const evidenceItems = evidenceRes.rows;

  const evLinksRes = await query(
    `SELECT el.metric_full_code, e.title, e.file_name, COALESCE(er.level, e.evidence_level) as evidence_level, e.status,
            COALESCE(er.temporal_validity_status, 'valid') as temporal_validity_status,
            COALESCE(er.authenticity_status, 'verified') as authenticity_status,
            e.source_origin, e.id as evidence_id
     FROM evidence_metric_links el
     JOIN evidence_items e ON e.id = el.evidence_id
     LEFT JOIN LATERAL (
       SELECT level, temporal_validity_status, authenticity_status
       FROM evidence_reviews
       WHERE evidence_id = e.id
       ORDER BY created_at DESC, id DESC
       LIMIT 1
     ) er ON true
     WHERE e.assessment_id = $1`,
    [assessmentId]
  );
  const metricEvidenceMap: Record<string, any[]> = {};
  const linksByEvidenceId: Record<string, string[]> = {};
  for (const el of evLinksRes.rows) {
    if (!metricEvidenceMap[el.metric_full_code]) metricEvidenceMap[el.metric_full_code] = [];
    metricEvidenceMap[el.metric_full_code].push(el);
    if (!linksByEvidenceId[el.evidence_id]) linksByEvidenceId[el.evidence_id] = [];
    if (!linksByEvidenceId[el.evidence_id].includes(el.metric_full_code)) {
      linksByEvidenceId[el.evidence_id].push(el.metric_full_code);
    }
  }

  const detailedEvidenceItems = evidenceItems.map((e: any) => ({
    id: e.id,
    title: e.title,
    kind: e.kind || (e.url ? 'url' : e.file_name ? 'document' : 'note'),
    evidenceType: e.evidence_type || 'Institutional Evidence',
    fileName: e.file_name || null,
    url: e.url || null,
    fileSizeBytes: e.file_size ? Number(e.file_size) : 0,
    fileHash: e.file_hash || null,
    sourceOrigin: e.source_origin || 'INSTITUTIONAL_UPLOAD',
    periodCovered: e.period_covered || 'Current cycle',
    evidenceLevel: e.reviewed_level || e.evidence_level || 'E1',
    status: String(e.status || 'SUBMITTED').toUpperCase(),
    authenticityStatus: e.authenticity_status || 'pending',
    temporalValidityStatus: e.temporal_validity_status || 'valid',
    assessorComments: e.assessor_comments || '',
    linkedMetrics: linksByEvidenceId[e.id] || (e.evidence_item_code ? [e.evidence_item_code] : []),
    createdAt: e.created_at ? new Date(e.created_at).toISOString() : null,
  }));

  // Build Full Canonical Metric Traceability Appendix
  const metricAuditAppendix = metricsRes.rows.map((m: any) => {
    const calc = calculation.metricResults[m.full_code];
    const evLinks = metricEvidenceMap[m.full_code] || [];
    const evSummary = evLinks.length > 0 ? evLinks.map((e) => `${e.file_name} (${e.evidence_level || 'E2'})`).join(', ') : 'None submitted';

    const isHeld = calc?.isHeld || (calculation.heldMetrics || []).includes(m.full_code) || calc?.evidenceGuard?.status === 'held_contradiction';
    const isNa = !!calc?.isNa;
    const hasScore = calc?.score !== null && calc?.score !== undefined;
    const hasMaturity = calc?.maturity !== null && calc?.maturity !== undefined;

    const validEv = evLinks.filter((e: any) =>
      e.temporal_validity_status !== 'expired' &&
      e.temporal_validity_status !== 'invalid' &&
      e.authenticity_status !== 'conflicting_dates'
    );
    const hasE2PlusValid = validEv.some((e: any) => ['E2', 'E3', 'E4'].includes(e.evidence_level));

    let assessorStatus = 'not assessed';
    if (isHeld) {
      assessorStatus = 'held';
    } else if (isNa) {
      assessorStatus = 'N/A accepted';
    } else if (hasScore) {
      if (hasE2PlusValid) {
        assessorStatus = 'evidence-supported';
      } else {
        assessorStatus = 'scored';
      }
    } else if (hasMaturity) {
      assessorStatus = 'needs-more-evidence';
    } else {
      assessorStatus = 'not assessed';
    }

    return {
      domainCode: m.domain_code,
      domainName: m.domain_name,
      capabilityCode: m.code,
      capabilityName: m.capability_name || `Capability ${m.code}`,
      metricCode: m.full_code,
      metricName: m.name,
      applicable: !isNa && !isHeld,
      maturity: calc?.maturity ?? '—',
      implementation: calc?.implementation ?? '—',
      outcomes: calc?.outcomes ?? '—',
      score: hasScore ? `${calc.score}%` : (isHeld ? 'Held' : 'Pending'),
      status: isNa ? 'N/A' : (isHeld ? 'Held' : (hasScore ? 'Assessed' : 'Not Assessed')),
      evidenceReference: evSummary,
      assessorStatus,
      isHeld,
      heldReason: calc?.heldReason || null,
    };
  });

  // Build 11-Domain Breakdown
  const domainsList = Object.values(calculation.domainResults).map((d: any) => {
    const domainMetrics = metricAuditAppendix.filter((m) => m.domainCode === d.code);
    const assessedDomainMetrics = domainMetrics.filter((m) => m.status === 'Assessed');

    const domainStrengths: string[] = [];
    const domainGaps: string[] = [];

    if (d.assessed && d.domainScore !== null) {
      if (d.domainScore >= 60) {
        domainStrengths.push(`Domain demonstrates established capability (Score: ${d.domainScore}%, Level ${d.currentMaturity}).`);
      } else {
        domainGaps.push(`Domain capability requires acceleration (Score: ${d.domainScore}%, Level ${d.currentMaturity} vs Required Level ${d.requiredMaturity}).`);
      }
    } else {
      domainGaps.push('Domain assessment pending full evidence submission and evaluation.');
    }

    return {
      code: d.code,
      name: d.name,
      assessed: d.assessed,
      domainScore: d.domainScore,
      currentMaturity: d.currentMaturity,
      requiredMaturity: d.requiredMaturity,
      transformationDistance: d.transformationDistance,
      evidenceConfidence: d.evidenceConfidence,
      assessedMetricsCount: assessedDomainMetrics.length,
      totalMetricsCount: domainMetrics.length,
      strengths: domainStrengths,
      gaps: domainGaps,
    };
  });

  const assessedCount = calculation.assessedDomainsCount;
  const isPartial = calculation.isPartial;

  // 5. Construct Structured Priorities & Transformation Roadmap
  const observedFindings: string[] = [];
  const diagnostics: string[] = [];
  const genericRecommendations: string[] = isEcri ? [
    'Institutionalize senior corporate advisory councils across every major academic faculty.',
    'Mandate 12-week credit-bearing internships with formal industry supervisor performance rubrics.',
    'Align degree curricula with forward-looking industry skill forecasts on an annual Board of Studies cadence.'
  ] : [
    'Establish an institutional AI observatory to monitor evolving technology and regulatory standards.',
    'Integrate multi-source authentic capability verification across core graduating cohorts.',
    'Maintain versioned audit trails and documentation for high-stakes institutional AI deployments.',
  ];
  const institutionSpecificRecommendations: string[] = [];

  const underperformingDomains = domainsList.filter((d) => d.assessed && d.transformationDistance !== null && d.transformationDistance > 0);
  underperformingDomains.sort((a, b) => (b.transformationDistance || 0) - (a.transformationDistance || 0));

  if (underperformingDomains.length > 0) {
    const highestLag = underperformingDomains[0];
    observedFindings.push(
      `Observed capability lag in ${highestLag.name} (${highestLag.code}) where evaluated maturity (Level ${highestLag.currentMaturity}) lags context-calibrated target (Level ${highestLag.requiredMaturity}) by +${highestLag.transformationDistance} levels.`
    );
    institutionSpecificRecommendations.push(
      `Prioritize transformation roadmap in ${highestLag.name} (${highestLag.code}) to close the +${highestLag.transformationDistance}-level maturity gap.`
    );

    if (underperformingDomains.length > 1) {
      const secondLag = underperformingDomains[1];
      observedFindings.push(
        `Secondary transformation requirement identified in ${secondLag.name} (${secondLag.code}) with a target maturity gap of +${secondLag.transformationDistance} levels.`
      );
      institutionSpecificRecommendations.push(
        `Implement operational capability milestones and faculty enablement for ${secondLag.name} (${secondLag.code}).`
      );
    }
  } else if (assessedCount > 0) {
    observedFindings.push('Evaluated domains currently satisfy baseline context-calibrated maturity targets.');
  }

  for (const c of calculation.contradictions) {
    diagnostics.push(`Cross-domain signal (${c.title || c.ruleId}): ${c.message || c.body}`);
  }

  // 6. Build Detailed Gap Analysis Matrix
  const gapAnalysis = domainsList.map((d) => {
    const gap = d.transformationDistance || 0;
    let priority = 'Low';
    if (gap >= 2) priority = 'Critical';
    else if (gap === 1) priority = 'High';
    else if (gap === 0) priority = 'Satisfied';

    return {
      domainCode: d.code,
      domainName: d.name,
      observedMaturity: d.currentMaturity ?? 0,
      requiredMaturity: d.requiredMaturity ?? 3,
      gap,
      priority,
      recommendedAction: gap > 0
        ? `Define and implement a targeted improvement for ${d.name}, with an accountable owner, a measurable baseline and outcome evidence.`
        : 'Maintain capability benchmarks and review evidence quality during quarterly check-ins.',
      ownerRole: 'Assign an accountable dean/director or functional lead',
      targetHorizon: gap >= 2 ? 'First 90 days: design and begin priority intervention' : gap === 1 ? 'Next 3–12 months: close the documented gap' : 'Quarterly maintenance',
      successMeasure: 'Set a baseline, target, coverage denominator, reporting period and evidence source before implementation.',
      reviewCadence: 'Every 90 days',
      consultancySupport: gap > 0 ? 'Optional specialist support may help with baseline design, process redesign, faculty development, implementation planning or outcome measurement. Define scope and deliverables separately.' : 'No specialist support implied; consider only if the institution identifies a specific need.'
    };
  });

  // 7. Build Sequenced 3-Horizon Transformation Roadmap
  const transformationRoadmap = [
    {
      horizon: 'Horizon 1 (0–6 Months)',
      title: 'Foundation, Governance & Compliance Mandates',
      interventions: [
        `Formally establish ${productAcronym} Executive Oversight Council under Governing Board.`,
        'Publish institutional guidelines and baseline quality audit rubrics across all academic faculties.',
        'Address immediate high-vulnerability capability bottlenecks in ' + (underperformingDomains[0]?.name || 'core areas')
      ]
    },
    {
      horizon: 'Horizon 2 (6–18 Months)',
      title: 'Operational Depth & Systematic Implementation',
      interventions: [
        'Roll out mandatory faculty upskilling and industry immersion programs.',
        'Integrate authentic project-based and capstone evaluations into undergraduate degree requirements.',
        'Establish automated outcome tracking and longitudinal graduate intelligence systems.'
      ]
    },
    {
      horizon: 'Horizon 3 (18–36 Months)',
      title: 'Institutional Integration & Sector Leadership Benchmark',
      interventions: [
        'Achieve cross-domain integration with continuous labor market calibration.',
        'Expand global corporate co-design partnerships and specialized research incubation hubs.',
        'Benchmark institutional performance against national and international sector leaders.'
      ]
    }
  ];

  // Authoritative status flags directly from calculation
  const isProvisional = Boolean(
    calculation.isProvisional ||
    (calculation.heldMetrics && calculation.heldMetrics.length > 0) ||
    (calculation.flags || []).includes('MATERIAL_CONTRADICTION') ||
    (calculation.flags || []).includes('OUTCOME_DENOMINATOR_UNVALIDATED') ||
    (calculation.flags || []).includes('AG-DENOMINATOR')
  );

  const hasValidOverallScore = calculation.overallScore !== null && calculation.overallScore !== undefined;

  // 8. Evaluate Badges from Generic Badge Engine
  // Policy Decision: Badges represent verified benchmark achievements and can NEVER be awarded
  // on provisional or partial assessments, or assessments without an authoritative overall score.
  // Badges are strictly awarded only on final, complete assessments with valid overall scores.
  const earnedBadges: any[] = [];
  if (!isProvisional && !isPartial && hasValidOverallScore) {
    const badgeRes = await query(`SELECT * FROM badge_definitions WHERE product_code = $1 AND is_active = true`, [productCode]);
    const overallScoreVal = calculation.overallScore || 0;

    for (const b of badgeRes.rows) {
      const crit = b.criteria_json || {};
      let earned = false;
      const minScore = crit.minOverallScore ?? crit.minScore;
      if (minScore && overallScoreVal >= minScore) {
        earned = true;
      } else if (crit.minD03Score && crit.minD04Score) {
        const d03 = domainsList.find(d => d.code === 'D03');
        const d04 = domainsList.find(d => d.code === 'D04');
        if ((d03?.domainScore || 0) >= crit.minD03Score && (d04?.domainScore || 0) >= crit.minD04Score) {
          earned = true;
        }
      } else if (crit.requiredDimensions && Array.isArray(crit.requiredDimensions)) {
        const matchScores = domainsList.filter(d => crit.requiredDimensions.includes(d.code) && (d.domainScore || 0) >= (crit.minAverageScore || 70));
        if (matchScores.length === crit.requiredDimensions.length) earned = true;
      }
      if (earned) {
        earnedBadges.push({
          code: b.code,
          name: b.name,
          meaning: b.meaning,
          difficulty: b.difficulty,
          icon: b.icon,
          validityMonths: b.validity_months,
          awardedDate: new Date().toISOString()
        });
      }
    }
  }

  // 9. Build Canonical 25-Field Profile Object
  const fullProfileGroups = [
    {
      group: 'Institutional Identity & Demographics',
      fields: [
        { id: 'IP01', label: 'Institution name', value: pValues.IP01 || pValues.IP01_INST_NAME || assessment.institution_name || 'Not provided' },
        { id: 'IP02', label: 'Institution type', value: pValues.IP02 || pValues.IP02_INST_TYPE || 'Not provided' },
        { id: 'IP03', label: 'Governance type', value: pValues.IP03 || pValues.IP03_GOVERNANCE_TYPE || 'Not provided' },
        { id: 'IP04', label: 'State', value: pValues.IP04 || pValues.IP04_STATE || assessment.institution_state || 'Not provided' },
        { id: 'IP05', label: 'District', value: pValues.IP05 || pValues.IP05_DISTRICT || assessment.institution_district || 'Not provided' },
        { id: 'IP06', label: 'Location', value: pValues.IP06 || pValues.IP06_LOCATION || 'Not provided' },
        { id: 'IP07', label: 'Year established', value: pValues.IP07 || pValues.IP07_YEAR_ESTABLISHED || 'Not provided' },
      ],
    },
    {
      group: 'Academic Scale & Programmes',
      fields: [
        { id: 'IP08', label: 'Students', value: pValues.IP08 || pValues.IP08_STUDENT_ENROLLMENT || 'Not provided' },
        { id: 'IP09', label: 'Faculty', value: pValues.IP09 || pValues.IP09_FACULTY_COUNT || 'Not provided' },
        { id: 'IP10', label: 'Active programmes', value: pValues.IP10 || pValues.IP10_ACTIVE_PROGRAMMES || 'Not provided' },
        { id: 'IP11', label: 'UG programmes', value: pValues.IP11 || pValues.IP11_UG_PROGRAMMES || 'Not provided' },
        { id: 'IP12', label: 'PG programmes', value: pValues.IP12 || pValues.IP12_PG_PROGRAMMES || 'Not provided' },
        { id: 'IP13', label: 'Doctoral programmes', value: pValues.IP13 || pValues.IP13_DOCTORAL_PROGRAMMES || 'Not provided' },
        { id: 'IP14', label: 'Major disciplines', value: Array.isArray(pValues.IP14 || pValues.IP14_MAJOR_DISCIPLINES) ? (pValues.IP14 || pValues.IP14_MAJOR_DISCIPLINES).join(', ') : (pValues.IP14 || pValues.IP14_MAJOR_DISCIPLINES || 'Not provided') },
      ],
    },
    {
      group: 'Context Calibration & Financial Bands',
      fields: [
        { id: 'IP15', label: 'Research intensity', value: pValues.IP15 || (pValues.IP15_RESEARCH_INTENSITY ? `${pValues.IP15_RESEARCH_INTENSITY} / 5` : 'Not provided') },
        { id: 'IP16', label: 'Annual expenditure band', value: pValues.IP16 || pValues.IP16_RESOURCE_ENVELOPE || 'Not provided' },
        { id: 'IP17', label: 'Technology/IT expenditure band', value: pValues.IP17 || 'Not provided' },
        { id: 'IP18', label: 'Research funding band', value: pValues.IP18 || 'Not provided' },
      ],
    },
    {
      group: 'Ecosystem, Catchment & Mandate',
      fields: [
        { id: 'IP19', label: 'Industry engagement', value: pValues.IP19 || 'Not provided' },
        { id: 'IP20', label: 'Innovation/incubation ecosystem', value: pValues.IP20 || 'Not provided' },
        { id: 'IP21', label: 'Student catchment', value: Array.isArray(pValues.IP21) ? pValues.IP21.join(', ') : (pValues.IP21 || 'Not provided') },
        { id: 'IP22', label: 'Student mobility pattern', value: Array.isArray(pValues.IP22) ? pValues.IP22.join(', ') : (pValues.IP22 || 'Not provided') },
        { id: 'IP23', label: 'Institutional mandate', value: Array.isArray(pValues.IP23 || pValues.IP03_MANDATE) ? (pValues.IP23 || pValues.IP03_MANDATE).join(', ') : (pValues.IP23 || pValues.IP03_MANDATE || 'Not provided') },
        { id: 'IP24', label: 'Residential model', value: pValues.IP24 || 'Not provided' },
        { id: 'IP25', label: 'International exposure', value: pValues.IP25 || 'Not provided' },
      ],
    },
  ];

  // Derive evidence confidence strictly from relevant, valid, metric-linked evidence
  const validLinkedEv = evLinksRes.rows.filter((e: any) =>
    e.temporal_validity_status !== 'expired' &&
    e.temporal_validity_status !== 'invalid' &&
    e.authenticity_status !== 'conflicting_dates'
  );
  const reviewedValidLinked = validLinkedEv.filter((e: any) => e.status === 'REVIEWED' || e.status === 'CORROBORATED');
  const distinctValidOrigins = new Set(validLinkedEv.map((e: any) => e.source_origin || e.evidence_id)).size;
  const e2PlusValidCount = validLinkedEv.filter((e: any) => ['E2', 'E3', 'E4'].includes(e.evidence_level)).length;
  const submittedCount = evidenceItems.length;
  const verifiedCount = reviewedValidLinked.length;

  let computedConfidence: 'unverified' | 'preliminary' | 'corroborated' = 'unverified';
  if (isProvisional) {
    // Unresolved contradiction or release-blocking condition must not be presented as corroborated
    computedConfidence = 'unverified';
  } else if (e2PlusValidCount >= 4 && distinctValidOrigins >= 2 && reviewedValidLinked.length >= 2) {
    computedConfidence = 'corroborated';
  } else if (validLinkedEv.length >= 1 || evLinksRes.rows.length >= 1) {
    computedConfidence = 'preliminary';
  } else {
    computedConfidence = 'unverified';
  }

  // Report status hierarchy:
  // 1. provisional takes absolute precedence over preliminary (even if also partial)
  // 2. preliminary applies to partial assessments that are not provisional
  // 3. final is permitted ONLY when the assessment is complete, non-provisional, and has a valid non-null authoritative overall score
  // 4. A complete, non-provisional assessment with a null overall score is NEVER labelled final; it must fail closed to preliminary
  let reportKind: 'provisional' | 'preliminary' | 'final';
  if (isProvisional) {
    reportKind = 'provisional';
  } else if (isPartial || !hasValidOverallScore) {
    reportKind = 'preliminary';
  } else {
    reportKind = 'final';
  }

  let verificationStatus: string;
  if (isProvisional) {
    verificationStatus = 'Withheld Pending Resolution';
  } else if (isPartial || !hasValidOverallScore) {
    verificationStatus = 'Preliminary Self-Assessment';
  } else {
    verificationStatus = (computedConfidence === 'corroborated' ? 'Evidence Corroborated' : 'Preliminary Self-Assessment');
  }

  // Institution-wide overall score is strictly withheld (null) for ALL provisional, partial, or non-final assessments,
  // or when a Critical Safeguard Gate failure is active.
  const hasCriticalSafeguardFail = Boolean(calculation.safeguardSummary?.anyCriticalFailure);
  const authoritativeOverallScore =
    (isProvisional || isPartial || !hasValidOverallScore || hasCriticalSafeguardFail) ? null : calculation.overallScore;

  // 10. Public Profile Slice
  const publicProfile = {
    institutionName: assessment.institution_name,
    productCode,
    productName,
    assessmentYear: 2026,
    overallScore: authoritativeOverallScore,
    maturityTier:
      calculation.overallCurrentMaturity === null || calculation.overallCurrentMaturity === undefined
        ? 'Withheld'
        : calculation.overallCurrentMaturity >= 4.5
          ? 'Sector-Leading'
          : calculation.overallCurrentMaturity >= 3.5
            ? 'Integrated'
            : calculation.overallCurrentMaturity >= 2.5
              ? 'Structured'
              : calculation.overallCurrentMaturity >= 1.5
                ? 'Developing'
                : 'Emerging',
    evaluatedDimensionsCount: assessedCount,
    totalDimensionsCount: 11,
    dimensionHighlights: domainsList.filter(d => (d.domainScore || 0) >= 75).map(d => ({ code: d.code, name: d.name, score: d.domainScore })),
    badges: (isProvisional || isPartial || hasCriticalSafeguardFail) ? [] : earnedBadges,
    verificationStatus,
    blocksUnqualifiedReadinessClaim: Boolean(calculation.safeguardSummary?.blocksUnqualifiedReadinessClaim),
    safeguardDisclosures: calculation.safeguardSummary?.disclosures || [],
    publishedDate: new Date().toISOString()
  };

  let p09Data: any = null;
  let continuityReport: any = null;
  if (!isEcri) {
    try {
      const existingP09 = await getLatestP09Snapshot(assessmentId);
      p09Data = existingP09.diagnoses.length > 0
        ? existingP09
        : await generateAndPersistP09Snapshot({ assessmentId, scoreRunId: null, calc: calculation, actorId: null });
    } catch {
      p09Data = null;
    }
    try {
      continuityReport = await buildContinuityReport(assessment.institution_id, assessmentId);
    } catch {
      continuityReport = null;
    }
  }

  // Transformation continuity records are included in the same report payload. They never alter scores.
  const trackingRes = await query(
    `SELECT c.id, c.cycle_number, c.started_at, c.due_at, c.status AS cycle_status, c.baseline_score_run_id,
            a.id AS action_id, a.title AS action_title, a.rationale, a.owner_role, a.due_date,
            a.success_measure, a.consultancy_support, a.status AS action_status, a.progress_note
     FROM assessment_reassessment_cycles c
     LEFT JOIN transformation_actions a ON a.cycle_id = c.id
     WHERE c.assessment_id = $1
     ORDER BY c.cycle_number DESC, a.created_at ASC`,
    [assessmentId]
  ).catch(() => ({ rows: [] as any[] }));
  const scoreRunsRes = await query(
    `SELECT id, run_number, overall_score, score_status, evidence_confidence, is_provisional, is_locked, created_at
     FROM score_runs
     WHERE assessment_id = $1
     ORDER BY run_number ASC, created_at ASC`,
    [assessmentId]
  ).catch(() => ({ rows: [] as any[] }));
  const scoreRuns = scoreRunsRes.rows.map((sr: any) => ({
    id: sr.id,
    runNumber: Number(sr.run_number),
    overallScore: sr.overall_score !== null && sr.overall_score !== undefined ? Number(sr.overall_score) : null,
    scoreStatus: sr.score_status || (sr.is_provisional ? 'PROVISIONAL' : 'COMPUTED'),
    evidenceConfidence: sr.evidence_confidence || null,
    isProvisional: Boolean(sr.is_provisional),
    isLocked: Boolean(sr.is_locked),
    createdAt: sr.created_at ? new Date(sr.created_at).toISOString() : null,
  }));

  const transformationTracking = trackingRes.rows.reduce((acc: any, row: any) => {
    let cycle = acc.cycles.find((c: any) => c.id === row.id);
    if (!cycle) { cycle = { id: row.id, cycleNumber: row.cycle_number, startedAt: row.started_at, dueAt: row.due_at, status: row.cycle_status, baselineScoreRunId: row.baseline_score_run_id, actions: [] }; acc.cycles.push(cycle); }
    if (row.action_id) {
      const act = { id: row.action_id, domainCode: 'ALL', title: row.action_title, rationale: row.rationale, ownerRole: row.owner_role, ownerName: row.owner_role, dueDate: row.due_date, successMeasure: row.success_measure, measurableResult: row.success_measure, consultancySupport: row.consultancy_support, status: row.action_status, progressNote: row.progress_note };
      cycle.actions.push(act);
      acc.actions.push(act);
    }
    return acc;
  }, { cycles: [] as any[], actions: [] as any[], scoreRuns });

  let statusBanner: string;
  if (isProvisional) {
    if (calculation.heldMetrics && calculation.heldMetrics.length > 0) {
      statusBanner = `Provisional Assessment Report — Withheld / Under Review (${calculation.heldMetrics.length} Metrics Held Due to Material Contradiction)`;
    } else if ((calculation.flags || []).includes('OUTCOME_DENOMINATOR_UNVALIDATED') || (calculation.flags || []).includes('AG-DENOMINATOR')) {
      statusBanner = `Provisional Assessment Report — Withheld / Under Review (Unvalidated Outcome Denominator Flagged)`;
    } else {
      statusBanner = `Provisional Institutional Assessment Report — Review Conditions Flagged`;
    }
  } else if (isPartial) {
    statusBanner = `Preliminary Assessment Report (${assessedCount} of 11 Dimensions Evaluated)`;
  } else if (!hasValidOverallScore) {
    statusBanner = `Preliminary Assessment Report — Overall Score Withheld Pending Evaluation`;
  } else {
    statusBanner = `Final Institutional ${productAcronym} Assessment Report (11-Dimension Comprehensive)`;
  }

  const payload = {
    branding: brandConfig,
    report: {
      id: `${productAcronym}-REP-${assessmentId.substring(0, 8).toUpperCase()}`,
      productCode,
      productName,
      kind: reportKind,
      isPartial,
      isProvisional,
      heldMetricsCount: calculation.heldMetrics?.length || 0,
      assessedDomainsCount: assessedCount,
      totalDomainsCount: 11,
      generatedAt: new Date().toISOString(),
      methodologyVersion: assessment.methodology_version || (isEcri ? 'ECRI v6.0' : 'ARUI v4.0'),
      scoreRunId: `SR-${assessmentId.substring(0, 8)}`,
      templateVersion: '4.2.0',
      statusBanner,
      confidentiality: `Confidential to institutional leadership. Strictly developmental diagnostic benchmark. Non-ranking / uncertified.`,
      audience: 'Vice-Chancellor, Provost, Registrar, Deans, IQAC Leadership, Academic Council, Corporate Advisory Board',
    },
    institution: {
      id: assessment.institution_id,
      name: assessment.institution_name,
      state: pValues.IP04 || pValues.IP04_STATE || assessment.institution_state || 'Not provided',
      district: pValues.IP05 || pValues.IP05_DISTRICT || assessment.institution_district || 'Not provided',
      profile: fullProfileGroups,
      profileCompleteness: pValues && Object.keys(pValues).length >= 10 ? 'complete' : 'partial',
    },
    assessment: {
      id: assessment.id,
      productCode,
      cycle: '2026 Baseline',
      scope: isPartial ? `Partial Scope (${assessedCount} Dimensions)` : 'Comprehensive 11-Dimension Scope',
      status: assessment.status,
    },
    executiveSummary: {
      headline: isProvisional
        ? `Institutional ${productAcronym} Assessment — Provisional Diagnostic Report (Held Under Review)`
        : isPartial
          ? `Institutional ${productAcronym} Assessment — Preliminary Diagnostic Brief (${assessedCount}/11 Dimensions)`
          : !hasValidOverallScore
            ? `Institutional ${productAcronym} Assessment — Preliminary Diagnostic Brief (Overall Score Withheld)`
            : `Institutional ${productAcronym} Assessment — Executive Diagnostic Report`,
      narrative: isProvisional
        ? `This assessment has been flagged with an unresolved material condition (${calculation.heldMetrics?.length || 0} metrics held / review conditions flagged). Under institutional integrity rules, the overall assessment remains provisional and cannot be presented as a final institutional evaluation until all contradictory or unvalidated claims are formally reconciled.`
        : isPartial
          ? `This preliminary assessment evaluates ${assessedCount} of the 11 ${productAcronym} dimensions for ${assessment.institution_name}. An institution-wide overall score is withheld until full 11-dimension assessment coverage is achieved. Individual assessed dimensions provide baseline operational guidance.`
          : !hasValidOverallScore
            ? `This preliminary assessment evaluates all 11 core ${productAcronym} dimensions for ${assessment.institution_name}. An institution-wide overall score is withheld pending completion of authoritative scoring calibration. Individual assessed dimensions provide baseline operational guidance.`
            : `${assessment.institution_name} has completed evaluation across all 11 core institutional dimensions. The evaluation combines institutional profile parameters, adaptive diagnostic probes, verifiable evidence review, and independent rubric calibration.`,
      overallScore: authoritativeOverallScore,
      overallIndex: authoritativeOverallScore,
      isPartial,
      isProvisional,
      currentMaturityLevel: calculation.overallCurrentMaturity,
      requiredMaturityLevel: calculation.overallRequiredMaturity,
      transformationDistance: calculation.overallTransformationDistance,
      evidenceConfidence: computedConfidence,
    },
    overall: {
      currentMaturity: calculation.overallCurrentMaturity,
      requiredMaturity: calculation.overallRequiredMaturity,
      transformationDistance: calculation.overallTransformationDistance,
      domainScore: authoritativeOverallScore,
      isPartial,
      evidenceConfidence: computedConfidence,
    },
    domains: domainsList,
    crossDomain: {
      ruleCount: calculation.crossDomainFindings.length,
      findings: calculation.crossDomainFindings,
    },
    evidence: {
      submittedCount,
      verifiedCount,
      guidelineCompliance: verifiedCount >= 6 ? 'High' : (submittedCount >= 3 ? 'Moderate' : 'Emerging'),
      items: detailedEvidenceItems,
    },
    strengths: calculation.strengths,
    vulnerabilities: calculation.vulnerabilities,
    gapAnalysis,
    transformationRoadmap,
    transformationTracking,
    safeguardGates: calculation.safeguardSummary || null,
    continuitySummary: calculation.continuitySummary || null,
    continuityReport,
    p09Snapshot: p09Data,
    badges: earnedBadges,
    publicProfile,
    priorities: {
      observedFindings,
      diagnostics,
      genericRecommendations,
      institutionSpecificRecommendations,
      immediateActions: institutionSpecificRecommendations.length > 0 ? institutionSpecificRecommendations : ['Maintain ongoing evidence verification and audit trails for high-stakes capability areas.'],
      mediumTermActions: diagnostics.length > 0 ? diagnostics : ['Resolve emergent cross-domain dependencies during next assessment cycle.'],
      strategicActions: genericRecommendations,
    },
    metricAuditAppendix,
    methodologyNote: {
      title: `${productAcronym} Measurement & Scoring Architecture`,
      description:
        `${productName} measures holistic institutional capability across 11 dimensions and canonical metrics using structured rubric anchors (M/I/O formula), context sensitivity, and cross-domain diagnostic controls.`,
    },
    limitations: [
      `Preliminary diagnostic assessment based on verified institutional evidence and self-assessment submissions.`,
      `${productAcronym} is a developmental capability and resilience benchmark, not an accredited statutory ranking.`,
    ],
    reassessment: {
      recommendedCycle: '12 Months (2027 Reassessment)',
      focusAreas: underperformingDomains.slice(0, 3).map((d) => `${d.code} ${d.name}`),
    },
  };

  return payload;
}

