import crypto from 'crypto';
import { Router } from 'express';
import { pool, query } from '../../db/index.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { authenticate, getJwtSecret } from '../../middleware/auth.js';
import { normalizeProductCode, displayRouteSlug } from '../../engines/index.js';
import { canonicalEntitlementKey, EntitlementService } from '../entitlements/service.js';
import {
  validateEmail,
  validateInstitutionName,
  validatePassword,
  validateRegistrationInput,
  validateUserName,
} from './validation.js';

const router = Router();

async function ensurePasswordResetsTable() {
  await query(`
    CREATE TABLE IF NOT EXISTS password_resets (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      email TEXT NOT NULL,
      token TEXT NOT NULL,
      product_code TEXT DEFAULT 'arii',
      used BOOLEAN DEFAULT FALSE,
      expires_at TIMESTAMP WITH TIME ZONE DEFAULT (NOW() + INTERVAL '24 hours'),
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    )
  `);
  await query(`
    CREATE INDEX IF NOT EXISTS idx_password_resets_email_token
    ON password_resets (LOWER(email), token)
  `);
}

async function dispatchPasswordResetEmail(email: string, resetPath: string) {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.EMAIL_FROM?.trim();
  if (!apiKey || !from) return;

  const baseUrl = (process.env.APP_BASE_URL || 'https://miraedu.org').replace(/\/$/, '');
  const fullResetUrl = `${baseUrl}${resetPath}`;
  const replyTo = process.env.EMAIL_REPLY_TO?.trim();

  const payload: Record<string, any> = {
    from,
    to: email,
    subject: 'ARII Password Recovery Instructions',
    html: `<p>A password reset was requested for your ARII institutional account.</p><p><a href="${fullResetUrl}">Click here to set a new password</a> (valid for 24 hours, single-use).</p><p>If you did not request this, you can safely ignore this message.</p>`,
    text: `A password reset was requested for your ARII institutional account. Use this single-use link within 24 hours to set a new password: ${fullResetUrl}`,
  };
  if (replyTo) payload.reply_to = replyTo;

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    console.error(`Password reset email delivery returned HTTP ${res.status}`);
  }
}

