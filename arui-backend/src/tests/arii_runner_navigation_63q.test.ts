import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import net from 'node:net';
import crypto from 'node:crypto';
import path from 'node:path';
import { spawn, type ChildProcess } from 'node:child_process';
import bcrypt from 'bcryptjs';
import { chromium, type Browser, type Page } from 'playwright';
import app from '../server.js';
import { migrate } from '../db/migrate.js';
import { seed } from '../db/seed.js';
import { pool, query } from '../db/index.js';

const DOMAINS = ['D01', 'D02', 'D03', 'D04', 'D05', 'D06', 'D07', 'D08', 'D09', 'D10', 'D11'] as const;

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

async function answerAndSaveCurrentPrompt(
  page: Page,
  options?: { useNotSure?: boolean; ownerText?: string }
): Promise<string> {
  const currentUrl = new URL(page.url());
  const promptIdBeforeSave = currentUrl.searchParams.get('p');
  assert.ok(promptIdBeforeSave, `Expected ?p=<promptId> in URL before save, got ${page.url()}`);

  if (options?.useNotSure) {
    const notSureBtn = page.locator('button:has-text("Not sure / need to check")');
    await Promise.all([
      page.waitForResponse((r) => r.request().method() === 'PUT' && r.url().includes('/responses/') && r.status() === 200),
      notSureBtn.click(),
    ]);
  } else {
    const radioBtns = page.locator('[role="radiogroup"] button');
    const checkboxBtns = page.locator('button[role="checkbox"]');
    if ((await radioBtns.count()) > 0) {
      await radioBtns.first().click();
    } else if ((await checkboxBtns.count()) > 0) {
      await checkboxBtns.first().click();
    }

    const ownerInput = page.locator('input[placeholder*="Provost"]');
    if ((await ownerInput.count()) > 0) {
      await ownerInput.fill(options?.ownerText || 'AI Governance Council');
    }

    const saveBtn = page.locator('button:has-text("Save response"), button:has-text("Update response")');
    if ((await saveBtn.count()) > 0 && (await saveBtn.isEnabled())) {
      await Promise.all([
        page.waitForResponse((r) => r.request().method() === 'PUT' && r.url().includes('/responses/') && r.status() === 200),
        saveBtn.click(),
      ]);
    }
  }

  // Must show clear "Response Saved" confirmation and keep the SAME promptId in URL
  const confirmBanner = page.locator('[data-testid="response-saved-confirmation"]');
  await confirmBanner.waitFor({ state: 'visible', timeout: 10000 });
  const confirmText = await confirmBanner.innerText();
  assert.match(confirmText, /Response Saved/i);

  // Brief settle tick to verify no automatic redirect fires after invalidation/refetch
  await page.waitForTimeout(120);
  const urlAfterSave = new URL(page.url());
  assert.equal(
    urlAfterSave.searchParams.get('p'),
    promptIdBeforeSave,
    `Must stay on prompt ${promptIdBeforeSave} after save instead of jumping to ${urlAfterSave.toString()}`
  );

  // Continue button must remain enabled after saving
  const continueBtn = page.locator('button:has-text("Continue")');
  await continueBtn.waitFor({ state: 'visible', timeout: 5000 });
  assert.equal(await continueBtn.isEnabled(), true, `Continue must be enabled on ${promptIdBeforeSave}`);

  return promptIdBeforeSave;
}

