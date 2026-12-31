import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { query } from '../db/index.js';
import { displayEngineCode, normalizeProductCode, sameEngine } from '../engines/index.js';
import { recordAuditEvent } from '../modules/mira/audit.service.js';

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

export type UserRole =
  | 'SUPER_ADMIN'
  | 'MIRA_EMPLOYEE'
  | 'INSTITUTION_ADMIN'
  | 'ROLE_OWNER'
  | 'CONTRIBUTOR'
  | 'ASSESSOR'
  | 'LEAD_AUDITOR';

export interface RoleMembershipContext {
  id: string;
  roleId: string;
  roleKey: string;
  roleTitle: string;
  engineCode: string;
  officeDepartment: string | null;
}

export interface ViewAsContext {
  institutionId?: string;
  userId?: string;
  reason: string;
  originalActorId: string;
  originalRole: UserRole;
  targetRole?: UserRole;
}

export interface AuthenticatedUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  institutionId: string | null;
  assessmentId?: string | null;
  engine?: string;
  productCode?: string;
  miraEmployeeId?: string | null;
  permissions?: string[];
  allocatedInstitutionIds?: string[];
  roleMemberships?: RoleMembershipContext[];
  viewAs?: ViewAsContext;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SESSION_COOKIE_KEYS = ['mira_token', 'token', 'arii_token', 'arui_token', 'ecri_token', 'iira_token', 'auth_token'] as const;
const REVIEWER_ROLES = new Set<string>(['SUPER_ADMIN', 'LEAD_AUDITOR', 'ASSESSOR']);
const REPORT_ALLOWED_ROLES = new Set<string>([
  'INSTITUTION_ADMIN',
  'ASSESSOR',
  'LEAD_AUDITOR',
  'SUPER_ADMIN',
  'MIRA_EMPLOYEE',
]);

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
    permissions: Array.isArray(claims.permissions) ? claims.permissions : undefined,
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

