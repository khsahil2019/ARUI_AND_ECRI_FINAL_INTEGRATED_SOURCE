import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import authRoutes from './modules/auth/routes.js';
import profileRoutes from './modules/profile/routes.js';
import assessmentRoutes from './modules/assessment/routes.js';
import questionRoutes from './modules/questions/routes.js';
import institutionalDataRoutes from './modules/institutional-data/routes.js';
import evidenceRoutes from './modules/evidence/routes.js';
import assessorRoutes from './modules/assessor/routes.js';
import reportRoutes from './modules/reports/routes.js';
import methodologyRoutes from './modules/methodology/routes.js';
import dashboardRoutes from './modules/docs/dashboard.js';
import adminRoutes from './modules/admin/routes.js';
import benchmarkingRoutes from './modules/benchmarking/routes.js';
import entitlementRoutes from './modules/entitlements/routes.js';
import aiRoutes from './modules/ai/routes.js';
import syntheticValidationRoutes from './modules/synthetic-validation/routes.js';
import iiraRoutes from './modules/iira/routes.js';
import lifecycleRoutes from './modules/arii/lifecycle.routes.js';
import miraCatalogRoutes from './modules/mira/catalog.routes.js';
import miraAdminRoutes from './modules/mira/admin.routes.js';
import miraOperationsRoutes from './modules/mira/operations.routes.js';
import miraInstitutionRoutes from './modules/mira/institution.routes.js';
import miraWorkspaceRoutes from './modules/mira/workspace.routes.js';
import miraProcessingRoutes from './modules/mira/processing.routes.js';
import { getLifecycleSchedulerHealth } from './modules/arii/lifecycle.service.js';
import { getJwtSecret } from './middleware/auth.js';
import { apiRateLimiter, authRateLimiter } from './middleware/rateLimit.js';
import { query } from './db/index.js';
import miraAdminThreeLevelRoutes from './modules/mira/adminThreeLevel.routes.js';
import miraInstitutionThreeLevelRoutes from './modules/mira/institutionThreeLevel.routes.js';
import miraWorkspaceThreeLevelRoutes from './modules/mira/workspaceThreeLevel.routes.js';

dotenv.config();

// Fail startup if production and JWT_SECRET is absent
getJwtSecret();

const app = express();

// Parse allowed origins from environment
const rawCorsOrigin = process.env.CORS_ORIGIN || 'http://localhost:8080,http://localhost:5173,http://localhost:3000';
const allowedOrigins = rawCorsOrigin.split(',').map((o) => o.trim()).filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps, curl, server-to-server)
      if (!origin) return callback(null, true);

      // In development mode or test environments, allow tunnels and local development
      const isProd = process.env.NODE_ENV === 'production';
      if (!isProd) {
        if (
          origin.includes('localhost') ||
          origin.includes('127.0.0.1') ||
          origin.includes('trycloudflare.com') ||
          origin.includes('loca.lt') ||
          origin.includes('ngrok') ||
          origin.includes('vercel.app') ||
          /^http:\/\/(10\.|192\.168\.|172\.(1[6-9]|2[0-9]|3[0-1])\.)/.test(origin)
        ) {
          return callback(null, true);
        }
      }

      if (allowedOrigins.includes(origin) || allowedOrigins.includes('*')) {
        return callback(null, true);
      }

      // Check for preview/subdomain deployments matching pattern
      const isAllowedSubdomain = allowedOrigins.some((allowed) => {
        if (allowed.startsWith('*.')) {
          const domain = allowed.slice(2);
          return origin.endsWith(domain);
        }
        return false;
      });
      if (isAllowedSubdomain) return callback(null, true);

      return callback(new Error(`CORS policy error: Origin ${origin} not allowed`));
    },
    credentials: true,
  })
);


