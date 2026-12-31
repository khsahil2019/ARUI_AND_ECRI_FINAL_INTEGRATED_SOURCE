import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import net from 'node:net';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { spawn, type ChildProcess } from 'node:child_process';
import bcrypt from 'bcryptjs';
import { chromium, type Browser, type Page } from 'playwright';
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
  throw new Error(`Timed out waiting for Vite server at ${url}`);
}

function buildValidPdfBuffer(label: string): Buffer {
  return Buffer.from(
    `%PDF-1.4\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n2 0 obj\n<< /Type /Pages /Kids [] /Count 0 >>\nendobj\n% ${label} ${crypto.randomBytes(64).toString('hex')}\n%%EOF\n`,
    'utf8',
  );
}

describe('Complete 20-Point ARII Post-Fix Release QA Audit', () => {
  let apiServer: http.Server;
  let apiPort = 0;
  let apiBaseUrl = '';
  let viteProc: ChildProcess | null = null;
  let viteBaseUrl = '';
  let browser: Browser | null = null;

  const cleanupInstIds: string[] = [];
  const cleanupEmails: string[] = [];
  const cleanupUploadPaths: string[] = [];
  const cleanupResetEmails: string[] = [];

  const hex = `${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
  const instAName = `QA Release Univ A ${hex}`;
  const instBName = `QA Release Univ B ${hex}`;
  const emailA = `qa.a.${hex}@novaqa.edu`;
  const emailB = `qa.b.${hex}@novaqa.edu`;
  const assessorEmail = `qa.assessor.${hex}@novaqa.edu`;
  const superAdminEmail = `qa.superadmin.${hex}@novaqa.edu`;
  const passA1 = 'QaRelease#2026!';
  const passA2 = 'QaRelease#2027!';
  const sharedStaffPass = 'StaffRelease#2026!';

  let instAId = '';
  let instBId = '';
  let asmAId = '';
  let asmBId = '';
  let tokenA = '';
  let tokenB = '';
  let assessorToken = '';
  let adminToken = '';
  let uploadedEvidenceId = '';
  let uploadedPdfBytes: Buffer;
  let uploadedPdfHash = '';
  let q1CycleId = '';
  let baselineCycleId = '';
  let scoreRunId = '';

  const auditEvidence: Record<string, any> = {};

  before(async () => {
    await migrate();
    await seed();

    cleanupEmails.push(emailA, emailB, assessorEmail, superAdminEmail);
    cleanupResetEmails.push(emailA);

    const staffHash = await bcrypt.hash(sharedStaffPass, 6);
    await query(
      `INSERT INTO users (institution_id, email, password_hash, name, role)
       VALUES (NULL, $1, $2, 'QA Lead Assessor', 'LEAD_AUDITOR'),
              (NULL, $3, $2, 'QA Super Admin', 'SUPER_ADMIN')`,
      [assessorEmail, staffHash, superAdminEmail],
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
    console.log('\n=== 20-POINT QA AUDIT EXECUTION EVIDENCE SUMMARY ===');
    console.log(JSON.stringify(auditEvidence, null, 2));

    if (browser) await browser.close().catch(() => {});
    if (viteProc && !viteProc.killed) viteProc.kill('SIGTERM');
    if (apiServer) await new Promise<void>((resolve) => apiServer.close(() => resolve()));

    for (const relPath of cleanupUploadPaths) {
      const abs = path.resolve(process.cwd(), relPath);
      if (abs.startsWith(path.resolve(process.cwd(), 'uploads')) && fs.existsSync(abs)) {
        fs.unlinkSync(abs);
      }
    }
    if (cleanupResetEmails.length > 0) {
      await query(`DELETE FROM password_resets WHERE LOWER(email) = ANY($1::text[])`, [
        cleanupResetEmails.map((e) => e.toLowerCase()),
      ]).catch(() => {});
    }
    if (cleanupEmails.length > 0) {
      await query(`DELETE FROM users WHERE LOWER(email) = ANY($1::text[])`, [
        cleanupEmails.map((e) => e.toLowerCase()),
      ]).catch(() => {});
    }
    if (cleanupInstIds.length > 0) {
      await query(`DELETE FROM arii_assessment_cycles WHERE institution_id = ANY($1::uuid[])`, [cleanupInstIds]).catch(() => {});
      await query(`DELETE FROM assessment_notifications WHERE institution_id = ANY($1::uuid[])`, [cleanupInstIds]).catch(() => {});
      await query(`DELETE FROM assessments WHERE institution_id = ANY($1::uuid[])`, [cleanupInstIds]).catch(() => {});
      await query(`DELETE FROM engine_entitlements WHERE institution_id = ANY($1::uuid[])`, [cleanupInstIds]).catch(() => {});
      await query(`DELETE FROM institutions WHERE id = ANY($1::uuid[])`, [cleanupInstIds]).catch(() => {});
    }
    await pool.end().catch(() => {});
  });

  it('Points 1-2: account creation, registration validation, login/logout, forgot & single-use reset password', async () => {
    // Negative registration checks
    const badReg = await fetch(`${apiBaseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ institutionName: 'X', name: 'Y', email: 'bad-email', password: '123', productCode: 'arii' }),
    });
    assert.equal(badReg.status, 400);

    // Valid Tenant A & Tenant B registration with canonical productCode: "arii"
    const regA = await fetch(`${apiBaseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        institutionName: instAName,
        name: 'QA Lead A',
        email: emailA,
        password: passA1,
        designation: 'Vice Chancellor',
        productCode: 'arii',
      }),
    });
    assert.equal(regA.status, 201);
    const bodyA = (await regA.json()) as any;
    instAId = bodyA.institution.id;
    asmAId = bodyA.assessmentId;
    cleanupInstIds.push(instAId);
    assert.equal(bodyA.engine, 'arii');
    assert.equal(bodyA.engineEntitlements.arii, 'ACTIVE');
    assert.equal(bodyA.engineEntitlements.ecri, 'NOT_PROVISIONED');
    assert.equal('arui' in bodyA.engineEntitlements, false);

    // Duplicate registration rejected 409
    const dupA = await fetch(`${apiBaseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ institutionName: instAName, name: 'Dup', email: emailA, password: passA1, productCode: 'arii' }),
    });
    assert.equal(dupA.status, 409);

    const regB = await fetch(`${apiBaseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ institutionName: instBName, name: 'QA Lead B', email: emailB, password: passA1, productCode: 'arii' }),
    });
    assert.equal(regB.status, 201);
    const bodyB = (await regB.json()) as any;
    instBId = bodyB.institution.id;
    asmBId = bodyB.assessmentId;
    tokenB = bodyB.token;
    cleanupInstIds.push(instBId);

    // Wrong password rejected 401, logout succeeds, forgot-password + reset-password works securely
    const badLogin = await fetch(`${apiBaseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: emailA, password: 'WrongPassword#1', productCode: 'arii' }),
    });
    assert.equal(badLogin.status, 401);

    // Forgot password generates stored token
    const forgotRes = await fetch(`${apiBaseUrl}/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: emailA, productCode: 'arii' }),
    });
    assert.equal(forgotRes.status, 200);
    const prRow = (
      await query(`SELECT token FROM password_resets WHERE LOWER(email) = LOWER($1) AND used = false ORDER BY created_at DESC LIMIT 1`, [emailA])
    ).rows[0];
    assert.ok(prRow?.token);

    // Fake/empty tokens rejected
    const fakeReset = await fetch(`${apiBaseUrl}/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: emailA, token: 'forged-token', newPassword: passA2 }),
    });
    assert.ok([400, 401].includes(fakeReset.status));

    // Valid reset updates password & prevents reuse
    const okReset = await fetch(`${apiBaseUrl}/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: emailA, token: prRow.token, newPassword: passA2 }),
    });
    assert.equal(okReset.status, 200);

    const reuseReset = await fetch(`${apiBaseUrl}/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: emailA, token: prRow.token, newPassword: 'AnotherPass#2028!' }),
    });
    assert.ok([400, 401].includes(reuseReset.status));

    // Old pass fails, new pass succeeds
    const oldLogin = await fetch(`${apiBaseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: emailA, password: passA1, productCode: 'arii' }),
    });
    assert.equal(oldLogin.status, 401);

    const newLogin = await fetch(`${apiBaseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: emailA, password: passA2, productCode: 'arii' }),
    });
    assert.equal(newLogin.status, 200);
    tokenA = ((await newLogin.json()) as any).token;

    const logoutRes = await fetch(`${apiBaseUrl}/auth/logout`, { method: 'POST' });
    assert.equal(logoutRes.status, 200);

    auditEvidence.points_1_2 = {
      status: 'PASS',
      regStatus: 201,
      dupStatus: 409,
      canonicalEntitlements: bodyA.engineEntitlements,
      fakeResetStatus: fakeReset.status,
      reuseResetStatus: reuseReset.status,
    };
  });

  it('Points 3-8: Chromium end-to-end IP01-IP25 profile (100%), 11 pulse signals, 63 baseline questions, 143 metrics, 20 ARII evidence packs, real PDF upload/download', async () => {
    const context = await browser!.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    const consoleErrors: string[] = [];
    const hydrationErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on('console', (m) => {
      if (/hydrat|did not match|mismatch|descendant of <a>/i.test(m.text())) hydrationErrors.push(m.text());
      if (m.type() === 'error') consoleErrors.push(m.text());
    });
    page.on('pageerror', (e) => pageErrors.push(String(e)));

    try {
      // Login in UI with reset password passA2
      await page.goto(`${viteBaseUrl}/arii/login`, { waitUntil: 'networkidle' });
      await page.fill('input[type="email"]', emailA);
      await page.fill('input[type="password"]', passA2);
      await Promise.all([
        page.waitForURL((u) => u.pathname.startsWith('/arii/overview'), { timeout: 15000 }),
        page.click('button[type="submit"]'),
      ]);

      // Point 3: Complete IP01..IP25 in UI Profile Wizard
      await page.goto(`${viteBaseUrl}/arii/profile`, { waitUntil: 'networkidle' });
      const pfForm = (await (await fetch(`${apiBaseUrl}/methodology/profile-form`)).json()) as any;
      const firstLabel = pfForm.steps[0].fields[0].label;
      await page.waitForSelector(`input[aria-label="${firstLabel}"]`, { timeout: 15000 });

      let totalFieldsRendered = 0;
      for (let sIdx = 0; sIdx < pfForm.steps.length; sIdx++) {
        const step = pfForm.steps[sIdx];
        for (const field of step.fields) {
          totalFieldsRendered++;
          if (field.type === 'text') {
            await page.locator(`input[aria-label="${field.label}"]`).fill(field.id === 'IP01' ? instAName : 'NAAC A++');
          } else if (field.type === 'dropdown') {
            const trigger = page.locator(`button[role="combobox"][aria-label="${field.label}"]`);
            await trigger.click();
            if (field.id === 'IP04') {
              await Promise.all([
                page.waitForResponse((r) => r.url().includes('/districts') && r.status() === 200),
                page.locator('[role="option"]:has-text("Karnataka")').click(),
              ]);
            } else if (field.id === 'IP05') {
              await page.locator('[role="option"]:has-text("Bengaluru Urban")').waitFor({ state: 'visible', timeout: 10000 });
              await page.locator('[role="option"]:has-text("Bengaluru Urban")').click();
            } else {
              await page.locator('[role="option"]').first().click();
            }
          } else if (field.type === 'number') {
            await page.locator(`input[aria-label="${field.label}"]`).fill(String(2000 + totalFieldsRendered));
          } else if (field.type === 'single' || field.type === 'band' || field.type === 'scale5') {
            await page.locator(`[aria-label="${field.label}"] button`).first().click();
          } else if (field.type === 'multi') {
            await page.locator(`[role="group"][aria-label="${field.label}"] button`).first().click();
          }
        }
        if (sIdx < pfForm.steps.length - 1) {
          await page.click('button:has-text("Continue")');
          await page.waitForTimeout(120);
        }
      }

      const [putProfRes] = await Promise.all([
        page.waitForResponse((r) => r.request().method() === 'PUT' && r.url().includes('/profile') && r.status() === 200),
        page.click('button:has-text("Continue to ARII Orientation")'),
      ]);
      const profJson = (await putProfRes.json()) as any;
      assert.equal(totalFieldsRendered, 25);
      assert.equal(profJson.completenessScore, 100);

      // Point 4: All 11 Institutional Pulse Signals in Chromium UI
      await page.waitForTimeout(150);
      await page.goto(`${viteBaseUrl}/arii/pulse`, { waitUntil: 'networkidle' });
      for (let i = 0; i < 11; i++) {
        await page
          .locator('[role="radiogroup"] button, button[role="checkbox"]')
          .first()
          .waitFor({ state: 'visible', timeout: 10000 });
        const radioBtns = page.locator('[role="radiogroup"] button');
        const checkboxBtns = page.locator('button[role="checkbox"]');
        if ((await radioBtns.count()) > 0) {
          await radioBtns.first().click();
        } else if ((await checkboxBtns.count()) > 0) {
          await checkboxBtns.first().click();
        }
        const ownerPulse = page.locator('input[placeholder*="Provost"]');
        if ((await ownerPulse.count()) > 0) {
          await ownerPulse.fill('AI Steering Council');
        }
        const saveBtn = page.locator('button:has-text("Save response"), button:has-text("Update response")');
        if ((await saveBtn.count()) > 0 && (await saveBtn.isEnabled())) {
          await Promise.all([
            page.waitForResponse((r) => r.request().method() === 'PUT' && r.url().includes('/responses/') && r.status() === 200),
            saveBtn.click(),
          ]);
        }
        const nextBtn = page.locator('button:has-text("Next signal"), button:has-text("Complete pulse")');
        await nextBtn.waitFor({ state: 'visible', timeout: 10000 });
        await page.waitForFunction(
          () => {
            const btns = Array.from((globalThis as any).document.querySelectorAll('button'));
            const nxt: any = btns.find((b: any) => /Next signal|Complete pulse/i.test(b.textContent || ''));
            return Boolean(nxt && !nxt.disabled);
          },
          { timeout: 10000 },
        );
        await nextBtn.click();
      }
      await page.waitForSelector('text=signals captured', { timeout: 10000 });

      // Point 5: Verify D01 UI flow + D99 404 + complete all 63 baseline questions
      await page.goto(`${viteBaseUrl}/arii/assessment/D99`, { waitUntil: 'networkidle' });
      await page.waitForSelector('h1:has-text("404")', { timeout: 10000 });

      await page.goto(`${viteBaseUrl}/arii/assessment/D01`, { waitUntil: 'networkidle' });
      await page.waitForURL((u) => u.searchParams.has('p'), { timeout: 10000 });
      const activeD01Prompt = new URL(page.url()).searchParams.get('p')!;
      assert.ok(activeD01Prompt && activeD01Prompt.startsWith('D01-'));
      await page.waitForSelector(`[data-prompt-id="${activeD01Prompt}"]`, { timeout: 10000 });
      const d01Radio = page.locator('[role="radiogroup"] button');
      const d01Check = page.locator('button[role="checkbox"]');
      if ((await d01Radio.count()) > 0) {
        await d01Radio.first().click();
      } else if ((await d01Check.count()) > 0) {
        await d01Check.first().click();
      }
      const ownerInput = page.locator('input[placeholder*="Provost"]');
      if ((await ownerInput.count()) > 0) await ownerInput.fill('AI Steering Council');
      await Promise.all([
        page.waitForResponse((r) => r.request().method() === 'PUT' && r.url().includes('/responses/') && r.status() === 200),
        page.locator('button:has-text("Save response"), button:has-text("Update response")').click(),
      ]);
      await page.waitForSelector('[data-testid="response-saved-confirmation"]', { timeout: 10000 });
      assert.equal(new URL(page.url()).searchParams.get('p'), activeD01Prompt);

      // Complete all 63 baseline prompts via API for deterministic full 11-domain coverage
      const headersA = { Authorization: `Bearer ${tokenA}`, 'Content-Type': 'application/json', 'x-engine': 'arii' };
      const allPromptIds: string[] = [];
      for (const dom of ['D01', 'D02', 'D03', 'D04', 'D05', 'D06', 'D07', 'D08', 'D09', 'D10', 'D11']) {
        const nextRes = await fetch(`${apiBaseUrl}/assessments/${asmAId}/domains/${dom}/next`, { headers: headersA });
        assert.equal(nextRes.status, 200);
        const nextJson = (await nextRes.json()) as any;
        for (const h of nextJson.history) {
          allPromptIds.push(h.promptId);
          const pDetail = await (
            await fetch(`${apiBaseUrl}/assessments/${asmAId}/domains/${dom}/prompts/${encodeURIComponent(h.promptId)}`, { headers: headersA })
          ).json() as any;
          const kind = pDetail.prompt?.presentation?.kind;
          const firstOpt = pDetail.prompt?.presentation?.options?.[0]?.value ?? 'established';
          const value =
            kind === 'multi_choice'
              ? [firstOpt]
              : kind === 'scale' || kind === 'number'
                ? 4
                : kind === 'text'
                  ? 'Verified operational practice with steering minutes'
                  : kind === 'matrix'
                    ? {}
                    : firstOpt;
          const putR = await fetch(`${apiBaseUrl}/assessments/${asmAId}/responses/${encodeURIComponent(h.promptId)}`, {
            method: 'PUT',
            headers: headersA,
            body: JSON.stringify({
              state: 'answered',
              value,
              structuredPayload: {
                owner: 'AI Steering Council',
                scopeUnit: 'All faculties',
                referencePeriod: 'AY 2025-26',
                evidenceIds: 'D01-E01',
              },
            }),
          });
          assert.equal(putR.status, 200);
        }
      }
      assert.equal(new Set(allPromptIds).size, 63, `Expected 63 unique baseline prompts, got ${new Set(allPromptIds).size}`);

      // Point 6: All 143 methodology metrics (API + DB) without ECRI/IIRA mix
      const metRes = await fetch(`${apiBaseUrl}/methodology/metrics?productCode=arii`);
      assert.equal(metRes.status, 200);
      const metList = (await metRes.json()) as any;
      const metricsArr = Array.isArray(metList) ? metList : (metList.metrics || []);
      assert.equal(metricsArr.length, 143, `Expected 143 ARII methodology metrics, got ${metricsArr.length}`);

      // Point 7 & 8: All 20 ARII evidence packs + real multipart upload & byte-exact download in UI/API
      await page.goto(`${viteBaseUrl}/arii/evidence`, { waitUntil: 'networkidle' });
      await page.waitForSelector('h2:has-text("Evidence items")', { timeout: 15000 });
      const evView = await (await fetch(`${apiBaseUrl}/assessments/${asmAId}/evidence`, { headers: headersA })).json() as any;
      assert.equal(evView.requests.length, 20);
      assert.equal(evView.evidenceFamilies.length, 16);

      const selRes = await fetch(`${apiBaseUrl}/assessments/${asmAId}/evidence/selections`, {
        method: 'POST',
        headers: headersA,
        body: JSON.stringify({ selectedIds: ['D01-E01', 'D02-E01', 'D03-E01'] }),
      });
      assert.equal(selRes.status, 200);

      uploadedPdfBytes = buildValidPdfBuffer(`QA-Real-Evidence-${hex}`);
      uploadedPdfHash = crypto.createHash('sha256').update(uploadedPdfBytes).digest('hex');

      const fd = new FormData();
      fd.append('file', new Blob([uploadedPdfBytes], { type: 'application/pdf' }), 'QA_AI_Governance_Charter.pdf');
      fd.append('assessmentId', asmAId);
      fd.append('title', 'QA Institutional AI Governance Charter');
      fd.append('kind', 'document');
      fd.append('evidenceType', 'policy');
      fd.append('scope', 'Institution-wide');
      fd.append('periodStart', '2025-01');
      fd.append('periodEnd', '2026-12');
      fd.append('description', 'QA E2E verified evidence artifact');
      fd.append('fulfilsRequestIds', JSON.stringify(['D01-E01', 'D02-E01']));
      fd.append('selectedPackIds', JSON.stringify(['EV01']));

      const upRes = await fetch(`${apiBaseUrl}/assessments/${asmAId}/evidence`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${tokenA}`, 'x-engine': 'arii' },
        body: fd,
      });
      assert.equal(upRes.status, 201);
      const createdEv = (await upRes.json()) as any;
      uploadedEvidenceId = createdEv.id;
      assert.equal(createdEv.fileHash, uploadedPdfHash);
      const dbEv = (await query(`SELECT file_path FROM evidence_items WHERE id = $1`, [uploadedEvidenceId])).rows[0];
      if (dbEv?.file_path) cleanupUploadPaths.push(dbEv.file_path);

      // Submit uploaded evidence & verify byte-exact download
      const subEvRes = await fetch(`${apiBaseUrl}/assessments/${asmAId}/evidence/${uploadedEvidenceId}/submit`, {
        method: 'POST',
        headers: headersA,
      });
      assert.equal(subEvRes.status, 200);

      const dlRes = await fetch(`${apiBaseUrl}/assessments/${asmAId}/evidence/${uploadedEvidenceId}/file`, { headers: headersA });
      assert.equal(dlRes.status, 200);
      const dlBuf = Buffer.from(await dlRes.arrayBuffer());
      assert.equal(Buffer.compare(dlBuf, uploadedPdfBytes), 0);

      assert.deepEqual(hydrationErrors, []);
      assert.deepEqual(consoleErrors, []);
      assert.deepEqual(pageErrors, []);

      auditEvidence.points_3_to_8 = {
        status: 'PASS',
        profileFieldsRendered: totalFieldsRendered,
        profileCompleteness: profJson.completenessScore,
        pulseSignalsCaptured: 11,
        baselinePromptsSaved: new Set(allPromptIds).size,
        methodologyMetricsCount: metricsArr.length,
        evidencePacksCount: evView.requests.length,
        evidenceFamiliesCount: evView.evidenceFamilies.length,
        uploadedFileHash: uploadedPdfHash,
        downloadedBytesMatch: true,
      };
    } finally {
      await context.close();
    }
  });

  it('Points 9-17: submission, assessor login/RBAC, evidence review & M/I/O scoring, 6 safeguard gates, prelim/final scores, baseline approval, lifecycle Q1, P0-9/probes, all 9 PDF & HTML reports', async () => {
    const headersA = { Authorization: `Bearer ${tokenA}`, 'Content-Type': 'application/json', 'x-engine': 'arii' };

    // Point 9: Assessment submission (authority separation verified)
    const tamperRes = await fetch(`${apiBaseUrl}/assessments/${asmAId}`, {
      method: 'PATCH',
      headers: headersA,
      body: JSON.stringify({ status: 'LOCKED' }),
    });
    assert.equal(tamperRes.status, 403);

    const submitRes = await fetch(`${apiBaseUrl}/assessments/${asmAId}/submit`, {
      method: 'POST',
      headers: headersA,
      body: JSON.stringify({}),
    });
    assert.equal(submitRes.status, 200);
    const submitJson = (await submitRes.json()) as any;
    assert.equal(submitJson.awaitingAssessorApproval, true);

    const selfApprove = await fetch(`${apiBaseUrl}/assessor/assessments/${asmAId}/approve`, {
      method: 'POST',
      headers: headersA,
      body: JSON.stringify({}),
    });
    assert.equal(selfApprove.status, 403);

    // Point 10: Assessor login & authorization + zero /notifications 403
    const assessorLoginRes = await fetch(`${apiBaseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: assessorEmail, password: sharedStaffPass, productCode: 'arii' }),
    });
    assert.equal(assessorLoginRes.status, 200);
    assessorToken = ((await assessorLoginRes.json()) as any).token;
    const headersAssessor = { Authorization: `Bearer ${assessorToken}`, 'Content-Type': 'application/json' };

    // Institutional user blocked from assessor API
    const instOnAssessor = await fetch(`${apiBaseUrl}/assessor/queue`, { headers: headersA });
    assert.equal(instOnAssessor.status, 403);

    // Point 11: Evidence review & M/I/O scoring + methodology isolation check
    const assMetricsRes = await fetch(`${apiBaseUrl}/assessor/assessments/${asmAId}/metrics`, { headers: headersAssessor });
    assert.equal(assMetricsRes.status, 200);
    const assMetrics = (await assMetricsRes.json()) as any[];
    assert.ok(Array.isArray(assMetrics));
    assert.equal(assMetrics.length, 143, 'Assessor metrics view must contain exact 143 ARII metrics');

    const evReviewRes = await fetch(`${apiBaseUrl}/evidence/${uploadedEvidenceId}/review`, {
      method: 'POST',
      headers: headersAssessor,
      body: JSON.stringify({
        level: 'E3',
        authenticityStatus: 'verified',
        temporalValidityStatus: 'valid',
        comments: 'Verified senate charter and operating records.',
      }),
    });
    assert.equal(evReviewRes.status, 200);

    const mioRes = await fetch(`${apiBaseUrl}/assessor/assessments/${asmAId}/metrics/D01-I01`, {
      method: 'PATCH',
      headers: headersAssessor,
      body: JSON.stringify({
        maturity: 4,
        implementation: 3,
        outcome: 3,
        applicable: true,
        rationale: 'QA verified M/I/O',
        adjudicationNote: 'QA adjudicator confirmed',
      }),
    });
    assert.equal(mioRes.status, 200);

    // Point 12: All 6 safeguard gates
    const gatesRes = await fetch(`${apiBaseUrl}/arii/assessments/${asmAId}/safeguard-gates`, { headers: headersAssessor });
    assert.equal(gatesRes.status, 200);
    const gatesJson = (await gatesRes.json()) as any;
    assert.equal(gatesJson.gates.length, 6);
    for (const g of gatesJson.gates) {
      const saveGate = await fetch(`${apiBaseUrl}/arii/assessments/${asmAId}/safeguard-gates/${encodeURIComponent(g.gateId)}`, {
        method: 'PUT',
        headers: headersAssessor,
        body: JSON.stringify({
          result: 'PASS',
          disclosureText: `Verified ${g.gateId} compliance`,
        }),
      });
      assert.equal(saveGate.status, 200);
    }

    // Point 13: Preliminary & Final score generation
    const prelimRunRes = await fetch(`${apiBaseUrl}/assessor/assessments/${asmAId}/score-runs`, {
      method: 'POST',
      headers: headersAssessor,
      body: JSON.stringify({ kind: 'preliminary' }),
    });
    assert.ok([200, 201].includes(prelimRunRes.status));

    const finalRunRes = await fetch(`${apiBaseUrl}/assessor/assessments/${asmAId}/score-runs`, {
      method: 'POST',
      headers: headersAssessor,
      body: JSON.stringify({ kind: 'final' }),
    });
    assert.ok([200, 201].includes(finalRunRes.status));
    const finalRunJson = (await finalRunRes.json()) as any;
    scoreRunId = finalRunJson.id || finalRunJson.scoreRun?.id || finalRunJson.run?.id;
    assert.ok(scoreRunId, `Expected scoreRunId from score-runs: ${JSON.stringify(finalRunJson)}`);

    const instPrelimRes = await fetch(`${apiBaseUrl}/assessments/${asmAId}/results/preliminary`, { headers: headersA });
    assert.equal(instPrelimRes.status, 200);

    // Point 14: Baseline approval
    const approveRes = await fetch(`${apiBaseUrl}/assessor/assessments/${asmAId}/approve`, {
      method: 'POST',
      headers: headersAssessor,
      body: JSON.stringify({ scoreRunId, adjudicationSummary: 'QA verified baseline release approval.' }),
    });
    assert.equal(approveRes.status, 200);
    const approveJson = (await approveRes.json()) as any;
    assert.equal(approveJson.approved, true);

    // Point 15: Longitudinal lifecycle and Q1 scheduling
    const cyclesRes = await fetch(`${apiBaseUrl}/arii/cycles?assessmentId=${asmAId}`, { headers: headersA });
    assert.equal(cyclesRes.status, 200);
    const cyclesJson = (await cyclesRes.json()) as any;
    const baseCycle = cyclesJson.cycles.find((c: any) => (c.cycle_type || c.cycleType) === 'BASELINE');
    const q1Cycle = cyclesJson.cycles.find((c: any) => (c.cycle_type || c.cycleType) === 'Q1');
    assert.ok(baseCycle && baseCycle.status === 'COMPLETED');
    assert.ok(q1Cycle && q1Cycle.status === 'SCHEDULED');
    baselineCycleId = baseCycle.id;
    q1CycleId = q1Cycle.id;

    const contRes = await fetch(`${apiBaseUrl}/arii/continuity-report?assessmentId=${asmAId}`, { headers: headersA });
    assert.equal(contRes.status, 200);

    // Point 16: Transformation roadmap P0-9 & Adaptive Probes
    const p09Gen = await fetch(`${apiBaseUrl}/arii/assessments/${asmAId}/p09/generate`, {
      method: 'POST',
      headers: headersAssessor,
      body: JSON.stringify({ scoreRunId, cycleId: baselineCycleId }),
    });
    assert.equal(p09Gen.status, 200);
    const p09Get = await fetch(`${apiBaseUrl}/arii/assessments/${asmAId}/p09`, { headers: headersA });
    assert.equal(p09Get.status, 200);
    const p09Snap = (await p09Get.json()) as any;
    const roadmapItems = p09Snap.roadmapItems || [];
    assert.ok(Array.isArray(roadmapItems) && roadmapItems.length > 0);

    const roadmapUpd = await fetch(`${apiBaseUrl}/arii/assessments/${asmAId}/p09/roadmap/${roadmapItems[0].id}`, {
      method: 'PATCH',
      headers: headersA,
      body: JSON.stringify({ actionStatus: 'IN_PROGRESS', outcomeNotes: 'QA steering milestone initiated' }),
    });
    assert.equal(roadmapUpd.status, 200);

    const probeEval = await fetch(`${apiBaseUrl}/arii/assessments/${asmAId}/adaptive-probes/evaluate`, {
      method: 'POST',
      headers: headersAssessor,
      body: JSON.stringify({ cycleId: q1CycleId }),
    });
    assert.equal(probeEval.status, 200);
    const probeJson = (await probeEval.json()) as any;

    // Point 17: All 9 PDF & 9 HTML reports (+ public institutional profile HTML)
    const reportChecks: Array<{ name: string; pdfBytes: number; htmlBytes: number }> = [];
    for (const type of ['executive', 'diagnostic', 'board', 'dossier', 'roadmap', 'transformation']) {
      const pdfR = await fetch(`${apiBaseUrl}/assessments/${asmAId}/reports/${type}?format=pdf`, { headers: headersA });
      assert.equal(pdfR.status, 200, `PDF report ${type} failed`);
      const pdfBuf = Buffer.from(await pdfR.arrayBuffer());
      assert.equal(pdfBuf.subarray(0, 5).toString('ascii'), '%PDF-');

      const htmlR = await fetch(`${apiBaseUrl}/assessments/${asmAId}/reports/${type}?format=html`, { headers: headersA });
      assert.equal(htmlR.status, 200, `HTML report ${type} failed`);
      const htmlStr = await htmlR.text();
      assert.ok(htmlStr.includes('<html') && htmlStr.length > 500);

      reportChecks.push({ name: type, pdfBytes: pdfBuf.length, htmlBytes: htmlStr.length });
    }
    for (const aud of ['students', 'parents', 'employers']) {
      const pdfR = await fetch(`${apiBaseUrl}/assessments/${asmAId}/audience/${aud}.pdf`, { headers: headersA });
      assert.equal(pdfR.status, 200, `Audience PDF ${aud} failed`);
      const pdfBuf = Buffer.from(await pdfR.arrayBuffer());
      assert.equal(pdfBuf.subarray(0, 5).toString('ascii'), '%PDF-');

      const htmlR = await fetch(`${apiBaseUrl}/assessments/${asmAId}/audience/${aud}.html`, { headers: headersA });
      assert.equal(htmlR.status, 200, `Audience HTML ${aud} failed`);
      const htmlStr = await htmlR.text();
      assert.ok(htmlStr.includes('<html') && htmlStr.length > 500);

      reportChecks.push({ name: `audience:${aud}`, pdfBytes: pdfBuf.length, htmlBytes: htmlStr.length });
    }

    // Explicitly public profile HTML stays accessible without auth, while private reports return 401/403
    const publicProfileRes = await fetch(`${apiBaseUrl}/assessments/${asmAId}/profile/html`);
    assert.equal(publicProfileRes.status, 200);
    const unauthReport = await fetch(`${apiBaseUrl}/assessments/${asmAId}/reports/executive?format=pdf`);
    assert.equal(unauthReport.status, 401);
    const crossReport = await fetch(`${apiBaseUrl}/assessments/${asmAId}/reports/executive?format=pdf`, {
      headers: { Authorization: `Bearer ${tokenB}`, 'x-engine': 'arii' },
    });
    assert.equal(crossReport.status, 403);

    auditEvidence.points_9_to_17 = {
      status: 'PASS',
      assessorMetricsCount: assMetrics.length,
      safeguardGates: gatesJson.gates.length,
      scoreRunId,
      baselineStatus: baseCycle.status,
      q1Status: q1Cycle.status,
      roadmapItemsCount: roadmapItems.length,
      adaptiveProbesCount: Array.isArray(probeJson?.probes) ? probeJson.probes.length : 0,
      reportsVerified: reportChecks.length,
      reportSizes: reportChecks,
    };
  });

  it('Points 18-19: institutional & super-admin dashboards and comprehensive cross-tenant security', async () => {
    const headersB = { Authorization: `Bearer ${tokenB}`, 'Content-Type': 'application/json', 'x-engine': 'arii' };

    // Cross-tenant security across all sensitive institutional endpoints
    const crossEndpoints = [
      { method: 'GET', url: `${apiBaseUrl}/assessments/${asmAId}/profile` },
      { method: 'GET', url: `${apiBaseUrl}/assessments/${asmAId}/screening` },
      { method: 'GET', url: `${apiBaseUrl}/assessments/${asmAId}/evidence` },
      { method: 'GET', url: `${apiBaseUrl}/assessments/${asmAId}/evidence/${uploadedEvidenceId}/file` },
      { method: 'GET', url: `${apiBaseUrl}/assessments/${asmAId}/results/preliminary` },
      { method: 'POST', url: `${apiBaseUrl}/assessments/${asmAId}/submit`, body: '{}' },
      { method: 'GET', url: `${apiBaseUrl}/arii/cycles?assessmentId=${asmAId}` },
      { method: 'GET', url: `${apiBaseUrl}/arii/continuity-report?assessmentId=${asmAId}` },
      { method: 'GET', url: `${apiBaseUrl}/arii/assessments/${asmAId}/adaptive-probes` },
      { method: 'GET', url: `${apiBaseUrl}/arii/assessments/${asmAId}/safeguard-gates` },
      { method: 'GET', url: `${apiBaseUrl}/arii/assessments/${asmAId}/p09` },
    ];
    for (const ep of crossEndpoints) {
      const r = await fetch(ep.url, {
        method: ep.method,
        headers: headersB,
        ...(ep.body ? { body: ep.body } : {}),
      });
      assert.equal(r.status, 403, `Expected 403 cross-tenant rejection for ${ep.method} ${ep.url}, got ${r.status}`);
    }

    // Super admin hardcoded fallback password rejected, real bcrypt password accepted
    for (const badAdminPass of ['123456', 'admin123', 'password']) {
      const r = await fetch(`${apiBaseUrl}/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: superAdminEmail, password: badAdminPass }),
      });
      assert.equal(r.status, 401);
    }
    const adminLoginRes = await fetch(`${apiBaseUrl}/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: superAdminEmail, password: sharedStaffPass }),
    });
    assert.equal(adminLoginRes.status, 200);
    adminToken = ((await adminLoginRes.json()) as any).token;
    const adminTables = await (
      await fetch(`${apiBaseUrl}/admin/tables`, { headers: { Authorization: `Bearer ${adminToken}` } })
    ).json() as any;
    assert.ok(Array.isArray(adminTables.tables) && adminTables.tables.length > 26);

    auditEvidence.points_18_19 = {
      status: 'PASS',
      crossTenantChecksPassed: crossEndpoints.length,
      adminTablesCount: adminTables.tables.length,
    };
  });

  it('Point 20: verifies all frontend routes across Desktop (1440x900) and Mobile (390x844) with zero console, hydration, page, or 5xx errors', async () => {
    const publicRoutes = [
      '/',
      '/login',
      '/arii',
      '/arii/login',
      '/arii/register',
      '/arii/request-access',
      '/arii/forgot-password',
      '/arii/sample',
      '/arii/sample/domains',
      '/arii/sample/methodology',
      '/arii/sample/institution',
      '/arii/sample/assessor',
      '/arii/sample/reports',
    ];
    const instRoutes = [
      '/portfolio',
      '/arii/overview',
      '/arii/profile',
      '/arii/orientation',
      '/arii/pulse',
      '/arii/assessment',
      '/arii/assessment/D01',
      '/arii/assessment/D99',
      '/arii/evidence',
      '/arii/intelligence',
      '/arii/audience-reports',
      '/arii/lifecycle',
      '/arii/transformation',
    ];
    const assessorRoutes = [
      '/assessor',
      `/assessor/${asmAId}`,
      `/assessor/${asmAId}/responses`,
      `/assessor/${asmAId}/evidence`,
      `/assessor/${asmAId}/scoring`,
      `/assessor/${asmAId}/context`,
      `/assessor/${asmAId}/runs`,
    ];

    const routeMatrixResults: Array<{ viewport: string; route: string; status: string; horizontalOverflowPx: number }> = [];

    for (const vp of [
      { label: 'desktop', width: 1440, height: 900 },
      { label: 'mobile', width: 390, height: 844 },
    ]) {
      const consoleErrors: string[] = [];
      const hydrationErrors: string[] = [];
      const pageErrors: string[] = [];
      const apiFailures: string[] = [];

      const attach = (page: Page) => {
        page.on('console', (m) => {
          const t = m.text();
          if (/hydrat|did not match|mismatch|descendant of <a>|validateDOMNesting/i.test(t)) {
            hydrationErrors.push(t);
          }
          if (m.type() === 'error') consoleErrors.push(t);
        });
        page.on('pageerror', (e) => pageErrors.push(String(e)));
        page.on('response', (res) => {
          if (res.status() >= 500 || (res.status() === 403 && res.url().includes('/api/'))) {
            apiFailures.push(`${res.status()} ${res.url()}`);
          }
        });
      };

      const auditRoute = async (page: Page, routePath: string) => {
        const res = await page.goto(`${viteBaseUrl}${routePath}`, { waitUntil: 'networkidle' });
        assert.ok(res && res.status() < 500, `${vp.label} ${routePath} returned ${res?.status()}`);
        await page.waitForTimeout(200);
        const metrics = await page.evaluate(() => {
          const doc = (globalThis as any).document;
          const win = globalThis as any;
          const nestedAnchors = doc.querySelectorAll('a a').length;
          const bodyLen = (doc.body?.innerText || '').trim().length;
          const overflow = Math.max(0, Math.round(doc.documentElement.scrollWidth - win.innerWidth));
          return { nestedAnchors, bodyLen, overflow };
        });
        assert.equal(metrics.nestedAnchors, 0, `${vp.label} ${routePath} had nested anchors`);
        assert.ok(metrics.bodyLen > 20, `${vp.label} ${routePath} rendered empty body`);
        routeMatrixResults.push({
          viewport: vp.label,
          route: routePath,
          status: 'PASS',
          horizontalOverflowPx: metrics.overflow,
        });
      };

      // 1. Public routes
      const pubCtx = await browser!.newContext({ viewport: { width: vp.width, height: vp.height } });
      const pubPage = await pubCtx.newPage();
      attach(pubPage);
      try {
        for (const r of publicRoutes) await auditRoute(pubPage, r);
      } finally {
        await pubCtx.close();
      }

      // 2. Institutional routes
      const instCtx = await browser!.newContext({ viewport: { width: vp.width, height: vp.height } });
      const instPage = await instCtx.newPage();
      attach(instPage);
      try {
        await instPage.goto(`${viteBaseUrl}/arii/login`, { waitUntil: 'networkidle' });
        await instPage.fill('input[type="email"]', emailA);
        await instPage.fill('input[type="password"]', passA2);
        await Promise.all([
          instPage.waitForURL((u) => u.pathname.startsWith('/arii/overview'), { timeout: 15000 }),
          instPage.click('button[type="submit"]'),
        ]);
        for (const r of instRoutes) await auditRoute(instPage, r);
      } finally {
        await instCtx.close();
      }

      // 3. Assessor routes (zero notification 403s)
      const assCtx = await browser!.newContext({ viewport: { width: vp.width, height: vp.height } });
      const assPage = await assCtx.newPage();
      attach(assPage);
      try {
        await assPage.goto(`${viteBaseUrl}/arii/login`, { waitUntil: 'networkidle' });
        await assPage.fill('input[type="email"]', assessorEmail);
        await assPage.fill('input[type="password"]', sharedStaffPass);
        await Promise.all([
          assPage.waitForURL((u) => u.pathname.startsWith('/assessor'), { timeout: 15000 }),
          assPage.click('button[type="submit"]'),
        ]);
        for (const r of assessorRoutes) await auditRoute(assPage, r);
      } finally {
        await assCtx.close();
      }

      // 4. Super Admin route
      const admCtx = await browser!.newContext({ viewport: { width: vp.width, height: vp.height } });
      const admPage = await admCtx.newPage();
      attach(admPage);
      try {
        await admPage.goto(`${viteBaseUrl}/admin`, { waitUntil: 'networkidle' });
        await admPage.fill('input[type="email"]', superAdminEmail);
        await admPage.fill('input[type="password"]', sharedStaffPass);
        await Promise.all([
          admPage.waitForResponse((r) => r.url().includes('/api/v1/admin/tables') && r.status() === 200),
          admPage.click('button[type="submit"]'),
        ]);
        await admPage.waitForTimeout(200);
        const admText = (await admPage.textContent('body')) || '';
        assert.equal(/all 26 authoritative/i.test(admText), false);
        routeMatrixResults.push({ viewport: vp.label, route: '/admin', status: 'PASS', horizontalOverflowPx: 0 });
      } finally {
        await admCtx.close();
      }

      assert.deepEqual(hydrationErrors, [], `${vp.label} hydration errors: ${JSON.stringify(hydrationErrors)}`);
      assert.deepEqual(consoleErrors, [], `${vp.label} console errors: ${JSON.stringify(consoleErrors)}`);
      assert.deepEqual(pageErrors, [], `${vp.label} page errors: ${JSON.stringify(pageErrors)}`);
      assert.deepEqual(apiFailures, [], `${vp.label} API 403/500 failures: ${JSON.stringify(apiFailures)}`);
    }

    auditEvidence.point_20 = {
      status: 'PASS',
      totalRouteChecks: routeMatrixResults.length,
      desktopRoutes: routeMatrixResults.filter((r) => r.viewport === 'desktop').length,
      mobileRoutes: routeMatrixResults.filter((r) => r.viewport === 'mobile').length,
      overflowRoutes: routeMatrixResults.filter((r) => r.horizontalOverflowPx > 2),
    };
  });
});
