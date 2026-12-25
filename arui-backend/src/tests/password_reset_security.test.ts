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
const createdInstIds: string[] = [];
const createdEmails: string[] = [];

async function postJson(path: string, body: unknown) {
  const res = await fetch(`${baseUrl}${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  let json: any = null;
  try {
    json = JSON.parse(text);
  } catch {
    json = { raw: text };
  }
  return { status: res.status, body: json, rawText: text };
}

async function createTestUser(tag: string, password: string) {
  const suffix = `${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
  const email = `reset.sec.${tag}.${suffix}@testuni.edu`;
  const instName = `Reset Security Test ${tag} ${suffix}`;
  const res = await postJson('/api/v1/auth/register', {
    institutionName: instName,
    name: `Dr. ${tag}`,
    email,
    password,
    productCode: 'arii',
  });
  assert.equal(res.status, 201, `Failed registering test user ${email}: ${JSON.stringify(res.body)}`);
  if (res.body?.institution?.id) createdInstIds.push(res.body.institution.id);
  createdEmails.push(email);
  return { email, password, userId: res.body.user.id as string, instId: res.body.institution.id as string };
}

describe('Password Reset Authentication Security', () => {
  before(async () => {
    await migrate();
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
      await query(`DELETE FROM password_resets WHERE LOWER(email) = ANY($1::text[])`, [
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

  it('1. Negative tests: missing, empty, whitespace, fake, cross-user, SQLi, expired, and reused reset tokens are rejected with 400/401', async () => {
  const userA = await createTestUser('negA', 'InitialPass#111');
  const userB = await createTestUser('negB', 'InitialPass#222');

  // Generate a valid token for userB to verify cross-user token mismatch rejection
  const prevEnv = process.env.NODE_ENV;
  process.env.NODE_ENV = 'development';
  const forgotB = await postJson('/api/v1/auth/forgot-password', { email: userB.email, productCode: 'arii' });
  assert.equal(forgotB.status, 200);
  const tokenB = forgotB.body.resetToken as string;
  assert.ok(tokenB && tokenB.length >= 64, 'Expected CSPRNG hex reset token in dev mode');

  // Missing / empty / whitespace / non-string tokens -> HTTP 400
  const missingPayloads = [
    { email: userA.email, newPassword: 'HijackedPassword#1' },
    { email: userA.email, token: null, newPassword: 'HijackedPassword#1' },
    { email: userA.email, token: '', newPassword: 'HijackedPassword#1' },
    { email: userA.email, token: '    ', newPassword: 'HijackedPassword#1' },
    { email: userA.email, token: 123456, newPassword: 'HijackedPassword#1' },
    { email: userA.email, token: { $ne: null }, newPassword: 'HijackedPassword#1' },
  ];
  for (const payload of missingPayloads) {
    const r = await postJson('/api/v1/auth/reset-password', payload);
    assert.ok([400, 401].includes(r.status), `Expected 400/401 for missing/malformed token, got ${r.status}`);
    assert.equal(r.body.error, 'TOKEN_REQUIRED');
  }

  // Fake / forged / SQLi / cross-user / unknown-email tokens -> HTTP 401
  const invalidPayloads = [
    { email: userA.email, token: 'forged-token-not-in-db', newPassword: 'HijackedPassword#2' },
    { email: userA.email, token: "' OR 1=1 --", newPassword: 'HijackedPassword#2' },
    { email: userA.email, token: tokenB, newPassword: 'HijackedPassword#2' },
    { email: `nonexistent.${Date.now()}@no-such-domain.edu`, token: 'forged-token', newPassword: 'HijackedPassword#2' },
  ];
  for (const payload of invalidPayloads) {
    const r = await postJson('/api/v1/auth/reset-password', payload);
    assert.ok([400, 401].includes(r.status), `Expected 400/401 for invalid token, got ${r.status}`);
    assert.equal(r.body.error, 'INVALID_TOKEN');
  }

  // Expired token -> HTTP 400 TOKEN_EXPIRED
  const expiredToken = crypto.randomBytes(32).toString('hex');
  await query(
    `INSERT INTO password_resets (email, token, product_code, used, expires_at)
     VALUES ($1, $2, 'arii', false, NOW() - INTERVAL '5 minutes')`,
    [userA.email, expiredToken]
  );
  const rExpired = await postJson('/api/v1/auth/reset-password', {
    email: userA.email,
    token: expiredToken,
    newPassword: 'ExpiredAttempt#1',
  });
  assert.equal(rExpired.status, 400);
  assert.equal(rExpired.body.error, 'TOKEN_EXPIRED');

  // Previously used token -> HTTP 400 TOKEN_ALREADY_USED
  const usedToken = crypto.randomBytes(32).toString('hex');
  await query(
    `INSERT INTO password_resets (email, token, product_code, used, expires_at)
     VALUES ($1, $2, 'arii', true, NOW() + INTERVAL '1 hour')`,
    [userA.email, usedToken]
  );
  const rUsed = await postJson('/api/v1/auth/reset-password', {
    email: userA.email,
    token: usedToken,
    newPassword: 'UsedAttempt#1',
  });
  assert.equal(rUsed.status, 400);
  assert.equal(rUsed.body.error, 'TOKEN_ALREADY_USED');

  // Confirm userA's password is completely unchanged and original login still succeeds
  const loginA = await postJson('/api/v1/auth/login', {
    email: userA.email,
    password: userA.password,
    productCode: 'arii',
  });
  assert.equal(loginA.status, 200, 'Original user password must remain intact after negative attacks');
  process.env.NODE_ENV = prevEnv;
});

  it('2. Production mode NEVER exposes resetToken or resetUrl while still storing valid token for recovery', async () => {
  const user = await createTestUser('prod', 'ProdSecret#123');
  const prevEnv = process.env.NODE_ENV;
  process.env.NODE_ENV = 'production';
  process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-production-jwt-secret-min-32-chars';

  try {
    const forgotExisting = await postJson('/api/v1/auth/forgot-password', {
      email: user.email,
      productCode: 'arii',
    });
    assert.equal(forgotExisting.status, 200);
    assert.equal(forgotExisting.body.success, true);
    assert.equal('resetToken' in forgotExisting.body, false, 'Production API must NOT include resetToken');
    assert.equal('resetUrl' in forgotExisting.body, false, 'Production API must NOT include resetUrl');

    const forgotUnknown = await postJson('/api/v1/auth/forgot-password', {
      email: `unknown.${Date.now()}@no-org.edu`,
      productCode: 'arii',
    });
    assert.equal(forgotUnknown.status, 200);
    assert.equal('resetToken' in forgotUnknown.body, false);
    assert.equal('resetUrl' in forgotUnknown.body, false);

    // Fetch DB token (simulating link delivered via email) and verify legitimate recovery succeeds
    const dbTokRes = await query(
      `SELECT token, used FROM password_resets WHERE LOWER(email) = $1 ORDER BY created_at DESC LIMIT 1`,
      [user.email.toLowerCase()]
    );
    assert.equal(dbTokRes.rowCount, 1);
    const deliveredToken = dbTokRes.rows[0].token as string;
    assert.ok(!forgotExisting.rawText.includes(deliveredToken), 'Token must never appear in HTTP response body');

    const resetOk = await postJson('/api/v1/auth/reset-password', {
      email: user.email,
      token: deliveredToken,
      newPassword: 'ProdRecovered#456',
    });
    assert.equal(resetOk.status, 200);
    assert.equal(resetOk.body.success, true);

    // Token marked used and replay fails
    const postDbTok = await query(`SELECT used FROM password_resets WHERE token = $1`, [deliveredToken]);
    assert.equal(postDbTok.rows[0].used, true);

    const replay = await postJson('/api/v1/auth/reset-password', {
      email: user.email,
      token: deliveredToken,
      newPassword: 'ProdReplay#789',
    });
    assert.equal(replay.status, 400);
    assert.equal(replay.body.error, 'TOKEN_ALREADY_USED');

    // Old password rejected, new password authenticates cleanly
    const oldLogin = await postJson('/api/v1/auth/login', {
      email: user.email,
      password: user.password,
      productCode: 'arii',
    });
    assert.equal(oldLogin.status, 401);

    const newLogin = await postJson('/api/v1/auth/login', {
      email: user.email,
      password: 'ProdRecovered#456',
      productCode: 'arii',
    });
    assert.equal(newLogin.status, 200);
    assert.ok(newLogin.body.token);
  } finally {
    process.env.NODE_ENV = prevEnv;
  }
  });

  it('3. Atomicity, race condition prevention, and invalidation of sibling unused tokens', async () => {
  const user = await createTestUser('race', 'RaceInitial#111');
  const prevEnv = process.env.NODE_ENV;
  process.env.NODE_ENV = 'development';

  try {
    // Issue two valid reset tokens (older token1 and newer token2)
    const f1 = await postJson('/api/v1/auth/forgot-password', { email: user.email, productCode: 'arii' });
    const f2 = await postJson('/api/v1/auth/forgot-password', { email: user.email, productCode: 'arii' });
    const token1 = f1.body.resetToken as string;
    const token2 = f2.body.resetToken as string;
    assert.notEqual(token1, token2);

    // Invalid short password must NOT consume token2
    const shortTry = await postJson('/api/v1/auth/reset-password', {
      email: user.email,
      token: token2,
      newPassword: '123',
    });
    assert.equal(shortTry.status, 400);
    assert.equal(shortTry.body.error, 'PASSWORD_TOO_SHORT');
    const tokAfterShort = await query(`SELECT used FROM password_resets WHERE token = $1`, [token2]);
    assert.equal(tokAfterShort.rows[0].used, false, 'Failed password validation must leave token unconsumed');

    // Race 10 simultaneous reset requests against token2 with distinct candidate passwords
    const candidates = Array.from({ length: 10 }, (_, idx) => `ConcurrentWinner#${idx}-Secret`);
    const raceResponses = await Promise.all(
      candidates.map((pw) =>
        postJson('/api/v1/auth/reset-password', {
          email: user.email,
          token: token2,
          newPassword: pw,
        })
      )
    );

    const winners = raceResponses
      .map((r, idx) => ({ r, pw: candidates[idx] }))
      .filter((x) => x.r.status === 200);
    const losers = raceResponses.filter((r) => r.status !== 200);

    assert.equal(winners.length, 1, `Expected strictly 1 winner under concurrency, got ${winners.length}`);
    assert.equal(losers.length, 9);
    for (const l of losers) {
      assert.equal(l.status, 400);
      assert.equal(l.body.error, 'TOKEN_ALREADY_USED');
    }

    // Stored hash must match ONLY the single winning request's password
    const uRow = await query(`SELECT password_hash FROM users WHERE LOWER(email) = $1`, [user.email.toLowerCase()]);
    assert.equal(await bcrypt.compare(winners[0].pw, uRow.rows[0].password_hash), true);
    for (const c of candidates) {
      if (c !== winners[0].pw) {
        assert.equal(await bcrypt.compare(c, uRow.rows[0].password_hash), false);
      }
    }

    // Older sibling token1 must also have been invalidated atomically when token2 succeeded
    const useSibling = await postJson('/api/v1/auth/reset-password', {
      email: user.email,
      token: token1,
      newPassword: 'SiblingTokenBypass#999',
    });
    assert.equal(useSibling.status, 400);
    assert.equal(useSibling.body.error, 'TOKEN_ALREADY_USED');
  } finally {
    process.env.NODE_ENV = prevEnv;
  }
  });
});
