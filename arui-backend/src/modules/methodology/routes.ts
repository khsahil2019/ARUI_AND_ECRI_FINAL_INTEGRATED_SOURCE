import { Router, type Request } from 'express';
import { query } from '../../db/index.js';
import { normalizeProductCode } from '../../engines/index.js';

const router = Router();

/** Resolves the target active methodology_version_id from explicit param or engine/product header/query. */
async function resolveTargetMethodologyVersionId(req: Request): Promise<string | null> {
  const explicitMv = String(req.query.methodologyVersionId || '').trim();
  if (explicitMv && /^[0-9a-f-]{36}$/i.test(explicitMv)) {
    const check = await query(`SELECT id FROM methodology_versions WHERE id = $1 LIMIT 1`, [explicitMv]);
    if (check.rows.length > 0) return check.rows[0].id as string;
  }

  const rawProduct =
    (typeof req.query.productCode === 'string' && req.query.productCode) ||
    (typeof req.query.product === 'string' && req.query.product) ||
    (typeof req.query.engine === 'string' && req.query.engine) ||
    (typeof req.headers['x-engine'] === 'string' && req.headers['x-engine']) ||
    'arui';

  const productCode = normalizeProductCode(rawProduct);
  const mvRes = await query(
    `SELECT id FROM methodology_versions WHERE product_code = $1 AND is_active = true ORDER BY created_at DESC LIMIT 1`,
    [productCode],
  );
  return (mvRes.rows[0]?.id as string | undefined) ?? null;
}

router.get('/methodology/domains', async (req, res) => {
  try {
    const versionId = await resolveTargetMethodologyVersionId(req);
    if (!versionId) return res.json([]);
    const dRes = await query(
      `SELECT * FROM domains WHERE methodology_version_id = $1 ORDER BY sort_order ASC`,
      [versionId],
    );
    return res.json(dRes.rows);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch domains' });
  }
});

router.get('/methodology/metrics', async (req, res) => {
  try {
    const versionId = await resolveTargetMethodologyVersionId(req);
    if (!versionId) return res.json([]);
    const mRes = await query(
      `SELECT * FROM metrics WHERE methodology_version_id = $1 ORDER BY domain_code, sort_order ASC`,
      [versionId],
    );
    return res.json(mRes.rows);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch metrics' });
  }
});

router.get('/methodology/anchors', async (req, res) => {
  try {
    const versionId = await resolveTargetMethodologyVersionId(req);
    if (!versionId) return res.json([]);
    const aRes = await query(
      `SELECT * FROM metric_anchors WHERE methodology_version_id = $1 ORDER BY level ASC`,
      [versionId],
    );
    return res.json(aRes.rows);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch anchors' });
  }
});

import { ECRI_DEMO_ASSESSMENT } from './ecriDemoAssessment.js';

router.get(['/methodology/ecri/demo-assessment', '/api/v1/methodology/ecri/demo-assessment'], (req, res) => {
  return res.json(ECRI_DEMO_ASSESSMENT);
});

export default router;
