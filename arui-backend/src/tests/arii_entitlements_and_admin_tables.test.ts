import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import net from 'node:net';
import crypto from 'node:crypto';
import path from 'node:path';
import { spawn, type ChildProcess } from 'node:child_process';
import bcrypt from 'bcryptjs';
import { chromium, type Browser } from 'playwright';
import app from '../server.js';
import { migrate } from '../db/migrate.js';
import { seed } from '../db/seed.js';
import { pool, query } from '../db/index.js';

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

describe('ARII Entitlement Naming, Portfolio Display, and Dynamic Admin Table Count', () => {
  let apiServer: http.Server;
  let apiPort = 0;
  let apiBaseUrl = '';
  let viteProc: ChildProcess | null = null;
  let viteBaseUrl = '';
  let browser: Browser | null = null;

  const cleanupInstIds: string[] = [];
  const cleanupEmails: string[] = [];
  const tempTableName = 'e2e_dynamic_table_probe';

  let adminEmail = '';
  const adminPassword = 'AdminSchemaProbe#2026!';

  before(async () => {
    await migrate();
    await seed();

    // Ensure clean state for dynamic schema test table
    await query(`DROP TABLE IF EXISTS public.${tempTableName}`).catch(() => {});

    const hex = `${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
    adminEmail = `superadmin.tables.${hex}@test.edu`;
    cleanupEmails.push(adminEmail);
    await query(
      `INSERT INTO users (institution_id, email, password_hash, name, role)
       VALUES (NULL, $1, $2, 'Dynamic Schema Super Admin', 'SUPER_ADMIN')`,
      [adminEmail, await bcrypt.hash(adminPassword, 6)]
    );

    await new Promise<void>((resolve) => {
      apiServer = app.listen(0, '127.0.0.1', () => {
        const addr = apiServer.address() as net.AddressInfo;
        apiPort = addr.port;
        apiBaseUrl = `http://127.0.0.1:${apiPort}/api/v1`;
        resolve();
      });
    });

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
    await query(`DROP TABLE IF EXISTS public.${tempTableName}`).catch(() => {});
    if (browser) await browser.close().catch(() => {});
    if (viteProc && !viteProc.killed) viteProc.kill('SIGTERM');
    if (apiServer) await new Promise<void>((resolve) => apiServer.close(() => resolve()));

    if (cleanupEmails.length > 0) {
      await query(`DELETE FROM users WHERE LOWER(email) = ANY($1::text[])`, [
        cleanupEmails.map((e) => e.toLowerCase()),
      ]).catch(() => {});
    }
    if (cleanupInstIds.length > 0) {
      await query(`DELETE FROM payments WHERE institution_id = ANY($1::uuid[])`, [cleanupInstIds]).catch(() => {});
      await query(`DELETE FROM assessments WHERE institution_id = ANY($1::uuid[])`, [cleanupInstIds]).catch(() => {});
      await query(`DELETE FROM engine_entitlements WHERE institution_id = ANY($1::uuid[])`, [cleanupInstIds]).catch(() => {});
      await query(`DELETE FROM institutions WHERE id = ANY($1::uuid[])`, [cleanupInstIds]).catch(() => {});
    }
    await pool.end().catch(() => {});
  });

  it('1. returns canonical arii key on registration, login, /me, purchase, and portfolio while preserving legacy arui compatibility', async () => {
    const suffix = `${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
    const ariiEmail = `canon.arii.${suffix}@test.edu`;
    const ecriEmail = `canon.ecri.${suffix}@test.edu`;
    const legacyEmail = `legacy.arui.${suffix}@test.edu`;
    const pw = 'CanonEntitlement#2026!';
    cleanupEmails.push(ariiEmail, ecriEmail, legacyEmail);

    // A. Register with canonical productCode: "arii"
    const regAriiRes = await fetch(`${apiBaseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        institutionName: `Canonical ARII Univ ${suffix}`,
        name: 'Canonical Registrar',
        email: ariiEmail,
        password: pw,
        productCode: 'arii',
      }),
    });
    assert.equal(regAriiRes.status, 201);
    const regArii = (await regAriiRes.json()) as any;
    cleanupInstIds.push(regArii.institution.id);

    assert.equal(regArii.engine, 'arii');
    assert.equal(regArii.productCode, 'arii');
    assert.equal(regArii.engineEntitlements.arii, 'ACTIVE');
    assert.equal(regArii.engineEntitlements.ecri, 'NOT_PROVISIONED');
    assert.equal('arui' in regArii.engineEntitlements, false, 'Canonical ARII registration must return arii instead of arui');

    // Login & /me with canonical productCode: "arii"
    const loginAriiRes = await fetch(`${apiBaseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: ariiEmail, password: pw, productCode: 'arii' }),
    });
    assert.equal(loginAriiRes.status, 200);
    const loginArii = (await loginAriiRes.json()) as any;
    assert.equal(loginArii.engineEntitlements.arii, 'ACTIVE');
    assert.equal('arui' in loginArii.engineEntitlements, false);

    const meAriiRes = await fetch(`${apiBaseUrl}/auth/me`, {
      headers: { Authorization: `Bearer ${loginArii.token}` },
    });
    assert.equal(meAriiRes.status, 200);
    const meArii = (await meAriiRes.json()) as any;
    assert.equal(meArii.engineEntitlements.arii, 'ACTIVE');
    assert.equal('arui' in meArii.engineEntitlements, false);

    // HTTP /entitlements/portfolio returns canonical arii entitlement key & productCode
    const portAriiRes = await fetch(`${apiBaseUrl}/entitlements/portfolio`, {
      headers: { Authorization: `Bearer ${loginArii.token}` },
    });
    assert.equal(portAriiRes.status, 200);
    const portArii = (await portAriiRes.json()) as any;
    assert.equal(portArii.engineEntitlements.arii, 'ACTIVE');
    assert.equal('arui' in portArii.engineEntitlements, false);
    const ariiCard = portArii.entitlements.find((e: any) => e.productCode === 'arii');
    assert.ok(ariiCard, 'HTTP portfolio entitlements must expose productCode="arii"');
    assert.equal(ariiCard.status, 'ACTIVE');

    // B. Register with ECRI then purchase canonical "arii"
    const regEcriRes = await fetch(`${apiBaseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        institutionName: `Canonical ECRI First ${suffix}`,
        name: 'ECRI Registrar',
        email: ecriEmail,
        password: pw,
        productCode: 'ecri',
      }),
    });
    assert.equal(regEcriRes.status, 201);
    const regEcri = (await regEcriRes.json()) as any;
    cleanupInstIds.push(regEcri.institution.id);
    assert.equal(regEcri.engineEntitlements.arii, 'NOT_PROVISIONED');
    assert.equal(regEcri.engineEntitlements.ecri, 'ACTIVE');
    assert.equal('arui' in regEcri.engineEntitlements, false);

    // Deprecated checkout route returns 410 PAYMENT_WORKFLOW_REMOVED (Section 2 & 22)
    const purchaseRes = await fetch(`${apiBaseUrl}/entitlements/arii/purchase`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${regEcri.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ paymentMethod: 'CARD', amount: 4999.0 }),
    });
    assert.equal(purchaseRes.status, 410);
    // Activate via payment-free MIRA provisioning instead
    const provEnt = await (await import('../modules/entitlements/service.js')).EntitlementService.provisionEngine(
      regEcri.institution.id,
      'ARII',
      regEcri.user.id,
      { actorRole: 'MIRA_EMPLOYEE' }
    );
    assert.equal(provEnt.productCode, 'arii');
    assert.equal(provEnt.status, 'ACTIVE');

    // C. Legacy compatibility: explicit productCode: "arui" preserves arui alongside canonical arii
    const regLegacyRes = await fetch(`${apiBaseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        institutionName: `Legacy ARUI Univ ${suffix}`,
        name: 'Legacy Registrar',
        email: legacyEmail,
        password: pw,
        productCode: 'arui',
      }),
    });
    assert.equal(regLegacyRes.status, 201);
    const regLegacy = (await regLegacyRes.json()) as any;
    cleanupInstIds.push(regLegacy.institution.id);
    assert.equal(regLegacy.engine, 'arui');
    assert.equal(regLegacy.productCode, 'arui');
    assert.equal(regLegacy.engineEntitlements.arii, 'ACTIVE');
    assert.equal(regLegacy.engineEntitlements.arui, 'ACTIVE');

    const portLegacyRes = await fetch(`${apiBaseUrl}/entitlements/portfolio`, {
      headers: { Authorization: `Bearer ${regLegacy.token}` },
    });
    assert.equal(portLegacyRes.status, 200);
    const portLegacy = (await portLegacyRes.json()) as any;
    assert.equal(portLegacy.engineEntitlements.arii, 'ACTIVE');
    assert.equal(portLegacy.engineEntitlements.arui, 'ACTIVE');
    assert.ok(portLegacy.entitlements.find((e: any) => e.productCode === 'arui'));
  });

  it('2. displays canonical ARII entitlement accurately on /portfolio frontend UI', async () => {
    const suffix = `${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
    const email = `portfolio.ui.${suffix}@test.edu`;
    const instName = `Portfolio Canonical UI Uni ${suffix}`;
    const pw = 'PortfolioUi#2026!';
    cleanupEmails.push(email);

    const regRes = await fetch(`${apiBaseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        institutionName: instName,
        name: 'Portfolio UI Lead',
        email,
        password: pw,
        productCode: 'arii',
      }),
    });
    assert.equal(regRes.status, 201);
    const regBody = (await regRes.json()) as any;
    cleanupInstIds.push(regBody.institution.id);

    const context = await browser!.newContext();
    const page = await context.newPage();
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
    page.on('pageerror', (e) => pageErrors.push(String(e)));

    try {
      await page.goto(`${viteBaseUrl}/arii/login`, { waitUntil: 'networkidle' });
      await page.fill('input[type="email"]', email);
      await page.fill('input[type="password"]', pw);
      await Promise.all([
        page.waitForURL((u) => u.pathname.startsWith('/arii/overview'), { timeout: 15000 }),
        page.click('button[type="submit"]'),
      ]);

      // Confirm localStorage session contains canonical 'arii' key instead of 'arui'
      const storedSession = await page.evaluate(() =>
        (globalThis as any).localStorage.getItem('arii.session')
      );
      assert.ok(storedSession);
      const parsedSession = JSON.parse(storedSession);
      assert.equal(parsedSession.engineEntitlements.arii, 'ACTIVE');
      assert.equal('arui' in parsedSession.engineEntitlements, false);

      await page.goto(`${viteBaseUrl}/portfolio`, { waitUntil: 'networkidle' });
      await page.waitForSelector(`h1:has-text("${instName}")`, { timeout: 15000 });

      const uiState = await page.evaluate(() => {
        const doc = (globalThis as any).document;
        const cards = Array.from(doc.querySelectorAll('h3')).map((h: any) => {
          const card = h.closest('.rounded-2xl');
          return {
            title: String(h.textContent || '').trim(),
            text: String(card?.textContent || ''),
          };
        });
        return { cards };
      });

      const ariiCard = uiState.cards.find((c: any) => c.title.includes('ARII'));
      const ecriCard = uiState.cards.find((c: any) => c.title.includes('ECRI'));
      assert.ok(ariiCard && ariiCard.text.includes('Entitlement Active'), `Expected active ARII card, got ${JSON.stringify(ariiCard)}`);
      assert.ok(ecriCard && ecriCard.text.includes('Provisioned by MIRA Operations'), `Expected unprovisioned ECRI card, got ${JSON.stringify(ecriCard)}`);
      assert.deepEqual(consoleErrors, []);
      assert.deepEqual(pageErrors, []);
    } finally {
      await context.close();
    }
  });

  it('3. renders dynamic PostgreSQL tables.length count in /admin and reflects live schema changes', async () => {
    const initialCountRes = await query(
      `SELECT COUNT(*)::int AS cnt FROM information_schema.tables WHERE table_schema = 'public'`
    );
    const initialCount = initialCountRes.rows[0].cnt;
    assert.ok(initialCount > 26, `Expected live schema count > 26, got ${initialCount}`);

    const context = await browser!.newContext();
    const page = await context.newPage();
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
    page.on('pageerror', (e) => pageErrors.push(String(e)));

    try {
      await page.goto(`${viteBaseUrl}/admin`, { waitUntil: 'networkidle' });
      await page.fill('input[type="email"]', adminEmail);
      await page.fill('input[type="password"]', adminPassword);
      await Promise.all([
        page.waitForResponse((r) => r.url().includes('/api/v1/admin/tables') && r.status() === 200),
        page.click('button[type="submit"]'),
      ]);

      await page.waitForSelector(`button:has-text("PostgreSQL Tables (${initialCount})")`, { timeout: 15000 });
      const bodyBefore = (await page.textContent('body')) || '';
      assert.match(bodyBefore, new RegExp(`all ${initialCount} authoritative PostgreSQL tables`));
      assert.equal(/all 26 authoritative/i.test(bodyBefore), false, 'Hardcoded 26 count must be removed');

      // Open PostgreSQL Tables explorer tab
      await page.click(`button:has-text("PostgreSQL Tables (${initialCount})")`);
      await page.waitForSelector(`text=all ${initialCount} authoritative tables stored`, { timeout: 10000 });

      // Apply live schema change: CREATE TABLE
      await query(`CREATE TABLE public.${tempTableName} (id SERIAL PRIMARY KEY, label TEXT NOT NULL)`);

      await Promise.all([
        page.waitForResponse((r) => r.url().includes('/api/v1/admin/tables') && r.status() === 200),
        page.click('button[title="Refresh tables and rows"]'),
      ]);

      const incrementedCount = initialCount + 1;
      await page.waitForSelector(`button:has-text("PostgreSQL Tables (${incrementedCount})")`, { timeout: 15000 });
      await page.waitForSelector(`text=all ${incrementedCount} authoritative tables stored`, { timeout: 10000 });

      const bodyAfterAdd = (await page.textContent('body')) || '';
      assert.match(bodyAfterAdd, new RegExp(`all ${incrementedCount} authoritative PostgreSQL tables`));
      assert.ok(bodyAfterAdd.includes(tempTableName), `New table ${tempTableName} must appear in explorer`);

      // Inspect the newly added table inside the explorer
      await Promise.all([
        page.waitForResponse((r) => r.url().includes(`/api/v1/admin/tables/${tempTableName}`) && r.status() === 200),
        page.click(`button:has-text("${tempTableName}")`),
      ]);
      await page.waitForSelector(`text=Table: ${tempTableName}`, { timeout: 10000 });

      // Drop the temporary table and confirm table count decrements back cleanly
      await query(`DROP TABLE public.${tempTableName}`);

      await Promise.all([
        page.waitForResponse((r) => r.url().includes('/api/v1/admin/tables') && r.status() === 200),
        page.click('button:has-text("Refresh")'),
      ]);
      await page.waitForSelector(`button:has-text("PostgreSQL Tables (${initialCount})")`, { timeout: 15000 });

      const bodyAfterDrop = (await page.textContent('body')) || '';
      assert.match(bodyAfterDrop, new RegExp(`all ${initialCount} authoritative tables stored`));
      assert.deepEqual(consoleErrors, []);
      assert.deepEqual(pageErrors, []);
    } finally {
      await query(`DROP TABLE IF EXISTS public.${tempTableName}`).catch(() => {});
      await context.close();
    }
  });
});
