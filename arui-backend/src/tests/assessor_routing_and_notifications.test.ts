import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import net from 'node:net';
import crypto from 'node:crypto';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { spawn, type ChildProcess } from 'node:child_process';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { chromium, type Browser } from 'playwright';
import app from '../server.js';
import { migrate } from '../db/migrate.js';
import { seed } from '../db/seed.js';
import { pool, query } from '../db/index.js';
import { getJwtSecret } from '../middleware/auth.js';

function getFreePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.listen(0, '127.0.0.1', () => {
      const addr = srv.address() as net.AddressInfo;
      srv.close(() => resolve(addr.port));
    });
    srv.on('error', reject);
  });
}

async function waitForHttpReady(url: string, timeoutMs = 25000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.status < 500) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`Timed out waiting for dev server at ${url}`);
}

describe('Assessor Role Routing & Notification Request Suppression', () => {
  let apiServer: http.Server;
  let apiPort = 0;
  let viteProc: ChildProcess | null = null;
  let viteBaseUrl = '';
  let browser: Browser | null = null;

  const cleanupInstIds: string[] = [];
  const cleanupEmails: string[] = [];

  let instId = '';
  let asmId = '';
  const sharedPassword = 'RoleTest#2026!';
  let assessorCreds = { email: '', password: sharedPassword, token: '' };
  let leadAuditorCreds = { email: '', password: sharedPassword, token: '' };
  let superAdminCreds = { email: '', password: sharedPassword, token: '' };
  let instAdminCreds = { email: '', password: sharedPassword, token: '' };
  let contributorCreds = { email: '', password: sharedPassword, token: '' };

  before(async () => {
    await migrate();
    await seed();

    const mvRes = await query(
      `SELECT id FROM methodology_versions WHERE product_code = 'arui' AND is_active = true LIMIT 1`
    );
    assert.ok(mvRes.rows.length > 0, 'Active ARII methodology version required');
    const verId = mvRes.rows[0].id;

    const hex = `${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
    instId = (
      await query(
        `INSERT INTO institutions (name, slug, country, state, district)
         VALUES ($1, $2, 'India', 'Karnataka', 'Bengaluru Urban') RETURNING id`,
        [`Role Routing Institute ${hex}`, `role-routing-${hex}`]
      )
    ).rows[0].id;
    cleanupInstIds.push(instId);

    await query(
      `INSERT INTO engine_entitlements (institution_id, product_code, status, cycle, activated_at)
       VALUES ($1, 'arui', 'ACTIVE', '2026-2027', NOW())`,
      [instId]
    );

    asmId = (
      await query(
        `INSERT INTO assessments (product_code, institution_id, methodology_version_id, title, status, stage, current_domain)
         VALUES ('arui', $1, $2, 'Role Routing Assessment', 'SUBMITTED', 'assessment', 'D01') RETURNING id`,
        [instId, verId]
      )
    ).rows[0].id;

    const passHash = await bcrypt.hash(sharedPassword, 6);
    const secret = getJwtSecret();

    async function seedUser(tag: string, role: string, targetInstId: string | null) {
      const email = `role.${tag}.${hex}@test.edu`;
      cleanupEmails.push(email);
      const uRes = await query(
        `INSERT INTO users (institution_id, email, password_hash, name, role)
         VALUES ($1, $2, $3, $4, $5) RETURNING id, email, name, role`,
        [targetInstId, email, passHash, `Test ${role}`, role]
      );
      const row = uRes.rows[0];
      const token = jwt.sign(
        {
          id: row.id,
          email: row.email,
          name: row.name,
          role,
          institutionId: targetInstId,
          assessmentId: asmId,
          engine: 'arii',
          productCode: 'arii',
        },
        secret,
        { expiresIn: '2h' }
      );
      return { email, password: sharedPassword, token };
    }

    assessorCreds = await seedUser('assessor', 'ASSESSOR', null);
    leadAuditorCreds = await seedUser('leadauditor', 'LEAD_AUDITOR', null);
    superAdminCreds = await seedUser('superadmin', 'SUPER_ADMIN', null);
    instAdminCreds = await seedUser('instadmin', 'INSTITUTION_ADMIN', instId);
    contributorCreds = await seedUser('contributor', 'CONTRIBUTOR', instId);

    // 1. Start isolated Express API server
    await new Promise<void>((resolve) => {
      apiServer = app.listen(0, '127.0.0.1', () => {
        const addr = apiServer.address() as net.AddressInfo;
        apiPort = addr.port;
        resolve();
      });
    });

    // 2. Start Vite dev server proxying /api -> isolated Express API server
    const frontendDir = path.resolve(process.cwd(), '../university-insights-main');
    const vitePort = await getFreePort();
    viteBaseUrl = `http://127.0.0.1:${vitePort}`;
    viteProc = spawn('npx', ['vite', '--host', '127.0.0.1', '--port', String(vitePort), '--strictPort'], {
      cwd: frontendDir,
      stdio: 'pipe',
      env: {
        ...process.env,
        VITE_API_PROXY_TARGET: `http://127.0.0.1:${apiPort}`,
      },
    });
    await waitForHttpReady(`${viteBaseUrl}/arii/login`);
    browser = await chromium.launch({ headless: true });
  });

  after(async () => {
    if (browser) {
      await browser.close().catch(() => {});
    }
    if (viteProc && !viteProc.killed) {
      viteProc.kill('SIGTERM');
    }
    if (apiServer) {
      await new Promise<void>((resolve) => apiServer.close(() => resolve()));
    }
    if (cleanupEmails.length > 0) {
      await query(`DELETE FROM users WHERE LOWER(email) = ANY($1::text[])`, [
        cleanupEmails.map((e) => e.toLowerCase()),
      ]).catch(() => {});
    }
    if (cleanupInstIds.length > 0) {
      await query(`DELETE FROM arii_assessment_cycles WHERE institution_id = ANY($1::uuid[])`, [cleanupInstIds]).catch(() => {});
      await query(`DELETE FROM assessments WHERE institution_id = ANY($1::uuid[])`, [cleanupInstIds]).catch(() => {});
      await query(`DELETE FROM engine_entitlements WHERE institution_id = ANY($1::uuid[])`, [cleanupInstIds]).catch(() => {});
      await query(`DELETE FROM institutions WHERE id = ANY($1::uuid[])`, [cleanupInstIds]).catch(() => {});
    }
    await pool.end().catch(() => {});
  });

  it('validates role routing and notification guards cleanly in shared role-routing helper', async () => {
    const helperUrl = pathToFileURL(
      path.resolve(process.cwd(), '../university-insights-main/src/lib/role-routing.ts')
    ).href;
    const routing = await import(helperUrl);

    const assessorSession: any = {
      token: 't',
      engine: 'arii',
      productCode: 'arii',
      user: { id: 'u1', email: 'a@test.edu', name: 'Assessor', role: 'assessor' },
      institution: null,
      assessmentId: asmId,
      expiresAt: '',
    };
    const leadAuditorSession: any = {
      ...assessorSession,
      user: { id: 'u2', email: 'la@test.edu', name: 'Lead Auditor', role: 'lead_auditor' },
    };
    const superAdminNoInstSession: any = {
      ...assessorSession,
      user: { id: 'u3', email: 'sa@test.edu', name: 'Super Admin', role: 'super_admin' },
    };
    const instAdminSession: any = {
      ...assessorSession,
      user: { id: 'u4', email: 'ia@test.edu', name: 'Inst Admin', role: 'institution_admin' },
      institution: { id: instId, name: 'Test Inst' },
    };

    // Notifications guard must NEVER allow assessor-only or missing-institution sessions
    assert.equal(routing.canFetchInstitutionalNotifications('arii', assessorSession, false), false);
    assert.equal(routing.canFetchInstitutionalNotifications('arii', leadAuditorSession, false), false);
    assert.equal(routing.canFetchInstitutionalNotifications('arii', superAdminNoInstSession, false), false);
    assert.equal(
      routing.canFetchInstitutionalNotifications('arii', { ...assessorSession, institution: { id: instId, name: 'X' } }, false),
      false
    );
    assert.equal(routing.canFetchInstitutionalNotifications('arii', instAdminSession, true), false);
    assert.equal(routing.canFetchInstitutionalNotifications('ecri', instAdminSession, false), false);
    assert.equal(routing.canFetchInstitutionalNotifications('arii', instAdminSession, false), true);

    // Post-login redirect targets
    assert.equal(routing.resolvePostLoginDestination(assessorSession), '/assessor');
    assert.equal(routing.resolvePostLoginDestination(assessorSession, { redirectTo: '/arii/overview' }), '/assessor');
    assert.equal(
      routing.resolvePostLoginDestination(assessorSession, { redirectTo: `/assessor/${asmId}` }),
      `/assessor/${asmId}`
    );
    assert.equal(routing.resolvePostLoginDestination(leadAuditorSession), '/assessor');
    assert.equal(routing.resolvePostLoginDestination(leadAuditorSession, { redirectTo: '/arii/overview' }), '/assessor');
    assert.equal(routing.resolvePostLoginDestination(instAdminSession), '/arii/overview');
    assert.equal(routing.resolvePostLoginDestination(instAdminSession, { redirectTo: '/assessor' }), '/arii/overview');
    assert.equal(
      routing.resolvePostLoginDestination(instAdminSession, { redirectTo: '/arii/profile' }),
      '/arii/profile'
    );
  });

  async function runLoginFlowAndAuditNetwork(email: string, pw: string) {
    const context = await browser!.newContext();
    const page = await context.newPage();
    const notifRequests: Array<{ url: string; status: number }> = [];
    const forbiddenResponses: Array<{ url: string; status: number }> = [];

    page.on('response', (res) => {
      const url = res.url();
      const status = res.status();
      if (url.includes('/arii/notifications')) {
        notifRequests.push({ url, status });
      }
      if (status === 403) {
        forbiddenResponses.push({ url, status });
      }
    });

    await page.goto(`${viteBaseUrl}/arii/login`, { waitUntil: 'networkidle' });
    await page.fill('input[type="email"]', email);
    await page.fill('input[type="password"]', pw);
    await Promise.all([
      page.waitForURL((u) => !u.pathname.endsWith('/arii/login'), { timeout: 15000 }),
      page.click('button[type="submit"]'),
    ]);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(400);

    return { context, page, notifRequests, forbiddenResponses };
  }

  it('redirects ASSESSOR & LEAD_AUDITOR to /assessor, preserves route protection, and fires zero notification 403s', async () => {
    for (const creds of [assessorCreds, leadAuditorCreds]) {
      const { context, page, notifRequests, forbiddenResponses } = await runLoginFlowAndAuditNetwork(
        creds.email,
        creds.password
      );
      try {
        assert.match(new URL(page.url()).pathname, /^\/assessor\/?$/);
        await page.waitForSelector('h1:has-text("Review queue")', { timeout: 10000 });

        // Notification bell must NOT be rendered and zero /notifications requests may fire
        assert.equal(await page.locator('button[aria-label="ARII notifications"]').count(), 0);
        assert.equal(notifRequests.length, 0, `Unexpected notification fetches: ${JSON.stringify(notifRequests)}`);
        assert.equal(forbiddenResponses.length, 0, `Unexpected 403 responses: ${JSON.stringify(forbiddenResponses)}`);

        // Inspecting an assessment inside /assessor/$id must also stay 403-free
        await page.goto(`${viteBaseUrl}/assessor/${asmId}`, { waitUntil: 'networkidle' });
        await page.waitForTimeout(300);
        assert.equal(notifRequests.length, 0);
        assert.equal(forbiddenResponses.length, 0);

        // Role protection: attempting to browse to institutional /arii/overview bounces back to /assessor
        await page.goto(`${viteBaseUrl}/arii/overview`, { waitUntil: 'networkidle' });
        await page.waitForURL((u) => u.pathname.startsWith('/assessor'), { timeout: 10000 });
        assert.equal(notifRequests.length, 0);
        assert.equal(forbiddenResponses.length, 0);

        // Visiting /arii/login while already authenticated redirects to /assessor (not /arii/overview)
        await page.goto(`${viteBaseUrl}/arii/login`, { waitUntil: 'networkidle' });
        await page.waitForURL((u) => u.pathname.startsWith('/assessor'), { timeout: 10000 });
        assert.equal(notifRequests.length, 0);
        assert.equal(forbiddenResponses.length, 0);
      } finally {
        await context.close();
      }
    }
  });

  it('redirects INSTITUTION_ADMIN & CONTRIBUTOR to /arii/overview, allows notifications cleanly, and blocks /assessor', async () => {
    for (const creds of [instAdminCreds, contributorCreds]) {
      const { context, page, notifRequests, forbiddenResponses } = await runLoginFlowAndAuditNetwork(
        creds.email,
        creds.password
      );
      try {
        assert.equal(new URL(page.url()).pathname, '/arii/overview');
        await page.waitForTimeout(400);

        assert.ok(notifRequests.length >= 1, 'Institutional user on ARII should fetch notifications');
        assert.ok(notifRequests.every((r) => r.status === 200), `Expected 200 on notifications, got ${JSON.stringify(notifRequests)}`);
        assert.equal(forbiddenResponses.length, 0, `Unexpected 403s for institutional user: ${JSON.stringify(forbiddenResponses)}`);
        assert.equal(await page.locator('button[aria-label="ARII notifications"]').count(), 1);

        // Role-based route protection: institutional users attempting /assessor are redirected back to /arii/overview
        await page.goto(`${viteBaseUrl}/assessor`, { waitUntil: 'networkidle' });
        await page.waitForURL((u) => u.pathname === '/arii/overview', { timeout: 10000 });
        assert.equal(forbiddenResponses.length, 0);
      } finally {
        await context.close();
      }
    }
  });

  it('handles SUPER_ADMIN without institution ID with zero notification 403 errors and preserves backend RBAC', async () => {
    const { context, page, notifRequests, forbiddenResponses } = await runLoginFlowAndAuditNetwork(
      superAdminCreds.email,
      superAdminCreds.password
    );
    try {
      // SUPER_ADMIN with institution=null lands on /arii/overview cleanly and can visit /assessor with 0 notifications/403s
      assert.equal(new URL(page.url()).pathname, '/arii/overview');
      assert.equal(notifRequests.length, 0, 'Null-institution SUPER_ADMIN must not query institutional notifications');
      assert.equal(forbiddenResponses.length, 0, `Unexpected 403s for SUPER_ADMIN: ${JSON.stringify(forbiddenResponses)}`);

      await page.goto(`${viteBaseUrl}/assessor`, { waitUntil: 'networkidle' });
      assert.match(new URL(page.url()).pathname, /^\/assessor\/?$/);
      assert.equal(notifRequests.length, 0);
      assert.equal(forbiddenResponses.length, 0);
    } finally {
      await context.close();
    }

    // Backend RBAC itself must stay locked down when endpoints are called directly
    const apiBase = `http://127.0.0.1:${apiPort}/api/v1`;
    const assessorNotif = await fetch(`${apiBase}/arii/notifications`, {
      headers: { Authorization: `Bearer ${assessorCreds.token}` },
    });
    assert.equal(assessorNotif.status, 403);

    const instQueue = await fetch(`${apiBase}/assessor/queue`, {
      headers: { Authorization: `Bearer ${instAdminCreds.token}` },
    });
    assert.equal(instQueue.status, 403);
  });
});