describe('ARII Domain Assessment Runner Navigation & 63Q Persistence', () => {
  let apiServer: http.Server;
  let apiPort = 0;
  let viteProc: ChildProcess | null = null;
  let viteBaseUrl = '';
  let browser: Browser | null = null;

  let instId = '';
  let asmId = '';
  let userEmail = '';
  const userPass = 'RunnerNav#2026!';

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
        [`Runner Nav University ${hex}`, `runner-nav-${hex}`]
      )
    ).rows[0].id;

    await query(
      `INSERT INTO engine_entitlements (institution_id, product_code, status, cycle, activated_at)
       VALUES ($1, 'arui', 'ACTIVE', '2026-2027', NOW())`,
      [instId]
    );

    userEmail = `runner.nav.${hex}@test.edu`;
    const hash = await bcrypt.hash(userPass, 6);
    await query(
      `INSERT INTO users (institution_id, email, password_hash, name, role)
       VALUES ($1, $2, $3, 'Runner Test Lead', 'INSTITUTION_ADMIN')`,
      [instId, userEmail, hash]
    );

    asmId = (
      await query(
        `INSERT INTO assessments (product_code, institution_id, methodology_version_id, title, status, stage, current_domain)
         VALUES ('arui', $1, $2, 'ARII 63Q Runner Test', 'DRAFT', 'assessment', 'D01') RETURNING id`,
        [instId, verId]
      )
    ).rows[0].id;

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
    await waitForHttpReady(`${viteBaseUrl}/arii/login`);
    browser = await chromium.launch({ headless: true });
  });

  after(async () => {
    if (browser) await browser.close().catch(() => {});
    if (viteProc && !viteProc.killed) viteProc.kill('SIGTERM');
    if (apiServer) await new Promise<void>((resolve) => apiServer.close(() => resolve()));
    if (userEmail) {
      await query(`DELETE FROM users WHERE LOWER(email) = $1`, [userEmail.toLowerCase()]).catch(() => {});
    }
    if (instId) {
      await query(`DELETE FROM assessment_responses WHERE assessment_id = $1`, [asmId]).catch(() => {});
      await query(`DELETE FROM assessments WHERE institution_id = $1`, [instId]).catch(() => {});
      await query(`DELETE FROM engine_entitlements WHERE institution_id = $1`, [instId]).catch(() => {});
      await query(`DELETE FROM institutions WHERE id = $1`, [instId]).catch(() => {});
    }
    await pool.end().catch(() => {});
  });

  it('preserves active question after save, supports refresh & browser back, and completes all 63 ARII questions explicitly', async () => {
    const context = await browser!.newContext();
    const page = await context.newPage();

    try {
      // Login as institutional admin
      await page.goto(`${viteBaseUrl}/arii/login`, { waitUntil: 'networkidle' });
      await page.fill('input[type="email"]', userEmail);
      await page.fill('input[type="password"]', userPass);
      await Promise.all([
        page.waitForURL('**/arii/overview**', { timeout: 15000 }),
        page.click('button[type="submit"]'),
      ]);

      // Open D01 directly: initial URL must sync to ?p=<D01_Q1>
      await page.goto(`${viteBaseUrl}/arii/assessment/D01`, { waitUntil: 'networkidle' });
      await page.waitForURL((u) => u.searchParams.has('p'), { timeout: 10000 });
      const q1Id = new URL(page.url()).searchParams.get('p')!;
      assert.ok(q1Id, 'Initial prompt ID must be synced into URL search ?p=');
      await page.locator(`[data-prompt-id="${q1Id}"]`).waitFor({ state: 'visible', timeout: 10000 });

      // Continue must be disabled before answering Q1
      const continueBtn = page.locator('button:has-text("Continue")');
      assert.equal(await continueBtn.isEnabled(), false, 'Continue must be disabled before saving Q1');

      // 1. Save Q1 -> must stay on Q1, show Response Saved, enable Continue
      await answerAndSaveCurrentPrompt(page, { ownerText: 'IQAC Council Q1' });

      // 2. Refresh page on Q1 -> must remain on ?p=<q1Id> with persisted state & Continue enabled
      await page.reload({ waitUntil: 'networkidle' });
      assert.equal(new URL(page.url()).searchParams.get('p'), q1Id, 'Refresh must keep ?p=<q1Id>');
      await page.locator(`[data-prompt-id="${q1Id}"]`).waitFor({ state: 'visible', timeout: 10000 });
      await page.locator('[data-testid="response-saved-confirmation"]').waitFor({ state: 'visible' });
      assert.equal(await continueBtn.isEnabled(), true, 'Continue must remain enabled after refresh');
      const persistedOwner = await page.locator('input[placeholder*="Provost"]').inputValue();
      assert.equal(persistedOwner, 'IQAC Council Q1');

      // 3. Explicit click on Continue -> moves to Q2
      await Promise.all([
        page.waitForURL(
          (u) => {
            const pVal = u.searchParams.get('p');
            return Boolean(pVal && pVal !== q1Id);
          },
          { timeout: 10000 }
        ),
        continueBtn.click(),
      ]);
      const q2Id = new URL(page.url()).searchParams.get('p')!;
      assert.notEqual(q2Id, q1Id);
      await page.locator(`[data-prompt-id="${q2Id}"]`).waitFor({ state: 'visible', timeout: 10000 });
      assert.equal(await continueBtn.isEnabled(), false, 'Unanswered Q2 should start with Continue disabled');

      // Save Q2 -> stays on Q2
      await answerAndSaveCurrentPrompt(page, { ownerText: 'Academic Senate Q2' });

      // Click Continue -> moves to Q3
      await Promise.all([
        page.waitForURL((u) => {
          const pVal = u.searchParams.get('p');
          return Boolean(pVal && pVal !== q2Id);
        }, { timeout: 10000 }),
        continueBtn.click(),
      ]);
      const q3Id = new URL(page.url()).searchParams.get('p')!;
      assert.notEqual(q3Id, q2Id);
      await page.locator(`[data-prompt-id="${q3Id}"]`).waitFor({ state: 'visible', timeout: 10000 });

      // 4. Browser Back button -> must return cleanly to ?p=<q2Id> with Continue enabled
      await Promise.all([
        page.waitForURL((u) => u.searchParams.get('p') === q2Id, { timeout: 10000 }),
        page.goBack({ waitUntil: 'networkidle' }),
      ]);
      await page.locator(`[data-prompt-id="${q2Id}"]`).waitFor({ state: 'visible', timeout: 10000 });
      assert.equal(await continueBtn.isEnabled(), true, 'Continue must be enabled after browser back to Q2');

      // 5. Runner Previous button -> moves to ?p=<q1Id>
      await Promise.all([
        page.waitForURL((u) => u.searchParams.get('p') === q1Id, { timeout: 10000 }),
        page.locator('button:has-text("Previous")').click(),
      ]);
      await page.locator(`[data-prompt-id="${q1Id}"]`).waitFor({ state: 'visible', timeout: 10000 });

      // 6. Explicit Continue from answered Q1 -> steps sequentially through Q2 -> Q3 (does NOT skip Q2)
      await Promise.all([
        page.waitForURL((u) => u.searchParams.get('p') === q2Id, { timeout: 10000 }),
        continueBtn.click(),
      ]);
      await page.locator(`[data-prompt-id="${q2Id}"]`).waitFor({ state: 'visible', timeout: 10000 });
      await Promise.all([
        page.waitForURL((u) => u.searchParams.get('p') === q3Id, { timeout: 10000 }),
        continueBtn.click(),
      ]);
      await page.locator(`[data-prompt-id="${q3Id}"]`).waitFor({ state: 'visible', timeout: 10000 });

      // Update Q1/Q2 later check already done; now walk ALL remaining questions across D01..D11!
      const seenByDomain: Record<string, string[]> = { D01: [q1Id, q2Id] };
      let totalCompletedPrompts = 2; // Q1 & Q2 already saved

      for (let dIdx = 0; dIdx < DOMAINS.length; dIdx++) {
        const domain = DOMAINS[dIdx]!;
        if (dIdx > 0) {
          seenByDomain[domain] = [];
          await page.goto(`${viteBaseUrl}/arii/assessment/${domain}`, { waitUntil: 'networkidle' });
          await page.waitForURL((u) => u.searchParams.has('p'), { timeout: 10000 });
        }

        while (true) {
          const url = new URL(page.url());
          if (url.searchParams.get('complete') === 'true' || url.searchParams.get('complete') === '1') {
            break;
          }
          const activeP = url.searchParams.get('p')!;
          assert.ok(activeP, `Missing prompt ID on ${domain} at ${page.url()}`);
          await page.locator(`[data-prompt-id="${activeP}"]`).waitFor({ state: 'visible', timeout: 10000 });

          // Test Not Sure save state on D08 first question too
          const savedP = await answerAndSaveCurrentPrompt(page, {
            useNotSure: domain === 'D08' && seenByDomain[domain]!.length === 0,
          });
          if (!seenByDomain[domain]!.includes(savedP)) {
            seenByDomain[domain]!.push(savedP);
            totalCompletedPrompts++;
          }

          await Promise.all([
            page.waitForURL(
              (u) =>
                u.searchParams.get('complete') === 'true' ||
                u.searchParams.get('complete') === '1' ||
                u.searchParams.get('p') !== savedP,
              { timeout: 10000 }
            ),
            continueBtn.click(),
          ]);
        }

        // Verify explicit completion screen reached
        await page.waitForSelector('h1:has-text("Domain Evaluation Complete")', { timeout: 10000 });

        // Test Refresh & Browser Back on D01 completion screen
        if (domain === 'D01') {
          await page.reload({ waitUntil: 'networkidle' });
          await page.waitForSelector('h1:has-text("Domain Evaluation Complete")', { timeout: 10000 });

          await page.goBack({ waitUntil: 'networkidle' });
          const backP = new URL(page.url()).searchParams.get('p');
          assert.equal(backP, seenByDomain.D01[seenByDomain.D01.length - 1], 'Back from complete=1 must return to last prompt');
          await page.locator('button:has-text("Continue")').click();
          await page.waitForSelector('h1:has-text("Domain Evaluation Complete")', { timeout: 10000 });
        }
      }

      assert.equal(totalCompletedPrompts, 63, `Expected all 63 questions completed, got ${totalCompletedPrompts}`);

      const dbRes = await query(
        `SELECT COUNT(*)::int AS cnt FROM assessment_responses WHERE assessment_id = $1 AND state IN ('answered', 'not_sure')`,
        [asmId]
      );
      assert.equal(dbRes.rows[0].cnt, 63, 'All 63 question responses must be persisted in PostgreSQL');
    } finally {
      await context.close();
    }
  });
});