async function hydrateMiraContext(req: Request, user: AuthenticatedUser): Promise<{ ok: true; user: AuthenticatedUser } | { ok: false; status: number; error: string }> {
  // Check account suspension in DB when user UUID exists
  if (UUID_RE.test(user.id)) {
    const uCheck = await query(
      `SELECT role, account_status, institution_id FROM users WHERE id = $1 LIMIT 1`,
      [user.id]
    ).catch(() => ({ rows: [] as any[] }));

    if (uCheck.rows.length > 0) {
      const row = uCheck.rows[0];
      if (String(row.account_status || 'ACTIVE').toUpperCase() === 'SUSPENDED') {
        return { ok: false, status: 403, error: 'ACCOUNT_SUSPENDED: Your account has been suspended by MIRA Governance.' };
      }
    }

    if (user.role === 'MIRA_EMPLOYEE') {
      const empRes = await query(
        `SELECT id, permissions_json, status FROM mira_employees WHERE user_id = $1 LIMIT 1`,
        [user.id]
      ).catch(() => ({ rows: [] as any[] }));

      if (empRes.rows.length === 0 || empRes.rows[0].status !== 'ACTIVE') {
        return { ok: false, status: 403, error: 'MIRA_EMPLOYEE_SUSPENDED: Employee profile is inactive or not provisioned.' };
      }

      user.miraEmployeeId = empRes.rows[0].id;
      user.permissions = Array.isArray(empRes.rows[0].permissions_json)
        ? empRes.rows[0].permissions_json
        : [];

      const allocRes = await query(
        `SELECT institution_id FROM mira_institution_allocations WHERE mira_employee_id = $1 AND is_active = true`,
        [user.miraEmployeeId]
      ).catch(() => ({ rows: [] as any[] }));
      user.allocatedInstitutionIds = allocRes.rows.map((r: any) => String(r.institution_id));
    }

    if (user.institutionId) {
      const rmRes = await query(
        `SELECT m.id, m.institutional_role_id, m.office_department, r.role_key, r.role_title, r.engine_code
         FROM institution_role_memberships m
         JOIN institutional_roles r ON r.id = m.institutional_role_id
         WHERE m.user_id = $1 AND m.institution_id = $2 AND m.is_active = true`,
        [user.id, user.institutionId]
      ).catch(() => ({ rows: [] as any[] }));
      user.roleMemberships = rmRes.rows.map((r: any) => ({
        id: r.id,
        roleId: r.institutional_role_id,
        roleKey: r.role_key,
        roleTitle: r.role_title,
        engineCode: r.engine_code,
        officeDepartment: r.office_department || null,
      }));
    }
  }

  // Controlled Super Admin Read-Only View-As mode (Section 4: No impersonation or silent action)
  const viewAsInstHeader = String(req.headers['x-mira-view-as-institution'] || '').trim();
  const viewAsUserHeader = String(req.headers['x-mira-view-as-user'] || '').trim();
  const viewAsReasonHeader = String(req.headers['x-mira-view-as-reason'] || '').trim();

  if (viewAsInstHeader || viewAsUserHeader) {
    if (user.role !== 'SUPER_ADMIN') {
      return { ok: false, status: 403, error: 'FORBIDDEN: Only MIRA Super Admin may invoke View-As mode.' };
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      await recordAuditEvent({
        actorId: user.id,
        actorRole: user.role,
        tenantId: viewAsInstHeader || null,
        objectType: 'VIEW_AS_SESSION',
        objectId: viewAsUserHeader || viewAsInstHeader,
        action: 'BLOCKED_MUTATION_DURING_VIEW_AS',
        reason: viewAsReasonHeader || 'Attempted write in read-only View-As mode',
      });
      return {
        ok: false,
        status: 403,
        error: 'VIEW_AS_READ_ONLY: Super Admin View-As mode is strictly read-only. No impersonation or silent mutations are permitted.',
      };
    }

    let resolvedInstId = UUID_RE.test(viewAsInstHeader) ? viewAsInstHeader : undefined;
    let resolvedUserId = UUID_RE.test(viewAsUserHeader) ? viewAsUserHeader : undefined;
    let targetRole: UserRole | undefined;

    if (resolvedUserId) {
      const targetUserRes = await query(
        `SELECT id, institution_id, role FROM users WHERE id = $1 LIMIT 1`,
        [resolvedUserId]
      ).catch(() => ({ rows: [] as any[] }));
      if (targetUserRes.rows[0]) {
        resolvedInstId = resolvedInstId || targetUserRes.rows[0].institution_id;
        targetRole = String(targetUserRes.rows[0].role || 'ROLE_OWNER').toUpperCase() as UserRole;
      }
    }

    user.viewAs = {
      institutionId: resolvedInstId,
      userId: resolvedUserId,
      reason: viewAsReasonHeader || 'Super Admin governance inspection',
      originalActorId: user.id,
      originalRole: user.role,
      targetRole,
    };
    if (resolvedInstId) {
      user.institutionId = resolvedInstId;
    }

    await recordAuditEvent({
      actorId: user.id,
      actorRole: user.role,
      viewAsActorId: resolvedUserId || null,
      tenantId: resolvedInstId || null,
      objectType: 'VIEW_AS_SESSION',
      objectId: resolvedUserId || resolvedInstId || null,
      action: 'VIEW_AS_READ',
      reason: user.viewAs.reason,
      after: { path: req.originalUrl, method: req.method },
    });
  }

  return { ok: true, user };
}

export const authenticate = async (req: Request, res: Response, next: NextFunction) => {
  const result = verifyRequestCredentials(req);
  if (!result.ok) {
    return res.status(result.status).json({
      error: result.error,
      ...(result.message ? { message: result.message } : {}),
    });
  }

  const hydrated = await hydrateMiraContext(req, result.user);
  if (!hydrated.ok) {
    return res.status(hydrated.status).json({ error: hydrated.error });
  }
  req.user = hydrated.user;
  return next();
};

export const requireSuperAdmin = (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) return res.status(401).json({ error: 'Authentication required' });
  if (req.user.role.toUpperCase() !== 'SUPER_ADMIN') {
    return res.status(403).json({ error: 'FORBIDDEN: MIRA Super Admin privilege required.' });
  }
  if (req.user.viewAs) {
    return res.status(403).json({ error: 'VIEW_AS_READ_ONLY: Exit View-As mode to perform central admin actions.' });
  }
  return next();
};

