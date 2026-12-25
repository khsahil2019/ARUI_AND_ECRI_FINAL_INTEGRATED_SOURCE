import { Router } from 'express';
import { query } from '../../db/index.js';
import { authenticate, requireInstitutionAccess } from '../../middleware/auth.js';
import { requireAssessmentEngineAccess } from '../../middleware/entitlement.js';

const router = Router();

// Indian States and Major Districts Reference Data
const STATES_DISTRICTS: Record<string, string[]> = {
  'Andhra Pradesh': ['Visakhapatnam', 'Vijayawada', 'Guntur', 'Nellore', 'Kurnool', 'Tirupati'],
  'Assam': ['Guwahati', 'Dibrugarh', 'Silchar', 'Jorhat', 'Tezpur'],
  'Bihar': ['Patna', 'Gaya', 'Bhagalpur', 'Muzaffarpur', 'Darbhanga'],
  'Delhi': ['New Delhi', 'North Delhi', 'South Delhi', 'East Delhi', 'West Delhi'],
  'Gujarat': ['Ahmedabad', 'Surat', 'Vadodara', 'Rajkot', 'Gandhinagar', 'Bhavnagar'],
  'Haryana': ['Gurugram', 'Faridabad', 'Panipat', 'Ambala', 'Hisar', 'Karnal'],
  'Karnataka': ['Bengaluru Urban', 'Bengaluru Rural', 'Mysuru', 'Mangaluru', 'Hubballi-Dharwad', 'Belagavi'],
  'Kerala': ['Thiruvananthapuram', 'Kochi', 'Kozhikode', 'Thrissur', 'Kollam'],
  'Madhya Pradesh': ['Bhopal', 'Indore', 'Jabalpur', 'Gwalior', 'Ujjain'],
  'Maharashtra': ['Mumbai', 'Pune', 'Nagpur', 'Thane', 'Nashik', 'Aurangabad'],
  'Punjab': ['Ludhiana', 'Amritsar', 'Jalandhar', 'Patiala', 'Bathinda', 'Mohali'],
  'Rajasthan': ['Jaipur', 'Jodhpur', 'Kota', 'Udaipur', 'Bikaner', 'Ajmer'],
  'Tamil Nadu': ['Chennai', 'Coimbatore', 'Madurai', 'Tiruchirappalli', 'Salem', 'Vellore'],
  'Telangana': ['Hyderabad', 'Warangal', 'Nizamabad', 'Karimnagar', 'Khammam'],
  'Uttar Pradesh': ['Lucknow', 'Noida', 'Kanpur', 'Varanasi', 'Agra', 'Prayagraj', 'Meerut'],
  'West Bengal': ['Kolkata', 'Howrah', 'Durgapur', 'Siliguri', 'Asansol'],
};

