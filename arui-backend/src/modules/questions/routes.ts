import { Router } from 'express';
import { query } from '../../db/index.js';
import { authenticate, requireInstitutionAccess } from '../../middleware/auth.js';
import { requireAssessmentEngineAccess } from '../../middleware/entitlement.js';
import { loadAriiRegistryJson } from '../arii/registryLoader.js';
import { normalizeProductCode } from '../../engines/index.js';
import {
  checkRoleUserEngineAccess,
  extractDomainFromPromptId,
  getUserDraftAnswersMap,
  isPromptCodeAllowed,
  isScopedSubUser,
  upsertRoleUserDraftAnswer,
} from '../mira/assignments.service.js';

const router = Router();

let cachedResponseContractMap: Map<string, any> | null = null;
function getResponseContractMap(): Map<string, any> {
  if (cachedResponseContractMap) return cachedResponseContractMap;
  const map = new Map<string, any>();
  try {
    const rows = loadAriiRegistryJson<any[]>('arii_63q_response_contract.json');
    for (const r of rows) {
      const domain = String(r.Domain || '').trim();
      const qid = String(r['Question ID'] || '').trim();
      const card = String(r.Card || '').trim();
      if (domain && qid) map.set(`${domain}::${qid}`, r);
      if (domain && card) map.set(`${domain}::CARD::${card}`, r);
    }
  } catch {
    // Fallback gracefully if contract JSON not found in isolated unit tests
  }
  cachedResponseContractMap = map;
  return map;
}

function classifyContractKind(sourceInputType: string): string {
  const lower = String(sourceInputType || '').toLowerCase();
  if (lower.includes('top 5') || lower.includes('top 3')) return 'ranked_list';
  if (lower.includes('process')) return 'process_map';
  if (lower.includes('matrix')) return 'matrix';
  if (lower.includes('number')) return 'numeric_ratio';
  if (lower.includes('multi-select')) return 'multi_select_records';
  if (lower.includes('single')) return 'single_select_structured';
  if (lower.includes('scenario') || lower.includes('card') || lower.includes('evidence') || lower.includes('structured')) {
    return 'structured_card';
  }
  return 'single_select_structured';
}

// Canonical domain names lookup
const ECRI_DOMAIN_NAMES: Record<string,string> = {
  D01:'Employer Demand Intelligence', D02:'Employability Capability Framework', D03:'Industry-Aligned Curriculum',
  D04:'Experiential & Practice-Based Learning', D05:'Career Development Infrastructure', D06:'Professional & Human Capabilities',
  D07:'Digital & AI-Era Work Readiness', D08:'Portfolio & Capability Signalling', D09:'Employer Engagement & Recruitment Ecosystem',
  D10:'Employment Outcome Quality', D11:'Career Adaptability, Lifelong Readiness & Employability Intelligence',
};

const DOMAIN_NAMES: Record<string, string> = {
  D01: 'Institutional Strategy, Foresight & AI Direction',
  D02: 'Governance, Responsible AI & Institutional Risk',
  D03: 'Human Capability, Cognitive Readiness & AI-Ready Education',
  D04: 'Curriculum & Programme Future Resilience',
  D05: 'Faculty Capability & Academic Workforce Transformation',
  D06: 'Student Capability, Agency & Future Readiness',
  D07: 'Learning, Assessment & Evidence of Capability',
  D08: 'Digital, Data & Institutional Intelligence',
  D09: 'Employability, Industry & Economic Relevance',
  D10: 'Research, Innovation & Knowledge Creation',
  D11: 'Institutional Adaptability & AI Resilience',
};

