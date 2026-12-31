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

describe('Portfolio Nested Anchors, Hydration & ECRI Navigation', () => {
  let apiServer: http.Server;
  let apiPort = 0;
  let viteProc: ChildProcess | null = null;
  let viteBaseUrl = '';
  let browser: Browser | null = null;

  const cleanupInstIds: string[] = [];
  const cleanupEmails: string[] = [];
  const sharedPassword = 'PortfolioTest#2026!';

  let dualInstName = '';
  let dualUserEmail = '';

  let ariiOnlyInstName = '';
  let ariiOnlyUserEmail = '';

  before(async () => {
    await migrate();
    await seed();

    const ecriMvRes = await query(
      `SELECT id FROM methodology_versions WHERE product_code = 'ecri' AND is_active = true LIMIT 1`
    );
    assert.ok(ecriMvRes.rows.length > 0, 'Active ECRI methodology version required');
    const ecriVerId = ecriMvRes.rows[0].id;

    const ariiMvRes = await query(
      `SELECT id FROM methodology_versions WHERE product_code = 'arui' AND is_active = true LIMIT 1`
    );
    assert.ok(ariiMvRes.rows.length > 0, 'Active ARII methodology version required');
    const ariiVerId = ariiMvRes.rows[0].id;

    const hex = `${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
    const passHash = await bcrypt.hash(sharedPassword, 6);

    // 1. Institution with BOTH ECRI and ARII active
    dualInstName = `Portfolio Dual University ${hex}`;
    const dualInstId = (
      await query(
        `INSERT INTO institutions (name, slug, country, state, district)
         VALUES ($1, $2, 'India', 'Karnataka', 'Bengaluru Urban') RETURNING id`,
        [dualInstName, `portfolio-dual-${hex}`]
      )
    ).rows[0].id;
    cleanupInstIds.push(dualInstId);

    await query(
      `INSERT INTO engine_entitlements (institution_id, product_code, status, cycle, activated_at)
       VALUES ($1, 'ecri', 'ACTIVE', '2026-2027', NOW()),
              ($1, 'arui', 'ACTIVE', '2026-2027', NOW())`,
      [dualInstId]
    );

    await query(
      `INSERT INTO assessments (product_code, institution_id, methodology_version_id, title, status, stage, current_domain)
       VALUES ('ecri', $1, $2, 'Portfolio ECRI Baseline', 'DRAFT', 'profile', 'D01'),
              ('arui', $1, $3, 'Portfolio ARII Baseline', 'DRAFT', 'profile', 'D01')`,
      [dualInstId, ecriVerId, ariiVerId]
    );

    dualUserEmail = `portfolio.dual.${hex}@test.edu`;
    cleanupEmails.push(dualUserEmail);
    await query(
      `INSERT INTO users (institution_id, email, password_hash, name, role)
       VALUES ($1, $2, $3, 'Portfolio Dual Admin', 'INSTITUTION_ADMIN')`,
      [dualInstId, dualUserEmail, passHash]
    );

    // 2. Institution with ONLY ARII active (ECRI unactivated)
    ariiOnlyInstName = `Portfolio ARII Only University ${hex}`;
    const ariiOnlyInstId = (
      await query(
        `INSERT INTO institutions (name, slug, country, state, district)
         VALUES ($1, $2, 'India', 'Maharashtra', 'Pune') RETURNING id`,
        [ariiOnlyInstName, `portfolio-arii-${hex}`]
      )
    ).rows[0].id;
    cleanupInstIds.push(ariiOnlyInstId);

    await query(
      `INSERT INTO engine_entitlements (institution_id, product_code, status, cycle, activated_at)
       VALUES ($1, 'arui', 'ACTIVE', '2026-2027', NOW()),
              ($1, 'ecri', 'NOT_PROVISIONED', '2026-2027', NULL)`,
      [ariiOnlyInstId]
    );

    await query(
      `INSERT INTO assessments (product_code, institution_id, methodology_version_id, title, status, stage, current_domain)
       VALUES ('arui', $1, $2, 'Portfolio ARII Only Baseline', 'DRAFT', 'profile', 'D01')`,
      [ariiOnlyInstId, ariiVerId]
    );

    ariiOnlyUserEmail = `portfolio.arii.${hex}@test.edu`;
    cleanupEmails.push(ariiOnlyUserEmail);
    await query(
      `INSERT INTO users (institution_id, email, password_hash, name, role)
       VALUES ($1, $2, $3, 'Portfolio ARII Admin', 'INSTITUTION_ADMIN')`,
      [ariiOnlyInstId, ariiOnlyUserEmail, passHash]
    );

    // Start isolated Express API server + Vite SSR dev server
    await new Promise<void>((resolve) => {
      apiServer = app.listen(0, '127.0.0.1', () => {
        const addr = apiServer.address() as net.AddressInfo;
        apiPort = addr.port;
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
    await waitForHttpReady(`${viteBaseUrl}/ecri/login`);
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
      await query(`DELETE FROM assessments WHERE institution_id = ANY($1::uuid[])`, [cleanupInstIds]).catch(() => {});
      await query(`DELETE FROM engine_entitlements WHERE institution_id = ANY($1::uuid[])`, [cleanupInstIds]).catch(() => {});
      await query(`DELETE FROM institutions WHERE id = ANY($1::uuid[])`, [cleanupInstIds]).catch(() => {});
    }
    await pool.end().catch(() => {});
  });

  function attachDiagnostics(page: import('playwright').Page) {
    const consoleErrors: string[] = [];
    const hydrationWarnings: string[] = [];
    const pageErrors: string[] = [];
    const server5xx: string[] = [];

    page.on('console', (msg) => {
      const type = msg.type();
      const text = msg.text();
      if (
        /hydration|did not match|descendant of <a>|cannot contain nested|validateDOMNesting/i.test(text)
      ) {
        hydrationWarnings.push(`[${type}] ${text}`);
      }
      if (type === 'error') {
        consoleErrors.push(text);
      }
    });
    page.on('pageerror', (err) => {
      pageErrors.push(String(err));
    });
    page.on('response', (res) => {
      if (res.status() >= 500) {
        server5xx.push(`${res.status()} ${res.url()}`);
      }
    });

    return { consoleErrors, hydrationWarnings, pageErrors, server5xx };
  }

  it('renders /portfolio without nested anchors or React hydration warnings and preserves ECRI navigation', async () => {
    const context = await browser!.newContext();
    const page = await context.newPage();
    const diag = attachDiagnostics(page);

    try {
      // Authenticate via /ecri/login
      await page.goto(`${viteBaseUrl}/ecri/login`, { waitUntil: 'networkidle' });
      await page.fill('input[type="email"]', dualUserEmail);
      await page.fill('input[type="password"]', sharedPassword);
      await Promise.all([
        page.waitForURL((u) => u.pathname.startsWith('/ecri/overview'), { timeout: 15000 }),
        page.click('button[type="submit"]'),
      ]);

      // Direct SSR load of /portfolio + hard reload to exercise hydration
      await page.goto(`${viteBaseUrl}/portfolio`, { waitUntil: 'networkidle' });
      await page.waitForSelector(`h1:has-text("${dualInstName}")`, { timeout: 15000 });
      await page.reload({ waitUntil: 'networkidle' });
      await page.waitForSelector(`h1:has-text("${dualInstName}")`, { timeout: 15000 });
      await page.waitForTimeout(300);

      // Assert zero nested anchors and single navigation anchor in header
      const domAudit = await page.evaluate(() => {
        const doc = (globalThis as any).document;
        const nestedAnchors = Array.from(doc.querySelectorAll('a a')).map((el: any) => String(el.outerHTML));
        const headerAnchors = Array.from(doc.querySelectorAll('header a')).map((el: any) => ({
          href: el.getAttribute('href') as string | null,
          text: String(el.textContent || '').trim(),
          html: String(el.outerHTML),
        }));
        const ecriCardLink: any = Array.from(doc.querySelectorAll('a')).find((el: any) =>
          String(el.textContent || '').includes('Enter ECRI Workspace')
        );
        return {
          nestedAnchorsCount: nestedAnchors.length,
          nestedAnchors,
          headerAnchors,
          ecriCardHref: (ecriCardLink?.getAttribute('href') as string | null) || null,
        };
      });

      assert.equal(
        domAudit.nestedAnchorsCount,
        0,
        `Found nested <a> elements: ${JSON.stringify(domAudit.nestedAnchors)}`
      );
      assert.equal(
        domAudit.headerAnchors.length,
        1,
        `Expected single header navigation anchor, got: ${JSON.stringify(domAudit.headerAnchors)}`
      );
      const firstHeaderAnchor = domAudit.headerAnchors[0]!;
      assert.equal(firstHeaderAnchor.href, '/ecri/overview');
      assert.match(firstHeaderAnchor.text, /Employability & Career Readiness Index/i);
      assert.equal(domAudit.ecriCardHref, '/ecri/overview');

      assert.deepEqual(diag.hydrationWarnings, []);
      assert.deepEqual(diag.consoleErrors, []);
      assert.deepEqual(diag.pageErrors, []);
      assert.deepEqual(diag.server5xx, []);

      // 1. Clicking header Wordmark preserves ECRI navigation to /ecri/overview
      await Promise.all([
        page.waitForURL((u) => u.pathname.startsWith('/ecri/overview'), { timeout: 15000 }),
        page.click('header a'),
      ]);
      await page.waitForLoadState('networkidle');
      assert.match(new URL(page.url()).pathname, /^\/ecri\/overview/);

      // 2. Navigate back to /portfolio and verify ECRI card CTA also navigates to /ecri/overview
      await page.goto(`${viteBaseUrl}/portfolio`, { waitUntil: 'networkidle' });
      await page.waitForSelector(`h1:has-text("${dualInstName}")`, { timeout: 15000 });
      await Promise.all([
        page.waitForURL((u) => u.pathname.startsWith('/ecri/overview'), { timeout: 15000 }),
        page.click('a:has-text("Enter ECRI Workspace")'),
      ]);
      await page.waitForLoadState('networkidle');
      assert.match(new URL(page.url()).pathname, /^\/ecri\/overview/);

      // 3. Sign out from /portfolio redirects cleanly to /
      await page.goto(`${viteBaseUrl}/portfolio`, { waitUntil: 'networkidle' });
      await page.waitForSelector('button:has-text("Sign Out")', { timeout: 15000 });
      await Promise.all([
        page.waitForURL((u) => u.pathname === '/', { timeout: 15000 }),
        page.click('button:has-text("Sign Out")'),
      ]);

      // 4. Unauthenticated /portfolio redirects cleanly to /ecri/login
      await page.goto(`${viteBaseUrl}/portfolio`, { waitUntil: 'networkidle' });
      await page.waitForURL((u) => u.pathname.startsWith('/ecri/login'), { timeout: 15000 });

      assert.deepEqual(diag.hydrationWarnings, []);
      assert.deepEqual(diag.consoleErrors, []);
      assert.deepEqual(diag.pageErrors, []);
      assert.deepEqual(diag.server5xx, []);
    } finally {
      await context.close();
    }
  });

  it('displays mixed ARII active / ECRI unactivated portfolio cards cleanly without hydration warnings', async () => {
    const context = await browser!.newContext();
    const page = await context.newPage();
    const diag = attachDiagnostics(page);

    try {
      await page.goto(`${viteBaseUrl}/arii/login`, { waitUntil: 'networkidle' });
      await page.fill('input[type="email"]', ariiOnlyUserEmail);
      await page.fill('input[type="password"]', sharedPassword);
      await Promise.all([
        page.waitForURL((u) => u.pathname.startsWith('/arii/overview'), { timeout: 15000 }),
        page.click('button[type="submit"]'),
      ]);

      await page.goto(`${viteBaseUrl}/portfolio`, { waitUntil: 'networkidle' });
      await page.waitForSelector(`h1:has-text("${ariiOnlyInstName}")`, { timeout: 15000 });
      await page.waitForTimeout(300);

      const nestedCount = await page.locator('a a').count();
      const headerLinksCount = await page.locator('header a').count();
      const hasUnactivated = await page.locator('text=Unactivated').count();
      const hasActive = await page.locator('text=Entitlement Active').count();

      assert.equal(nestedCount, 0);
      assert.equal(headerLinksCount, 1);
      assert.ok(hasUnactivated >= 1, 'Expected ECRI Unactivated badge');
      assert.ok(hasActive >= 1, 'Expected ARII Entitlement Active badge');

      assert.deepEqual(diag.hydrationWarnings, []);
      assert.deepEqual(diag.consoleErrors, []);
      assert.deepEqual(diag.pageErrors, []);
      assert.deepEqual(diag.server5xx, []);
    } finally {
      await context.close();
    }
  });
});
