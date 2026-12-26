import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import net from 'node:net';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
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
  throw new Error(`Timed out waiting for Vite server at ${url}`);
}

function buildValidPdfBuffer(label: string): Buffer {
  return Buffer.from(
    `%PDF-1.4\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n2 0 obj\n<< /Type /Pages /Kids [] /Count 0 >>\nendobj\n% ${label} ${crypto.randomBytes(32).toString('hex')}\n%%EOF\n`,
    'utf8',
  );
}

function assertNoStackLeak(rawBody: string) {
  assert.equal(/at\s+\S+\s+\(|node_modules\/|\/Users\/|MulterError:|Error:\s/.test(rawBody) && /\n\s*at\s/.test(rawBody), false, `Response leaked stack trace: ${rawBody}`);
  const parsed = JSON.parse(rawBody);
  assert.equal('stack' in parsed, false, 'JSON response must not include stack field');
  assert.equal(typeof parsed.error, 'string');
  assert.ok(parsed.error.length > 0);
  return parsed;
}

describe('BUG-14 Regression Suite: Domain 404 Hydration, Multer 400 Handling, and Vite Proxy', () => {
  let apiServer: http.Server;
  let apiPort = 0;
  let apiBaseUrl = '';
  let viteProc: ChildProcess | null = null;
  let viteBaseUrl = '';
  let browser: Browser | null = null;

  const cleanupInstIds: string[] = [];
  const cleanupEmails: string[] = [];
  const cleanupUploadPaths: string[] = [];

  const sharedPassword = 'Bug14Test#2026!';
  let instId = '';
  let asmId = '';
  let userEmail = '';
  let userToken = '';

  before(async () => {
    await migrate();
    await seed();

    const mvRes = await query(
      `SELECT id FROM methodology_versions WHERE product_code = 'arui' AND is_active = true LIMIT 1`
    );
    assert.ok(mvRes.rows.length > 0);
    const verId = mvRes.rows[0].id;

    const hex = `${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
    instId = (
      await query(
        `INSERT INTO institutions (name, slug, country, state, district)
         VALUES ($1, $2, 'India', 'Karnataka', 'Bengaluru Urban') RETURNING id`,
        [`Bug14 Univ ${hex}`, `bug14-univ-${hex}`]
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
         VALUES ('arui', $1, $2, 'Bug14 Verification Assessment', 'DRAFT', 'assessment', 'D01') RETURNING id`,
        [instId, verId]
      )
    ).rows[0].id;

    userEmail = `bug14.${hex}@test.edu`;
    cleanupEmails.push(userEmail);
    const userRes = await query(
      `INSERT INTO users (institution_id, email, password_hash, name, role)
       VALUES ($1, $2, $3, 'Bug14 Lead', 'INSTITUTION_ADMIN') RETURNING id`,
      [instId, userEmail, await bcrypt.hash(sharedPassword, 6)]
    );

    userToken = jwt.sign(
      {
        id: userRes.rows[0].id,
        email: userEmail,
        name: 'Bug14 Lead',
        role: 'INSTITUTION_ADMIN',
        institutionId: instId,
        assessmentId: asmId,
        engine: 'arii',
        productCode: 'arii',
      },
      getJwtSecret(),
      { expiresIn: '2h' }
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
    if (browser) await browser.close().catch(() => {});
    if (viteProc && !viteProc.killed) viteProc.kill('SIGTERM');
    if (apiServer) await new Promise<void>((resolve) => apiServer.close(() => resolve()));

    for (const relPath of cleanupUploadPaths) {
      const abs = path.resolve(process.cwd(), relPath);
      if (abs.startsWith(path.resolve(process.cwd(), 'uploads')) && fs.existsSync(abs)) {
        fs.unlinkSync(abs);
      }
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

  it('1. renders clean 404 for /arii/assessment/D99 without React hydration errors and preserves D01 navigation', async () => {
    const context = await browser!.newContext();
    const page = await context.newPage();
    const hydrationErrors: string[] = [];
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];

    page.on('console', (msg) => {
      const txt = msg.text();
      if (/hydrat|did not match|mismatch/i.test(txt)) hydrationErrors.push(txt);
      if (msg.type() === 'error') consoleErrors.push(txt);
    });
    page.on('pageerror', (err) => {
      const txt = String(err);
      if (/hydrat|did not match|mismatch/i.test(txt)) hydrationErrors.push(txt);
      pageErrors.push(txt);
    });

    try {
      // Authenticate via UI
      await page.goto(`${viteBaseUrl}/arii/login`, { waitUntil: 'networkidle' });
      await page.fill('input[type="email"]', userEmail);
      await page.fill('input[type="password"]', sharedPassword);
      await Promise.all([
        page.waitForURL((u) => u.pathname.startsWith('/arii/overview'), { timeout: 15000 }),
        page.click('button[type="submit"]'),
      ]);

      // Direct SSR load + reload of invalid domain D99
      await page.goto(`${viteBaseUrl}/arii/assessment/D99`, { waitUntil: 'networkidle' });
      await page.waitForSelector('h1:has-text("404")', { timeout: 15000 });
      await page.reload({ waitUntil: 'networkidle' });
      await page.waitForSelector('h1:has-text("404")', { timeout: 15000 });
      await page.waitForTimeout(300);

      const d99Text = (await page.textContent('body')) || '';
      assert.match(d99Text, /404/);
      assert.match(d99Text, /Assessment domain not found/i);
      assert.match(d99Text, /D99/);

      // Second invalid domain token
      await page.goto(`${viteBaseUrl}/arii/assessment/INVALID`, { waitUntil: 'networkidle' });
      await page.waitForSelector('h1:has-text("404")', { timeout: 15000 });

      // Navigate back to valid domain hub via 404 CTA and open D01
      await Promise.all([
        page.waitForURL((u) => u.pathname === '/arii/assessment' || u.pathname === '/arii/assessment/', { timeout: 15000 }),
        page.click('a:has-text("All ARII Domains")'),
      ]);
      await page.goto(`${viteBaseUrl}/arii/assessment/D01`, { waitUntil: 'networkidle' });
      await page.waitForSelector('text=D01-Q01', { timeout: 15000 });

      assert.deepEqual(hydrationErrors, []);
      assert.deepEqual(consoleErrors, []);
      assert.deepEqual(pageErrors, []);
    } finally {
      await context.close();
    }
  });

  it('2. returns clean HTTP 400 JSON without stack traces for unsupported extensions, size limits, and malformed multipart uploads', async () => {
    // 2a. Unsupported extension (.exe)
    const exeFd = new FormData();
    exeFd.append('file', new Blob([Buffer.from('MZ\x90\x00exe')], { type: 'application/x-msdownload' }), 'payload.exe');
    exeFd.append('title', 'Exe File');
    const exeRes = await fetch(`${apiBaseUrl}/assessments/${asmId}/evidence`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${userToken}`, 'x-engine': 'arii' },
      body: exeFd,
    });
    assert.equal(exeRes.status, 400);
    const exeJson = assertNoStackLeak(await exeRes.text());
    assert.equal(exeJson.code, 'UNSUPPORTED_FILE');

    // 2b. Extensionless filename
    const noExtFd = new FormData();
    noExtFd.append('file', new Blob([Buffer.from('plain data')], { type: 'application/octet-stream' }), 'README');
    noExtFd.append('title', 'No Extension');
    const noExtRes = await fetch(`${apiBaseUrl}/assessments/${asmId}/evidence`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${userToken}`, 'x-engine': 'arii' },
      body: noExtFd,
    });
    assert.equal(noExtRes.status, 400);
    const noExtJson = assertNoStackLeak(await noExtRes.text());
    assert.equal(noExtJson.code, 'UNSUPPORTED_FILE');

    // 2c. Disallowed MIME type
    const badMimeFd = new FormData();
    badMimeFd.append('file', new Blob([Buffer.from('<script>alert(1)</script>')], { type: 'text/html' }), 'bad.pdf');
    badMimeFd.append('title', 'Bad Mime');
    const badMimeRes = await fetch(`${apiBaseUrl}/assessments/${asmId}/evidence`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${userToken}`, 'x-engine': 'arii' },
      body: badMimeFd,
    });
    assert.equal(badMimeRes.status, 400);
    const badMimeJson = assertNoStackLeak(await badMimeRes.text());
    assert.equal(badMimeJson.code, 'UNSUPPORTED_FILE');

    // 2d. Oversized (>25 MB) LIMIT_FILE_SIZE -> HTTP 400 JSON
    const overBuf = Buffer.alloc(25 * 1024 * 1024 + 1024);
    Buffer.from('%PDF-1.4\n').copy(overBuf, 0);
    const overFd = new FormData();
    overFd.append('file', new Blob([overBuf], { type: 'application/pdf' }), 'oversized.pdf');
    overFd.append('title', 'Too Large');
    const overRes = await fetch(`${apiBaseUrl}/assessments/${asmId}/evidence`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${userToken}`, 'x-engine': 'arii' },
      body: overFd,
    });
    assert.equal(overRes.status, 400);
    const overJson = assertNoStackLeak(await overRes.text());
    assert.equal(overJson.code, 'FILE_TOO_LARGE');

    // 2e. Unexpected multipart field name -> LIMIT_UNEXPECTED_FILE -> HTTP 400 JSON
    const wrongFieldFd = new FormData();
    wrongFieldFd.append('attachment', new Blob([buildValidPdfBuffer('wrong-field')], { type: 'application/pdf' }), 'valid.pdf');
    wrongFieldFd.append('title', 'Wrong Field');
    const wrongFieldRes = await fetch(`${apiBaseUrl}/assessments/${asmId}/evidence`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${userToken}`, 'x-engine': 'arii' },
      body: wrongFieldFd,
    });
    assert.equal(wrongFieldRes.status, 400);
    const wrongFieldJson = assertNoStackLeak(await wrongFieldRes.text());
    assert.equal(wrongFieldJson.code, 'LIMIT_UNEXPECTED_FILE');

    // 2f. Malformed multipart stream -> HTTP 400 JSON without stack trace
    const malformedRes = await fetch(`${apiBaseUrl}/assessments/${asmId}/evidence`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${userToken}`,
        'x-engine': 'arii',
        'content-type': 'multipart/form-data; boundary=----invalid-boundary',
      },
      body: 'not a valid multipart body',
    });
    assert.equal(malformedRes.status, 400);
    assertNoStackLeak(await malformedRes.text());

    // 2g. Valid PDF still succeeds with 201
    const okFd = new FormData();
    okFd.append('file', new Blob([buildValidPdfBuffer('valid-doc')], { type: 'application/pdf' }), 'valid_doc.pdf');
    okFd.append('title', 'Valid Policy Document');
    okFd.append('kind', 'document');
    okFd.append('evidenceType', 'policy');
    const okRes = await fetch(`${apiBaseUrl}/assessments/${asmId}/evidence`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${userToken}`, 'x-engine': 'arii' },
      body: okFd,
    });
    assert.equal(okRes.status, 201);
    const created = (await okRes.json()) as any;
    const dbRow = (await query(`SELECT file_path FROM evidence_items WHERE id = $1`, [created.id])).rows[0];
    if (dbRow?.file_path) cleanupUploadPaths.push(dbRow.file_path);
  });

  it('3. keeps /arii as a frontend SPA route regardless of Accept header while proxying explicit backend/API routes', async () => {
    // 3a. /arii with Accept: */*, Accept: text/html, and default headers must serve SPA HTML (never backend 401)
    for (const headers of [
      { Accept: '*/*' },
      { Accept: 'text/html' },
      {} as Record<string, string>,
    ]) {
      const res = await fetch(`${viteBaseUrl}/arii`, { headers });
      assert.equal(res.status, 200, `GET /arii with headers=${JSON.stringify(headers)} returned ${res.status}`);
      assert.match(res.headers.get('content-type') || '', /text\/html/i);
      const html = await res.text();
      assert.ok(html.includes('<!DOCTYPE html>') || html.includes('<html'), 'Expected HTML document from SPA');
    }

    // Even with strict Accept: application/json, request stays inside TanStack Start (never hits backend 401)
    const jsonAcceptRes = await fetch(`${viteBaseUrl}/arii`, { headers: { Accept: 'application/json' } });
    assert.notEqual(jsonAcceptRes.status, 401, '/arii must never proxy to Express backend');
    const jsonAcceptBody = await jsonAcceptRes.text();
    assert.match(jsonAcceptBody, /Only HTML requests are supported here/i);

    // Subroutes and /assessor must also remain frontend SPA routes for Accept: */*
    for (const spaPath of ['/arii/', '/arii/login', '/arii/overview', '/arii/assessment/D01', '/assessor']) {
      const res = await fetch(`${viteBaseUrl}${spaPath}`, { headers: { Accept: '*/*' } });
      assert.equal(res.status, 200, `GET ${spaPath} with Accept:*/* returned ${res.status}`);
      assert.match(res.headers.get('content-type') || '', /text\/html/i);
    }

    // 3b. Explicit backend & API routes must proxy cleanly through Vite to Express backend
    const healthRes = await fetch(`${viteBaseUrl}/health`, { headers: { Accept: '*/*' } });
    assert.equal(healthRes.status, 200);
    const healthJson = (await healthRes.json()) as any;
    assert.equal(healthJson.status, 'ok');
    assert.equal(healthJson.service, 'arui-production-backend');

    const healthHtmlAcceptRes = await fetch(`${viteBaseUrl}/health`, { headers: { Accept: 'text/html' } });
    assert.equal(healthHtmlAcceptRes.status, 200);
    assert.equal(((await healthHtmlAcceptRes.json()) as any).status, 'ok');

    const apiRootRes = await fetch(`${viteBaseUrl}/api/v1`, { headers: { Accept: '*/*' } });
    assert.equal(apiRootRes.status, 200);
    assert.equal(((await apiRootRes.json()) as any).status, 'active');

    const domainsRes = await fetch(`${viteBaseUrl}/api/v1/methodology/domains`, { headers: { Accept: '*/*' } });
    assert.equal(domainsRes.status, 200);

    // Authenticated ARII backend API under /api/v1/arii/* still proxies cleanly
    const cyclesRes = await fetch(`${viteBaseUrl}/api/v1/arii/cycles`, {
      headers: { Authorization: `Bearer ${userToken}`, 'x-engine': 'arii' },
    });
    assert.equal(cyclesRes.status, 200);

    // Unauthenticated /api/v1/arii/cycles returns backend 401 JSON (verifying backend enforcement)
    const unauthCyclesRes = await fetch(`${viteBaseUrl}/api/v1/arii/cycles`, { headers: { Accept: '*/*' } });
    assert.equal(unauthCyclesRes.status, 401);

    // Explicit legacy backend endpoints like /methodology/profile-form still proxy cleanly
    const profileFormRes = await fetch(`${viteBaseUrl}/methodology/profile-form`, { headers: { Accept: '*/*' } });
    assert.equal(profileFormRes.status, 200);
    const pfJson = (await profileFormRes.json()) as any;
    assert.ok(Array.isArray(pfJson.steps) && pfJson.steps.length === 4);
  });
});