// Map database question to frontend Prompt contract (strictly registry-driven; respondent never sees internal weights or formulas)
function mapQuestionToPrompt(q: any, origin: 'screening' | 'core' | 'targeted' = 'core', targetedReason?: string, productCode?: string) {
  const isMultiChoice =
    q.presentation_kind === 'multi_choice' ||
    Boolean(q.input_type && String(q.input_type).toLowerCase().includes('multi'));
  // Options-based questions must emit a PromptInput-supported choice kind rather than matrix_likert/scale_5 labels without grid metadata.
  const optionPresentationKind = isMultiChoice ? 'multi_choice' : 'single_choice';

  let presentation: any = {
    kind: optionPresentationKind,
    provisionalOptions: true,
    options: [
      { value: 'opt_0', label: 'Level 0: Absent / Non-Existent' },
      { value: 'opt_1', label: 'Level 1: Reactive / Ad-hoc initiatives' },
      { value: 'opt_2', label: 'Level 2: Emerging in selected departments' },
      { value: 'opt_3', label: 'Level 3: Structured institutional framework' },
      { value: 'opt_4', label: 'Level 4: Integrated with industry & verified outcomes' },
      { value: 'opt_5', label: 'Level 5: Adaptive / Sector-defining benchmark' },
    ],
    allowOther: true,
  };

  // If custom options_json is present in database
  if (Array.isArray(q.options_json) && q.options_json.length > 0) {
    presentation = {
      kind: optionPresentationKind,
      provisionalOptions: true,
      options: q.options_json.map((opt: any) => ({
        value: opt.id || opt.value,
        label: opt.label,
        scoreWeight: opt.scoreWeight,
      })),
      allowOther: true,
    };
  } else if (isMultiChoice) {
    presentation = {
      kind: 'multi_choice',
      provisionalOptions: true,
      options: [
        { value: 'governance_framework', label: 'Institutional Governance & Mandate' },
        { value: 'faculty_development', label: 'Faculty & Workforce Capability Pathways' },
        { value: 'curriculum_integration', label: 'Curriculum & Programmatic Integration' },
        { value: 'assessment_security', label: 'Authentic Assessment & Evaluation Systems' },
        { value: 'data_infrastructure', label: 'Data, Analytics & Outcome Tracking Infrastructure' },
      ],
      allowOther: true,
    };
  }

  const cardCode = q.card_code || '';
  const nameMap = String(productCode || '').toLowerCase() === 'ecri' ? ECRI_DOMAIN_NAMES : DOMAIN_NAMES;
  const domainDisplayName = q.domain_name || (q.domain_code ? (nameMap[q.domain_code] || `Dimension ${q.domain_code}`) : 'Institutional Screening');
  const isArui = normalizeProductCode(productCode) === 'arui';
  const theme = cardCode ? `${isArui ? 'Resilience Lens' : 'Strategic Area'} ${cardCode}` : `${domainDisplayName} Focus`;
  const aruiAsking = q.what_we_are_asking || `We are looking for what the institution actually does in practice for ${String(q.prompt || q.code).replace(/\?$/, '').toLowerCase()}.`;
  const aruiProvide = q.what_should_i_provide || 'Please upload 2–3 recent records from the last 12–24 months that show this is actually being used. A policy alone is not enough when implementation evidence is available.';
  const aruiWhy = q.why_this_matters || 'This helps distinguish an intended practice from a working institutional capability that can withstand change and scale.';
  const aruiExamples = q.evidence_examples && Array.isArray(q.evidence_examples) && q.evidence_examples.length ? q.evidence_examples : [
    'Policy / approved framework', 'Strategy / institutional plan', 'Committee minutes / decision record', 'Implementation report', 'Recent audit / review report',
    'Operational register / tracker', 'System screenshot / configuration export', 'Data / analytics export', 'Course or curriculum document', 'Assessment rubric / student work sample',
    'Faculty development record', 'Student AI-use / capability record', 'Research / project evidence', 'Employer / stakeholder feedback', 'Outcome / performance dataset'
  ];
  
  // Format globally unique prompt ID
  let promptId = q.code || q.id;
  if (q.domain_code && q.code) {
    if (!q.code.startsWith(q.domain_code)) {
      promptId = `${q.domain_code}-${q.code}`;
    }
  }

  const contractMap = getResponseContractMap();
  const rawCode = String(q.code || '').replace(`${q.domain_code}-`, '');
  const contractRow =
    contractMap.get(`${q.domain_code}::${q.code}`) ||
    contractMap.get(`${q.domain_code}::${rawCode}`) ||
    (cardCode ? contractMap.get(`${q.domain_code}::CARD::${cardCode}`) : undefined) ||
    null;

  const responseContract = contractRow
    ? {
        questionId: contractRow['Question ID'],
        sourceInputType: contractRow['Input type'],
        contractKind: classifyContractKind(contractRow['Input type']),
        primaryRespondentRoles: contractRow['Primary respondent roles'],
        requiredResponseContract: contractRow['Required response contract'],
        verificationContract: contractRow['Verification contract'],
      }
    : {
        questionId: rawCode || promptId,
        sourceInputType: q.input_type || 'Single',
        contractKind: classifyContractKind(q.input_type || q.presentation_kind || 'Single'),
        primaryRespondentRoles: null,
        requiredResponseContract: 'Selected option or structured input; responsible owner; scope; reference period; evidence IDs; N/A rationale if applicable.',
        verificationContract: 'Verified / Partially verified / Contradicted / Insufficient evidence / Not applicable (approved).',
      };

  return {
    id: promptId,
    domainCode: q.domain_code || null,
    domainName: domainDisplayName,
    theme,
    prompt: q.prompt,
    responseContract,
    help: isArui ? aruiAsking : (q.role ? `Methodology probe: Evaluates institutional ${q.role.toLowerCase()} evidence and maturity.` : undefined),
    whatWeAreAsking: aruiAsking,
    whatShouldIProvide: aruiProvide,
    evidenceExamples: aruiExamples,
    whyThisMatters: aruiWhy,
    technicalMetricName: q.metric_name || undefined,
    clarification: q.clarification || undefined,
    evidenceRequest: q.evidence_request || aruiProvide,
    publicUrlGuidance: q.public_url_guidance || undefined,
    periodGuidance: q.period_guidance || undefined,
    metricLink: q.metric_link || undefined,
    presentation,
    evidenceHints: [
      'Official committee minutes, council mandate, or institutional strategy document',
      'Operational guidelines, employer co-design feedback, or approved assessment framework',
    ],
    origin,
    targetedReason,
    allowNotSure: true,
    allowNotApplicable: true,
  };
}

