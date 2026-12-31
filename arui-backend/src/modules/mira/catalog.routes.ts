import { Router } from 'express';
import { query } from '../../db/index.js';
import { authenticate } from '../../middleware/auth.js';
import { acceptInvitationToken, previewInvitationToken } from './invitations.service.js';

const router = Router();

// Public 11-Engine Catalogue & Readiness Register (Section 9 & 18)
router.get('/engines', async (_req, res) => {
  try {
    const [enginesRes, roleCountsRes, respCountsRes, gapsRes] = await Promise.all([
      query(`SELECT * FROM mira_engines ORDER BY sort_order ASC`),
      query(`SELECT engine_code, COUNT(*)::int AS role_count FROM institutional_roles GROUP BY engine_code`),
      query(`SELECT engine_code, COUNT(*)::int AS mapping_count FROM mira_responsibility_mappings GROUP BY engine_code`),
      query(`SELECT * FROM mira_open_gaps ORDER BY sort_order ASC`),
    ]);

    const roleCounts = new Map<string, number>(roleCountsRes.rows.map((r: any) => [r.engine_code, r.role_count]));
    const mapCounts = new Map<string, number>(respCountsRes.rows.map((r: any) => [r.engine_code, r.mapping_count]));

    const engines = enginesRes.rows.map((e: any) => ({
      code: e.code,
      internalProductCode: e.internal_product_code,
      name: e.name,
      tagline: e.tagline,
      whatItAssesses: e.what_it_assesses,
      sourceStatusLabel: e.source_status_label,
      readinessStatus: e.readiness_status,
      dimensionsCountLabel: e.dimensions_count_label,
      sourceArchitecture: e.source_architecture,
      indicativeNaac: e.indicative_naac,
      indicativeNirf: e.indicative_nirf,
      isNormalActivationAllowed: Boolean(e.is_normal_activation_allowed),
      roleCount: (roleCounts.get(e.code) || 0) + (roleCounts.get('ALL') || 0),
      specificRoleCount: roleCounts.get(e.code) || 0,
      responsibilityMappingCount: mapCounts.get(e.code) || 0,
      detailSpec: e.detail_spec_json || {},
    }));

    return res.json({
      engines,
      openGaps: gapsRes.rows,
      totalEngines: engines.length,
      productionReadyCount: engines.filter((e: any) => e.readinessStatus === 'PRODUCTION_READY').length,
      mappingIncompleteCount: engines.filter((e: any) => !e.isNormalActivationAllowed).length,
    });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to load MIRA engine catalogue', message: err.message });
  }
});

// Substantial Engine Detail Page API (Section 9)
router.get('/engines/:code', async (req, res) => {
  try {
    const rawCode = String(req.params.code || '').trim().toUpperCase();
    const code = rawCode === 'ARUI' ? 'ARII' : rawCode;

    const eRes = await query(`SELECT * FROM mira_engines WHERE code = $1 LIMIT 1`, [code]);
    if (eRes.rows.length === 0) {
      return res.status(404).json({ error: `Engine ${code} not found in MIRA register.` });
    }
    const eng = eRes.rows[0];

    const [rolesRes, respRes, reuseRes, gapsRes] = await Promise.all([
      query(
        `SELECT * FROM institutional_roles WHERE engine_code IN ($1, 'ALL') ORDER BY is_common_role ASC, sort_order ASC`,
        [code]
      ),
      query(
        `SELECT * FROM mira_responsibility_mappings WHERE engine_code = $1 ORDER BY sort_order ASC`,
        [code]
      ),
      query(
        `SELECT * FROM mira_evidence_reuse_rules WHERE mapped_engines ILIKE $1 ORDER BY sort_order ASC LIMIT 60`,
        [`%${code}%`]
      ),
      query(
        `SELECT * FROM mira_open_gaps WHERE affected_engines ILIKE $1 OR affected_engines ILIKE '%All%' ORDER BY sort_order ASC`,
        [`%${code}%`]
      ),
    ]);

    return res.json({
      engine: {
        code: eng.code,
        internalProductCode: eng.internal_product_code,
        name: eng.name,
        tagline: eng.tagline,
        whatItAssesses: eng.what_it_assesses,
        sourceStatusLabel: eng.source_status_label,
        readinessStatus: eng.readiness_status,
        dimensionsCountLabel: eng.dimensions_count_label,
        sourceArchitecture: eng.source_architecture,
        indicativeNaac: eng.indicative_naac,
        indicativeNirf: eng.indicative_nirf,
        isNormalActivationAllowed: Boolean(eng.is_normal_activation_allowed),
        detailSpec: eng.detail_spec_json || {},
      },
      roles: rolesRes.rows,
      responsibilityMappings: respRes.rows,
      evidenceReuseRules: reuseRes.rows,
      openGaps: gapsRes.rows,
    });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to load engine details', message: err.message });
  }
});

// Role Master directory (filterable by engine codes)
router.get('/roles', authenticate, async (req, res) => {
  try {
    const enginesParam = String(req.query.engines || '').trim();
    let rolesRes;
    if (enginesParam) {
      const codes = enginesParam
        .split(',')
        .map((c) => c.trim().toUpperCase())
        .filter(Boolean);
      rolesRes = await query(
        `SELECT * FROM institutional_roles WHERE engine_code = ANY($1::text[]) OR engine_code = 'ALL' ORDER BY is_common_role DESC, sort_order ASC`,
        [codes]
      );
    } else {
      rolesRes = await query(`SELECT * FROM institutional_roles ORDER BY is_common_role DESC, sort_order ASC`);
    }
    return res.json({ roles: rolesRes.rows, total: rolesRes.rows.length });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to fetch role master', message: err.message });
  }
});

// Public Invitation Preview & Single-Use Redemption (NO plaintext passwords)
router.get('/invitations/preview/:token', async (req, res) => {
  try {
    const result = await previewInvitationToken(String(req.params.token || ''));
    if (!result.valid) {
      return res.status(result.reason === 'NOT_FOUND' ? 404 : 410).json(result);
    }
    return res.json(result);
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to preview invitation', message: err.message });
  }
});

router.post('/invitations/accept', async (req, res) => {
  const { token, password, phone, whatsappNumber, whatsappConsent } = req.body || {};
  if (!token || !password) {
    return res.status(400).json({ error: 'Activation token and password are required.' });
  }
  try {
    const session = await acceptInvitationToken({
      rawToken: String(token),
      password: String(password),
      phone,
      whatsappNumber,
      whatsappConsent: Boolean(whatsappConsent),
    });
    return res.status(200).json(session);
  } catch (err: any) {
    return res.status(err.status || 500).json({
      error: err.message || 'Failed to accept activation invitation',
    });
  }
});

export default router;
