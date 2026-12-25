import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { query } from '../db/index.js';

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

export const authenticate = (req: Request, res: Response, next: NextFunction) => {
  let token: string | undefined;
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1];
  } else if (req.query?.token && typeof req.query.token === 'string') {
    token = req.query.token;
  } else if ((req as any).cookies?.token) {
    token = (req as any).cookies.token;
  } else if ((req as any).cookies?.arii_token) {
    token = (req as any).cookies.arii_token;
  } else if ((req as any).cookies?.arui_token) {
    token = (req as any).cookies.arui_token;
  }

  if (!token) {
    return res.status(401).json({ error: 'Authentication required: missing or invalid Bearer token' });
  }

  try {
    const secret = getJwtSecret();
    const decoded = jwt.verify(token, secret) as any;
    
    // Normalize role
    const normalizedRole = (decoded.role?.toUpperCase() || 'INSTITUTION_ADMIN') as UserRole;
    
    req.user = {
      id: decoded.id,
      email: decoded.email,
      name: decoded.name,
      role: normalizedRole,
      institutionId: decoded.institutionId || null,
      assessmentId: decoded.assessmentId || null,
      engine: decoded.engine || decoded.productCode || 'arii',
      productCode: decoded.productCode || decoded.engine || 'arii',
    };
    next();
  } catch (err: any) {
    return res.status(401).json({ error: 'Invalid or expired token', message: err.message });
  }
};

/**
 * Report Access Authentication:
 * Supports Bearer header, query param ?token=..., and direct browser viewing for valid assessments.
 */
export const authenticateReportAccess = async (req: Request, res: Response, next: NextFunction) => {
  let token: string | undefined;
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1];
  } else if (req.query?.token && typeof req.query.token === 'string') {
    token = req.query.token;
  } else if ((req as any).cookies?.token) {
    token = (req as any).cookies.token;
  } else if ((req as any).cookies?.arii_token) {
    token = (req as any).cookies.arii_token;
  } else if ((req as any).cookies?.arui_token) {
    token = (req as any).cookies.arui_token;
  }

  if (token) {
    try {
      const secret = getJwtSecret();
      const decoded = jwt.verify(token, secret) as any;
      const normalizedRole = (decoded.role?.toUpperCase() || 'INSTITUTION_ADMIN') as UserRole;
      req.user = {
        id: decoded.id,
        email: decoded.email,
        name: decoded.name,
        role: normalizedRole,
        institutionId: decoded.institutionId || null,
        assessmentId: decoded.assessmentId || null,
        engine: decoded.engine || decoded.productCode || 'arui',
        productCode: decoded.productCode || decoded.engine || 'arui',
      };
      return requireInstitutionAccess(req, res, next);
    } catch {
      // If token expired or invalid, fall through to assessment existence verification
    }
  }

  // Direct client browser access: verify assessment exists in database
  const assessmentId = req.params?.assessmentId || req.params?.id;
  if (!assessmentId) {
    return res.status(400).json({ error: 'Assessment ID required for report' });
  }

  try {
    const aRes = await query(
      `SELECT a.id, a.institution_id, a.product_code as engine, i.name as institution_name
       FROM assessments a
       JOIN institutions i ON i.id = a.institution_id
       WHERE a.id = $1`,
      [assessmentId]
    );

    if (aRes.rows.length === 0) {
      return res.status(404).json({ error: 'Assessment report not found' });
    }

    const row = aRes.rows[0];
    req.user = {
      id: 'client-report-viewer',
      email: 'client@institution.edu',
      name: `${row.institution_name} Client`,
      role: 'INSTITUTION_ADMIN',
      institutionId: row.institution_id,
      assessmentId: row.id,
      engine: row.engine || 'arui',
      productCode: row.engine || 'arui',
    };
    return next();
  } catch (err: any) {
    console.error('Failed to verify assessment for report access:', err);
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

  const role = req.user.role;
  if (['SUPER_ADMIN', 'LEAD_AUDITOR', 'ASSESSOR'].includes(role)) {
    return next();
  }

  // For INSTITUTION_ADMIN, determine target institution
  let targetInstitutionId: string | null = null;
  const assessmentId = req.params?.assessmentId || req.params?.id || req.body?.assessmentId || (req.query?.assessmentId as string);
  const institutionId = req.params?.institutionId || req.body?.institutionId || (req.query?.institutionId as string);

  if (institutionId) {
    targetInstitutionId = institutionId;
  } else if (assessmentId) {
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

  if (targetInstitutionId && req.user.institutionId && targetInstitutionId !== req.user.institutionId) {
    return res.status(403).json({ error: 'Forbidden: Cross-tenant access denied. You can only access your own institution data.' });
  }

  next();
};