// Compute position object for a prompt within a list of prompts
function computePosition(list: any[], prompt: any, responseMap: Record<string, any>) {
  const themes = [...new Set(list.map((p) => p.theme))] as string[];
  const themeIndex = themes.indexOf(prompt.theme);
  const inTheme = list.filter((p) => p.theme === prompt.theme);
  const withinCurrent = inTheme.findIndex((p) => p.id === prompt.id) + 1;

  return {
    theme: prompt.theme,
    themeIndex: themeIndex >= 0 ? themeIndex : 0,
    themeTotal: themes.length || 1,
    withinTheme: { current: withinCurrent > 0 ? withinCurrent : 1, total: inTheme.length || 1 },
    themes: themes.map((label) => ({
      label,
      state: (label === prompt.theme
        ? 'current'
        : list.filter((p) => p.theme === label).every((p) => responseMap[p.id]?.state === 'answered')
        ? 'complete'
        : 'upcoming') as 'current' | 'complete' | 'upcoming',
    })),
  };
}

// Route: Get Pulse / Screening Prompts (≤30 prompts)
router.get('/assessments/:id/screening', authenticate, requireInstitutionAccess, requireAssessmentEngineAccess(), async (req, res) => {
  const id = req.params.id as string;
  try {
    const scopeCheck = await checkRoleUserEngineAccess({ req, res, assessmentId: id });
    if (!scopeCheck.ok) return;

    const productRes = await query(`SELECT product_code, methodology_version_id FROM assessments WHERE id = $1`, [id]);
    if (productRes.rows.length === 0) {
      return res.status(404).json({ error: 'Assessment not found' });
    }
    const productCode = String(productRes.rows[0]?.product_code || '').toLowerCase();
    const methodologyVersionId = productRes.rows[0]?.methodology_version_id;
    const isEcri = productCode === 'ecri';

    let qRes = await query(
      `SELECT q.* FROM questions q
       WHERE q.methodology_version_id = $1
         AND q.role = 'Screening'
       ORDER BY q.domain_code, q.sort_order LIMIT 30`,
      [methodologyVersionId]
    );

    if (qRes.rows.length === 0) {
      // Fallback for ARUI v4.0 where pulse questions are the primary domain diagnostic anchors (e.g. Q01 per domain)
      qRes = await query(
        `SELECT DISTINCT ON (q.domain_code) q.* FROM questions q
         WHERE q.methodology_version_id = $1
         ORDER BY q.domain_code, q.sort_order ASC, q.code ASC`,
        [methodologyVersionId]
      );
    }

    let prompts = qRes.rows.map((q) => mapQuestionToPrompt(q, 'screening', undefined, productCode));
    if (scopeCheck.scope) {
      const s = scopeCheck.scope;
      prompts = prompts.filter((p) => {
        const dc = String(p.domainCode || '').toUpperCase();
        if (s.allowedModules.length > 0 && dc && !s.allowedModules.includes(dc)) return false;
        if (s.allowedQuestionCodes && !isPromptCodeAllowed(p.id, dc, s.allowedQuestionCodes)) return false;
        return true;
      });
    }
    const promptIdSet = new Set(prompts.map((p) => p.id));

    // Fetch existing responses strictly for prompts in this screening prompt set
    const rRes = await query(`SELECT * FROM assessment_responses WHERE assessment_id = $1`, [id]);
    const respByPrompt = new Map<string, any>();
    for (const r of rRes.rows) {
      if (!promptIdSet.has(r.prompt_id)) continue;
      respByPrompt.set(r.prompt_id, {
        promptId: r.prompt_id,
        state: r.state,
        value: r.response_value_json,
        note: r.notes || undefined,
        notApplicableRationale: undefined,
        updatedAt: r.updated_at ? new Date(r.updated_at).toISOString() : new Date().toISOString(),
      });
    }
    if (scopeCheck.scope && req.user) {
      const draftMap = await getUserDraftAnswersMap(req.user.id, scopeCheck.institutionId, id);
      for (const [pid, dRow] of draftMap.entries()) {
        if (!promptIdSet.has(pid)) continue;
        respByPrompt.set(pid, {
          promptId: pid,
          state: dRow.state,
          value: dRow.response_value_json,
          note: dRow.notes || undefined,
          notApplicableRationale: undefined,
          updatedAt: dRow.updated_at ? new Date(dRow.updated_at).toISOString() : new Date().toISOString(),
        });
      }
    }
    const responses = Array.from(respByPrompt.values());

    const respondedIds = new Set(
      responses
        .filter((r) => r.state === 'answered' || (r.value !== null && r.value !== undefined))
        .map((r) => r.promptId)
    );
    const complete = prompts.length > 0 && prompts.every((p) => respondedIds.has(p.id));

    return res.json({
      title: isEcri ? 'Institutional Employability Pulse' : 'Institutional Pulse',
      intro: isEcri
        ? 'A short set of high-information signals about employer demand sensing, curriculum relevance, work-integrated learning and career outcomes.'
        : 'A short set of strategic signals that give the assessment an early read of how AI is positioned, governed and practised across the institution.',
      prompts,
      responses,
      earlySignal: {
        title: isEcri ? 'Initial Employability Baseline Signal' : 'Initial Strategic Baseline Signal',
        body: isEcri
          ? 'Initial institutional signals indicate early curriculum alignment and employer partnership baseline.'
          : 'Initial institutional signals indicate emerging awareness and strategic priority alignment across executive leadership and academic faculties.',
      },
      complete,
    });
  } catch (err) {
    console.error('Error fetching screening prompts:', err);
    return res.status(500).json({ error: 'Failed to fetch screening prompts' });
  }
});

