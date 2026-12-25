import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { query } from '../db/index.js';
import { displayEngineCode, normalizeProductCode, sameEngine } from '../engines/index.js';

export function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('FATAL: JWT_SECRET environment variable is missing in production environment');
    }
    return 'arui_dev_secret_key_change_in_production_min32chars';
  }
  return secret;
}

export type UserRole = 'INSTITUTION_ADMIN' | 'ASSESSOR' | 'LEAD_AUDITOR' | 'SUPER_ADMIN';

export interface AuthenticatedUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  institutionId: string | null;
  assessmentId?: string | null;
  engine?: string;
  productCode?: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SESSION_COOKIE_KEYS = ['token', 'arii_token', 'arui_token', 'ecri_token', 'iira_token', 'auth_token'] as const;
const REVIEWER_ROLES = new Set<string>(['SUPER_ADMIN', 'LEAD_AUDITOR', 'ASSESSOR']);
const REPORT_ALLOWED_ROLES = new Set<string>(['INSTITUTION_ADMIN', 'ASSESSOR', 'LEAD_AUDITOR', 'SUPER_ADMIN']);

function parseCookieHeader(cookieHeader: string | undefined): Record<string, string> {
  const parsed: Record<string, string> = {};
  if (!cookieHeader || typeof cookieHeader !== 'string') return parsed;
  for (const part of cookieHeader.split(';')) {
    const eqIdx = part.indexOf('=');
    if (eqIdx <= 0) continue;
    const key = part.slice(0, eqIdx).trim();
    const rawVal = part.slice(eqIdx + 1).trim();
    if (!key) continue;
    try {
      parsed[key] = decodeURIComponent(rawVal);
    } catch {
      parsed[key] = rawVal;
    }
  }
  return parsed;
}

function buildAuthenticatedUser(claims: Record<string, any>): AuthenticatedUser | null {
  const id = typeof claims.id === 'string' ? claims.id.trim() : '';
  const rawRole = typeof claims.role === 'string' ? claims.role.trim() : '';
  if (!id || !rawRole) return null;

  const normalizedRole = rawRole.toUpperCase() as UserRole;
  const institutionId =
    typeof claims.institutionId === 'string' && claims.institutionId.trim().length > 0
      ? claims.institutionId.trim()
      : null;
  const assessmentId =
    typeof claims.assessmentId === 'string' && claims.assessmentId.trim().length > 0
      ? claims.assessmentId.trim()
      : null;
  const engine =
    typeof claims.engine === 'string' && claims.engine.trim().length > 0
      ? claims.engine.trim()
      : typeof claims.productCode === 'string' && claims.productCode.trim().length > 0
        ? claims.productCode.trim()
        : undefined;
  const productCode =
    typeof claims.productCode === 'string' && claims.productCode.trim().length > 0
      ? claims.productCode.trim()
      : engine;

  return {
    id,
    email: typeof claims.email === 'string' ? claims.email : '',
    name: typeof claims.name === 'string' ? claims.name : '',
    role: normalizedRole,
    institutionId,
    assessmentId,
    engine,
    productCode,
  };
}

type AuthVerificationResult =
  | { ok: true; user: AuthenticatedUser }
  | { ok: false; status: number; error: string; message?: string };