app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Static uploads directory relative to project root
const uploadsDir = path.resolve(process.cwd(), 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
app.use('/uploads', express.static(uploadsDir));

// Interactive API Explorer & Dashboard on root
app.use('/docs', dashboardRoutes);
app.get('/', dashboardRoutes);

// Static Sample PDFs and Deliverables (Direct access & proxy fallback)
const SAMPLES_DIR = path.resolve(process.cwd(), '../university-insights-main/public/samples');
if (fs.existsSync(SAMPLES_DIR)) {
  app.use('/samples', express.static(SAMPLES_DIR));
}

// Health Check
app.get('/health', async (req, res) => {
  let lifecycle: any = null;
  try {
    lifecycle = await getLifecycleSchedulerHealth();
  } catch {
    lifecycle = { error: 'unavailable' };
  }
  res.json({
    status: 'ok',
    service: 'arui-production-backend',
    version: '4.2.0',
    methodology: '11 Domains / 143 Metrics / 69 Cards / 63 Questions',
    lifecycle,
    timestamp: new Date().toISOString(),
  });
});

app.get(['/api/v1', '/api'], (req, res) => {
  res.json({
    status: 'active',
    version: '1.0.0',
    frameworks: [
      'ARII (143 Metrics / 11 Domains)',
      'ECRI (132 Metrics / 11 Dimensions)',
      'IIRA (55 Metrics / 11 Dimensions / 25 Packs)',
    ],
    endpoints: {
      health: '/health',
      domains: '/api/v1/methodology/domains',
      metrics: '/api/v1/methodology/metrics',
      arii: '/api/v1/arii',
      iira: '/api/v1/iira',
      enquiries: '/api/v1/enquiries'
    }
  });
});

// Enforce API rate limiting & institute active-status pre-check on login
app.use('/api/v1', apiRateLimiter);
app.use('/api/v1/auth/login', authRateLimiter, async (req, res, next) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  if (!email) return next();
  try {
    const r = await query(
      `SELECT u.role, u.account_status, i.lifecycle_status, i.name AS inst_name
       FROM users u
       LEFT JOIN institutions i ON i.id = u.institution_id
       WHERE LOWER(u.email) = $1 LIMIT 1`,
      [email],
    );
    if (r.rows.length > 0) {
      const row = r.rows[0];
      const roleUp = String(row.role || '').toUpperCase();
      if (row.account_status === 'SUSPENDED') {
        return res.status(403).json({
          error: 'ACCOUNT_SUSPENDED',
          message: 'Your user account has been deactivated by your administrator.',
        });
      }
      if (roleUp !== 'SUPER_ADMIN' && ['SUSPENDED', 'DEACTIVATED'].includes(String(row.lifecycle_status || '').toUpperCase())) {
        return res.status(403).json({
          error: 'INSTITUTE_DEACTIVATED',
          message: `Institute account '${row.inst_name || 'Organization'}' is currently inactive. Contact Super Admin.`,
        });
      }
    }
  } catch {}
  return next();
});
app.use('/api/v1/auth/register', authRateLimiter);
app.use('/api/v1/auth/forgot-password', authRateLimiter);
app.use('/api/v1/auth/reset-password', authRateLimiter);
app.use('/api/v1/mira/invitations/accept', authRateLimiter);

// Mount Production API Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/auth', authRoutes);
app.use('/auth', authRoutes);

// Mount MIRA 5-Level Enterprise Platform APIs BEFORE any broad /api/v1 middleware routers
app.use(['/api/v1/mira', '/api/mira'], miraCatalogRoutes);
app.use(['/api/v1/mira/admin', '/api/mira/admin'], miraAdminRoutes);
app.use(['/api/v1/mira/admin', '/api/mira/admin'], miraAdminThreeLevelRoutes);
app.use(['/api/v1/mira/operations', '/api/mira/operations'], miraOperationsRoutes);
app.use(['/api/v1/mira/institution', '/api/mira/institution'], miraInstitutionRoutes);
app.use(['/api/v1/mira/institution', '/api/mira/institution'], miraInstitutionThreeLevelRoutes);
app.use(['/api/v1/mira/workspace', '/api/mira/workspace'], miraWorkspaceRoutes);
app.use(['/api/v1/mira/workspace', '/api/mira/workspace'], miraWorkspaceThreeLevelRoutes);
app.use(['/api/v1/mira', '/api/mira'], miraProcessingRoutes);

app.use('/api/v1', profileRoutes);
app.use('/', profileRoutes);

app.use('/api/v1', assessmentRoutes);
app.use('/', assessmentRoutes);

app.use('/api/v1', questionRoutes);
app.use('/', questionRoutes);

app.use('/api/v1', institutionalDataRoutes);
app.use('/', institutionalDataRoutes);

app.use('/api/v1', evidenceRoutes);
app.use('/', evidenceRoutes);

app.use('/api/v1', assessorRoutes);
app.use('/', assessorRoutes);

app.use('/api/v1', reportRoutes);
app.use('/', reportRoutes);

app.use('/api/v1', methodologyRoutes);
app.use('/', methodologyRoutes);

app.use('/api/v1', adminRoutes);
app.use('/', adminRoutes);

app.use('/api/v1/benchmarking', benchmarkingRoutes);
app.use('/benchmarking', benchmarkingRoutes);

app.use('/api/v1/entitlements', entitlementRoutes);
app.use('/entitlements', entitlementRoutes);

app.use('/api/v1', aiRoutes);
app.use('/', aiRoutes);

app.use('/api/v1/synthetic-validation', syntheticValidationRoutes);
app.use('/synthetic-validation', syntheticValidationRoutes);

app.use('/api/v1/iira', iiraRoutes);
app.use('/iira', iiraRoutes);

app.use('/api/v1/arii', lifecycleRoutes);
app.use('/arii', lifecycleRoutes);
app.use('/api/v1', lifecycleRoutes);

// Global error handler
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Unhandled Server Error:', err);
  if (err?.name === 'MulterError' || err?.code === 'LIMIT_FILE_SIZE' || String(err?.code || '').startsWith('LIMIT_')) {
    return res.status(400).json({
      error: err?.code === 'LIMIT_FILE_SIZE'
        ? 'Uploaded file exceeds the maximum allowed size of 25 MB.'
        : 'Upload validation failed.',
      code: err?.code === 'LIMIT_FILE_SIZE' ? 'FILE_TOO_LARGE' : err?.code || 'UPLOAD_ERROR',
    });
  }
  const status = Number(err?.status || err?.statusCode || 500);
  const message = status >= 500 ? 'Internal Server Error' : String(err?.message || 'Request failed');
  return res.status(status).json({ error: message });
});

export default app;