// 25-Field Profile Form Definition matching canonical registry (IP01–IP25)
export const PROFILE_FORM_DEFINITION = {
  title: 'Institution Profile & Context Calibration',
  description: 'Captures canonical 25-field institutional profile and baseline context calibration parameters.',
  steps: [
    {
      id: 'identity',
      title: '1. Institutional Identity',
      description: 'Core legal identity, governance, and regional location',
      fields: [
        {
          id: 'IP01',
          type: 'text',
          label: 'Institution name',
          required: true,
          help: 'Full legal name of the university or constituent institution.',
        },
        {
          id: 'IP02',
          type: 'single',
          label: 'Institution type',
          required: true,
          options: [
            { value: 'comprehensive', label: 'Comprehensive university' },
            { value: 'technical', label: 'Technical / STEM institution' },
            { value: 'medical_health', label: 'Medical / Health sciences' },
            { value: 'business_management', label: 'Business / Management' },
            { value: 'liberal_arts', label: 'Liberal Arts' },
            { value: 'specialist', label: 'Specialist / Other' },
          ],
        },
        {
          id: 'IP03',
          type: 'single',
          label: 'Governance type',
          required: true,
          options: [
            { value: 'public_state', label: 'Public / State university' },
            { value: 'private_nonprofit', label: 'Private (Non-profit)' },
            { value: 'private_forprofit', label: 'Private (For-profit)' },
            { value: 'autonomous_deemed', label: 'Autonomous / Deemed university' },
          ],
        },
        {
          id: 'IP04',
          type: 'dropdown',
          label: 'State',
          required: true,
          options: Object.keys(STATES_DISTRICTS).map((s) => ({ value: s, label: s })),
        },
        {
          id: 'IP05',
          type: 'dropdown',
          label: 'District',
          required: true,
          dependsOn: 'IP04',
          options: [],
        },
        {
          id: 'IP06',
          type: 'single',
          label: 'Location',
          required: true,
          options: [
            { value: 'metro', label: 'Metro / Tier-1 city' },
            { value: 'urban', label: 'Urban' },
            { value: 'semi_urban', label: 'Semi-Urban' },
            { value: 'rural', label: 'Rural' },
          ],
        },
        {
          id: 'IP07',
          type: 'number',
          label: 'Year established',
          required: true,
          placeholder: 'e.g. 1985',
          min: 1000,
          max: new Date().getFullYear(),
        },
      ],
    },
    {
      id: 'scale_and_academics',
      title: '2. Academic Scale & Programmes',
      description: 'Student and faculty headcount, degree programme complexity and disciplines',
      fields: [
        {
          id: 'IP08',
          type: 'number',
          label: 'Students (Headcount)',
          required: true,
          placeholder: 'e.g. 18500',
          min: 1,
        },
        {
          id: 'IP09',
          type: 'number',
          label: 'Faculty (Headcount)',
          required: true,
          placeholder: 'e.g. 750',
          min: 1,
        },
        {
          id: 'IP10',
          type: 'number',
          label: 'Active degree programmes',
          required: true,
          placeholder: 'e.g. 48',
          min: 1,
        },
        {
          id: 'IP11',
          type: 'number',
          label: 'Undergraduate programmes',
          required: true,
          placeholder: 'e.g. 24',
          min: 0,
        },
        {
          id: 'IP12',
          type: 'number',
          label: 'Postgraduate programmes',
          required: true,
          placeholder: 'e.g. 18',
          min: 0,
        },
        {
          id: 'IP13',
          type: 'number',
          label: 'Doctoral programmes',
          required: false,
          placeholder: 'e.g. 6',
          min: 0,
        },
        {
          id: 'IP14',
          type: 'multi',
          label: 'Major disciplines',
          required: true,
          options: [
            { value: 'engineering_cs', label: 'Engineering & Computing' },
            { value: 'sciences', label: 'Natural & Physical Sciences' },
            { value: 'health_medicine', label: 'Medicine & Health Sciences' },
            { value: 'management_commerce', label: 'Management & Business' },
            { value: 'humanities_social', label: 'Humanities & Social Sciences' },
            { value: 'law', label: 'Law & Public Policy' },
            { value: 'education', label: 'Education' },
            { value: 'arts_design', label: 'Arts & Design' },
          ],
        },
      ],
    },
    {
      id: 'context_calibration',
      title: '3. Context Calibration & Financial Bands',
      description: 'Research intensity, expenditure bands and resources',
      fields: [
        {
          id: 'IP15',
          type: 'single',
          label: 'Research intensity',
          required: true,
          options: [
            { value: 'high', label: 'High — Significant funded research and doctoral volume' },
            { value: 'moderate', label: 'Moderate — Emerging research with selective focus' },
            { value: 'low', label: 'Low — Primarily teaching-led with early research' },
            { value: 'teaching_only', label: 'Teaching-only' },
          ],
        },
        {
          id: 'IP16',
          type: 'band',
          label: 'Annual expenditure band',
          required: true,
          options: [
            { value: 'tier1_large', label: 'Over ₹500 Cr / $60M+' },
            { value: 'tier2_medium', label: '₹100 Cr – ₹500 Cr / $12M–$60M' },
            { value: 'tier3_moderate', label: '₹25 Cr – ₹100 Cr / $3M–$12M' },
            { value: 'tier4_constrained', label: 'Under ₹25 Cr / <$3M' },
          ],
        },
        {
          id: 'IP17',
          type: 'band',
          label: 'Technology / IT expenditure band',
          required: true,
          options: [
            { value: 'it_large', label: 'Over ₹25 Cr / $3M+' },
            { value: 'it_medium', label: '₹5 Cr – ₹25 Cr / $600k–$3M' },
            { value: 'it_modest', label: '₹1 Cr – ₹5 Cr / $120k–$600k' },
            { value: 'it_constrained', label: 'Under ₹1 Cr / <$120k' },
          ],
        },
        {
          id: 'IP18',
          type: 'band',
          label: 'Research funding band',
          required: false,
          options: [
            { value: 'rf_large', label: 'Over ₹50 Cr' },
            { value: 'rf_medium', label: '₹10 Cr – ₹50 Cr' },
            { value: 'rf_modest', label: '₹2 Cr – ₹10 Cr' },
            { value: 'rf_minimal', label: 'Under ₹2 Cr' },
          ],
        },
      ],
    },
    {
      id: 'ecosystem_and_mandate',
      title: '4. Ecosystem, Catchment & Institutional Mandate',
      description: 'Industry linkage, student demographics and institutional mission',
      fields: [
        {
          id: 'IP19',
          type: 'single',
          label: 'Industry engagement',
          required: true,
          options: [
            { value: 'extensive', label: 'Extensive — Deep enterprise co-development and funded labs' },
            { value: 'moderate', label: 'Moderate — Structured internships and advisory links' },
            { value: 'limited', label: 'Limited — Ad-hoc placement or guest lectures' },
            { value: 'minimal', label: 'Minimal' },
          ],
        },
        {
          id: 'IP20',
          type: 'single',
          label: 'Innovation / incubation ecosystem',
          required: true,
          options: [
            { value: 'advanced', label: 'Advanced / Active technology incubator with spin-outs' },
            { value: 'emerging', label: 'Emerging entrepreneurship cell / maker space' },
            { value: 'basic', label: 'Basic student innovation club' },
            { value: 'none', label: 'None currently active' },
          ],
        },
        {
          id: 'IP21',
          type: 'multi',
          label: 'Student catchment',
          required: true,
          options: [
            { value: 'local', label: 'Local district' },
            { value: 'state_regional', label: 'State & Regional' },
            { value: 'national', label: 'National' },
            { value: 'international', label: 'International' },
          ],
        },
        {
          id: 'IP22',
          type: 'multi',
          label: 'Student mobility pattern',
          required: true,
          options: [
            { value: 'commuter', label: 'Daily Commuter' },
            { value: 'residential', label: 'Campus Residential' },
            { value: 'hybrid_distance', label: 'Hybrid / Distance' },
          ],
        },
        {
          id: 'IP23',
          type: 'multi',
          label: 'Institutional mandate',
          required: true,
          options: [
            { value: 'teaching', label: 'Teaching-intensive' },
            { value: 'broad_teaching_research', label: 'Broad teaching + research' },
            { value: 'research_intensive', label: 'Research-intensive' },
            { value: 'professional', label: 'Professional / Applied training' },
            { value: 'specialist', label: 'Specialist mission' },
          ],
        },
        {
          id: 'IP24',
          type: 'single',
          label: 'Residential model',
          required: true,
          options: [
            { value: 'fully_residential', label: 'Fully residential campus' },
            { value: 'non_residential', label: 'Non-residential / Commuter only' },
            { value: 'mixed', label: 'Mixed (Residential + Day scholars)' },
          ],
        },
        {
          id: 'IP25',
          type: 'single',
          label: 'International exposure',
          required: false,
          options: [
            { value: 'high', label: 'High — Active international student & faculty mobility' },
            { value: 'moderate', label: 'Moderate — Dual degrees or student exchange' },
            { value: 'low', label: 'Low — Occasional international symposiums' },
            { value: 'none', label: 'None' },
          ],
        },
      ],
    },
  ],
};


