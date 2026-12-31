import { Router } from 'express';
import { authenticate } from '../../middleware/auth.js';
import { EntitlementService } from './service.js';

const router = Router();

// 1. Get Institutional Provisioned Engine Portfolio (Payment-free MIRA scope view)
router.get('/portfolio', authenticate, async (req, res) => {
  const institutionId = req.user?.institutionId;
  if (!institutionId) {
    return res.status(400).json({ error: 'User is not associated with an institution' });
  }

  try {
    const useLegacy =
      String(req.query.legacy || '').toLowerCase() === 'true' ||
      String(req.user?.engine || '').toLowerCase() === 'arui';
    const portfolio = await EntitlementService.getInstitutionPortfolio(institutionId, {
      canonicalProductCodes: !useLegacy,
      includeLegacyArui: useLegacy,
    });
    res.json(portfolio);
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to retrieve portfolio', message: err.message });
  }
});

// 2. Check Provisioning Access for a Specific Engine
router.get('/:productCode/check', authenticate, async (req, res) => {
  const institutionId = req.user?.institutionId;
  const productCode = (req.params.productCode as string) || 'ecri';

  if (!institutionId) {
    return res.status(400).json({ error: 'User is not associated with an institution' });
  }

  try {
    const check = await EntitlementService.checkEngineAccess(institutionId, productCode);
    res.json(check);
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to verify engine provisioning', message: err.message });
  }
});

// 3. Deprecated Payment Checkout Endpoint — Removed per MIRA Specification (Section 2 & 22)
router.post('/:productCode/purchase', authenticate, async (_req, res) => {
  return res.status(410).json({
    error: 'PAYMENT_WORKFLOW_REMOVED',
    message: 'In-app payments and checkout activation have been removed in MIRA. Agreed engines are provisioned directly by authorised MIRA Operations staff.',
  });
});

// 4. Deprecated Payment Transactions Endpoint
router.get('/transactions', authenticate, async (_req, res) => {
  return res.json([]);
});

export default router;
