import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import crypto from 'node:crypto';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import bcrypt from 'bcryptjs';
import app from '../server.js';
import { migrate } from '../db/migrate.js';
import { seed } from '../db/seed.js';
import { pool, query } from '../db/index.js';
import * as backendValidation from '../modules/auth/validation.js';

let server: http.Server;
let baseUrl = '';
const createdInstIds: string[] = [];
const createdEmails: string[] = [];

async function postJson(path: string, body: unknown) {
  const res = await fetch(`${baseUrl}${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const json: any = await res.json().catch(() => ({}));
  return { status: res.status, body: json };
}

function uniqueEmail(tag: string) {
  return `reg.val.${tag}.${Date.now()}.${crypto.randomBytes(3).toString('hex')}@testuni.edu`;
}

describe('Registration Validation & Frontend/Backend Consistency', () => {
  before(async () => {
    await migrate();
    await seed();
    await new Promise<void>((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const addr = server.address() as { port: number };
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
      await query(`DELETE FROM users WHERE LOWER(email) = ANY($1::text[])`, [
        createdEmails.map((e) => e.toLowerCase()),
      ]).catch(() => {});
    }
    if (createdInstIds.length > 0) {
      await query(`DELETE FROM assessments WHERE institution_id = ANY($1::uuid[])`, [
        createdInstIds,
      ]).catch(() => {});
      await query(`DELETE FROM engine_entitlements WHERE institution_id = ANY($1::uuid[])`, [
        createdInstIds,
      ]).catch(() => {});
      await query(`DELETE FROM institutions WHERE id = ANY($1::uuid[])`, [
        createdInstIds,
      ]).catch(() => {});
    }
    if (server) {
      await new Promise<void>((resolve) => server.close(() => resolve()));
    }
    await pool.end();
  });

  it('rejects empty, whitespace, missing, and non-string registration inputs with HTTP 400', async () => {
    const validEmail = uniqueEmail('empty');
    const invalidPayloads = [
      {},
      { institutionName: '', name: '', email: '', password: '' },
      { institutionName: '   ', name: '   ', email: '   ', password: '        ' },
      { name: 'Dr. Jane Smith', email: validEmail, password: 'StrongPass#2026' },
      { institutionName: 'Apex Test University', email: validEmail, password: 'StrongPass#2026' },
      { institutionName: 'Apex Test University', name: 'Dr. Jane Smith', password: 'StrongPass#2026' },
      { institutionName: 'Apex Test University', name: 'Dr. Jane Smith', email: validEmail },
      {
        institutionName: 12345,
        name: ['Dr. Jane'],
        email: { $ne: null },
        password: true,
      },
    ];

    for (const payload of invalidPayloads) {
      const r = await postJson('/api/v1/auth/register', payload);
      assert.equal(r.status, 400, `Expected 400 for payload ${JSON.stringify(payload)}, got ${r.status}`);
      assert.ok(r.body?.error, 'Expected error code on 400 response');
      assert.ok(r.body?.message, 'Expected error message on 400 response');
    }

    const dbCheck = await query(`SELECT id FROM users WHERE LOWER(email) = $1`, [validEmail]);
    assert.equal(dbCheck.rowCount, 0, 'Failed validation must never insert user records');
  });

  it('rejects invalid institutional names, user names, and malformed emails with HTTP 400 without creating orphan rows', async () => {
    const badNames = ['A', '12345', '---', '!@#$%', '<script>Uni</script>'];
    for (const instName of badNames) {
      const email = uniqueEmail('badinst');
      const r = await postJson('/api/v1/auth/register', {
        institutionName: instName,
        name: 'Dr. Valid Name',
        email,
        password: 'ValidPass#2026',
        productCode: 'arii',
      });
      assert.equal(r.status, 400, `Expected 400 for bad institutionName '${instName}', got ${r.status}`);
      assert.equal(r.body.error, 'INVALID_INSTITUTION_NAME');
    }

    for (const personName of ['X', '98765', '...', '<b>Admin</b>']) {
      const email = uniqueEmail('baduser');
      const r = await postJson('/api/v1/auth/register', {
        institutionName: 'Valid Test University',
        name: personName,
        email,
        password: 'ValidPass#2026',
        productCode: 'arii',
      });
      assert.equal(r.status, 400, `Expected 400 for bad user name '${personName}', got ${r.status}`);
      assert.equal(r.body.error, 'INVALID_USER_NAME');
    }

    const malformedEmails = [
      'not-an-email',
      '@missinglocal.edu',
      'missingdomain@',
      'user@localhost',
      'user@.domain.edu',
      'user@domain..edu',
      'user@domain.',
      'user name@domain.edu',
      'user..name@domain.edu',
      'user@@domain.edu',
      'user@domain.c',
    ];

    const orphanTag = `OrphanCheck-${Date.now()}`;
    for (const badEmail of malformedEmails) {
      const r = await postJson('/api/v1/auth/register', {
        institutionName: orphanTag,
        name: 'Dr. Valid User',
        email: badEmail,
        password: 'ValidPass#2026',
        productCode: 'arii',
      });
      assert.equal(r.status, 400, `Expected 400 for malformed email '${badEmail}', got ${r.status}`);
      assert.equal(r.body.error, 'INVALID_EMAIL');
    }

    const orphanInsts = await query(`SELECT id FROM institutions WHERE name = $1`, [orphanTag]);
    assert.equal(orphanInsts.rowCount, 0, 'Malformed emails must never leave orphan institutions');
  });

  it('enforces minimum 8-char password length and complexity consistently across /register and /reset-password', async () => {
    const shortPasswords = ['1', '123456', 'Ab1!xyz']; // 7 chars boundary must fail
    for (const pw of shortPasswords) {
      const r = await postJson('/api/v1/auth/register', {
        institutionName: 'Password Length Test University',
        name: 'Dr. Password Tester',
        email: uniqueEmail('shortpw'),
        password: pw,
        productCode: 'arii',
      });
      assert.equal(r.status, 400, `Expected 400 for short password '${pw}', got ${r.status}`);
      assert.equal(r.body.error, 'PASSWORD_TOO_SHORT');
    }

    const weakPasswords = [
      '12345678',
      'abcdefgh',
      'ABCDEFGH',
      'password123',
      'Password123', // missing special character
      'Password!', // missing digit
      'PASSWORD1!', // missing lowercase
      '12345678!', // missing letters
    ];
    for (const pw of weakPasswords) {
      const r = await postJson('/api/v1/auth/register', {
        institutionName: 'Weak Password Test University',
        name: 'Dr. Weak Tester',
        email: uniqueEmail('weakpw'),
        password: pw,
        productCode: 'arii',
      });
      assert.equal(r.status, 400, `Expected 400 for weak password '${pw}', got ${r.status}`);
      assert.equal(r.body.error, 'WEAK_PASSWORD');
    }

    for (const spacedPw of ['Valid Pass1!', ' ValidPass1!', 'ValidPass1! ']) {
      const r = await postJson('/api/v1/auth/register', {
        institutionName: 'Space Password Test University',
        name: 'Dr. Space Tester',
        email: uniqueEmail('spacepw'),
        password: spacedPw,
        productCode: 'arii',
      });
      assert.equal(r.status, 400);
      assert.equal(r.body.error, 'INVALID_PASSWORD_FORMAT');
    }

    // Verify /reset-password applies the identical 8-char & complexity rules consistently
    const userEmail = uniqueEmail('consistency');
    createdEmails.push(userEmail);
    const reg = await postJson('/api/v1/auth/register', {
      institutionName: 'Reset Consistency University',
      name: 'Dr. Consistency Lead',
      email: userEmail,
      password: 'ValidPass#2026',
      productCode: 'arii',
    });
    assert.equal(reg.status, 201);
    createdInstIds.push(reg.body.institution.id);

    const prevEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = 'development';
    try {
      const forgot = await postJson('/api/v1/auth/forgot-password', { email: userEmail, productCode: 'arii' });
      assert.equal(forgot.status, 200);
      const resetToken = forgot.body.resetToken as string;

      const rShortReset = await postJson('/api/v1/auth/reset-password', {
        email: userEmail,
        token: resetToken,
        newPassword: 'Ab1!xyz',
      });
      assert.equal(rShortReset.status, 400);
      assert.equal(rShortReset.body.error, 'PASSWORD_TOO_SHORT');

      const rWeakReset = await postJson('/api/v1/auth/reset-password', {
        email: userEmail,
        token: resetToken,
        newPassword: 'Password123',
      });
      assert.equal(rWeakReset.status, 400);
      assert.equal(rWeakReset.body.error, 'WEAK_PASSWORD');

      const rStrongReset = await postJson('/api/v1/auth/reset-password', {
        email: userEmail,
        token: resetToken,
        newPassword: 'Aa1!bcde', // exact 8-char strong boundary
      });
      assert.equal(rStrongReset.status, 200);
      assert.equal(rStrongReset.body.success, true);
    } finally {
      process.env.NODE_ENV = prevEnv;
    }
  });

  it('registers valid institutions with bcrypt-hashed passwords, normalizes email, and rejects duplicates with HTTP 409', async () => {
    const rawEmail = `  Reg.Valid+Lead.${Date.now()}.${crypto.randomBytes(2).toString('hex')}@University.EDU  `;
    const normalizedEmail = rawEmail.trim().toLowerCase();
    createdEmails.push(normalizedEmail);

    const validPassword = 'Aa1!bcde'; // exact 8-char boundary passing all checks
    const createRes = await postJson('/api/v1/auth/register', {
      institutionName: "  École St. Xavier's University — Tech  ",
      name: "  Dr. Elena O'Connor  ",
      designation: 'Vice Chancellor',
      phone: '+91 9876543210',
      email: rawEmail,
      password: validPassword,
      productCode: 'arii',
    });

    assert.equal(createRes.status, 201, `Expected 201 on valid registration, got ${JSON.stringify(createRes.body)}`);
    assert.ok(createRes.body.token);
    assert.ok(createRes.body.assessmentId);
    assert.equal(createRes.body.user.email, normalizedEmail);
    assert.equal(createRes.body.user.name, "Dr. Elena O'Connor");
    assert.equal(createRes.body.institution.name, "École St. Xavier's University — Tech");
    createdInstIds.push(createRes.body.institution.id);

    // Stored hash must match via bcrypt (never plaintext)
    const dbUser = await query(`SELECT password_hash FROM users WHERE LOWER(email) = $1`, [normalizedEmail]);
    assert.equal(dbUser.rowCount, 1);
    assert.notEqual(dbUser.rows[0].password_hash, validPassword);
    assert.equal(await bcrypt.compare(validPassword, dbUser.rows[0].password_hash), true);

    // Login must succeed immediately with the registered password
    const loginRes = await postJson('/api/v1/auth/login', {
      email: normalizedEmail,
      password: validPassword,
      productCode: 'arii',
    });
    assert.equal(loginRes.status, 200);
    assert.ok(loginRes.body.token);

    // Duplicate registration (exact and mixed-case) must preserve HTTP 409 ACCOUNT_EXISTS
    const dupRes1 = await postJson('/api/v1/auth/register', {
      institutionName: 'Duplicate Uni Attempt',
      name: 'Dr. Someone Else',
      email: normalizedEmail,
      password: 'OtherValid#2026',
      productCode: 'arii',
    });
    assert.equal(dupRes1.status, 409);
    assert.equal(dupRes1.body.error, 'ACCOUNT_EXISTS');

    const dupRes2 = await postJson('/api/v1/auth/register', {
      institutionName: 'Duplicate Case Attempt',
      name: 'Dr. Someone Else',
      email: normalizedEmail.toUpperCase(),
      password: 'OtherValid#2026',
      productCode: 'ecri',
    });
    assert.equal(dupRes2.status, 409);
    assert.equal(dupRes2.body.error, 'ACCOUNT_EXISTS');

    // Concurrent registration race for same new email must produce 1x 201 and 4x 409 without orphan rows
    const raceEmail = uniqueEmail('race');
    createdEmails.push(raceEmail);
    const raceInst = `Race Unique University ${Date.now()}`;
    const raceResults = await Promise.all(
      Array.from({ length: 5 }, (_, idx) =>
        postJson('/api/v1/auth/register', {
          institutionName: `${raceInst} #${idx}`,
          name: `Dr. Race ${idx}`,
          email: raceEmail,
          password: 'RaceValid#2026',
          productCode: 'arii',
        })
      )
    );
    const created = raceResults.filter((r) => r.status === 201);
    const conflicts = raceResults.filter((r) => r.status === 409 && r.body?.error === 'ACCOUNT_EXISTS');
    assert.equal(created.length, 1, `Expected 1 winner in concurrent registration, got ${raceResults.map((r) => r.status)}`);
    assert.equal(conflicts.length, 4);
    createdInstIds.push(created[0].body.institution.id);
    const instCount = await query(`SELECT id FROM institutions WHERE name LIKE $1`, [`${raceInst}%`]);
    assert.equal(instCount.rowCount, 1, 'Concurrent duplicate losers must roll back institution inserts cleanly');
  });

  it('maintains identical validation rules between frontend and backend modules', async () => {
    const frontendModuleUrl = pathToFileURL(
      path.resolve(process.cwd(), '../university-insights-main/src/lib/auth-validation.ts')
    ).href;
    const frontendValidation = (await import(frontendModuleUrl)) as typeof backendValidation;
    assert.equal(frontendValidation.PASSWORD_MIN_LENGTH, 8);
    assert.equal(backendValidation.PASSWORD_MIN_LENGTH, 8);

    const vectors = [
      { institutionName: '', name: '', email: '', password: '' },
      { institutionName: 'A', name: 'Dr. Jane', email: 'lead@uni.edu', password: 'ValidPass#2026' },
      { institutionName: '1234', name: 'Dr. Jane', email: 'lead@uni.edu', password: 'ValidPass#2026' },
      { institutionName: 'Apex University', name: 'J', email: 'lead@uni.edu', password: 'ValidPass#2026' },
      { institutionName: 'Apex University', name: '9999', email: 'lead@uni.edu', password: 'ValidPass#2026' },
      { institutionName: 'Apex University', name: 'Dr. Jane', email: 'bad-email', password: 'ValidPass#2026' },
      { institutionName: 'Apex University', name: 'Dr. Jane', email: 'lead@domain..edu', password: 'ValidPass#2026' },
      { institutionName: 'Apex University', name: 'Dr. Jane', email: 'lead@localhost', password: 'ValidPass#2026' },
      { institutionName: 'Apex University', name: 'Dr. Jane', email: 'lead@uni.edu', password: 'Ab1!xyz' },
      { institutionName: 'Apex University', name: 'Dr. Jane', email: 'lead@uni.edu', password: 'password123' },
      { institutionName: 'Apex University', name: 'Dr. Jane', email: 'lead@uni.edu', password: 'Password123' },
      { institutionName: 'Apex University', name: 'Dr. Jane', email: 'lead@uni.edu', password: 'Valid Pass1!' },
      {
        institutionName: '  Apex Global University  ',
        name: '  Dr. Jane Smith  ',
        email: '  Lead.Jane@Apex.EDU  ',
        password: 'ValidPass#2026',
        productCode: 'arii',
      },
      {
        institutionName: "Université de Montréal",
        name: 'Prof. Álvaro Méndez',
        email: 'dean+ai@umontreal.ca',
        password: 'Aa1!bcde',
        phone: '+1 514-555-0199',
        designation: 'Provost',
        productCode: 'ecri',
      },
    ];

    for (const vec of vectors) {
      const be = backendValidation.validateRegistrationInput(vec);
      const fe = frontendValidation.validateRegistrationInput(vec);
      assert.deepEqual(fe, be, `Frontend/Backend mismatch for input: ${JSON.stringify(vec)}`);
    }
  });
});
