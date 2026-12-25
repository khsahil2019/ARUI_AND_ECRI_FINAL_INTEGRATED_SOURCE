import crypto from 'crypto';
import { Router } from 'express';
import { pool, query } from '../../db/index.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { authenticate, getJwtSecret } from '../../middleware/auth.js';
import { normalizeProductCode, displayRouteSlug } from '../../engines/index.js';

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

    // Get institution if associated
    let institution = null;
    if (userRow.institution_id) {
      const instRes = await query(`SELECT id, name, slug FROM institutions WHERE id = $1`, [userRow.institution_id]);
      if (instRes.rows.length > 0) {
        institution = instRes.rows[0];
      }
    }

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

    // Query engine entitlements for user's institution
    const entitlementsMap: Record<string, string> = {};
    if (userRow.institution_id) {
      const entRes = await query(
        `SELECT product_code, status FROM engine_entitlements WHERE institution_id = $1`,
        [userRow.institution_id]
      );
      for (const ent of entRes.rows) {
        entitlementsMap[ent.product_code.toLowerCase()] = ent.status;
      }
    }

    return res.json({
      token,
      engine: clientEngine,
      productCode: clientEngine,
      user: {
        id: userRow.id,
        email: userRow.email,
        name: userRow.name,
        role: roleForClient,
      },
      institution: institution ? { id: institution.id, name: institution.name } : null,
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
  const { institutionName, email, password, name, designation, phone, productCode = 'ecri' } = req.body;

  if (!institutionName || !email || !password || !name) {
    return res.status(400).json({
      error: 'VALIDATION_FAILED',
      message: 'Institution name, authorized contact name, institutional email, and password are required.',
    });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const rawProduct = (productCode || 'ecri').toLowerCase();
  const targetProduct = normalizeProductCode(rawProduct);
  const clientEngine = rawProduct === 'arui' ? 'arui' : displayRouteSlug(targetProduct);

  try {
    // 1. Account Recognition Check (Instruction #58, #71, #72)
    const existingUser = await query(`SELECT id, email, institution_id FROM users WHERE LOWER(email) = $1`, [normalizedEmail]);
    if (existingUser.rows.length > 0) {
      return res.status(409).json({
        error: 'ACCOUNT_EXISTS',
        message: 'An institutional account is already registered with this email. Please sign in with your credentials.',
        email: normalizedEmail,
      });
    }

    // 2. Create Institution Record
    const slug =
      institutionName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '') + `-${Date.now().toString().slice(-4)}`;

    const instRes = await query(
      `INSERT INTO institutions (name, slug)
       VALUES ($1, $2)
       RETURNING id, name, slug`,
      [institutionName.trim(), slug]
    );
    const institution = instRes.rows[0];

    // 3. Hash Password & Create User Record
    const passwordHash = await bcrypt.hash(password, 10);
    const userRes = await query(
      `INSERT INTO users (institution_id, email, password_hash, name, role, phone, designation)
       VALUES ($1, $2, $3, $4, 'INSTITUTION_ADMIN', $5, $6)
       RETURNING id, email, name, role, designation, phone`,
      [institution.id, normalizedEmail, passwordHash, name.trim(), phone || null, designation || null]
    );
    const userRow = userRes.rows[0];

    // 4. Initialize Engine Entitlements for all active products
    const productsRes = await query(`SELECT code FROM products WHERE is_active = true`);
    const entitlementsMap: Record<string, string> = {};
    for (const p of productsRes.rows) {
      const code = p.code.toLowerCase();
      const status = code === targetProduct ? 'ACTIVE' : 'NOT_PURCHASED';
      await query(
        `INSERT INTO engine_entitlements (institution_id, product_code, status, cycle)
         VALUES ($1, $2, $3, '2026-2027')
         ON CONFLICT (institution_id, product_code, cycle) DO UPDATE SET status = EXCLUDED.status`,
        [institution.id, code, status]
      );
      entitlementsMap[code] = status;
    }

    // 4b. Create initial assessment for registering user
    let assessmentId: string | null = null;
    const mvRes = await query(
      `SELECT id FROM methodology_versions WHERE product_code = $1 AND is_active = true LIMIT 1`,
      [targetProduct]
    );
    const versionId = mvRes.rows[0]?.id || null;
    const insRes = await query(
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
    console.error('Registration error:', err);
    return res.status(500).json({ error: 'Registration failed', message: err.message });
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
    let institution = null;
    if (userRow.institution_id) {
      const instRes = await query(`SELECT id, name FROM institutions WHERE id = $1`, [userRow.institution_id]);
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

    // Query entitlements map
    const entitlementsMap: Record<string, string> = {};
    if (userRow.institution_id) {
      const entRes = await query(
        `SELECT product_code, status FROM engine_entitlements WHERE institution_id = $1`,
        [userRow.institution_id]
      );
      for (const ent of entRes.rows) {
        entitlementsMap[ent.product_code.toLowerCase()] = ent.status;
      }
    }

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
      },
      institution: institution ? { id: institution.id, name: institution.name } : null,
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
  const { institutionName, institutionType = 'university', name, email, role, notes, productCode = 'arii' } = req.body;

  if (!institutionName || !name || !email) {
    return res.status(400).json({
      error: 'VALIDATION_FAILED',
      message: 'Institution name, applicant name, and institutional email are required.',
    });
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(normalizedEmail)) {
    return res.status(400).json({
      error: 'INVALID_EMAIL',
      message: 'Please provide a valid institutional email address.',
    });
  }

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
  const { email, productCode = 'arii' } = req.body;

  if (!email) {
    return res.status(400).json({
      error: 'EMAIL_REQUIRED',
      message: 'Institutional email address is required.',
    });
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(normalizedEmail)) {
    return res.status(400).json({
      error: 'INVALID_EMAIL',
      message: 'Please provide a valid email address.',
    });
  }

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

  if (effectivePassword.trim().length < 6) {
    return res.status(400).json({
      error: 'PASSWORD_TOO_SHORT',
      message: 'New password must be at least 6 characters long.',
    });
  }

  const normalizedEmail = email.trim().toLowerCase();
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

    const passwordHash = await bcrypt.hash(effectivePassword.trim(), 10);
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

export default router;


