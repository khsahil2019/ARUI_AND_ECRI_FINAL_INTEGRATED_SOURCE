import { Router } from 'express';
import { query } from '../../db/index.js';
import { authenticate, requireInstitutionAccess } from '../../middleware/auth.js';
import { requireEngineEntitlement, requireAssessmentEngineAccess } from '../../middleware/entitlement.js';
import { normalizeProductCode } from '../../engines/index.js';
import { notifySubmissionForReview } from '../arii/lifecycle.service.js';
import { evaluateAndSyncAdaptiveProbes } from '../arii/adaptiveProbes.service.js';
import { checkRoleUserEngineAccess, getUserEngineScope, isScopedSubUser } from '../mira/assignments.service.js';

const router = Router();

// Helper to construct AssessmentStatusView
export async function getAssessmentStatusView(
  assessmentId: string,
  userContext?: { id: string; role: string; institutionId?: string | null },
) {
  if (!assessmentId || assessmentId === 'undefined' || assessmentId === 'null') {
    const defaultAsm = await query(`SELECT id FROM assessments ORDER BY created_at DESC LIMIT 1`);
    if (defaultAsm.rows.length === 0) return null;
    assessmentId = defaultAsm.rows[0].id;
  }

  const aRes = await query(
    `SELECT a.*, i.name as institution_name, m.version as methodology_version
     FROM assessments a
     JOIN institutions i ON i.id = a.institution_id
     JOIN methodology_versions m ON m.id = a.methodology_version_id
     WHERE a.id = $1`,
    [assessmentId]
  );

  if (aRes.rows.length === 0) {
    return null;
  }

  const assessment = aRes.rows[0];

  // Check Profile completeness
  const pRes = await query(
    `SELECT * FROM institution_profiles WHERE assessment_id = $1 OR institution_id = $2 ORDER BY updated_at DESC LIMIT 1`,
    [assessmentId, assessment.institution_id]
  );
  const profileComplete = pRes.rows.length > 0 && Number(pRes.rows[0].completeness_score) >= 80;

  const isEcri = String(assessment.product_code || '').toLowerCase() === 'ecri';
  const isDemo = Boolean(assessment.type === 'demo' || assessment.is_demo || /metropolitan apex/i.test(assessment.institution_name || ''));

  // Check Responses counts
  const respRes = await query(
    `SELECT count(DISTINCT prompt_id) as count FROM assessment_responses WHERE assessment_id = $1 AND state = 'answered'`,
    [assessmentId]
  );
  const answeredCount = parseInt(respRes.rows[0].count, 10) || 0;

  // Check Pulse/Screening responses counts specifically
  const qRes = await query(
    `SELECT q.* FROM questions q
     WHERE q.methodology_version_id = $1
       AND q.role = 'Screening'
     ORDER BY q.domain_code, q.sort_order LIMIT 30`,
    [assessment.methodology_version_id]
  );
  let screeningQuestions = qRes.rows;
  if (screeningQuestions.length === 0) {
    const fallbackRes = await query(
      `SELECT DISTINCT ON (q.domain_code) q.* FROM questions q
       WHERE q.methodology_version_id = $1
       ORDER BY q.domain_code, q.sort_order ASC, q.code ASC`,
      [assessment.methodology_version_id]
    );
    screeningQuestions = fallbackRes.rows;
  }
  const screeningPromptIds = screeningQuestions.map((q: any) =>
    q.domain_code && !q.code.startsWith(q.domain_code) ? `${q.domain_code}-${q.code}` : q.code
  );
  const totalScreening = screeningPromptIds.length || 11;

  const screeningAnsRes = await query(
    `SELECT count(DISTINCT prompt_id) as count
     FROM assessment_responses
     WHERE assessment_id = $1
       AND prompt_id = ANY($2::text[])
       AND (state = 'answered' OR response_value_json IS NOT NULL)`,
    [assessmentId, screeningPromptIds]
  );
  let answeredScreening = Math.min(parseInt(screeningAnsRes.rows[0]?.count, 10) || 0, totalScreening);

  // Check Evidence counts
  const evRes = await query(
    `SELECT
       count(*) filter (where status in ('SUBMITTED', 'REVIEWED', 'CORROBORATED')) as submitted,
       count(*) filter (where status = 'DRAFT') as drafts
     FROM evidence_items WHERE assessment_id = $1`,
    [assessmentId]
  );
  const submittedEv = parseInt(evRes.rows[0].submitted, 10) || 0;
  const draftEv = parseInt(evRes.rows[0].drafts, 10) || 0;

  // Domains (D01 to D11)
  const allDomainsRes = await query(
    `SELECT code, name FROM domains 
     WHERE methodology_version_id = $1 OR methodology_version_id IS NULL 
     ORDER BY sort_order ASC`,
    [assessment.methodology_version_id]
  );
  const scopeDomains: string[] = assessment.scope_domains_json || [
    'D01', 'D02', 'D03', 'D04', 'D05', 'D06', 'D07', 'D08', 'D09', 'D10', 'D11'
  ];

  // Per-domain response counts
  const domainCountsRes = await query(
    `SELECT
       COALESCE(
         SUBSTRING(prompt_id FROM '^(D[0-9]{2})'),
         SUBSTRING(prompt_id FROM '-(D[0-9]{2})-')
       ) as domain_code,
       count(DISTINCT prompt_id) as count
     FROM assessment_responses
     WHERE assessment_id = $1 AND state = 'answered'
     GROUP BY 1`,
    [assessmentId]
  );
  const domainCounts: Record<string, number> = {};
  for (const r of domainCountsRes.rows) {
    if (r.domain_code) {
      domainCounts[r.domain_code] = parseInt(r.count, 10) || 0;
    }
  }

  let allowedUserModules: string[] | null = null;
  if (userContext && isScopedSubUser(userContext.role)) {
    const scope = await getUserEngineScope(
      userContext.id,
      assessment.institution_id,
      assessment.product_code || 'arui',
    );
    if (scope.hasAssignment && scope.allowedModules.length > 0) {
      allowedUserModules = scope.allowedModules.map((m) => m.toUpperCase());
    } else if (!scope.hasAssignment) {
      allowedUserModules = [];
    }
  }

  const domains = allDomainsRes.rows.map((d: any) => {
    const codeUpper = String(d.code || '').toUpperCase();
    const inScope =
      scopeDomains.includes(d.code) &&
      (allowedUserModules === null || allowedUserModules.includes(codeUpper));
    const dCount = domainCounts[d.code] || 0;
    let state = 'not_started';
    if (!inScope) state = 'not_in_scope';
    else if (isDemo || dCount >= 4) state = 'complete';
    else if (dCount > 0) state = 'in_progress';

    return {
      code: d.code,
      name: d.name,
      inScope,
      state,
      themesExplored: inScope ? (isDemo ? 4 : Math.min(dCount, 4)) : 0,
      themesTotal: 4,
      targetedFollowUp: inScope && (isDemo || dCount > 3),
    };
  });

  // Stages
  const currentStage = String(assessment.stage || 'profile').toLowerCase();
  const statusUpper = String(assessment.status || 'DRAFT').toUpperCase();
  const isUnderReview = ['ASSESSOR_REVIEW', 'SUBMITTED', 'UNDER_REVIEW'].includes(statusUpper);
  const isApprovedOrLocked = ['LOCKED', 'REPORT_PUBLISHED', 'COMPLETED', 'ACCEPTED'].includes(statusUpper);
  const inScopeDomainsList = domains.filter((d: any) => d.inScope);
  const allDomainsComplete = inScopeDomainsList.length > 0 && inScopeDomainsList.every((d: any) => d.state === 'complete');

  const stages = [
    {
      id: 'profile',
      label: 'Institution Profile',
      caption: isDemo || profileComplete ? 'Profile complete' : '25-field baseline context',
      state: isDemo || profileComplete ? 'complete' : currentStage === 'profile' ? 'current' : 'complete',
    },
    {
      id: 'orientation',
      label: isEcri ? 'Benchmark Scope' : 'Orientation & Rubric',
      caption: isEcri ? '11-dimension scope & peer cohorts' : 'Methodology and domain briefing',
      state: isDemo || profileComplete || isUnderReview || isApprovedOrLocked
        ? (currentStage === 'orientation' && !isUnderReview && !isApprovedOrLocked ? 'current' : 'complete')
        : 'upcoming',
    },
    {
      id: 'pulse',
      label: isEcri ? 'Employability Pulse' : 'Institutional Pulse',
      caption: isDemo
        ? `${totalScreening} of ${totalScreening} signals captured`
        : answeredScreening > 0
          ? `${answeredScreening} of ${totalScreening} signals captured`
          : 'Initial rapid pulse',
      state: isDemo || (totalScreening > 0 && answeredScreening >= totalScreening) || isUnderReview || isApprovedOrLocked || ['assessment', 'evidence', 'review', 'results', 'completed'].includes(currentStage)
        ? 'complete'
        : currentStage === 'pulse' ? 'current' : 'upcoming',
    },
    {
      id: 'assessment',
      label: isEcri ? '11 Dimensions' : 'Domain Assessment',
      caption: isDemo
        ? 'All 11 dimensions evaluated'
        : answeredCount > 0
          ? `${answeredCount} responses recorded · D01–D11 evaluation`
          : 'D01–D11 adaptive questioning',
      state: isDemo || isApprovedOrLocked || isUnderReview || ['evidence', 'review', 'results', 'completed'].includes(currentStage) || allDomainsComplete
        ? 'complete'
        : (currentStage === 'assessment' || answeredCount > 0) ? 'current' : 'upcoming',
    },
    {
      id: 'evidence',
      label: isEcri ? 'WIL & Evidence Vault' : 'Evidence Repository',
      caption: isDemo ? '12 verified items attached' : `${submittedEv} items submitted`,
      state: isDemo || isApprovedOrLocked || isUnderReview || ['review', 'results', 'completed'].includes(currentStage)
        ? 'complete'
        : (currentStage === 'evidence' || submittedEv > 0) ? 'current' : 'upcoming',
    },
    {
      id: 'results',
      label: isEcri ? 'Career Intelligence' : 'Preliminary Findings',
      caption: isDemo
        ? 'Certified benchmark results'
        : isApprovedOrLocked
          ? 'Baseline verified & published'
          : isUnderReview
            ? 'Assessor verification in progress'
            : 'Executive summary & diagnostics',
      state: isDemo || isApprovedOrLocked || ['results', 'completed'].includes(currentStage)
        ? 'complete'
        : (isUnderReview || currentStage === 'review') ? 'current' : 'upcoming',
    },
  ];

  // Contributors from user table (strictly scoped by institution & active product engine)
  const productKey = String(assessment.product_code || 'arui').toLowerCase();
  const usersRes = await query(
    `SELECT name, role FROM users
     WHERE institution_id = $1
        OR (
          role IN ('ASSESSOR', 'LEAD_AUDITOR')
          AND (
            ($2 = 'ecri' AND LOWER(email) LIKE '%@ecri.%')
            OR ($2 = 'iira' AND LOWER(email) LIKE '%@iira.%')
            OR ($2 NOT IN ('ecri', 'iira') AND (LOWER(email) LIKE '%@arui.%' OR LOWER(email) LIKE '%@arii.%'))
          )
        )
     ORDER BY CASE WHEN institution_id = $1 THEN 0 ELSE 1 END, name ASC
     LIMIT 5`,
    [assessment.institution_id, productKey]
  );
  const contributors = usersRes.rows.map((u: any) => ({
    name: u.name,
    role: u.role,
    areas: u.role === 'ASSESSOR' || u.role === 'LEAD_AUDITOR'
      ? ['D01–D11 Review', 'Assessor Calibration']
      : ['Institutional Leadership'],
  }));

  return {
    assessmentId: assessment.id,
    institutionName: assessment.institution_name,
    cycle: `${assessment.methodology_version || 'Current'} Baseline`,
    status: assessment.status || 'DRAFT',
    methodologyVersion: assessment.methodology_version || 'unknown',
    stages,
    domains,
    evidence: {
      submitted: submittedEv,
      drafts: draftEv,
      coreTarget: { min: 8, max: 12 },
    },
    contributors: contributors.length > 0 ? contributors : [
      { name: 'Institutional Assessment Lead', role: 'INSTITUTION_ADMIN', areas: ['Institutional Baseline'] }
    ],
    confidentiality: 'Confidential to institution leadership. Results are uncertified and preliminary.',
    updatedAt: assessment.updated_at ? new Date(assessment.updated_at).toISOString() : new Date().toISOString(),
  };
}