export const requireMiraStaff = (requiredPermission?: string) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) return res.status(401).json({ error: 'Authentication required' });
    const role = req.user.role.toUpperCase();
    if (role === 'SUPER_ADMIN') return next();
    if (role !== 'MIRA_EMPLOYEE') {
      return res.status(403).json({ error: 'FORBIDDEN: MIRA operations privilege required.' });
    }
    if (requiredPermission && !(req.user.permissions || []).includes(requiredPermission)) {
      return res.status(403).json({
        error: 'MISSING_EMPLOYEE_PERMISSION',
        message: `MIRA employee lacks required permission: ${requiredPermission}`,
        requiredPermission,
      });
    }
    return next();
  };
};

export const forbidMiraEmployeeMutation = (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) return res.status(401).json({ error: 'Authentication required' });
  if (req.user.viewAs) {
    return res.status(403).json({
      error: 'VIEW_AS_READ_ONLY',
      message: 'Super Admin View-As mode cannot submit or modify institutional responses or declarations.',
    });
  }
  if (req.user.role.toUpperCase() === 'MIRA_EMPLOYEE') {
    return res.status(403).json({
      error: 'MIRA_EMPLOYEE_CANNOT_SUBMIT_OR_CERTIFY',
      message: 'MIRA employees may not fill institutional questionnaires, upload evidence, edit answers, or certify institutional submissions (Section 5).',
    });
  }
  return next();
};

/**
 * Report Access Authentication & Authorization:
 * Requires a valid JWT and verifies role permissions, institution ownership / employee allocation,
 * cross-engine isolation, and provisioned access.
 */
export const authenticateReportAccess = async (req: Request, res: Response, next: NextFunction) => {
  const auth = verifyRequestCredentials(req);
  if (!auth.ok) {
    return res.status(auth.status).json({
      error: auth.error,
      ...(auth.message ? { message: auth.message } : {}),
    });
  }

  const hydrated = await hydrateMiraContext(req, auth.user);
  if (!hydrated.ok) {
    return res.status(hydrated.status).json({ error: hydrated.error });
  }
  req.user = hydrated.user;

  if (!REPORT_ALLOWED_ROLES.has(hydrated.user.role)) {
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

    const row = aRes.rows[0];
    if (REVIEWER_ROLES.has(hydrated.user.role)) {
      return next();
    }

    if (hydrated.user.role === 'MIRA_EMPLOYEE') {
      const isAllocated = (hydrated.user.allocatedInstitutionIds || []).includes(row.institution_id);
      const hasViewReports = (hydrated.user.permissions || []).includes('VIEW_REPORTS');
      if (!isAllocated || !hasViewReports) {
        return res.status(403).json({
          error: 'FORBIDDEN: MIRA employee may inspect reports only for explicitly allocated institutions.',
        });
      }
      return next();
    }

    if (!hydrated.user.institutionId) {
      return res.status(403).json({ error: 'Forbidden: Account is not bound to an institution.' });
    }

    if (row.institution_id !== hydrated.user.institutionId) {
      return res.status(403).json({
        error: 'Forbidden: Cross-tenant access denied. You can only access your own institution reports.',
      });
    }

    const targetProduct = normalizeProductCode(row.product_code || 'arui');
    const userEngine = String(hydrated.user.engine || hydrated.user.productCode || '').trim().toLowerCase();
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

    const entRes = await query(
      `SELECT product_code, status, expires_at FROM engine_entitlements WHERE institution_id = $1`,
      [hydrated.user.institutionId]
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
          error: 'ENGINE_NOT_PROVISIONED',
          productCode: targetProduct,
          message: `${displayEngineCode(targetProduct)} report access is not provisioned for this institution.`,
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
 * Ensures institutional users ONLY access their own institution,
 * and MIRA employees ONLY access explicitly allocated institutions.
 */
export const requireInstitutionAccess = async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  const role = req.user.role.toUpperCase();
  if (REVIEWER_ROLES.has(role)) {
    return next();
  }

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

  if (role === 'MIRA_EMPLOYEE') {
    if (targetInstitutionId && !(req.user.allocatedInstitutionIds || []).includes(targetInstitutionId)) {
      return res.status(403).json({
        error: 'ALLOCATION_REQUIRED',
        message: 'MIRA employee can only view institutions explicitly allocated to them.',
      });
    }
    return next();
  }

  if (!req.user.institutionId) {
    return res.status(403).json({ error: 'Forbidden: Account is not bound to an institution.' });
  }

  if (targetInstitutionId && targetInstitutionId !== req.user.institutionId) {
    return res.status(403).json({ error: 'Forbidden: Cross-tenant access denied. You can only access your own institution data.' });
  }

  next();
};