function verifyRequestCredentials(req: Request): AuthVerificationResult {
  const authHeader = req.headers.authorization;
  let token: string | undefined;

  if (typeof authHeader === 'string' && authHeader.trim().length > 0) {
    const match = authHeader.trim().match(/^Bearer\s+(\S+)$/i);
    if (!match) {
      return { ok: false, status: 401, error: 'Authentication required: missing or invalid Bearer token' };
    }
    token = match[1];
  } else {
    const sessionUser = (req as any).session?.user;
    if (sessionUser && typeof sessionUser === 'object') {
      const builtSessionUser = buildAuthenticatedUser(sessionUser);
      if (!builtSessionUser) {
        return { ok: false, status: 401, error: 'Invalid authenticated session claims' };
      }
      return { ok: true, user: builtSessionUser };
    }

    const cookieMap = {
      ...parseCookieHeader(req.headers.cookie),
      ...((req as any).cookies && typeof (req as any).cookies === 'object' ? (req as any).cookies : {}),
    };
    for (const key of SESSION_COOKIE_KEYS) {
      const val = cookieMap[key];
      if (typeof val === 'string' && val.trim().length > 0) {
        token = val.trim();
        break;
      }
    }

    if (!token && typeof req.query?.token === 'string' && req.query.token.trim().length > 0) {
      token = req.query.token.trim();
    }
  }

  if (!token) {
    return { ok: false, status: 401, error: 'Authentication required: missing or invalid Bearer token' };
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret());
    if (!decoded || typeof decoded !== 'object') {
      return { ok: false, status: 401, error: 'Invalid authentication token claims' };
    }
    const user = buildAuthenticatedUser(decoded as Record<string, any>);
    if (!user) {
      return { ok: false, status: 401, error: 'Invalid authentication token claims' };
    }
    return { ok: true, user };
  } catch (err: any) {
    return { ok: false, status: 401, error: 'Invalid or expired token', message: err?.message };
  }
}

export const authenticate = (req: Request, res: Response, next: NextFunction) => {
  const result = verifyRequestCredentials(req);
  if (!result.ok) {
    return res.status(result.status).json({
      error: result.error,
      ...(result.message ? { message: result.message } : {}),
    });
  }
  req.user = result.user;
  return next();
};

/**
 * Report Access Authentication & Authorization:
 * Requires a valid JWT (Bearer header, authenticated session cookie, or verified ?token=)
 * and verifies role permissions, institution ownership, cross-engine isolation, and entitlement.
 */
export const authenticateReportAccess = async (req: Request, res: Response, next: NextFunction) => {
  const auth = verifyRequestCredentials(req);
  if (!auth.ok) {
    return res.status(auth.status).json({
      error: auth.error,
      ...(auth.message ? { message: auth.message } : {}),
    });
  }

  req.user = auth.user;

  if (!REPORT_ALLOWED_ROLES.has(auth.user.role)) {
    return res.status(403).json({ error: 'Forbidden: Insufficient permissions to access institutional reports.' });
  }

  const assessmentId = req.params?.assessmentId || req.params?.id;
  if (typeof assessmentId !== 'string' || !assessmentId.trim()) {
    return res.status(400).json({ error: 'Assessment ID required for report' });
  }

  if (!UUID_RE.test(assessmentId)) {
    return res.status(404).json({ error: 'Assessment report not found' });
  }

  try {
    const aRes = await query(
      `SELECT id, institution_id, product_code FROM assessments WHERE id = $1`,
      [assessmentId]
    );

    if (aRes.rows.length === 0) {
      return res.status(404).json({ error: 'Assessment report not found' });
    }

    if (REVIEWER_ROLES.has(auth.user.role)) {
      return next();
    }

    const row = aRes.rows[0];
    if (!auth.user.institutionId) {
      return res.status(403).json({ error: 'Forbidden: Account is not bound to an institution.' });
    }

    if (row.institution_id !== auth.user.institutionId) {
      return res.status(403).json({
        error: 'Forbidden: Cross-tenant access denied. You can only access your own institution reports.',
      });
    }

    const targetProduct = normalizeProductCode(row.product_code || 'arui');
    const userEngine = String(auth.user.engine || auth.user.productCode || '').trim().toLowerCase();
    if (userEngine && !sameEngine(userEngine, targetProduct)) {
      return res.status(403).json({
        error: 'CROSS_ENGINE_ACCESS_DENIED',
        message: `Assessment ${assessmentId} belongs to engine ${displayEngineCode(targetProduct)}, but active session is for engine ${displayEngineCode(userEngine)}.`,
      });
    }

    const headerEngine = String(req.headers['x-engine'] || '').trim().toLowerCase();
    if (headerEngine && !sameEngine(headerEngine, targetProduct)) {
      return res.status(403).json({
        error: 'CROSS_ENGINE_ACCESS_DENIED',
        message: `Assessment ${assessmentId} belongs to engine ${displayEngineCode(targetProduct)}, but request x-engine header is ${displayEngineCode(headerEngine)}.`,
      });
    }

    // If the institution manages engine entitlements, ensure this product entitlement is ACTIVE and valid.
    const entRes = await query(
      `SELECT product_code, status, expires_at FROM engine_entitlements WHERE institution_id = $1`,
      [auth.user.institutionId]
    );
    if (entRes.rows.length > 0) {
      const matching = entRes.rows.filter(
        (e: any) => normalizeProductCode(e.product_code) === targetProduct
      );
      const hasActive = matching.some(
        (e: any) =>
          e.status === 'ACTIVE' &&
          (!e.expires_at || new Date(e.expires_at) >= new Date())
      );
      if (!hasActive) {
        return res.status(403).json({
          error: 'ENGINE_NOT_PURCHASED',
          productCode: targetProduct,
          message: `${displayEngineCode(targetProduct)} report access is not active for this institution.`,
        });
      }
    }

    return next();
  } catch (err: any) {
    console.error('Failed to authorize report access:', err);
    return res.status(500).json({ error: 'Failed to authenticate report access' });
  }
};