// Route: Next Adaptive Prompt for a Domain
router.get('/assessments/:id/domains/:code/next', authenticate, requireInstitutionAccess, requireAssessmentEngineAccess(), async (req, res) => {
  const id = req.params.id as string;
  const code = req.params.code as string;
  const after = req.query.after as string | undefined;

  try {
    const scopeCheck = await checkRoleUserEngineAccess({ req, res, assessmentId: id, domainCode: code });
    if (!scopeCheck.ok) return;

    const domainQuestionsRes = await query(
      `SELECT q.* FROM questions q
       JOIN assessments a ON a.id = $1
       WHERE q.methodology_version_id = a.methodology_version_id
         AND q.domain_code = $2
       ORDER BY q.sort_order ASC, q.code ASC`,
      [id, code]
    );

    const questions = domainQuestionsRes.rows;
    if (questions.length === 0) {
      return res.json({
        prompt: null,
        position: null,
        existingResponse: null,
        domainComplete: true,
        history: [],
      });
    }

    // Fetch responses for this assessment
    const screeningRes = await query(
      `SELECT prompt_id, response_value_json, state FROM assessment_responses WHERE assessment_id = $1`,
      [id]
    );
    const screeningSignals = new Set<string>();
    const highMaturityClaims = new Set<string>();
    for (const r of screeningRes.rows) {
      const value = r.response_value_json;
      const raw = typeof value === 'string' ? value : JSON.stringify(value || '');
      const match = String(r.prompt_id).match(/^(D\d{2})-/);
      if (!match || r.state !== 'answered') continue;
      const domain = match[1];
      if (/opt_4|opt_5|level[_ -]?[45]|maturity[_ -]?[45]|fully integrated|adaptive/i.test(raw)) highMaturityClaims.add(domain);
      if (/unclear|contradict|not sure|opt_0|opt_1|opt_2|no|partial|emerging|reactive/i.test(raw) || !/opt_yes|yes|fully established/i.test(raw)) screeningSignals.add(domain);
    }
    // P0-8 deterministic cross-domain routing: weak signals open related dimensions;
    // routing never changes the underlying 132-metric scoring universe.
    const dependencyTargets: Record<string,string[]> = {
      D01:['D03','D07','D04'], D02:['D03','D06','D07','D08'], D03:['D04'], D04:['D08'],
      D05:['D08','D09','D10'], D06:['D02'], D07:['D08'], D08:['D09'], D09:['D04','D05','D10'],
      D10:['D01','D03','D04','D05','D09'], D11:['D10'],
    };
    const routeDomains = new Set<string>(screeningSignals);
    for (const d of screeningSignals) for (const t of dependencyTargets[d] || []) routeDomains.add(t);
    for (const d of highMaturityClaims) routeDomains.add(d);
    const productRes = await query(`SELECT product_code FROM assessments WHERE id = $1`, [id]);
    const productCode = String(productRes.rows[0]?.product_code || '').toLowerCase();
    const allMappedPrompts = questions.map((q) => mapQuestionToPrompt(q, 'core', undefined, productCode));
    const targeted = allMappedPrompts.filter((p) => routeDomains.has(p.domainCode || ''))
      .map((p) => ({ ...p, targetedReason: highMaturityClaims.has(p.domainCode || '') ? 'High maturity claim requires corroboration' : 'Screening uncertainty/dependency route' }));
    let mappedPrompts = targeted.length > 0 ? targeted : allMappedPrompts;
    if (scopeCheck.scope?.allowedQuestionCodes) {
      mappedPrompts = mappedPrompts.filter((p) =>
        isPromptCodeAllowed(p.id, code, scopeCheck.scope!.allowedQuestionCodes!),
      );
    }

    // Fetch responses for this assessment
    const rRes = await query(
      `SELECT prompt_id, state, response_value_json, structured_payload_json, notes, na_approved, updated_at
       FROM assessment_responses WHERE assessment_id = $1`,
      [id]
    );
    const responseMap: Record<string, any> = {};
    for (const r of rRes.rows) {
      responseMap[r.prompt_id] = {
        promptId: r.prompt_id,
        state: r.state,
        value: r.response_value_json,
        structuredPayload: r.structured_payload_json || undefined,
        naApproved: Boolean(r.na_approved),
        note: r.notes || undefined,
        notApplicableRationale: ['na', 'not_applicable_requested'].includes(r.state) ? r.notes || undefined : undefined,
        updatedAt: r.updated_at ? new Date(r.updated_at).toISOString() : new Date().toISOString(),
      };
    }
    if (scopeCheck.scope && req.user) {
      const draftMap = await getUserDraftAnswersMap(req.user.id, scopeCheck.institutionId, id);
      for (const [pid, dRow] of draftMap.entries()) {
        responseMap[pid] = {
          promptId: pid,
          state: dRow.state,
          value: dRow.response_value_json,
          structuredPayload: dRow.structured_payload_json || undefined,
          naApproved: Boolean(responseMap[pid]?.naApproved),
          note: dRow.notes || undefined,
          notApplicableRationale: ['na', 'not_applicable_requested'].includes(dRow.state) ? dRow.notes || undefined : undefined,
          updatedAt: dRow.updated_at ? new Date(dRow.updated_at).toISOString() : new Date().toISOString(),
        };
      }
    }

    const history = mappedPrompts.map((p) => ({
      promptId: p.id,
      theme: p.theme,
      state: responseMap[p.id]?.state || 'not_answered',
    }));

    let targetPrompt = null;

    if (after) {
      const foundIdx = mappedPrompts.findIndex((p) => p.id === after);
      if (foundIdx >= 0 && foundIdx + 1 < mappedPrompts.length) {
        targetPrompt = mappedPrompts[foundIdx + 1];
      }
    } else {
      // Find first unanswered prompt
      targetPrompt = mappedPrompts.find((p) => !responseMap[p.id] || responseMap[p.id].state === 'not_answered') || null;
    }

    const domainComplete = mappedPrompts.every((p) => responseMap[p.id] && responseMap[p.id].state !== 'not_answered');

    const pos = targetPrompt ? computePosition(mappedPrompts, targetPrompt, responseMap) : null;
    const existingResponse = targetPrompt && responseMap[targetPrompt.id] ? responseMap[targetPrompt.id] : null;

    return res.json({
      prompt: targetPrompt,
      position: pos,
      existingResponse,
      domainComplete,
      history,
    });
  } catch (err) {
    console.error('Error in next domain prompt:', err);
    return res.status(500).json({ error: 'Failed to fetch next prompt' });
  }
});

