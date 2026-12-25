import { describe, before, after, it } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import app from '../server.js';
import { migrate } from '../db/migrate.js';
import { query, pool } from '../db/index.js';

let server: http.Server;
let baseUrl = '';
const createdEmails: string[] = [];
const createdInstIds: string[] = [];

async function postJson(path: string, body: unknown, headers: Record<string, string> = {}) {
  const res = await fetch(`${baseUrl}${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...headers },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  let json: any = null;
  try {
    json = JSON.parse(text);
  } catch {
    json = { raw: text };
  }
  return { status: res.status, body: json };
}

async function getJson(path: string, token: string) {
  const res = await fetch(`${baseUrl}${path}`, {
    headers: { authorization: `Bearer ${token}` },
  });
  const json = await res.json().catch(() => ({}));
  return { status: res.status, body: json };
}

async function createAccount(tag: string, role: string, plainPassword: string) {
  const suffix = `${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
  const email = `admin.sec.${tag}.${suffix}@arii-sec.org`;
  const hash = await bcrypt.hash(plainPassword, 10);
  let instId: string | null = null;
  if (role === 'INSTITUTION_ADMIN') {
    const instRes = await query(
      `INSERT INTO institutions (name, slug) VALUES ($1, $2) RETURNING id`,
      [`Sec Inst ${suffix}`, `sec-inst-${suffix}`]
    );
    instId = instRes.rows[0].id;
    createdInstIds.push(instId!);
  }
  await query(
    `INSERT INTO users (institution_id, email, password_hash, name, role)
     VALUES ($1, $2, $3, $4, $5)`,
    [instId, email, hash, `Security Test ${tag}`, role]
  );
  createdEmails.push(email);
  return { email, password: plainPassword, role };
}

describe('Admin Login & Demo Credential Security', () => {
  let superAdmin: { email: string; password: string; role: string };
  let leadAuditor: { email: string; password: string; role: string };
  let instAdmin: { email: string; password: string; role: string };
  let assessor: { email: string; password: string; role: string };

  before(async () => {
    await migrate();
    superAdmin = await createAccount('super', 'SUPER_ADMIN', 'StrongSuper#2026!');
    leadAuditor = await createAccount('auditor', 'LEAD_AUDITOR', 'StrongAuditor#2026!');
    instAdmin = await createAccount('inst', 'INSTITUTION_ADMIN', 'StrongInst#2026!');
    assessor = await createAccount('assessor', 'ASSESSOR', 'StrongAssessor#2026!');

    await new Promise<void>((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const addr = server.address() as any;
        baseUrl = `http://127.0.0.1:${addr.port}`;
        resolve();
      });
    });
  });

  after(async () => {
    if (createdEmails.length > 0) {
      await query(`DELETE FROM users WHERE LOWER(email) = ANY($1::text[])`, [
        createdEmails.map((e) => e.toLowerCase()),
      ]).catch(() => {});
    }
    if (createdInstIds.length > 0) {
      await query(`DELETE FROM institutions WHERE id = ANY($1::uuid[])`, [createdInstIds]).catch(() => {});
    }
    if (server) {
      await new Promise<void>((resolve) => server.close(() => resolve()));
    }
    await pool.end();
  });

  it('1. Rejects ALL hardcoded fallback passwords and wrong passwords for custom & seeded administrators', async () => {
    const legacyFallbacks = ['123456', 'admin123', 'password123', 'apex123', 'horizon123', 'assessor123', 'wrongpass'];

    for (const admin of [superAdmin, leadAuditor]) {
      for (const badPass of legacyFallbacks) {
        const rAdmin = await postJson('/api/v1/admin/login', { email: admin.email, password: badPass });
        assert.equal(rAdmin.status, 401, `/admin/login must reject '${badPass}' for ${admin.email}`);

        const rAuth = await postJson('/api/v1/auth/login', { email: admin.email, password: badPass });
        assert.equal(rAuth.status, 401, `/auth/login must reject '${badPass}' for ${admin.email}`);
      }
    }

    // Seeded admin@arui.org (real hash='admin123') must reject other legacy fallback passwords like '123456' or 'password123'
    for (const otherFallback of ['123456', 'password123', 'apex123', 'horizon123', 'assessor123']) {
      const rSeedAdmin = await postJson('/api/v1/admin/login', { email: 'admin@arui.org', password: otherFallback });
      assert.equal(rSeedAdmin.status, 401, `admin@arui.org must reject fallback '${otherFallback}' on /admin/login`);

      const rSeedAuth = await postJson('/api/v1/auth/login', { email: 'admin@arui.org', password: otherFallback });
      assert.equal(rSeedAuth.status, 401, `admin@arui.org must reject fallback '${otherFallback}' on /auth/login`);
    }

    // Missing/empty/unknown inputs -> 400 / 401
    const rMissing = await postJson('/api/v1/admin/login', { email: superAdmin.email, password: '' });
    assert.equal(rMissing.status, 400);
    const rUnknown = await postJson('/api/v1/admin/login', { email: 'nobody@arii.org', password: 'admin123' });
    assert.equal(rUnknown.status, 401);
  });

  it('2. Preserves legitimate SUPER_ADMIN and LEAD_AUDITOR access using bcrypt credentials', async () => {
    for (const admin of [superAdmin, leadAuditor]) {
      const res = await postJson('/api/v1/admin/login', {
        email: admin.email,
        password: admin.password,
      });
      assert.equal(res.status, 200, `${admin.role} must authenticate with real password`);
      assert.equal(res.body.user.role, admin.role);
      assert.ok(res.body.token);

      const stats = await getJson('/api/v1/admin/stats', res.body.token);
      assert.equal(stats.status, 200, `${admin.role} token must access protected /admin/stats`);
    }

    // Verify seeded SUPER_ADMIN accounts still authenticate legitimately via hashed password
    const seededArui = await postJson('/api/v1/admin/login', {
      email: 'admin@arui.org',
      password: 'admin123',
    });
    assert.equal(seededArui.status, 200);
    assert.equal(seededArui.body.user.role, 'SUPER_ADMIN');
  });

  it('3. Applies role-based authorization strictly AFTER authentication (401 bad pass -> 403 wrong role)', async () => {
    // Wrong password for INSTITUTION_ADMIN and ASSESSOR must yield 401 (authentication before role check)
    for (const nonAdmin of [instAdmin, assessor]) {
      const wrong = await postJson('/api/v1/admin/login', {
        email: nonAdmin.email,
        password: 'WrongPassword#999',
      });
      assert.equal(wrong.status, 401, `Expected 401 before role check for ${nonAdmin.role}`);

      // Correct password for non-admin role must yield 403 Forbidden
      const rightPassWrongRole = await postJson('/api/v1/admin/login', {
        email: nonAdmin.email,
        password: nonAdmin.password,
      });
      assert.equal(rightPassWrongRole.status, 403, `Expected 403 Forbidden for authenticated ${nonAdmin.role}`);
      assert.equal(rightPassWrongRole.body.token, undefined);
    }
  });

  it('4. Demo credential shortcuts cannot authenticate admins in dev and CANNOT be enabled in production', async () => {
    const prevNodeEnv = process.env.NODE_ENV;
    const prevDemoFlag = process.env.ENABLE_DEMO_AUTH_SHORTCUTS;
    const prevJwt = process.env.JWT_SECRET;

    try {
      // Case A: Non-production WITH demo flag enabled -> non-admin demo user allowed, admins STRICTLY rejected
      process.env.NODE_ENV = 'development';
      process.env.ENABLE_DEMO_AUTH_SHORTCUTS = 'true';

      const rAdminDemoTry = await postJson('/api/v1/auth/login', {
        email: 'admin@arui.org',
        password: 'password123',
      });
      assert.equal(rAdminDemoTry.status, 401, 'Administrators must never use demo shortcut passwords even in dev');

      const rCustomAdminDemoTry = await postJson('/api/v1/auth/login', {
        email: superAdmin.email,
        password: '123456',
      });
      assert.equal(rCustomAdminDemoTry.status, 401);

      const rAssessorDemoTry = await postJson('/api/v1/auth/login', {
        email: 'assessor@arui.org',
        password: 'password123',
      });
      assert.equal(rAssessorDemoTry.status, 401, 'Assessors must never use fallback demo passwords');

      const rNonAdminDemoDev = await postJson('/api/v1/auth/login', {
        email: 'lead@apex.edu',
        password: 'apex123',
      });
      assert.equal(rNonAdminDemoDev.status, 200, 'Non-admin demo shortcut allowed only in explicit dev opt-in');

      // Case B: Production mode WITH ENABLE_DEMO_AUTH_SHORTCUTS='true' -> demo shortcuts STILL BLOCKED!
      process.env.NODE_ENV = 'production';
      process.env.ENABLE_DEMO_AUTH_SHORTCUTS = 'true';
      process.env.JWT_SECRET = process.env.JWT_SECRET || 'prod-security-test-secret-min-32-chars';

      const rNonAdminDemoProd = await postJson('/api/v1/auth/login', {
        email: 'lead@apex.edu',
        password: 'apex123',
      });
      assert.equal(rNonAdminDemoProd.status, 401, 'Demo shortcuts MUST NEVER work in production even if flag is set');

      const rProdRealAdmin = await postJson('/api/v1/admin/login', {
        email: leadAuditor.email,
        password: leadAuditor.password,
      });
      assert.equal(rProdRealAdmin.status, 200);

      const rProdBadAdmin = await postJson('/api/v1/admin/login', {
        email: leadAuditor.email,
        password: '123456',
      });
      assert.equal(rProdBadAdmin.status, 401);
    } finally {
      process.env.NODE_ENV = prevNodeEnv;
      if (prevDemoFlag === undefined) delete process.env.ENABLE_DEMO_AUTH_SHORTCUTS;
      else process.env.ENABLE_DEMO_AUTH_SHORTCUTS = prevDemoFlag;
      if (prevJwt === undefined) delete process.env.JWT_SECRET;
      else process.env.JWT_SECRET = prevJwt;
    }
  });
});