// Production User Login
router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};

  if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  try {
    const trimmedEmail = email.trim();
    let uRes = await query(`SELECT * FROM users WHERE LOWER(email) = LOWER($1)`, [trimmedEmail]);
    if (uRes.rows.length === 0 && /@arii\.org$/i.test(trimmedEmail)) {
      uRes = await query(`SELECT * FROM users WHERE LOWER(email) = LOWER($1)`, [
        trimmedEmail.replace(/@arii\.org$/i, '@arui.org'),
      ]);
    }
    if (uRes.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const userRow = uRes.rows[0];
    const roleUpper = String(userRow.role || 'INSTITUTION_ADMIN').toUpperCase();
    let passwordMatch =
      typeof userRow.password_hash === 'string' &&
      userRow.password_hash.length > 0 &&
      (await bcrypt.compare(password, userRow.password_hash));

    // Demo shortcuts cannot be enabled in production and never apply to administrators/auditors/assessors.
    const isProduction = process.env.NODE_ENV === 'production';
    const allowNonProdDemoShortcuts =
      !isProduction && process.env.ENABLE_DEMO_AUTH_SHORTCUTS === 'true';
    const isPrivilegedRole = ['SUPER_ADMIN', 'LEAD_AUDITOR', 'ADMIN', 'ASSESSOR'].includes(roleUpper);

    if (!passwordMatch && allowNonProdDemoShortcuts && !isPrivilegedRole) {
      const nonPrivilegedDemoPasswords: Record<string, string> = {
        'lead@apex.edu': 'apex123',
        'admin@apex.edu': 'apex123',
        'lead@horizon.edu': 'horizon123',
        'admin@horizon.edu': 'horizon123',
        'industry@horizon.edu': 'horizon123',
      };
      const expectedDemoPass = nonPrivilegedDemoPasswords[String(userRow.email || '').toLowerCase()];
      if (expectedDemoPass && password === expectedDemoPass) {
        passwordMatch = true;
      }
    }

    if (!passwordMatch) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    if (String(userRow.account_status || 'ACTIVE').toUpperCase() === 'SUSPENDED') {
      return res.status(403).json({ error: 'ACCOUNT_SUSPENDED: This account has been suspended.' });
    }
    await query(`UPDATE users SET last_login_at = NOW() WHERE id = $1`, [userRow.id]).catch(() => {});

    // Get institution if associated
    let institution: any = null;
    if (userRow.institution_id) {
      const instRes = await query(`SELECT id, name, slug, institution_code FROM institutions WHERE id = $1`, [userRow.institution_id]);
      if (instRes.rows.length > 0) {
        institution = instRes.rows[0];
      }
    }

    let miraPermissions: string[] = [];
    let allocatedInstitutionIds: string[] = [];
    let miraEmployeeId: string | null = null;
    if (roleUpper === 'MIRA_EMPLOYEE') {
      const empRes = await query(
        `SELECT id, permissions_json, status FROM mira_employees WHERE user_id = $1 LIMIT 1`,
        [userRow.id]
      );
      if (empRes.rows.length === 0 || empRes.rows[0].status !== 'ACTIVE') {
        return res.status(403).json({ error: 'MIRA_EMPLOYEE_SUSPENDED: Account is not active.' });
      }
      miraEmployeeId = empRes.rows[0].id;
      miraPermissions = Array.isArray(empRes.rows[0].permissions_json) ? empRes.rows[0].permissions_json : [];
      const allocRes = await query(
        `SELECT institution_id FROM mira_institution_allocations WHERE mira_employee_id = $1 AND is_active = true`,
        [miraEmployeeId]
      );
      allocatedInstitutionIds = allocRes.rows.map((r: any) => String(r.institution_id));
    }

    const roleMembershipsRes = userRow.institution_id
      ? await query(
          `SELECT m.id, m.institutional_role_id, m.office_department, r.role_key, r.role_title, r.engine_code
           FROM institution_role_memberships m
           JOIN institutional_roles r ON r.id = m.institutional_role_id
           WHERE m.user_id = $1 AND m.institution_id = $2 AND m.is_active = true`,
          [userRow.id, userRow.institution_id]
        )
      : { rows: [] };
    const roleMemberships = roleMembershipsRes.rows.map((r: any) => ({
      id: r.id,
      roleId: r.institutional_role_id,
      roleKey: r.role_key,
      roleTitle: r.role_title,
      engineCode: r.engine_code,
      officeDepartment: r.office_department || null,
    }));

    const rawProductCode = (req.body.productCode || req.body.engine || 'arii').toLowerCase();
    const productCode = normalizeProductCode(rawProductCode);
    const clientEngine = rawProductCode === 'arui' ? 'arui' : displayRouteSlug(productCode);

    // Get latest assessment strictly for this institution and product (NO cross-product fallback)
    let assessmentId: string | null = null;
    if (userRow.institution_id) {
      const aRes = await query(
        `SELECT id FROM assessments WHERE institution_id = $1 AND product_code = $2 ORDER BY created_at DESC LIMIT 1`,
        [userRow.institution_id, productCode]
      );
      if (aRes.rows.length > 0) {
        assessmentId = aRes.rows[0].id;
      } else {
        // Automatically create a new assessment strictly for this product_code
        const mvRes = await query(
          `SELECT id FROM methodology_versions WHERE product_code = $1 AND is_active = true LIMIT 1`,
          [productCode]
        );
        const versionId = mvRes.rows[0]?.id;
        const insRes = await query(
          `INSERT INTO assessments (product_code, institution_id, methodology_version_id, title, status, stage, current_domain)
           VALUES ($1, $2, $3, $4, 'DRAFT', 'profile', 'D01')
           RETURNING id`,
          [
            productCode,
            userRow.institution_id,
            versionId,
            productCode === 'ecri'
              ? 'Institutional Career Readiness Assessment (2026 Baseline)'
              : 'Institutional AI Resilience Assessment (2026 Baseline)',
          ]
        );
        if (insRes.rows.length > 0) {
          assessmentId = insRes.rows[0].id;
        }
      }
    } else {
      const aRes = await query(
        `SELECT id FROM assessments WHERE product_code = $1 ORDER BY created_at DESC LIMIT 1`,
        [productCode]
      );
      if (aRes.rows.length > 0) {
        assessmentId = aRes.rows[0].id;
      }
    }

    const roleForClient = roleUpper.toLowerCase();

    const payload = {
      id: userRow.id,
      email: userRow.email,
      name: userRow.name,
      role: roleUpper,
      institutionId: userRow.institution_id,
      assessmentId,
      engine: clientEngine,
      productCode: clientEngine,
    };

    const secret = getJwtSecret();
    const token = jwt.sign(payload, secret, { expiresIn: '7d' });
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

    // Query engine entitlements for user's institution using canonical keys ('arii' instead of 'arui'),
    // keeping legacy 'arui' alias when client explicitly authenticated as legacy 'arui'.
    const entitlementsMap = userRow.institution_id
      ? await EntitlementService.getEngineEntitlementsMap(userRow.institution_id, {
          includeLegacyArui: clientEngine === 'arui',
        })
      : {};

    return res.json({
      token,
      engine: clientEngine,
      productCode: clientEngine,
      user: {
        id: userRow.id,
        email: userRow.email,
        name: userRow.name,
        role: roleForClient,
        designation: userRow.designation,
        phone: userRow.phone,
        miraEmployeeId,
        permissions: miraPermissions,
        allocatedInstitutionIds,
        roleMemberships,
      },
      institution: institution
        ? {
            id: institution.id,
            name: institution.name,
            institutionCode: institution.institution_code || undefined,
          }
        : null,
      assessmentId,
      engineEntitlements: entitlementsMap,
      expiresAt,
    });
  } catch (err: any) {
    console.error('Login error:', err);
    return res.status(500).json({ error: 'Internal server error during authentication' });
  }
});

