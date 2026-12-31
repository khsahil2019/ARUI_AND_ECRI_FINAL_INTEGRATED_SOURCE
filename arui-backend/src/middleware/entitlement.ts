import type { Request, Response, NextFunction } from 'express';
import { EntitlementService } from '../modules/entitlements/service.js';
import { query } from '../db/index.js';
import { normalizeProductCode, sameEngine, displayEngineCode } from '../engines/index.js';

/**
 * Server-Side Independent Verification of Provisioned MIRA Engine Access (payment-free)
 */
export function requireEngineEntitlement(specifiedProductCode?: string) {
  return async (req: Request, res: Response, next: NextFunction) => {
    const role = req.user?.role;
    if (role === 'ASSESSOR' || role === 'LEAD_AUDITOR' || role === 'SUPER_ADMIN') {
      return next();
    }

    if (role === 'MIRA_EMPLOYEE') {
      const targetInstId = (req.params?.institutionId || req.body?.institutionId || req.query?.institutionId) as string | undefined;
      if (targetInstId && !(req.user?.allocatedInstitutionIds || []).includes(targetInstId)) {
        return res.status(403).json({
          error: 'ALLOCATION_REQUIRED',
          message: 'MIRA employee may only access allocated institutions.',
        });
      }
      return next();
    }

    const institutionId = req.user?.institutionId;
    if (!institutionId) {
      return res.status(403).json({
        error: 'INSTITUTION_REQUIRED',
        message: 'User is not bound to a valid institution account',
      });
    }

    const rawProductCode = (specifiedProductCode || (req.params.productCode as string) || (req.body?.productCode as string) || 'arii').toLowerCase();
    const productCode = normalizeProductCode(rawProductCode);

    try {
      const check = await EntitlementService.checkEngineAccess(institutionId, productCode);
      if (!check.isAllowed) {
        return res.status(403).json({
          error: 'ENGINE_NOT_PROVISIONED',
          productCode,
          status: check.status,
          message: check.reason || `${displayEngineCode(productCode)} has not been provisioned for this institution.`,
        });
      }
      next();
    } catch (err: any) {
      return res.status(500).json({ error: 'Engine provisioning verification failed', message: err.message });
    }
  };
}

/**
 * Resolve the product from the assessment itself and enforce institution + engine isolation.
 */
export function requireAssessmentEngineAccess() {
  return async (req: Request, res: Response, next: NextFunction) => {
    if (String(req.path).includes('/institutions/')) return next();
    const assessmentId = (req.params.id || req.params.assessmentId) as string | undefined;
    const role = req.user?.role;
    if (role === 'ASSESSOR' || role === 'LEAD_AUDITOR' || role === 'SUPER_ADMIN') return next();
    if (!assessmentId) return res.status(400).json({ error: 'ASSESSMENT_ID_REQUIRED' });

    try {
      const assessmentRes = await query(
        `SELECT product_code, institution_id FROM assessments WHERE id = $1`,
        [assessmentId]
      );
      if (assessmentRes.rows.length === 0) return res.status(404).json({ error: 'ASSESSMENT_NOT_FOUND' });
      const assessment = assessmentRes.rows[0];

      if (role === 'MIRA_EMPLOYEE') {
        if (!(req.user?.allocatedInstitutionIds || []).includes(assessment.institution_id)) {
          return res.status(403).json({ error: 'ALLOCATION_REQUIRED' });
        }
        return next();
      }

      const institutionId = req.user?.institutionId;
      if (!institutionId) return res.status(403).json({ error: 'INSTITUTION_REQUIRED' });
      if (assessment.institution_id !== institutionId) return res.status(403).json({ error: 'FORBIDDEN' });

      const productCode = String(assessment.product_code || '').toLowerCase();
      if (!productCode) return res.status(409).json({ error: 'ASSESSMENT_PRODUCT_UNDEFINED' });

      const userEngine = String(req.user?.engine || req.user?.productCode || '').toLowerCase();
      if (userEngine && !sameEngine(userEngine, productCode)) {
        return res.status(403).json({
          error: 'CROSS_ENGINE_ACCESS_DENIED',
          message: `Assessment ${assessmentId} belongs to engine ${displayEngineCode(productCode)}, but active session is for engine ${displayEngineCode(userEngine)}.`,
          assessmentEngine: productCode,
          sessionEngine: userEngine,
        });
      }

      const headerEngine = String(req.headers['x-engine'] || '').toLowerCase();
      if (headerEngine && !sameEngine(headerEngine, productCode)) {
        return res.status(403).json({
          error: 'CROSS_ENGINE_ACCESS_DENIED',
          message: `Assessment ${assessmentId} belongs to engine ${displayEngineCode(productCode)}, but request x-engine header is ${displayEngineCode(headerEngine)}.`,
          assessmentEngine: productCode,
          requestedEngine: headerEngine,
        });
      }

      const check = await EntitlementService.checkEngineAccess(institutionId, productCode);
      if (!check.isAllowed) {
        return res.status(403).json({
          error: 'ENGINE_NOT_PROVISIONED',
          productCode,
          status: check.status,
          message: check.reason || `${displayEngineCode(productCode)} has not been provisioned for this institution.`,
        });
      }
      return next();
    } catch (err: any) {
      return res.status(500).json({ error: 'Engine provisioning verification failed', message: err.message });
    }
  };
}