// Route: Get Prompt By ID for a Domain (handles direct navigation)
router.get('/assessments/:id/domains/:code/prompts/:promptId', authenticate, requireInstitutionAccess, requireAssessmentEngineAccess(), async (req, res) => {
  const id = req.params.id as string;
  const code = req.params.code as string;
  const promptId = req.params.promptId as string;

  try {
    const scopeCheck = await checkRoleUserEngineAccess({ req, res, assessmentId: id, domainCode: code, promptId });
    if (!scopeCheck.ok) return;

    const domainQuestionsRes = await query(
      `SELECT q.* FROM questions q
       JOIN assessments a ON a.id = $1
       WHERE q.methodology_version_id = a.methodology_version_id
         AND q.domain_code = $2
       ORDER BY q.sort_order ASC, q.code ASC`,
      [id, code]
    );

    const questions = domainQuestionsRes.rows;
    const productRes = await query(`SELECT product_code FROM assessments WHERE id = $1`, [id]);
    const productCode = String(productRes.rows[0]?.product_code || '').toLowerCase();
    let mappedPrompts = questions.map((q) => mapQuestionToPrompt(q, 'core', undefined, productCode));
    if (scopeCheck.scope?.allowedQuestionCodes) {
      mappedPrompts = mappedPrompts.filter((p) =>
        isPromptCodeAllowed(p.id, code, scopeCheck.scope!.allowedQuestionCodes!),
      );
    }

    const targetPrompt = mappedPrompts.find((p) => p.id === promptId) || null;

    const rRes = await query(
      `SELECT prompt_id, state, response_value_json, structured_payload_json, notes, na_approved, updated_at
       FROM assessment_responses WHERE assessment_id = $1`,
      [id]
    );
    const responseMap: Record<string, any> = {};
    for (const r of rRes.rows) {
      responseMap[r.prompt_id] = {
        promptId: r.prompt_id,
        state: r.state,
        value: r.response_value_json,
        structuredPayload: r.structured_payload_json || undefined,
        naApproved: Boolean(r.na_approved),
        note: r.notes || undefined,
        notApplicableRationale: ['na', 'not_applicable_requested'].includes(r.state) ? r.notes || undefined : undefined,
        updatedAt: r.updated_at ? new Date(r.updated_at).toISOString() : new Date().toISOString(),
      };
    }
    if (scopeCheck.scope && req.user) {
      const draftMap = await getUserDraftAnswersMap(req.user.id, scopeCheck.institutionId, id);
      for (const [pid, dRow] of draftMap.entries()) {
        responseMap[pid] = {
          promptId: pid,
          state: dRow.state,
          value: dRow.response_value_json,
          structuredPayload: dRow.structured_payload_json || undefined,
          naApproved: Boolean(responseMap[pid]?.naApproved),
          note: dRow.notes || undefined,
          notApplicableRationale: ['na', 'not_applicable_requested'].includes(dRow.state) ? dRow.notes || undefined : undefined,
          updatedAt: dRow.updated_at ? new Date(dRow.updated_at).toISOString() : new Date().toISOString(),
        };
      }
    }

    const history = mappedPrompts.map((p) => ({
      promptId: p.id,
      theme: p.theme,
      state: responseMap[p.id]?.state || 'not_answered',
    }));

    const domainComplete = mappedPrompts.length > 0 && mappedPrompts.every((p) => responseMap[p.id] && responseMap[p.id].state !== 'not_answered');

    const pos = targetPrompt ? computePosition(mappedPrompts, targetPrompt, responseMap) : null;
    const existingResponse = targetPrompt && responseMap[targetPrompt.id] ? responseMap[targetPrompt.id] : null;

    return res.json({
      prompt: targetPrompt,
      position: pos,
      existingResponse,
      domainComplete,
      history,
    });
  } catch (err) {
    console.error('Error in get prompt by id:', err);
    return res.status(500).json({ error: 'Failed to fetch prompt' });
  }
});