// Route: List all Higher Education Assessment Products
router.get('/products', async (req, res) => {
  try {
    const productsRes = await query(
      `SELECT p.*, 
              pp.amount, pp.currency, pp.tier_name, pp.features_json,
              cta.cta_text, cta.cta_link, cta.cta_visibility,
              bc.logo_url, bc.header_text, bc.footer_text, bc.contact_email, bc.contact_phone, bc.contact_whatsapp
       FROM products p
       LEFT JOIN product_pricing pp ON pp.product_code = p.code AND pp.is_active = true
       LEFT JOIN cta_configs cta ON cta.product_code = p.code
       LEFT JOIN brand_configs bc ON bc.product_code = p.code AND bc.institution_id IS NULL
       WHERE p.is_active = true
       ORDER BY p.code ASC`
    );
    return res.json(productsRes.rows);
  } catch (err) {
    console.error('Error fetching products:', err);
    return res.status(500).json({ error: 'Failed to fetch products' });
  }
});

// Route: Get Assessment Status
router.get('/assessments/:id/status', authenticate, requireInstitutionAccess, requireAssessmentEngineAccess(), async (req, res) => {
  try {
    const scopeCheck = await checkRoleUserEngineAccess({ req, res, assessmentId: req.params.id as string });
    if (!scopeCheck.ok) return;

    const statusView = await getAssessmentStatusView(req.params.id as string, req.user);
    if (!statusView) {
      return res.status(404).json({ error: 'Assessment not found' });
    }
    return res.json(statusView);
  } catch (err) {
    console.error('Error in assessment status:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Route: List all assessments for user's institution
router.get('/assessments', authenticate, async (req, res) => {
  try {
    const productCode = req.query.product as string | undefined;
    let sql = `
      SELECT a.*, i.name as institution_name, m.version as methodology_version, p.name as product_name
      FROM assessments a
      JOIN institutions i ON i.id = a.institution_id
      JOIN methodology_versions m ON m.id = a.methodology_version_id
      LEFT JOIN products p ON p.code = a.product_code
    `;
    const params: any[] = [];
    const conditions: string[] = [];

    if (req.user?.institutionId) {
      conditions.push(`a.institution_id = $${params.length + 1}`);
      params.push(req.user.institutionId);
    }
    if (productCode) {
      conditions.push(`a.product_code = $${params.length + 1}`);
      params.push(productCode);
    }

    if (conditions.length > 0) {
      sql += ` WHERE ` + conditions.join(' AND ');
    }
    sql += ` ORDER BY a.created_at DESC`;

    const aRes = await query(sql, params);
    return res.json(aRes.rows);
  } catch (err) {
    console.error('Error listing assessments:', err);
    return res.status(500).json({ error: 'Failed to list assessments' });
  }
});

// Route: Get or Create active assessment for given product
router.get('/assessments/active', authenticate, async (req, res) => {
  try {
    const productCode = normalizeProductCode((req.query.product as string) || 'arii');
    if (req.user?.institutionId && !['ASSESSOR', 'LEAD_AUDITOR', 'SUPER_ADMIN', 'MIRA_EMPLOYEE'].includes(req.user.role || '')) {
      const access = await (await import('../../modules/entitlements/service.js')).EntitlementService.checkEngineAccess(req.user.institutionId, productCode);
      if (!access.isAllowed) return res.status(403).json({ error: 'ENGINE_NOT_PROVISIONED', productCode, status: access.status, message: access.reason });
      if (isScopedSubUser(req.user.role)) {
        const uScope = await getUserEngineScope(req.user.id, req.user.institutionId, productCode);
        if (!uScope.hasAssignment) {
          return res.status(403).json({
            error: 'ENGINE_ASSIGNMENT_REQUIRED',
            productCode,
            message: `Engine ${productCode.toUpperCase()} has not been assigned to your user account.`,
          });
        }
      }
    }
    let aRes;
    if (req.user?.institutionId) {
      aRes = await query(
        `SELECT id, product_code, title, status, stage FROM assessments 
         WHERE institution_id = $1 AND (product_code = $2 OR (product_code IS NULL AND $2 = 'arui')) 
         ORDER BY created_at DESC LIMIT 1`,
        [req.user.institutionId, productCode]
      );
    } else {
      aRes = await query(
        `SELECT id, product_code, title, status, stage FROM assessments 
         WHERE (product_code = $1 OR (product_code IS NULL AND $1 = 'arui')) 
         ORDER BY created_at DESC LIMIT 1`,
        [productCode]
      );
    }

    if (aRes.rows.length === 0) {
      // Create one if none exists for this institution/product
      const instId = req.user?.institutionId || (await query(`SELECT id FROM institutions LIMIT 1`)).rows[0]?.id;
      const mvRes = await query(
        `SELECT id FROM methodology_versions WHERE product_code = $1 AND is_active = true ORDER BY created_at DESC LIMIT 1`,
        [productCode]
      );
      const versionId = mvRes.rows[0]?.id;
      if (!versionId) return res.status(409).json({ error: 'NO_ACTIVE_METHODOLOGY', productCode });

      const title = productCode === 'ecri'
        ? 'Graduate Employability & Career Readiness Assessment'
        : 'Institutional AI Resilience Assessment';

      const newAsm = await query(
        `INSERT INTO assessments (product_code, institution_id, methodology_version_id, title, status, stage, current_domain)
         VALUES ($1, $2, $3, $4, 'DRAFT', 'profile', 'D01')
         RETURNING id, product_code, title, status, stage`,
        [productCode, instId, versionId, title]
      );
      return res.json(newAsm.rows[0]);
    }
    return res.json(aRes.rows[0]);
  } catch (err) {
    console.error('Error in get active assessment:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Route: Create New Assessment
router.post('/assessments', authenticate, async (req, res) => {
  const { institutionId, title, scopeDomains, productCode } = req.body;
  const targetProduct = normalizeProductCode(productCode || 'arii');
  let targetInstitutionId = institutionId || req.user?.institutionId;
  if (req.user?.role === 'MIRA_EMPLOYEE') {
    return res.status(403).json({ error: 'MIRA_EMPLOYEE_CANNOT_SUBMIT_OR_CERTIFY', message: 'MIRA employees cannot create or alter institutional assessment submissions.' });
  }
  if (req.user?.institutionId && !['ASSESSOR', 'LEAD_AUDITOR', 'SUPER_ADMIN'].includes(req.user.role || '')) {
    const access = await (await import('../entitlements/service.js')).EntitlementService.checkEngineAccess(req.user.institutionId, targetProduct);
    if (!access.isAllowed) return res.status(403).json({ error: 'ENGINE_NOT_PROVISIONED', productCode: targetProduct, status: access.status, message: access.reason });
  }

  if (req.user?.role === 'INSTITUTION_ADMIN') {
    if (institutionId && req.user.institutionId && institutionId !== req.user.institutionId) {
      return res.status(403).json({ error: 'Forbidden: Institution Admin can only create assessments for their own institution.' });
    }
    targetInstitutionId = req.user.institutionId;
  }

  if (!targetInstitutionId) {
    return res.status(400).json({ error: 'Institution ID is required' });
  }

  try {
    const mvRes = await query(
      `SELECT id FROM methodology_versions WHERE product_code = $1 AND is_active = true ORDER BY created_at DESC LIMIT 1`,
      [targetProduct]
    );
    const versionId = mvRes.rows[0]?.id;
    if (!versionId) return res.status(409).json({ error: 'NO_ACTIVE_METHODOLOGY', productCode: targetProduct });

    const defaultScope = ['D01', 'D02', 'D03', 'D04', 'D05', 'D06', 'D07', 'D08', 'D09', 'D10', 'D11'];
    const insRes = await query(
      `INSERT INTO assessments (product_code, institution_id, methodology_version_id, title, status, stage, scope_domains_json)
       VALUES ($1, $2, $3, $4, 'DRAFT', 'profile', $5)
       RETURNING *`,
      [targetProduct, targetInstitutionId, versionId, title || `${targetProduct.toUpperCase()} Assessment`, JSON.stringify(scopeDomains || defaultScope)]
    );
    return res.status(201).json(insRes.rows[0]);
  } catch (err) {
    console.error('Failed to create assessment:', err);
    return res.status(500).json({ error: 'Failed to create assessment' });
  }
});

// Route: Update Assessment Scope
router.put('/assessments/:id/scope', authenticate, requireInstitutionAccess, requireAssessmentEngineAccess(), async (req, res) => {
  const { scopeDomains } = req.body;
  try {
    const uRes = await query(
      `UPDATE assessments SET scope_domains_json = $1, updated_at = NOW() WHERE id = $2 RETURNING *`,
      [JSON.stringify(scopeDomains), req.params.id]
    );
    return res.json(uRes.rows[0]);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to update scope' });
  }
});

// Route: Update Assessment
router.patch('/assessments/:id', authenticate, requireInstitutionAccess, requireAssessmentEngineAccess(), async (req, res) => {
  if (isScopedSubUser(req.user?.role)) {
    return res.status(403).json({
      error: 'ROLE_USER_CANNOT_SUBMIT_ASSESSMENT',
      message: 'Role-based users submit assigned modules via the approval workflow rather than mutating whole-institution assessment status.',
    });
  }
  const { methodologyVersionId, methodology_version_id, overallScore, score } = req.body;

  if (methodologyVersionId || methodology_version_id) {
    return res.status(400).json({ error: 'Methodology version is immutable once pinned to an assessment.' });
  }

  if (overallScore !== undefined || score !== undefined) {
    return res.status(400).json({ error: 'Scores are server-computed and cannot be directly mutated by client.' });
  }

  const { title, stage, status, currentDomain, current_domain } = req.body;
  const requestedStatus = status ? String(status).toUpperCase() : undefined;
  const isPrivilegedReviewer = ['ASSESSOR', 'LEAD_AUDITOR', 'SUPER_ADMIN'].includes(String(req.user?.role || '').toUpperCase());

  if (requestedStatus && ['LOCKED', 'REPORT_PUBLISHED', 'ACCEPTED'].includes(requestedStatus) && !isPrivilegedReviewer) {
    return res.status(403).json({ error: 'Only an Assessor, Lead Auditor, or Super Admin can lock or approve an assessment baseline.' });
  }

  try {
    const isSubmitting = requestedStatus === 'ASSESSOR_REVIEW' || requestedStatus === 'SUBMITTED';
    const uRes = await query(
      `UPDATE assessments 
       SET title = COALESCE($1, title),
           stage = COALESCE($2, stage),
           status = COALESCE($3, status),
           current_domain = COALESCE($4, current_domain),
           submitted_at = CASE WHEN $6 THEN NOW() ELSE submitted_at END,
           submitted_by = CASE WHEN $6 THEN $7 ELSE submitted_by END,
           updated_at = NOW()
       WHERE id = $5
       RETURNING *`,
      [title, stage, status, currentDomain || current_domain, req.params.id, isSubmitting, req.user?.id ?? null]
    );
    if (uRes.rows.length === 0) return res.status(404).json({ error: 'Assessment not found' });

    const updated = uRes.rows[0];
    if (isSubmitting && String(updated.product_code || 'arui').toLowerCase() !== 'ecri') {
      await notifySubmissionForReview({
        institutionId: updated.institution_id,
        assessmentId: updated.id,
        cycleId: updated.baseline_cycle_id ?? null,
        actorId: req.user?.id ?? null,
      }).catch(() => { });
    }

    return res.json(updated);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to update assessment' });
  }
});

// Route: Institution Submit Assessment for Authoritative Assessor Review (NEVER triggers baseline acceptance)
router.post('/assessments/:id/submit', authenticate, requireInstitutionAccess, requireAssessmentEngineAccess(), async (req, res) => {
  if (isScopedSubUser(req.user?.role)) {
    return res.status(403).json({
      error: 'ROLE_USER_CANNOT_FINALIZE_ASSESSMENT',
      message: 'Use Submit For Approval on your module dashboard; only the Institute Admin can submit the final institution assessment.',
    });
  }
  const id = req.params.id as string;
  try {
    const uRes = await query(
      `UPDATE assessments
       SET status = 'ASSESSOR_REVIEW',
           stage = 'review',
           submitted_at = NOW(),
           submitted_by = $2,
           updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [id, req.user?.id ?? null]
    );
    if (!uRes.rowCount) return res.status(404).json({ error: 'Assessment not found' });

    const updated = uRes.rows[0];
    let probeSync = null;
    if (String(updated.product_code || 'arui').toLowerCase() !== 'ecri') {
      await notifySubmissionForReview({
        institutionId: updated.institution_id,
        assessmentId: updated.id,
        cycleId: req.body?.cycleId ?? updated.baseline_cycle_id ?? null,
        actorId: req.user?.id ?? null,
      });
      probeSync = await evaluateAndSyncAdaptiveProbes({
        assessmentId: updated.id,
        cycleId: req.body?.cycleId ?? updated.baseline_cycle_id ?? null,
      }).catch(() => null);
    }

    await query(
      `INSERT INTO audit_logs (institution_id, assessment_id, user_id, action, entity_type, entity_id, details_json)
       VALUES ($1, $2, $3, 'ASSESSMENT_SUBMITTED_FOR_REVIEW', 'assessments', $5, $4::jsonb)`,
      [
        updated.institution_id,
        updated.id,
        req.user?.id ?? null,
        JSON.stringify({ cycleId: req.body?.cycleId ?? null, note: 'Awaiting assessor verification; baseline not accepted yet.' }),
        String(updated.id),
      ]
    );

    return res.json({
      submitted: true,
      assessment: updated,
      awaitingAssessorApproval: true,
      adaptiveProbes: probeSync,
    });
  } catch (err: any) {
    console.error('Error submitting assessment:', err);
    return res.status(500).json({ error: err?.message || 'Failed to submit assessment' });
  }
});

export default router;
