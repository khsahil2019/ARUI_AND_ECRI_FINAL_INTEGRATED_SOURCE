import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import { fileURLToPath } from 'url';
import { query } from './index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const MIRA_DIR = path.join(__dirname, '../methodology/mira');

function slugKey(input: string): string {
  return String(input || '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

const ENGINE_DETAIL_SPECS: Record<string, Record<string, any>> = {
  ARII: {
    internalProductCode: 'arui',
    readinessStatus: 'PRODUCTION_READY',
    isNormalActivationAllowed: true,
    purpose: 'Evaluate whole-institution readiness, governance safeguards, human capability, and adaptive resilience for AI transformation across academic and administrative systems.',
    institutionalValue: 'Replaces fragmented ad-hoc AI policies with traceable evidence across academic integrity, faculty capability, curriculum resilience, and equitable infrastructure.',
    whatItMeasures: '11 domains and 143 metrics spanning strategy, responsible AI ethics, cognitive readiness, assessment security, compute equity, research integrity, and continuous renewal.',
    dimensions: [
      'D01 Institutional Strategy, Foresight & AI Direction',
      'D02 Governance, Responsible AI & Institutional Risk',
      'D03 Human Capability, Cognitive Readiness & AI-Ready Education',
      'D04 Curriculum & Programme Future Resilience',
      'D05 Faculty Capability & Academic Workforce Transformation',
      'D06 Student Capability, Agency & Future Readiness',
      'D07 Learning, Assessment & Evidence of Capability',
      'D08 Digital, Data & Institutional Intelligence',
      'D09 Employability, Industry & Economic Relevance',
      'D10 Research, Innovation & Knowledge Creation',
      'D11 Institutional Adaptability & AI Resilience',
    ],
    whoParticipates: ['Registrar', 'Vice-Chancellor / Dean', 'Academic Senate', 'Examination Cell', 'CIO Office', 'IT Infrastructure', 'HR & Faculty Development', 'Research Cell', 'IQAC'],
    evidenceCategories: ['AI Governance Charters & Minutes', 'Academic Integrity & Citation Policies', 'Assessment Rubrics & Viva Packs', 'Faculty Training & Syllabus Approvals', 'Vendor & Data-Governance SLAs'],
    assessmentStages: ['Role Nomination & Shared Question Allocation', 'Departmental Contributions & Evidence Provenance', 'Consolidation & Institutional Closure Declaration', 'Automated Evidence Extraction & Deterministic Scoring', 'Executive PDF & Institution-Approved Public Profile'],
    outputs: ['Multi-Domain Readiness Scorecard', 'Safeguard Gate & Anti-Gaming Diagnostic', '90-Day / 12-Month / 3-Year Transformation Roadmap', 'Institution-Approved Public Profile & Stakeholder Briefs'],
    scoreInterpretation: 'Scores range 0–100 across Maturity (M), Implementation (I), and Outcomes (O). Unverified claims without dated evidence are held rather than overstated.',
    improvementUse: 'Guides Senate, IQAC, and Examination Boards in prioritizing high-risk assessment integrity and equitable AI tool access gaps.',
    quarterlyReassessment: 'Tracks Baseline / Q1 Current Position through Q2 Effectiveness, Q3 Institutionalisation, and Q4 Outcomes & Sustainability using delta prompts and valid evidence reuse.',
    exclusionsAndLimitations: 'MIRA ARII is an independent institutional transformation benchmark; it is not statutory accreditation and does not guarantee NAAC/NIRF grades.',
  },
  ECRI: {
    internalProductCode: 'ecri',
    readinessStatus: 'PRODUCTION_READY',
    isNormalActivationAllowed: true,
    purpose: 'Measure how systematically an institution develops graduate employability capabilities, work-integrated learning, career advisory infrastructure, and durable employment outcomes.',
    institutionalValue: 'Eliminates unverified placement marketing claims by triangulating curriculum co-design, internship records, portfolio signalling, and audited graduation outcomes.',
    whatItMeasures: '11 employability dimensions and 132 canonical metrics mapped across 22 evidence packs.',
    dimensions: [
      'D01 Employer Demand Intelligence',
      'D02 Employability Capability Framework',
      'D03 Industry-Aligned Curriculum',
      'D04 Experiential & Practice-Based Learning',
      'D05 Career Development Infrastructure',
      'D06 Professional & Human Capabilities',
      'D07 Digital & AI-Era Work Readiness',
      'D08 Portfolio & Capability Signalling',
      'D09 Employer Engagement & Recruitment Ecosystem',
      'D10 Employment Outcome Quality',
      'D11 Career Adaptability & Employability Intelligence',
    ],
    whoParticipates: ['Training & Placement Officer (TPO)', 'Industry Advisory Chair', 'Academic Deans / HoDs', 'Career Development Centre', 'Alumni Office', 'Examination & Outcomes Cell'],
    evidenceCategories: ['Verified Placement & Compensation Ledgers', 'Employer Skill Survey & Curriculum Sign-Offs', 'Internship / WIL Logs & Completion Records', 'Career Coaching & Student Portfolio Samples'],
    assessmentStages: ['Profile & Agreed Engine Scope', 'Shared-Role Placement & Department Validation', 'Consolidated Submission & Closure', 'Deterministic Scoring & Exception Review', 'PDF Dossier & Stakeholder Public Profile'],
    outputs: ['Employability & Career Readiness Index', 'Dimension Maturity vs Required Targets', 'Employer / Student / Parent / Leadership Briefs', 'Priority Action Roadmap'],
    scoreInterpretation: 'Evaluates both capability inputs and verified transition outcomes across disciplines and student cohorts.',
    improvementUse: 'Aligns curriculum committees and placement cells on structural skill gaps rather than raw placement volume alone.',
    quarterlyReassessment: 'Annual/baseline placement cohorts updated quarterly for curriculum changes, active internships, and employer conversion.',
    exclusionsAndLimitations: 'Does not guarantee individual graduate job offers or replace statutory NIRF Graduation Outcomes reporting.',
  },
  IIRA: {
    internalProductCode: 'iira',
    readinessStatus: 'PRODUCTION_READY',
    isNormalActivationAllowed: true,
    purpose: 'Assess the strategic depth, mutual value, and operational durability of university-industry partnerships across education, research, shared infrastructure, and ventures.',
    institutionalValue: 'Moves beyond counting signed MoUs to measuring active industry-funded projects, co-delivered courses, joint IP, and verified external impact.',
    whatItMeasures: '11 dimensions and 55 metrics backed by 25 structured evidence packs and specialised relationship/innovation pipeline registries.',
    dimensions: [
      'D1 Industry Intelligence & Foresight',
      'D2 Industry Strategy & Future Engagement',
      'D3 Industry Ecosystem & Relationship Depth',
      'D4 Industry-Integrated Education',
      'D5 Work-Integrated Learning & Student Exposure',
      'D6 Faculty–Industry Integration',
      'D7 Research, Knowledge & Technology Exchange',
      'D8 Industry-Funded Innovation & Venture Collaboration',
      'D9 Industry Outcomes & Strategic Value',
      'D10 Institutional Adaptation & Continuous Renewal',
      'D11 International & Future Industry Positioning',
    ],
    whoParticipates: ['Director of Corporate Partnerships', 'Dean R&D / Consultancy', 'Incubation & Venture Lead', 'HoDs / Internship Coordinators', 'Tech Transfer & Legal Office'],
    evidenceCategories: ['Active MoU Execution Logs', 'Joint R&D Contracts & Grants', 'Industry Co-Taught Syllabi', 'Shared Equipment Usage Ledgers', 'Commercialisation & Venture Files'],
    assessmentStages: ['Relationship & Innovation Registry Prep', 'Multi-Owner Contribution & Consolidation', 'Closure Snapshot', 'Deterministic Diagnostic Scoring', 'Multi-Audience Report & Public Profile'],
    outputs: ['IIRA Index & Band Classification', 'Priority Intervention Portfolio', 'Cross-Domain Bottleneck Diagnostics', 'Public Employer Collaboration Brief'],
    scoreInterpretation: 'Rewards verified reciprocal execution over dormant MoU volume.',
    improvementUse: 'Identifies dormant partnerships, IP transfer delays, and faculty consulting bottlenecks.',
    quarterlyReassessment: 'Reviews quarterly relationship activation, pipeline progression, and milestone delivery without erasing baseline comparisons.',
    exclusionsAndLimitations: 'Measures institutional partnership readiness, not confidential commercial trade secrets or client revenues.',
  },
  RRI: {
    internalProductCode: 'rri',
    readinessStatus: 'ROLE_EVIDENCE_MAPPED',
    isNormalActivationAllowed: false,
    purpose: 'Evaluate institutional research governance, scholarly capacity, extramural funding, research ethics, doctoral supervision, and societal/knowledge impact.',
    institutionalValue: 'Establishes clean accountability across Research Directorate, Ethics Committees, Central Library, and Finance without duplicating faculty workload.',
    whatItMeasures: 'Research governance, capacity, funding, ethics, outputs, collaboration and impact (10 dimensions; role & evidence architecture mapped; approved question/scoring master pending final import).',
    dimensions: ['Research Strategy & Governance', 'Ethics & Integrity', 'Grant Acquisition & Management', 'Doctoral Pipeline', 'Scholarly Outputs & Citations', 'Interdisciplinary & Global Research'],
    whoParticipates: ['Dean / Director Research', 'Institutional Ethics Committee Chair', 'Sponsored Projects / Grants Officer', 'Chief Librarian', 'IQAC Research Coordinator'],
    evidenceCategories: ['Research Ethics Approvals', 'Extramural Grant Sanction Orders', 'Indexed Publication & PhD Registries', 'Lab Safety & Integrity Audit Trails'],
    assessmentStages: ['Role & Responsibility Planning Ready', 'Evidence Preparation Supported', 'Question/Scoring Bank Activation Pending Super Admin Approval or Approved Workbook Import'],
    outputs: ['Research Readiness Diagnostic (upon full question master release)'],
    scoreInterpretation: 'Cannot be scored automatically until approved RRI metric formulas and question banks are verified and published.',
    improvementUse: 'Permits pre-assessment role nomination and evidence inventory mapping.',
    quarterlyReassessment: 'Designed for longitudinal grant/publication tracking once baseline master is published.',
    exclusionsAndLimitations: 'Currently ROLE_EVIDENCE_MAPPED: normal assessment activation blocked until approved question/scoring master is imported (Super Admin override required per SHR-14).',
  },
  IERI: {
    internalProductCode: 'ieri',
    readinessStatus: 'ROLE_EVIDENCE_MAPPED',
    isNormalActivationAllowed: false,
    purpose: 'Evaluate innovation culture, idea-to-prototype pipeline, intellectual property protection, incubation management, venture funding, and startup survival.',
    institutionalValue: 'Unifies TBI / Incubation leads, IPR cells, and academic entrepreneurship coordinators under shared question attribution.',
    whatItMeasures: '11 innovation and entrepreneurship dimensions across 77 evidence specifications (role & evidence architecture mapped; approved question/scoring master pending final import).',
    dimensions: ['Innovation Strategy', 'Idea Pipeline', 'Prototyping & Maker Labs', 'IPR & Patent Management', 'Incubation Operations', 'Seed Funding & Venture Outcomes'],
    whoParticipates: ['Incubation / TBI Director', 'IPR Cell Head', 'Dean Innovation & Entrepreneurship', 'Faculty Entrepreneurship Coordinators', 'Finance & Venture Grant Officer'],
    evidenceCategories: ['Patent / IP Filing Registries', 'Incubation Cohort Agreements', 'Pre-Seed / Grant Utilisation Sheets', 'Startup Revenue & Survival Tracking'],
    assessmentStages: ['Role & Responsibility Planning Ready', 'Evidence Reuse Register Mapped', 'Question/Scoring Bank Activation Pending Approved Workbook Import'],
    outputs: ['Innovation & Entrepreneurship Readiness Diagnostic (upon full master publication)'],
    scoreInterpretation: 'Blocked from fabricated scoring until approved methodology formulas and question master are loaded.',
    improvementUse: 'Helps institutions structure incubation and IP records using MIRA evidence reuse principles.',
    quarterlyReassessment: 'Designed for quarterly startup milestone and IP pipeline reviews.',
    exclusionsAndLimitations: 'Currently ROLE_EVIDENCE_MAPPED: normal assessment activation blocked until approved question/scoring master is imported (Super Admin override required per SHR-14).',
  },
};

function defaultIncompleteSpec(code: string, row: any) {
  return {
    internalProductCode: code.toLowerCase(),
    readinessStatus: 'MAPPING_INCOMPLETE',
    isNormalActivationAllowed: false,
    purpose: `${row['Engine Name']} evaluates institutional capabilities in ${String(row['What it assesses'] || '').toLowerCase()}.`,
    institutionalValue: 'Part of the unified 11-engine MIRA institutional benchmarking portfolio.',
    whatItMeasures: `${row['What it assesses']}. Detailed dimensions/metrics master is pending formal methodology release.`,
    dimensions: row['Dimensions in source'] && row['Dimensions in source'] !== 'TBD'
      ? [`${row['Dimensions in source']} planned dimensions (pending approved master)`]
      : ['Dimensions structure pending approved metric master'],
    whoParticipates: ['Institutional Assessment Coordinator', 'Authorised Institutional Representative', 'Functional Department Heads (to be confirmed on master release)'],
    evidenceCategories: ['Approved methodology evidence categories will be populated when the engine master is released.'],
    assessmentStages: ['Catalog Discovery & Readiness Preview', 'Awaiting Approved Metric, Question & Evidence Master Release'],
    outputs: ['Engine outputs will be enabled once synthetic validation and methodology approval complete.'],
    scoreInterpretation: 'No scores or questions exist for mapping-incomplete engines.',
    improvementUse: 'Preview institutional readiness roadmap across the broader MIRA portfolio.',
    quarterlyReassessment: 'Quarterly cadence will align with Q1–Q4 MIRA continuity standards upon activation.',
    exclusionsAndLimitations: `MAPPING_INCOMPLETE (${row['Source/build status']}). Blocked from normal activation until approved metric, question, and role masters are imported and approved by Super Admin (SHR-14).`,
  };
}

export async function seedMira() {
  console.log('Seeding MIRA 11-Engine Register, 59-Role Master, Responsibility Maps & Operational Governance...');

  const engineRegister = JSON.parse(fs.readFileSync(path.join(MIRA_DIR, 'Engine_Register.json'), 'utf8'));
  const roleMaster = JSON.parse(fs.readFileSync(path.join(MIRA_DIR, 'Role_Master.json'), 'utf8'));
  const respMap = JSON.parse(fs.readFileSync(path.join(MIRA_DIR, 'Responsibility_Map.json'), 'utf8'));
  const evidenceReuse = JSON.parse(fs.readFileSync(path.join(MIRA_DIR, 'Evidence_Reuse_Register.json'), 'utf8'));
  const naacNirf = JSON.parse(fs.readFileSync(path.join(MIRA_DIR, 'NAAC_NIRF_Crosswalk.json'), 'utf8'));
  const openGaps = JSON.parse(fs.readFileSync(path.join(MIRA_DIR, 'Open_Gaps_and_Review.json'), 'utf8'));

  const crosswalkMap = new Map<string, any>(naacNirf.map((r: any) => [String(r.Engine || '').trim(), r]));

  // 1. Seed 11 Engines into mira_engines + products table
  for (let i = 0; i < engineRegister.length; i++) {
    const row = engineRegister[i];
    const code = String(row['Engine Code'] || '').trim().toUpperCase();
    if (!code) continue;
    const spec = ENGINE_DETAIL_SPECS[code] || defaultIncompleteSpec(code, row);
    const cw = crosswalkMap.get(code);
    const detailJson = {
      ...spec,
      crosswalkScope: cw?.['MIRA scope'] || row['What it assesses'],
      crosswalkStatus: cw?.['Mapping status'] || row['Source/build status'],
    };

    await query(
      `INSERT INTO mira_engines (
         code, internal_product_code, name, tagline, what_it_assesses, source_status_label,
         readiness_status, dimensions_count_label, source_architecture,
         indicative_naac, indicative_nirf, is_normal_activation_allowed, detail_spec_json, sort_order
       )
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)
       ON CONFLICT (code) DO UPDATE SET
         internal_product_code = EXCLUDED.internal_product_code,
         name = EXCLUDED.name,
         tagline = EXCLUDED.tagline,
         what_it_assesses = EXCLUDED.what_it_assesses,
         source_status_label = EXCLUDED.source_status_label,
         readiness_status = EXCLUDED.readiness_status,
         dimensions_count_label = EXCLUDED.dimensions_count_label,
         source_architecture = EXCLUDED.source_architecture,
         indicative_naac = EXCLUDED.indicative_naac,
         indicative_nirf = EXCLUDED.indicative_nirf,
         is_normal_activation_allowed = EXCLUDED.is_normal_activation_allowed,
         detail_spec_json = EXCLUDED.detail_spec_json,
         sort_order = EXCLUDED.sort_order,
         updated_at = NOW()`,
      [
        code,
        spec.internalProductCode,
        String(row['Engine Name'] || code).trim(),
        String(row['What it assesses'] || '').trim(),
        String(row['What it assesses'] || '').trim(),
        String(row['Source/build status'] || '').trim(),
        spec.readinessStatus,
        String(row['Dimensions in source'] || 'TBD').trim(),
        String(row['Source architecture inspected'] || '').trim(),
        String(row['Indicative NAAC/NIRF relationship'] || cw?.['Indicative NAAC relationship'] || '').trim(),
        String(cw?.['Indicative NIRF relationship'] || '').trim(),
        Boolean(spec.isNormalActivationAllowed),
        JSON.stringify(detailJson),
        i + 1,
      ]
    );

    // Keep legacy products table cleanly aligned
    await query(
      `INSERT INTO products (code, name, tagline, description, category, is_active)
       VALUES ($1, $2, $3, $4, 'Higher Education', $5)
       ON CONFLICT (code) DO UPDATE SET
         name = EXCLUDED.name,
         tagline = EXCLUDED.tagline,
         description = EXCLUDED.description,
         is_active = EXCLUDED.is_active`,
      [
        spec.internalProductCode,
        `${row['Engine Name']} (${code})`,
        String(row['What it assesses'] || '').trim(),
        spec.purpose,
        Boolean(spec.isNormalActivationAllowed),
      ]
    );
  }

  // 2. Seed 59 Institutional Roles from Excel Role_Master
  for (let i = 0; i < roleMaster.length; i++) {
    const r = roleMaster[i];
    const engineCode = String(r['Engine'] || 'ALL').trim().toUpperCase();
    const roleTitle = String(r['Specific institutional role'] || '').trim();
    if (!roleTitle) continue;
    const roleKey = `${engineCode}::${slugKey(roleTitle)}`;

    await query(
      `INSERT INTO institutional_roles (
         role_key, engine_code, role_title, likely_department, workflow_role,
         responsibility_scope, suggested_backup_role, mapping_basis, mapping_status,
         is_common_role, sort_order
       )
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
       ON CONFLICT (role_key) DO UPDATE SET
         engine_code = EXCLUDED.engine_code,
         role_title = EXCLUDED.role_title,
         likely_department = EXCLUDED.likely_department,
         workflow_role = EXCLUDED.workflow_role,
         responsibility_scope = EXCLUDED.responsibility_scope,
         suggested_backup_role = EXCLUDED.suggested_backup_role,
         mapping_basis = EXCLUDED.mapping_basis,
         mapping_status = EXCLUDED.mapping_status,
         is_common_role = EXCLUDED.is_common_role,
         sort_order = EXCLUDED.sort_order,
         updated_at = NOW()`,
      [
        roleKey,
        engineCode,
        roleTitle,
        r['Likely office / department'] || null,
        String(r['Role in MIRA workflow'] || 'Primary data owner').trim(),
        String(r['Responsibility scope'] || '').trim(),
        r['Suggested backup role'] || null,
        r['Mapping basis'] || null,
        r['Mapping status'] || null,
        engineCode === 'ALL',
        i + 1,
      ]
    );
  }

  // 3. Seed 194 Normalized Responsibility Mappings
  for (let i = 0; i < respMap.length; i++) {
    const row = respMap[i];
    const engineCode = String(row['Engine'] || '').trim().toUpperCase();
    const metricCode = String(row['Metric ID'] || `M-${i + 1}`).trim();
    const evCode = String(row['Evidence ID / pack'] || `EV-${i + 1}`).trim();
    const mappingKey = `${engineCode}::${slugKey(metricCode)}::${slugKey(evCode)}::${i + 1}`;

    await query(
      `INSERT INTO mira_responsibility_mappings (
         mapping_key, engine_code, dimension_name, metric_area, metric_code,
         evidence_code, evidence_request, proof_points, primary_role_title,
         office_department, supporting_roles, expected_response_format,
         collection_frequency, naac_crosswalk_indicative, nirf_crosswalk_indicative,
         potential_reuse_engines, source_mapping_note, default_collaboration_mode, sort_order
       )
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19)
       ON CONFLICT (mapping_key) DO UPDATE SET
         dimension_name = EXCLUDED.dimension_name,
         metric_area = EXCLUDED.metric_area,
         evidence_request = EXCLUDED.evidence_request,
         proof_points = EXCLUDED.proof_points,
         primary_role_title = EXCLUDED.primary_role_title,
         supporting_roles = EXCLUDED.supporting_roles`,
      [
        mappingKey,
        engineCode,
        String(row['Dimension'] || '').trim(),
        String(row['Metric / assessment area'] || '').trim(),
        metricCode,
        evCode,
        String(row['Evidence / information request'] || '').trim(),
        row['Minimum information / proof points'] || null,
        String(row['Primary responsible role'] || 'Institutional Coordinator').trim(),
        row['Office / department'] || null,
        row['Supporting roles'] || null,
        row['Expected response format'] || 'Structured response + evidence',
        row['Collection frequency'] || 'Baseline; quarterly delta',
        row['NAAC crosswalk (indicative)'] || null,
        row['NIRF crosswalk (indicative)'] || null,
        row['Potential reuse across engines'] || null,
        row['Source / mapping note'] || null,
        row['Supporting roles'] && !String(row['Supporting roles']).toLowerCase().includes('no second') ? 'SHARED_RESPONSE' : 'SINGLE_OWNER',
        i + 1,
      ]
    );
  }

  // 4. Seed 175 Evidence Reuse Register Rows
  for (let i = 0; i < evidenceReuse.length; i++) {
    const row = evidenceReuse[i];
    const evCode = String(row['Evidence ID / pack'] || `EV-${i + 1}`).trim();
    const reuseKey = `${slugKey(evCode)}::${i + 1}`;
    await query(
      `INSERT INTO mira_evidence_reuse_rules (
         reuse_key, evidence_code, evidence_request, mapped_engines,
         mapped_metrics, potential_source_owners, reuse_rule, sort_order
       )
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
       ON CONFLICT (reuse_key) DO UPDATE SET
         evidence_request = EXCLUDED.evidence_request,
         mapped_engines = EXCLUDED.mapped_engines,
         mapped_metrics = EXCLUDED.mapped_metrics,
         reuse_rule = EXCLUDED.reuse_rule`,
      [
        reuseKey,
        evCode,
        String(row['Evidence / information request'] || '').trim(),
        String(row['Mapped engines'] || '').trim(),
        row['Mapped metrics'] || null,
        row['Potential source owner(s)'] || null,
        String(row['Reuse rule'] || '').trim(),
        i + 1,
      ]
    );
  }

  // 5. Seed Open Gaps (GAP-01..GAP-10)
  for (let i = 0; i < openGaps.length; i++) {
    const g = openGaps[i];
    await query(
      `INSERT INTO mira_open_gaps (gap_id, issue, affected_engines, required_action, status, sort_order)
       VALUES ($1,$2,$3,$4,$5,$6)
       ON CONFLICT (gap_id) DO UPDATE SET
         issue = EXCLUDED.issue,
         affected_engines = EXCLUDED.affected_engines,
         required_action = EXCLUDED.required_action,
         status = EXCLUDED.status,
         sort_order = EXCLUDED.sort_order`,
      [
        String(g['Gap ID']).trim(),
        String(g['Issue']).trim(),
        String(g['Affected engines']).trim(),
        String(g['Required action']).trim(),
        String(g['Status']).trim(),
        i + 1,
      ]
    );
  }

  // 6. Backfill Institution IDs (MIRA-YYYY-XXXX) & sync provisioned engines without payment gate
  const instsRes = await query(`SELECT id, name, slug, country, state, district, institution_code FROM institutions ORDER BY created_at ASC`);
  for (let idx = 0; idx < instsRes.rows.length; idx++) {
    const inst = instsRes.rows[idx];
    const code = inst.institution_code || `MIRA-2026-${String(idx + 1).padStart(4, '0')}`;
    const location = [inst.district, inst.state, inst.country].filter(Boolean).join(', ') || 'India';
    await query(
      `UPDATE institutions
       SET institution_code = COALESCE(institution_code, $2),
           institution_type = COALESCE(institution_type, 'Comprehensive Multidisciplinary University'),
           location = COALESCE(location, $3),
           website = COALESCE(website, $4),
           lifecycle_status = COALESCE(lifecycle_status, 'ACTIVE')
       WHERE id = $1`,
      [inst.id, code, location, `https://${String(inst.slug || 'institution').replace(/[^a-z0-9-]/gi, '')}.edu`]
    );
  }

  // Sync active legacy entitlements into institution_engines
  const entRes = await query(`SELECT institution_id, product_code, status, cycle, activated_at FROM engine_entitlements WHERE status = 'ACTIVE'`);
  for (const ent of entRes.rows) {
    const pCode = String(ent.product_code || '').toLowerCase();
    const engineCode = pCode === 'arui' || pCode === 'arii' ? 'ARII' : pCode.toUpperCase();
    const engineExists = await query(`SELECT code FROM mira_engines WHERE code = $1`, [engineCode]);
    if (engineExists.rows.length > 0) {
      const mvRes = await query(
        `SELECT id FROM methodology_versions WHERE product_code = $1 AND is_active = true LIMIT 1`,
        [pCode === 'arii' ? 'arui' : pCode]
      );
      await query(
        `INSERT INTO institution_engines (institution_id, engine_code, methodology_version_id, activation_status, cycle_label, activated_at)
         VALUES ($1,$2,$3,'ACTIVE',$4,COALESCE($5, NOW()))
         ON CONFLICT (institution_id, engine_code) DO NOTHING`,
        [ent.institution_id, engineCode, mvRes.rows[0]?.id || null, ent.cycle || '2026-2027', ent.activated_at]
      );
    }
  }

  // 7. Seed MIRA Employee accounts & mark existing users verified
  await query(`UPDATE users SET email_verified = true, activated_at = COALESCE(activated_at, created_at) WHERE email_verified = false`);

  const empPassHash = await bcrypt.hash('MiraEmployee#2026!', 10);
  const superAdminPassHash = await bcrypt.hash('admin123', 10);
  const empUserRes = await query(
    `INSERT INTO users (institution_id, email, password_hash, name, role, designation, email_verified, account_status, activated_at)
     VALUES (NULL, 'advisor@miraedu.org', $1, 'Ananya Sharma (MIRA Operations Advisor)', 'MIRA_EMPLOYEE', 'Institutional Onboarding Advisor', true, 'ACTIVE', NOW())
     ON CONFLICT (email) DO UPDATE SET
       role = 'MIRA_EMPLOYEE',
       name = EXCLUDED.name,
       password_hash = EXCLUDED.password_hash,
       email_verified = true
     RETURNING id`,
    [empPassHash]
  );
  const advisorUserId = empUserRes.rows[0].id;

  await query(
    `INSERT INTO users (institution_id, email, password_hash, name, role, designation, email_verified, account_status, mfa_enabled, activated_at)
     VALUES (NULL, 'superadmin@miraedu.org', $1, 'MIRA Platform Super Admin', 'SUPER_ADMIN', 'Chief Platform Governor', true, 'ACTIVE', true, NOW())
     ON CONFLICT (email) DO UPDATE SET
       role = 'SUPER_ADMIN',
       password_hash = EXCLUDED.password_hash,
       email_verified = true,
       mfa_enabled = true`,
    [superAdminPassHash]
  );

  const miraEmpRes = await query(
    `INSERT INTO mira_employees (user_id, employee_code, department, permissions_json, status, notes)
     VALUES ($1, 'EMP-MIRA-001', 'Institutional Onboarding & Success',
       '["CREATE_INSTITUTION","PROVISION_ENGINES","ISSUE_INVITES","MONITOR_ALLOCATED","VIEW_REPORTS","TRIGGER_ASSESSMENT_JOBS"]'::jsonb,
       'ACTIVE', 'Primary MIRA Operations Advisor for Higher Education onboarding')
     ON CONFLICT (user_id) DO UPDATE SET
       permissions_json = EXCLUDED.permissions_json,
       status = 'ACTIVE'
     RETURNING id`,
    [advisorUserId]
  );
  const advisorEmpId = miraEmpRes.rows[0].id;

  // Allocate Metropolitan Apex University to advisor@miraedu.org
  const apexRes = await query(`SELECT id FROM institutions WHERE slug = 'metropolitan-apex-university' OR name ILIKE '%Metropolitan Apex%' LIMIT 1`);
  if (apexRes.rows.length > 0) {
    const apexId = apexRes.rows[0].id;
    await query(
      `INSERT INTO mira_institution_allocations (mira_employee_id, institution_id, allocation_role, is_active, notes)
       VALUES ($1, $2, 'PRIMARY_ADVISOR', true, 'Initial MIRA operations allocation')
       ON CONFLICT (mira_employee_id, institution_id) DO UPDATE SET is_active = true`,
      [advisorEmpId, apexId]
    );

    // Give industry@apex.edu multi-role institutional memberships (SHR-02 demo)
    const contribUserRes = await query(`SELECT id FROM users WHERE LOWER(email) = 'industry@apex.edu' LIMIT 1`);
    const leadUserRes = await query(`SELECT id FROM users WHERE LOWER(email) = 'lead@apex.edu' LIMIT 1`);
    const coordRoleRes = await query(`SELECT id FROM institutional_roles WHERE role_key = 'ALL::INSTITUTIONAL_ASSESSMENT_COORDINATOR' LIMIT 1`);
    const registrarRoleRes = await query(`SELECT id FROM institutional_roles WHERE role_key = 'ARII::REGISTRAR' LIMIT 1`);
    const tpoRoleRes = await query(`SELECT id FROM institutional_roles WHERE role_key = 'ECRI::TRAINING_PLACEMENT_OFFICER_TPO' LIMIT 1`);
    const corpRoleRes = await query(`SELECT id FROM institutional_roles WHERE role_key = 'IIRA::INDUSTRY_RELATIONS_CORPORATE_RELATIONS_DIRECTOR' LIMIT 1`);

    if (leadUserRes.rows[0] && coordRoleRes.rows[0]) {
      await query(
        `INSERT INTO institution_role_memberships (institution_id, user_id, institutional_role_id, custom_designation, office_department, assignment_confirmed)
         VALUES ($1, $2, $3, 'Dean & Institutional Coordinator', 'IQAC / VC Office', true)
         ON CONFLICT (institution_id, user_id, institutional_role_id) DO NOTHING`,
        [apexId, leadUserRes.rows[0].id, coordRoleRes.rows[0].id]
      );
    }
    if (leadUserRes.rows[0] && registrarRoleRes.rows[0]) {
      await query(
        `INSERT INTO institution_role_memberships (institution_id, user_id, institutional_role_id, custom_designation, office_department, assignment_confirmed)
         VALUES ($1, $2, $3, 'Acting AI Governance Chair', 'Registrar Secretariat', true)
         ON CONFLICT (institution_id, user_id, institutional_role_id) DO NOTHING`,
        [apexId, leadUserRes.rows[0].id, registrarRoleRes.rows[0].id]
      );
    }
    if (contribUserRes.rows[0]) {
      for (const rRow of [tpoRoleRes.rows[0], corpRoleRes.rows[0]].filter(Boolean)) {
        await query(
          `INSERT INTO institution_role_memberships (institution_id, user_id, institutional_role_id, custom_designation, office_department, assignment_confirmed)
           VALUES ($1, $2, $3, 'Director of Corporate Partnerships & Career Transitions', 'Corporate Relations & Placement Office', true)
           ON CONFLICT (institution_id, user_id, institutional_role_id) DO NOTHING`,
          [apexId, contribUserRes.rows[0].id, rRow.id]
        );
      }
    }
  }

  console.log(`Seeded MIRA Master: 11 Engines, ${roleMaster.length} Roles, ${respMap.length} Responsibility Mappings, ${evidenceReuse.length} Reuse Rules.`);
}