// Central Platform Registration (Instructions #56, #57, #58, #71, #72)
router.post('/register', async (req, res) => {
  const validation = validateRegistrationInput(req.body, { defaultProductCode: 'ecri' });
  if (!validation.ok) {
    return res.status(400).json({
      error: validation.error,
      message: validation.message,
      fieldErrors: validation.fieldErrors,
    });
  }

  const {
    institutionName: validInstitutionName,
    name: validUserName,
    email: normalizedEmail,
    password: validPassword,
    designation: validDesignation,
    phone: validPhone,
    productCode: rawProduct,
  } = validation.data;

  const targetProduct = normalizeProductCode(rawProduct);
  const clientEngine = rawProduct === 'arui' ? 'arui' : displayRouteSlug(targetProduct);

  const client = await pool.connect();
  try {
    // 1. Account Recognition Check (Instruction #58, #71, #72)
    const existingUser = await client.query(
      `SELECT id, email, institution_id FROM users WHERE LOWER(email) = $1`,
      [normalizedEmail]
    );
    if (existingUser.rows.length > 0) {
      return res.status(409).json({
        error: 'ACCOUNT_EXISTS',
        message: 'An institutional account is already registered with this email. Please sign in with your credentials.',
        email: normalizedEmail,
      });
    }

    await client.query('BEGIN');

    // Re-check inside transaction in case of concurrent duplicate registration
    const concurrentUser = await client.query(
      `SELECT id FROM users WHERE LOWER(email) = $1 FOR UPDATE`,
      [normalizedEmail]
    );
    if (concurrentUser.rows.length > 0) {
      await client.query('ROLLBACK');
      return res.status(409).json({
        error: 'ACCOUNT_EXISTS',
        message: 'An institutional account is already registered with this email. Please sign in with your credentials.',
        email: normalizedEmail,
      });
    }

    // 2. Create Institution Record
    const baseSlug =
      validInstitutionName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '') || 'institution';
    const slug = `${baseSlug}-${crypto.randomBytes(3).toString('hex')}`;

    const instRes = await client.query(
      `INSERT INTO institutions (name, slug)
       VALUES ($1, $2)
       RETURNING id, name, slug`,
      [validInstitutionName, slug]
    );
    const institution = instRes.rows[0];

    // 3. Hash Password & Create User Record
    const passwordHash = await bcrypt.hash(validPassword, 10);
    const userRes = await client.query(
      `INSERT INTO users (institution_id, email, password_hash, name, role, phone, designation)
       VALUES ($1, $2, $3, $4, 'INSTITUTION_ADMIN', $5, $6)
       RETURNING id, email, name, role, designation, phone`,
      [institution.id, normalizedEmail, passwordHash, validUserName, validPhone, validDesignation]
    );
    const userRow = userRes.rows[0];

    // 4. Initialize Engine Provisioning for target product (zero payment gates)
    const productsRes = await client.query(`SELECT code FROM products WHERE is_active = true`);
    const entitlementsMap: Record<string, string> = {};
    for (const p of productsRes.rows) {
      const dbCode = p.code.toLowerCase();
      const canonicalCode = canonicalEntitlementKey(dbCode);
      const status = dbCode === targetProduct ? 'ACTIVE' : 'NOT_PROVISIONED';
      await client.query(
        `INSERT INTO engine_entitlements (institution_id, product_code, status, cycle)
         VALUES ($1, $2, $3, '2026-2027')
         ON CONFLICT (institution_id, product_code, cycle) DO UPDATE SET status = EXCLUDED.status`,
        [institution.id, dbCode, status]
      );
      if (status === 'ACTIVE') {
        const engCodeUpper = canonicalCode.toUpperCase();
        await client.query(
          `INSERT INTO institution_engines (institution_id, engine_code, activation_status, cycle_label)
           VALUES ($1, $2, 'ACTIVE', '2026-2027')
           ON CONFLICT (institution_id, engine_code) DO NOTHING`,
          [institution.id, engCodeUpper]
        ).catch(() => {});
      }
      entitlementsMap[canonicalCode] = status;
      if (clientEngine === 'arui' && dbCode === 'arui') {
        entitlementsMap['arui'] = status;
      }
    }

    // 4b. Create initial assessment for registering user
    let assessmentId: string | null = null;
    const mvRes = await client.query(
      `SELECT id FROM methodology_versions WHERE product_code = $1 AND is_active = true LIMIT 1`,
      [targetProduct]
    );
    const versionId = mvRes.rows[0]?.id || null;
    const insRes = await client.query(
      `INSERT INTO assessments (product_code, institution_id, methodology_version_id, title, status, stage, current_domain)
       VALUES ($1, $2, $3, $4, 'DRAFT', 'profile', 'D01')
       RETURNING id`,
      [
        targetProduct,
        institution.id,
        versionId,
        targetProduct === 'ecri'
          ? 'Institutional Career Readiness Assessment (2026 Baseline)'
          : 'Institutional AI Resilience Assessment (2026 Baseline)',
      ]
    );
    if (insRes.rows.length > 0) {
      assessmentId = insRes.rows[0].id;
    }

    await client.query('COMMIT');

    // 5. Generate Session Token
    const payload = {
      id: userRow.id,
      email: userRow.email,
      name: userRow.name,
      role: 'INSTITUTION_ADMIN',
      institutionId: institution.id,
      assessmentId,
      engine: clientEngine,
      productCode: clientEngine,
    };

    const secret = getJwtSecret();
    const token = jwt.sign(payload, secret, { expiresIn: '7d' });
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

    return res.status(201).json({
      token,
      engine: clientEngine,
      productCode: clientEngine,
      user: {
        id: userRow.id,
        email: userRow.email,
        name: userRow.name,
        role: 'institution_admin',
        designation: userRow.designation,
        phone: userRow.phone,
      },
      institution: { id: institution.id, name: institution.name },
      assessmentId,
      engineEntitlements: entitlementsMap,
      expiresAt,
    });
  } catch (err: any) {
    await client.query('ROLLBACK').catch(() => {});
    if (err?.code === '23505') {
      const existingOnConflict = await query(
        `SELECT id FROM users WHERE LOWER(email) = $1`,
        [normalizedEmail]
      ).catch(() => ({ rows: [] }));
      if (existingOnConflict.rows.length > 0) {
        return res.status(409).json({
          error: 'ACCOUNT_EXISTS',
          message: 'An institutional account is already registered with this email. Please sign in with your credentials.',
          email: normalizedEmail,
        });
      }
    }
    console.error('Registration error:', err);
    return res.status(500).json({ error: 'Registration failed', message: err.message });
  } finally {
    client.release();
  }
});