// Route: Get Profile Form Schema (Public/Methodology)
router.get('/methodology/profile-form', (req, res) => {
  return res.json(PROFILE_FORM_DEFINITION);
});

// Route: Reference States
router.get('/methodology/reference/states', (req, res) => {
  return res.json({ states: Object.keys(STATES_DISTRICTS) });
});

// Route: Reference Districts for State
router.get('/methodology/reference/states/:state/districts', (req, res) => {
  const requested = String(req.params.state || '').trim();
  const matchedKey = Object.keys(STATES_DISTRICTS).find(
    (s) => s.toLowerCase() === requested.toLowerCase()
  );
  const state = matchedKey || requested;
  const districts = matchedKey ? STATES_DISTRICTS[matchedKey] : [];
  return res.json({ state, districts });
});

const NUMERIC_FIELD_BOUNDS: Record<string, { label: string; min: number; max?: number }> = {
  IP07: { label: 'Year established', min: 1000, max: new Date().getFullYear() },
  IP08: { label: 'Students (Headcount)', min: 1 },
  IP09: { label: 'Faculty (Headcount)', min: 1 },
  IP10: { label: 'Active degree programmes', min: 1 },
  IP11: { label: 'Undergraduate programmes', min: 0 },
  IP12: { label: 'Postgraduate programmes', min: 0 },
  IP13: { label: 'Doctoral programmes', min: 0 },
};