// Route: Save Response for a Prompt (Preserving all response states + V2 structured payload)
router.put('/assessments/:id/responses/:promptId', authenticate, requireInstitutionAccess, requireAssessmentEngineAccess(), async (req, res) => {
  const id = req.params.id as string;
  const promptId = req.params.promptId as string;
  const { state, value, structuredPayload, note, notApplicableRationale, naApproved, naReviewNote } = req.body;

  // Valid states: 'not_answered' | 'not_sure' | 'na' | 'not_applicable_requested' | 'answered'
  const validStates = ['not_answered', 'not_sure', 'na', 'not_applicable_requested', 'answered'];
  if (!state || !validStates.includes(state)) {
    return res.status(400).json({ error: `Valid response state is required: ${validStates.join(', ')}` });
  }

  const isNaState = state === 'na' || state === 'not_applicable_requested';
  const combinedNotes = note || notApplicableRationale || null;
  if (state === 'not_applicable_requested' && (!combinedNotes || !String(combinedNotes).trim())) {
    return res.status(400).json({ error: 'A written N/A rationale is required when requesting Not Applicable.' });
  }

  const isPrivilegedReviewer = ['ASSESSOR', 'LEAD_AUDITOR', 'SUPER_ADMIN'].includes(String(req.user?.role || '').toUpperCase());
  const effectiveNaApproved = isPrivilegedReviewer && Boolean(naApproved);

  try {
    const domainCode = extractDomainFromPromptId(promptId);
    const scopeCheck = await checkRoleUserEngineAccess({
      req,
      res,
      assessmentId: id,
      domainCode: domainCode !== 'ALL' ? domainCode : undefined,
      promptId,
    });
    if (!scopeCheck.ok) return;

    // Role-based sub-users save strictly to isolated Draft/Submission tables until Institute Admin approves
    if (isScopedSubUser(req.user?.role) && req.user) {
      const saved = await upsertRoleUserDraftAnswer({
        institutionId: scopeCheck.institutionId,
        assessmentId: id,
        assignmentId: scopeCheck.scope?.assignmentId || null,
        userId: req.user.id,
        engineCode: scopeCheck.productCode,
        moduleCode: domainCode,
        promptId,
        state,
        value: value !== undefined ? value : null,
        structuredPayload: structuredPayload !== undefined ? structuredPayload : null,
        notes: combinedNotes,
      });
      return res.json({
        promptId: saved.answer.prompt_id,
        state: saved.answer.state,
        value: saved.answer.response_value_json,
        structuredPayload: saved.answer.structured_payload_json || undefined,
        note: saved.answer.notes || undefined,
        naApproved: false,
        notApplicableRationale: isNaState ? saved.answer.notes || undefined : undefined,
        submissionId: saved.submission.id,
        submissionStatus: saved.submission.status,
        submissionVersion: saved.submission.version,
        updatedAt: saved.answer.updated_at ? new Date(saved.answer.updated_at).toISOString() : new Date().toISOString(),
      });
    }
    const upsertRes = await query(
      `INSERT INTO assessment_responses
         (assessment_id, prompt_id, state, response_value_json, structured_payload_json, notes,
          na_approved, na_approved_by, na_review_note, answered_by, answered_at, updated_at)
       VALUES ($1, $2, $3, $4, $5::jsonb, $6, $7, $8, $9, $10, NOW(), NOW())
       ON CONFLICT (assessment_id, prompt_id) DO UPDATE SET
         state = EXCLUDED.state,
         response_value_json = EXCLUDED.response_value_json,
         structured_payload_json = COALESCE(EXCLUDED.structured_payload_json, assessment_responses.structured_payload_json),
         notes = EXCLUDED.notes,
         na_approved = CASE WHEN $11 THEN EXCLUDED.na_approved ELSE assessment_responses.na_approved END,
         na_approved_by = CASE WHEN $11 THEN EXCLUDED.na_approved_by ELSE assessment_responses.na_approved_by END,
         na_review_note = CASE WHEN $11 THEN EXCLUDED.na_review_note ELSE assessment_responses.na_review_note END,
         answered_by = EXCLUDED.answered_by,
         answered_at = NOW(),
         updated_at = NOW()
       RETURNING *`,
      [
        id,
        promptId,
        state,
        JSON.stringify(value !== undefined ? value : null),
        JSON.stringify(structuredPayload !== undefined ? structuredPayload : null),
        combinedNotes,
        effectiveNaApproved,
        effectiveNaApproved ? req.user?.id ?? null : null,
        isPrivilegedReviewer ? (naReviewNote || null) : null,
        req.user?.id ?? null,
        isPrivilegedReviewer && naApproved !== undefined,
      ]
    );

    const row = upsertRes.rows[0];
    return res.json({
      promptId: row.prompt_id,
      state: row.state,
      value: row.response_value_json,
      structuredPayload: row.structured_payload_json || undefined,
      note: row.notes || undefined,
      naApproved: Boolean(row.na_approved),
      notApplicableRationale: isNaState ? row.notes || undefined : undefined,
      updatedAt: row.updated_at ? new Date(row.updated_at).toISOString() : new Date().toISOString(),
    });
  } catch (err: any) {
    console.error('Error saving prompt response:', err);
    if (err?.statusCode) {
      return res.status(err.statusCode).json({ error: err.code || 'CONFLICT', message: err.message });
    }
    return res.status(500).json({ error: 'Failed to save response' });
  }
});

export default router;