// Logout endpoint
router.post('/logout', (req, res) => {
  return res.json({ success: true, message: 'Logged out successfully' });
});

// Current User info
router.get('/me', authenticate, async (req, res) => {
  try {
    const uRes = await query(`SELECT id, email, name, role, institution_id, phone, designation FROM users WHERE id = $1`, [req.user?.id]);
    if (uRes.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    const userRow = uRes.rows[0];
    let institution: any = null;
    if (userRow.institution_id) {
      const instRes = await query(`SELECT id, name, institution_code FROM institutions WHERE id = $1`, [userRow.institution_id]);
      if (instRes.rows.length > 0) institution = instRes.rows[0];
    }

    const rawEngine = (req.user?.engine || req.user?.productCode || 'arii').toLowerCase();
    const engine = normalizeProductCode(rawEngine);
    const clientEngine = rawEngine === 'arui' ? 'arui' : displayRouteSlug(engine);
    let assessmentId = req.user?.assessmentId || null;
    if (!assessmentId && userRow.institution_id) {
      const aRes = await query(
        `SELECT id FROM assessments WHERE institution_id = $1 AND product_code = $2 ORDER BY created_at DESC LIMIT 1`,
        [userRow.institution_id, engine]
      );
      if (aRes.rows.length > 0) assessmentId = aRes.rows[0].id;
    }

    // Query canonical entitlements map (with legacy 'arui' alias only for legacy 'arui' sessions)
    const entitlementsMap = userRow.institution_id
      ? await EntitlementService.getEngineEntitlementsMap(userRow.institution_id, {
          includeLegacyArui: clientEngine === 'arui',
        })
      : {};

    const roleForClient = (userRow.role || 'INSTITUTION_ADMIN').toLowerCase();

    return res.json({
      token: req.headers.authorization?.split(' ')[1] || '',
      engine: clientEngine,
      productCode: clientEngine,
      user: {
        id: userRow.id,
        email: userRow.email,
        name: userRow.name,
        role: roleForClient,
        designation: userRow.designation,
        phone: userRow.phone,
        miraEmployeeId: req.user?.miraEmployeeId || null,
        permissions: req.user?.permissions || [],
        allocatedInstitutionIds: req.user?.allocatedInstitutionIds || [],
        roleMemberships: req.user?.roleMemberships || [],
        viewAs: req.user?.viewAs || null,
      },
      institution: institution
        ? {
            id: institution.id,
            name: institution.name,
            institutionCode: institution.institution_code || undefined,
          }
        : null,
      assessmentId,
      engineEntitlements: entitlementsMap,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    });
  } catch (err) {
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Request Institutional Access (First-Time Institutional User Journey)
router.post('/request-access', async (req, res) => {
  const { institutionName, institutionType = 'university', name, email, role, notes, productCode = 'arii' } =
    req.body || {};

  const instRes = validateInstitutionName(institutionName);
  const nameRes = validateUserName(name, 'Applicant name');
  const emailRes = validateEmail(email);

  if (
    typeof institutionName !== 'string' ||
    !institutionName.trim() ||
    typeof name !== 'string' ||
    !name.trim() ||
    typeof email !== 'string' ||
    !email.trim()
  ) {
    return res.status(400).json({
      error: 'VALIDATION_FAILED',
      message: 'Institution name, applicant name, and institutional email are required.',
    });
  }

  if (!emailRes.ok) {
    return res.status(400).json({
      error: emailRes.error,
      message: emailRes.message,
    });
  }

  if (!instRes.ok) {
    return res.status(400).json({
      error: instRes.error,
      message: instRes.message,
    });
  }

  if (!nameRes.ok) {
    return res.status(400).json({
      error: nameRes.error,
      message: nameRes.message,
    });
  }

  const normalizedEmail = emailRes.value;

  try {
    // Ensure table exists
    await query(`
      CREATE TABLE IF NOT EXISTS access_requests (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        institution_name TEXT NOT NULL,
        institution_type TEXT DEFAULT 'university',
        applicant_name TEXT NOT NULL,
        applicant_email TEXT NOT NULL,
        applicant_role TEXT,
        notes TEXT,
        product_code TEXT DEFAULT 'arui',
        status TEXT DEFAULT 'PENDING_REVIEW',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      )
    `);

    await query(
      `INSERT INTO access_requests (institution_name, institution_type, applicant_name, applicant_email, applicant_role, notes, product_code)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        String(institutionName).trim(),
        String(institutionType).trim(),
        String(name).trim(),
        normalizedEmail,
        role ? String(role).trim() : null,
        notes ? String(notes).trim() : null,
        String(productCode).toLowerCase(),
      ]
    );

    return res.status(201).json({
      success: true,
      status: 'PENDING_REVIEW',
      message: 'Your institutional access request has been submitted successfully. Our accreditation and onboarding review team will verify your credentials and follow up at your institutional email within 1–2 business days.',
      details: {
        institutionName: String(institutionName).trim(),
        institutionType: String(institutionType).trim(),
        email: normalizedEmail,
        productCode: String(productCode).toLowerCase(),
      },
    });
  } catch (err: any) {
    console.error('Error submitting access request:', err);
    return res.status(500).json({ error: 'Failed to process access request', message: err.message });
  }
});

// Password Recovery Request
router.post('/forgot-password', async (req, res) => {
  const { email, productCode = 'arii' } = req.body || {};

  const emailRes = validateEmail(email);
  if (!emailRes.ok) {
    return res.status(400).json({
      error: emailRes.error,
      message: emailRes.message,
    });
  }

  const normalizedEmail = emailRes.value;

  try {
    await ensurePasswordResetsTable();

    // Check if user exists (without revealing account existence in responses)
    const userRes = await query(`SELECT id FROM users WHERE LOWER(email) = $1`, [normalizedEmail]);
    let resetToken: string | null = null;
    let resetUrl: string | null = null;

    if (userRes.rows.length > 0) {
      resetToken = crypto.randomBytes(32).toString('hex');
      await query(
        `INSERT INTO password_resets (email, token, product_code) VALUES ($1, $2, $3)`,
        [normalizedEmail, resetToken, String(productCode).toLowerCase()]
      );
      const enginePath = displayRouteSlug(productCode);
      resetUrl = `/${enginePath}/reset-password?email=${encodeURIComponent(normalizedEmail)}&token=${encodeURIComponent(resetToken)}`;

      dispatchPasswordResetEmail(normalizedEmail, resetUrl).catch((err) => {
        console.error('Error dispatching password reset email:', err?.message || err);
      });
    }

    const responseBody: Record<string, any> = {
      success: true,
      message: 'If an authorized institutional account is registered under this email, password recovery instructions have been dispatched to your inbox.',
    };

    if (process.env.NODE_ENV !== 'production') {
      responseBody.resetToken = resetToken;
      responseBody.resetUrl = resetUrl;
    }

    return res.json(responseBody);
  } catch (err: any) {
    console.error('Error handling password reset request:', err);
    return res.status(500).json({ error: 'Failed to process password recovery request' });
  }
});

// Password Reset / Set New Password Endpoint (atomic, strict token verification)
router.post('/reset-password', async (req, res) => {
  const { email, token, newPassword, password } = req.body || {};
  const effectivePassword =
    typeof newPassword === 'string' ? newPassword : typeof password === 'string' ? password : '';

  if (typeof email !== 'string' || !email.trim() || !effectivePassword.trim()) {
    return res.status(400).json({
      error: 'MISSING_FIELDS',
      message: 'Email address and new password are required.',
    });
  }

  if (typeof token !== 'string' || !token.trim()) {
    return res.status(400).json({
      error: 'TOKEN_REQUIRED',
      message: 'A valid password reset token is required.',
    });
  }

  const emailCheck = validateEmail(email);
  if (!emailCheck.ok) {
    return res.status(400).json({
      error: emailCheck.error,
      message: emailCheck.message,
    });
  }

  const passwordCheck = validatePassword(effectivePassword, 'New password');
  if (!passwordCheck.ok) {
    return res.status(400).json({
      error: passwordCheck.error,
      message: passwordCheck.message,
    });
  }

  const normalizedEmail = emailCheck.value;
  const normalizedToken = token.trim();

  await ensurePasswordResetsTable();

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Acquire consistent lock ordering: lock user row first to serialize concurrent resets per user
    const userRes = await client.query(
      `SELECT id FROM users WHERE LOWER(email) = $1 FOR UPDATE`,
      [normalizedEmail]
    );
    if (userRes.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(401).json({
        error: 'INVALID_TOKEN',
        message: 'Invalid or unrecognized password reset token.',
      });
    }

    const resetRes = await client.query(
      `SELECT id, expires_at, used
       FROM password_resets
       WHERE LOWER(email) = $1 AND token = $2
       ORDER BY created_at DESC
       LIMIT 1
       FOR UPDATE`,
      [normalizedEmail, normalizedToken]
    );

    if (resetRes.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(401).json({
        error: 'INVALID_TOKEN',
        message: 'Invalid or unrecognized password reset token.',
      });
    }

    const row = resetRes.rows[0];
    if (row.used) {
      await client.query('ROLLBACK');
      return res.status(400).json({
        error: 'TOKEN_ALREADY_USED',
        message: 'This password reset link has already been used. Please request a fresh reset link.',
      });
    }

    if (new Date(row.expires_at).getTime() <= Date.now()) {
      await client.query('ROLLBACK');
      return res.status(400).json({
        error: 'TOKEN_EXPIRED',
        message: 'This password reset link has expired. Please request a fresh reset link.',
      });
    }

    // Consume token atomically and invalidate any remaining unused reset tokens for this user
    const consumeRes = await client.query(
      `UPDATE password_resets
       SET used = true
       WHERE id = $1 AND used = false AND expires_at > NOW()
       RETURNING id`,
      [row.id]
    );
    if (consumeRes.rowCount !== 1) {
      await client.query('ROLLBACK');
      return res.status(400).json({
        error: 'TOKEN_ALREADY_USED',
        message: 'This password reset link has already been used or expired. Please request a fresh reset link.',
      });
    }

    await client.query(
      `UPDATE password_resets SET used = true WHERE LOWER(email) = $1 AND used = false`,
      [normalizedEmail]
    );

    const passwordHash = await bcrypt.hash(passwordCheck.value, 10);
    const updRes = await client.query(
      `UPDATE users SET password_hash = $1 WHERE id = $2 RETURNING id`,
      [passwordHash, userRes.rows[0].id]
    );
    if (updRes.rowCount !== 1) {
      throw new Error('Failed to update user password');
    }

    await client.query('COMMIT');

    return res.json({
      success: true,
      message: 'Password successfully updated. You may now sign in with your updated credentials.',
    });
  } catch (err: any) {
    await client.query('ROLLBACK').catch(() => {});
    console.error('Error resetting password:', err);
    return res.status(500).json({ error: 'Failed to reset password', message: err.message });
  } finally {
    client.release();
  }
});

// Update Current Authenticated User Profile (All 3 Roles)
router.patch('/me', authenticate, async (req, res) => {
  const { name, designation, department, phone } = req.body || {};
  try {
    const cleanName = typeof name === 'string' && name.trim().length >= 2 ? name.trim() : null;
    const uRes = await query(
      `UPDATE users
       SET name = COALESCE($1, name),
           designation = COALESCE($2, designation),
           department = COALESCE($3, department),
           phone = COALESCE($4, phone),
           updated_at = NOW()
       WHERE id = $5
       RETURNING id, email, name, role, institution_id, designation, department, phone, role_label`,
      [
        cleanName,
        typeof designation === 'string' ? designation.trim() || null : null,
        typeof department === 'string' ? department.trim() || null : null,
        typeof phone === 'string' ? phone.trim() || null : null,
        req.user?.id,
      ],
    );
    if (uRes.rows.length === 0) return res.status(404).json({ error: 'User not found' });
    return res.json({ success: true, user: uRes.rows[0] });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Failed to update profile' });
  }
});

// Change Own Password (Authenticated Users)
router.post('/change-password', authenticate, async (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  if (typeof currentPassword !== 'string' || !currentPassword) {
    return res.status(400).json({ error: 'CURRENT_PASSWORD_REQUIRED', message: 'Current password is required.' });
  }
  const passwordCheck = validatePassword(newPassword, 'New password');
  if (!passwordCheck.ok) {
    return res.status(400).json({ error: passwordCheck.error, message: passwordCheck.message });
  }

  try {
    const uRes = await query(`SELECT id, email, password_hash, role, institution_id FROM users WHERE id = $1`, [req.user?.id]);
    if (uRes.rows.length === 0) return res.status(404).json({ error: 'User not found' });
    const row = uRes.rows[0];
    const ok = await bcrypt.compare(currentPassword, row.password_hash);
    if (!ok) {
      return res.status(401).json({ error: 'INVALID_CURRENT_PASSWORD', message: 'Current password is incorrect.' });
    }
    const nextHash = await bcrypt.hash(passwordCheck.value, 10);
    await query(`UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2`, [nextHash, row.id]);
    await query(
      `INSERT INTO mira_audit_events (actor_id, actor_role, tenant_id, object_type, object_id, action, reason)
       VALUES ($1, $2, $3, 'USER', $1, 'PASSWORD_CHANGED', 'User updated password via profile')`,
      [row.id, String(row.role || '').toUpperCase(), row.institution_id || null],
    ).catch(() => {});
    return res.json({ success: true, message: 'Password changed successfully.' });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Failed to change password' });
  }
});

export default router;