const LEGACY_PROFILE_ALIASES: Record<string, string[]> = {
  IP01: ['IP01_INST_NAME', 'name'],
  IP04: ['IP04_STATE'],
  IP05: ['IP05_DISTRICT'],
  IP08: ['IP08_STUDENT_ENROLLMENT'],
  IP09: ['IP09_FACULTY_COUNT'],
  IP10: ['IP10_ACTIVE_PROGRAMMES'],
  IP11: ['IP11_UG_PROGRAMMES'],
  IP12: ['IP12_PG_PROGRAMMES'],
  IP14: ['IP14_MAJOR_DISCIPLINES'],
  IP15: ['IP15_RESEARCH_INTENSITY'],
  IP16: ['IP16_RESOURCE_ENVELOPE'],
  IP23: ['IP03_MANDATE'],
};

function isProfileValueFilled(val: any): boolean {
  if (val === undefined || val === null) return false;
  if (Array.isArray(val)) return val.length > 0;
  if (typeof val === 'number') return Number.isFinite(val);
  return String(val).trim().length > 0;
}

function getCanonicalOrAliasValue(values: Record<string, any>, code: string): any {
  if (values[code] !== undefined) return values[code];
  const aliases = LEGACY_PROFILE_ALIASES[code] || [];
  for (const alias of aliases) {
    if (values[alias] !== undefined) return values[alias];
  }
  return undefined;
}