export const requireRole = (allowedRoles: (UserRole | string)[]) => {
  const normalizedAllowed = allowedRoles.map(r => r.toUpperCase());
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    if (!normalizedAllowed.includes(req.user.role.toUpperCase())) {
      return res.status(403).json({ error: `Forbidden: Insufficient privileges. Required one of: ${allowedRoles.join(', ')}` });
    }
    next();
  };
};

/**
 * Server-side Multi-tenant Institution Isolation
 * Ensures an institution admin can ONLY access resources belonging to their own institution.
 * Assessors, Lead Auditors, and Super Admins can access any institution for review.
 */
export const requireInstitutionAccess = async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  const role = req.user.role.toUpperCase();
  if (REVIEWER_ROLES.has(role)) {
    return next();
  }

  if (!req.user.institutionId) {
    return res.status(403).json({ error: 'Forbidden: Account is not bound to an institution.' });
  }

  // For INSTITUTION_ADMIN, determine target institution
  let targetInstitutionId: string | null = null;
  const assessmentId = req.params?.assessmentId || req.params?.id || req.body?.assessmentId || (req.query?.assessmentId as string);
  const institutionId = req.params?.institutionId || req.body?.institutionId || (req.query?.institutionId as string);

  if (institutionId) {
    if (typeof institutionId !== 'string' || !UUID_RE.test(institutionId)) {
      return res.status(404).json({ error: 'Assessment or institution resource not found' });
    }
    targetInstitutionId = institutionId;
  } else if (assessmentId) {
    if (typeof assessmentId !== 'string' || !UUID_RE.test(assessmentId)) {
      return res.status(404).json({ error: 'Assessment or institution resource not found' });
    }
    try {
      const aRes = await query(`SELECT institution_id FROM assessments WHERE id = $1`, [assessmentId]);
      if (aRes.rows.length > 0) {
        targetInstitutionId = aRes.rows[0].institution_id;
      } else {
        const instRes = await query(`SELECT id FROM institutions WHERE id = $1`, [assessmentId]);
        if (instRes.rows.length > 0) {
          targetInstitutionId = instRes.rows[0].id;
        } else {
          return res.status(404).json({ error: 'Assessment or institution resource not found' });
        }
      }
    } catch (e) {
      console.error('Failed to verify assessment institution:', e);
      return res.status(500).json({ error: 'Failed to verify institution authorization' });
    }
  }

  if (targetInstitutionId && targetInstitutionId !== req.user.institutionId) {
    return res.status(403).json({ error: 'Forbidden: Cross-tenant access denied. You can only access your own institution data.' });
  }

  next();
};