// Route: Get Profile Values for Assessment/Institution
router.get(['/assessments/:id/profile', '/institutions/:id/profile'], authenticate, requireInstitutionAccess, requireAssessmentEngineAccess(), async (req, res) => {
  const { id } = req.params;
  try {
    const pRes = await query(
      `SELECT * FROM institution_profiles
       WHERE assessment_id = $1 OR institution_id = $1
       ORDER BY CASE WHEN assessment_id = $1 THEN 0 ELSE 1 END, updated_at DESC
       LIMIT 1`,
      [id]
    );
    if (pRes.rows.length === 0) {
      return res.json({
        values: {},
        completenessScore: 0,
        complete: false,
        isLocked: false,
        status: 'draft',
        updatedAt: null,
      });
    }
    const row = pRes.rows[0];
    const score = Number(row.completeness_score) || 0;
    return res.json({
      id: row.id,
      institutionId: row.institution_id,
      assessmentId: row.assessment_id,
      values: row.values_json || {},
      completenessScore: score,
      complete: score >= 100,
      isLocked: row.is_locked || false,
      status: row.status,
      updatedAt: row.updated_at ? new Date(row.updated_at).toISOString() : null,
    });
  } catch (err) {
    console.error('Error fetching profile:', err);
    return res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

// Route: Save Profile Values
router.put(['/assessments/:id/profile', '/institutions/:id/profile'], authenticate, requireInstitutionAccess, requireAssessmentEngineAccess(), async (req, res) => {
  const { id } = req.params;
  const { values } = req.body;

  if (!values || typeof values !== 'object' || Array.isArray(values)) {
    return res.status(400).json({ error: 'Values object required' });
  }

  try {
    let assessmentId = id;
    let institutionId = id;

    const asmRes = await query(`SELECT id, institution_id FROM assessments WHERE id = $1`, [id]);
    if (asmRes.rows.length > 0) {
      assessmentId = asmRes.rows[0].id;
      institutionId = asmRes.rows[0].institution_id;
    } else {
      const instRes = await query(`SELECT id FROM institutions WHERE id = $1`, [id]);
      if (instRes.rows.length > 0) {
        institutionId = instRes.rows[0].id;
        const aRes = await query(`SELECT id FROM assessments WHERE institution_id = $1 ORDER BY created_at DESC LIMIT 1`, [institutionId]);
        if (aRes.rows.length > 0) assessmentId = aRes.rows[0].id;
      }
    }

    // Load previously persisted values for this assessment so multi-step updates never erase earlier steps
    const existingRes = await query(
      `SELECT values_json FROM institution_profiles WHERE assessment_id = $1 LIMIT 1`,
      [assessmentId]
    );
    const existingValues =
      existingRes.rows[0]?.values_json && typeof existingRes.rows[0].values_json === 'object'
        ? existingRes.rows[0].values_json
        : {};

    const normalizedIncoming: Record<string, any> = { ...values };

    for (const [code, bounds] of Object.entries(NUMERIC_FIELD_BOUNDS)) {
      if (!(code in normalizedIncoming)) continue;
      const rawVal = normalizedIncoming[code];
      if (rawVal === null || rawVal === undefined || rawVal === '') {
        normalizedIncoming[code] = null;
        continue;
      }
      const num = typeof rawVal === 'number' ? rawVal : Number(String(rawVal).trim());
      const maxVal = code === 'IP07' ? new Date().getFullYear() : bounds.max;
      if (!Number.isFinite(num) || !Number.isInteger(num)) {
        return res.status(400).json({ error: `${bounds.label} (${code}) must be a valid whole number.` });
      }
      if (num < bounds.min || (maxVal !== undefined && num > maxVal)) {
        const rangeMsg =
          maxVal !== undefined ? `between ${bounds.min} and ${maxVal}` : `${bounds.min} or greater`;
        return res.status(400).json({ error: `${bounds.label} (${code}) must be ${rangeMsg}.` });
      }
      normalizedIncoming[code] = num;
    }

    const mergedValues: Record<string, any> = { ...existingValues, ...normalizedIncoming };

    // Keep State (IP04) and District (IP05) consistent
    const effectiveState = typeof mergedValues.IP04 === 'string' ? mergedValues.IP04.trim() : '';
    const stateKey = Object.keys(STATES_DISTRICTS).find(
      (s) => s.toLowerCase() === effectiveState.toLowerCase()
    );
    if (effectiveState && stateKey) {
      mergedValues.IP04 = stateKey;
      const validDistricts = STATES_DISTRICTS[stateKey];
      const effectiveDistrict = typeof mergedValues.IP05 === 'string' ? mergedValues.IP05.trim() : '';
      if (effectiveDistrict && !validDistricts.includes(effectiveDistrict)) {
        if ('IP05' in normalizedIncoming && normalizedIncoming.IP05 !== null) {
          return res.status(400).json({
            error: `District "${effectiveDistrict}" is not valid for state "${stateKey}".`,
          });
        }
        mergedValues.IP05 = null;
      }
    }

    // Calculate completeness based on canonical 25-field registry (IP01–IP25)
    let filledCount = 0;
    const registryPath = new URL('../../methodology/registry/institution_profile_fields.json', import.meta.url);
    const registry = JSON.parse(await (await import('fs/promises')).readFile(registryPath, 'utf8'));
    const requiredCodes = registry.filter((f: any) => f.requirement === 'Required').map((f: any) => f.code);
    for (const code of requiredCodes) {
      const value = getCanonicalOrAliasValue(mergedValues, code);
      if (isProfileValueFilled(value)) filledCount++;
    }
    const completenessScore = requiredCodes.length ? Math.round((filledCount / requiredCodes.length) * 100) : 0;

    const upsertRes = await query(
      `INSERT INTO institution_profiles (institution_id, assessment_id, status, values_json, completeness_score, updated_at)
       VALUES ($1, $2, 'completed', $3, $4, NOW())
       ON CONFLICT (institution_id, assessment_id) DO UPDATE SET
         values_json = EXCLUDED.values_json,
         completeness_score = EXCLUDED.completeness_score,
         status = 'completed',
         updated_at = NOW()
       RETURNING *`,
      [institutionId, assessmentId, JSON.stringify(mergedValues), completenessScore]
    );

    // Update institution details if provided
    const instName = mergedValues.IP01 || mergedValues.IP01_INST_NAME || mergedValues.name || null;
    const instState = mergedValues.IP04 || mergedValues.IP04_STATE || null;
    const instDistrict = mergedValues.IP05 || mergedValues.IP05_DISTRICT || null;
    if (instName || instState || instDistrict) {
      await query(
        `UPDATE institutions SET name = COALESCE($1, name), state = COALESCE($2, state), district = COALESCE($3, district), updated_at = NOW() WHERE id = $4`,
        [instName, instState, instDistrict, institutionId]
      );
    }

    // Advance assessment stage if in profile stage
    await query(
      `UPDATE assessments SET stage = 'pulse', status = 'PULSE', updated_at = NOW() WHERE id = $1 AND stage = 'profile'`,
      [assessmentId]
    );

    const savedRow = upsertRes.rows[0];
    const finalScore = Number(savedRow.completeness_score);
    return res.json({
      id: savedRow.id,
      institutionId: savedRow.institution_id,
      assessmentId: savedRow.assessment_id,
      values: savedRow.values_json,
      completenessScore: finalScore,
      complete: finalScore >= 100,
      isLocked: savedRow.is_locked,
      status: savedRow.status,
      updatedAt: savedRow.updated_at ? new Date(savedRow.updated_at).toISOString() : null,
    });
  } catch (err) {
    console.error('Error saving profile:', err);
    return res.status(500).json({ error: 'Failed to save profile' });
  }
});

export default router;
