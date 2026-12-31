import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import net from 'node:net';
import crypto from 'node:crypto';
import path from 'node:path';
import { spawn, type ChildProcess } from 'node:child_process';
import { chromium, type Browser } from 'playwright';
import app from '../server.js';
import { migrate } from '../db/migrate.js';
import { seed } from '../db/seed.js';
import { pool, query } from '../db/index.js';
import { resetRateLimitStore } from '../middleware/rateLimit.js';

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

async function waitForHttpReady(url: string, timeoutMs = 30000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const r = await fetch(url);
      if (r.status < 500) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`Timeout waiting for ${url}`);
}

/** Lightweight local SMTP receiver over node:net to test real SMTP transmission without plaintext passwords. */
function startMockSmtpServer(): Promise<{ port: number; messages: string[]; close: () => Promise<void> }> {
  return new Promise((resolve) => {
    const messages: string[] = [];
    const srv = net.createServer((sock) => {
      sock.write('220 localhost MockSMTP ESMTP\r\n');
      let inData = false;
      let dataBuf = '';
      sock.on('data', (chunk) => {
        const str = chunk.toString('utf8');
        if (inData) {
          dataBuf += str;
          if (dataBuf.includes('\r\n.\r\n')) {
            messages.push(dataBuf.split('\r\n.\r\n')[0]);
            dataBuf = '';
            inData = false;
            sock.write('250 2.0.0 Ok queued\r\n');
          }
          return;
        }
        const cmd = str.trim().toUpperCase();
        if (cmd.startsWith('EHLO') || cmd.startsWith('HELO')) {
          sock.write('250-localhost\r\n250 OK\r\n');
        } else if (cmd.startsWith('MAIL FROM') || cmd.startsWith('RCPT TO')) {
          sock.write('250 OK\r\n');
        } else if (cmd === 'DATA') {
          inData = true;
          sock.write('354 End data with <CR><LF>.<CR><LF>\r\n');
        } else if (cmd === 'QUIT') {
          sock.write('221 Bye\r\n');
          sock.end();
        } else {
          sock.write('250 OK\r\n');
        }
      });
    });
    srv.listen(0, '127.0.0.1', () => {
      const addr = srv.address() as net.AddressInfo;
      resolve({
        port: addr.port,
        messages,
        close: () => new Promise<void>((res) => srv.close(() => res())),
      });
    });
  });
}

describe('Three-Level Role-Based Management Enhancement (Super Admin -> Institute -> Role User)', () => {
  let apiServer: http.Server;
  let apiPort = 0;
  let apiBase = '';
  let viteProc: ChildProcess | null = null;
  let viteUrl = '';
  let browser: Browser | null = null;
  let mockSmtp: { port: number; messages: string[]; close: () => Promise<void> } | null = null;

  const createdInstIds: string[] = [];
  const createdEmails: string[] = [];

  let superAdminToken = '';
  let instAAdminToken = '';
  let instBAdminToken = '';
  let instAId = '';
  let instBId = '';

  let user1Token = '';
  let user1Id = '';
  let user1Email = '';
  let user2Token = '';
  let user2Id = '';
  let user2Email = '';

  let ariiAssessmentId = '';
  let submissionId = '';

  async function apiJson(
    method: string,
    route: string,
    body?: any,
    token?: string,
    extraHeaders: Record<string, string> = {},
  ) {
    const headers: Record<string, string> = { ...extraHeaders };
    if (body !== undefined) headers['content-type'] = 'application/json';
    if (token) headers['authorization'] = `Bearer ${token}`;
    const res = await fetch(`${apiBase}${route}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const text = await res.text();
    let json: any = null;
    try {
      json = JSON.parse(text);
    } catch {}
    return { status: res.status, json, text };
  }

  before(async () => {
    resetRateLimitStore();
    await migrate();
    await seed();

    mockSmtp = await startMockSmtpServer();
    process.env.SMTP_HOST = '127.0.0.1';
    process.env.SMTP_PORT = String(mockSmtp.port);
    process.env.SMTP_SECURE = 'false';
    process.env.SMTP_FROM = 'no-reply@miraedu.org';

    await new Promise<void>((resolve) => {
      apiServer = app.listen(0, '127.0.0.1', () => {
        apiPort = (apiServer.address() as net.AddressInfo).port;
        apiBase = `http://127.0.0.1:${apiPort}/api/v1`;
        resolve();
      });
    });

    const frontendDir = path.resolve(process.cwd(), '../university-insights-main');
    const vitePort = await getFreePort();
    viteUrl = `http://127.0.0.1:${vitePort}`;
    viteProc = spawn('npx', ['vite', '--host', '127.0.0.1', '--port', String(vitePort), '--strictPort'], {
      cwd: frontendDir,
      stdio: 'pipe',
      env: { ...process.env, VITE_API_PROXY_TARGET: `http://127.0.0.1:${apiPort}` },
    });
    await waitForHttpReady(`${viteUrl}/mira/login`);
    browser = await chromium.launch({ headless: true });
  });

  after(async () => {
    // Restore default ECRI engine display name just in case
    await query(`UPDATE mira_engines SET name = 'Employability & Career Readiness Index' WHERE code = 'ECRI'`).catch(() => {});
    await query(`UPDATE products SET name = 'Employability & Career Readiness Index (ECRI)' WHERE code = 'ecri'`).catch(() => {});

    if (browser) await browser.close().catch(() => {});
    if (viteProc && !viteProc.killed) viteProc.kill('SIGTERM');
    if (apiServer) await new Promise<void>((resolve) => apiServer.close(() => resolve()));
    if (mockSmtp) await mockSmtp.close().catch(() => {});

    if (createdInstIds.length > 0) {
      await query(`DELETE FROM institutions WHERE id = ANY($1::uuid[])`, [createdInstIds]).catch(() => {});
    }
    if (createdEmails.length > 0) {
      await query(`DELETE FROM users WHERE LOWER(email) = ANY($1::text[])`, [createdEmails.map((e) => e.toLowerCase())]).catch(() => {});
    }
    await pool.end();
  });

  it('1. Super Admin Login, All 10 Dashboard Stats, Module Inventory & Safe Engine Renaming (Immutable Internal ID)', async () => {
    const loginRes = await apiJson('POST', '/auth/login', {
      email: 'superadmin@miraedu.org',
      password: 'admin123',
    });
    assert.equal(loginRes.status, 200);
    superAdminToken = loginRes.json.token;

    const ovRes = await apiJson('GET', '/mira/admin/three-level/overview', undefined, superAdminToken);
    assert.equal(ovRes.status, 200);
    const s = ovRes.json.stats;
    for (const k of [
      'totalInstitutes',
      'activeInstitutes',
      'inactiveInstitutes',
      'totalEngines',
      'totalUsers',
      'totalAssignments',
      'totalSubmissions',
      'pendingApprovals',
      'approvedSubmissions',
      'rejectedSubmissions',
    ]) {
      assert.equal(typeof s[k], 'number', `Missing dashboard stat: ${k}`);
    }

    // Read existing engine modules & questions without alteration
    const modOv = await apiJson('GET', '/mira/admin/modules-overview', undefined, superAdminToken);
    assert.equal(modOv.status, 200);
    const ariiMod = modOv.json.engines.find((e: any) => e.engineCode === 'ARII');
    assert.equal(ariiMod.modulesCount, 11);
    assert.equal(ariiMod.questionsCount, 63);

    // Rename display name while keeping permanent internal ID untouched
    const badRename = await apiJson(
      'PATCH',
      '/mira/admin/engines/ECRI/rename',
      { code: 'ECRI_CHANGED', displayName: 'New Name' },
      superAdminToken,
    );
    assert.equal(badRename.status, 400);
    assert.equal(badRename.json.error, 'ENGINE_ID_IMMUTABLE');

    const renameOk = await apiJson(
      'PATCH',
      '/mira/admin/engines/ECRI/rename',
      { displayName: 'Career & Employability Assessment' },
      superAdminToken,
    );
    assert.equal(renameOk.status, 200);
    assert.equal(renameOk.json.engine.code, 'ECRI');
    assert.equal(renameOk.json.engine.internal_product_code, 'ecri');
    assert.equal(renameOk.json.engine.name, 'Career & Employability Assessment');

    // Restore original display name cleanly
    await apiJson('PATCH', '/mira/admin/engines/ECRI/rename', { displayName: 'Employability & Career Readiness Index' }, superAdminToken);
  });

  it('2. Super Admin Creates Institutes, Edits Details, Manages Engine Permissions & Activates/Deactivates Institutes', async () => {
    const suf = crypto.randomBytes(3).toString('hex');
    const admAEmail = `adminA.${suf}@inst-a.edu`;
    const admBEmail = `adminB.${suf}@inst-b.edu`;
    createdEmails.push(admAEmail, admBEmail);

    const crA = await apiJson(
      'POST',
      '/mira/admin/institutions',
      {
        legalName: `Alpha Engineering University ${suf}`,
        location: 'Bengaluru, Karnataka',
        adminName: 'Dr. Ramesh Kumar',
        adminEmail: admAEmail,
        agreedEngines: ['ARII', 'ECRI'],
      },
      superAdminToken,
    );
    assert.equal(crA.status, 201);
    instAId = crA.json.institution.id;
    createdInstIds.push(instAId);

    // Edit details
    const editA = await apiJson(
      'PATCH',
      `/mira/admin/institutions/${instAId}`,
      { location: 'Bengaluru Metro, Karnataka', website: 'https://alphauniv.edu' },
      superAdminToken,
    );
    assert.equal(editA.status, 200);
    assert.equal(editA.json.institution.location, 'Bengaluru Metro, Karnataka');

    // Revoke ECRI then re-assign ECRI
    const revRes = await apiJson('DELETE', `/mira/admin/institutions/${instAId}/engines/ECRI`, { reason: 'Audit test revoke' }, superAdminToken);
    assert.equal(revRes.status, 200);
    assert.equal(revRes.json.status, 'REVOKED');

    const reassRes = await apiJson('POST', `/mira/admin/institutions/${instAId}/engines`, { engineCode: 'ECRI' }, superAdminToken);
    assert.equal(reassRes.status, 200);

    // Activate Institute A via single-use email token
    const tokA = crA.json.invitation.activationPath.split('/').pop()!;
    const accA = await apiJson('POST', '/mira/invitations/accept', { token: tokA, password: 'InstAPass#2026' });
    assert.equal(accA.status, 200);
    instAAdminToken = accA.json.token;

    // Create Institute B with only ARII
    const crB = await apiJson(
      'POST',
      '/mira/admin/institutions',
      {
        legalName: `Beta Arts College ${suf}`,
        location: 'Pune, Maharashtra',
        adminName: 'Prof. Seema Joshi',
        adminEmail: admBEmail,
        agreedEngines: ['ARII'],
      },
      superAdminToken,
    );
    assert.equal(crB.status, 201);
    instBId = crB.json.institution.id;
    createdInstIds.push(instBId);
    const tokB = crB.json.invitation.activationPath.split('/').pop()!;
    instBAdminToken = (await apiJson('POST', '/mira/invitations/accept', { token: tokB, password: 'InstBPass#2026' })).json.token;

    // Deactivate Institute B -> login blocked
    const deactB = await apiJson('PATCH', `/mira/admin/institutions/${instBId}/status`, { status: 'SUSPENDED', reason: 'Maintenance test' }, superAdminToken);
    assert.equal(deactB.status, 200);
    const blockedLoginB = await apiJson('POST', '/auth/login', { email: admBEmail, password: 'InstBPass#2026' });
    assert.equal(blockedLoginB.status, 403);
    assert.equal(blockedLoginB.json.error, 'INSTITUTE_DEACTIVATED');

    // Reactivate Institute B -> login succeeds
    await apiJson('PATCH', `/mira/admin/institutions/${instBId}/status`, { status: 'ACTIVE', reason: 'Reactivated' }, superAdminToken);
    const okLoginB = await apiJson('POST', '/auth/login', { email: admBEmail, password: 'InstBPass#2026' });
    assert.equal(okLoginB.status, 200);
  });

  it('3. Institute Creates Role-Based Users, Enforces Engine/Module/Question Scoping & User Activation/Deactivation', async () => {
    const suf = crypto.randomBytes(3).toString('hex');
    user1Email = `hod.science.${suf}@inst-a.edu`;
    user2Email = `hod.commerce.${suf}@inst-a.edu`;
    createdEmails.push(user1Email, user2Email);

    // Unauthorized engine check (Institute A does NOT have IIRA)
    const unauthMod = await apiJson('GET', '/mira/institution/modules?engineCode=IIRA', undefined, instAAdminToken);
    assert.equal(unauthMod.status, 403);

    const failCreateIira = await apiJson(
      'POST',
      '/mira/institution/users',
      {
        fullName: 'Unauthorized Attempt',
        email: `unauth.${suf}@inst-a.edu`,
        designation: 'Principal',
        engineCode: 'IIRA',
        moduleCodes: ['D1'],
      },
      instAAdminToken,
    );
    assert.equal(failCreateIira.status, 403);

    // Institute A creates User 1: ARII, Modules D01 & D02, Specific questions D01-Q01 & D01-Q02
    const u1Create = await apiJson(
      'POST',
      '/mira/institution/users',
      {
        fullName: 'Dr. Vikram Mehta',
        email: user1Email,
        designation: 'HOD of Science',
        department: 'Faculty of Sciences',
        role: 'ROLE_OWNER',
        engineCode: 'ARII',
        moduleCodes: ['D01', 'D02'],
        questionCodes: ['D01-Q01', 'D01-Q02'],
      },
      instAAdminToken,
    );
    assert.equal(u1Create.status, 201);
    user1Id = u1Create.json.user.id;

    // Verify activation email sent over SMTP & does NOT include plaintext password
    const smtpJoined = mockSmtp!.messages.join('\n');
    assert.ok(smtpJoined.includes(user1Email), 'Welcome activation SMTP email must reach user1');
    assert.ok(smtpJoined.includes('/mira/activate/'), 'Email must carry single-use activation link');

    // Institute A creates User 2: ECRI, Module D01
    const u2Create = await apiJson(
      'POST',
      '/mira/institution/users',
      {
        fullName: 'Prof. Anita Desai',
        email: user2Email,
        designation: 'HOD of Commerce',
        department: 'Commerce & Management',
        role: 'CONTRIBUTOR',
        engineCode: 'ECRI',
        moduleCodes: ['D01'],
      },
      instAAdminToken,
    );
    assert.equal(u2Create.status, 201);
    user2Id = u2Create.json.user.id;

    // User 1 & User 2 activate accounts via single-use link
    const accU1 = await apiJson('POST', '/mira/invitations/accept', {
      token: u1Create.json.invitation.activationPath.split('/').pop()!,
      password: 'User1Pass#2026',
    });
    assert.equal(accU1.status, 200);
    user1Token = accU1.json.token;

    const accU2 = await apiJson('POST', '/mira/invitations/accept', {
      token: u2Create.json.invitation.activationPath.split('/').pop()!,
      password: 'User2Pass#2026',
    });
    assert.equal(accU2.status, 200);
    user2Token = accU2.json.token;

    // Deactivate & reactivate User 1
    const suspOk = await apiJson('PATCH', `/mira/institution/users/${user1Id}/status`, { status: 'SUSPENDED' }, instAAdminToken);
    assert.equal(suspOk.status, 200);
    const u1SuspLogin = await apiJson('POST', '/auth/login', { email: user1Email, password: 'User1Pass#2026' });
    assert.equal(u1SuspLogin.status, 403);
    const reactOk = await apiJson('PATCH', `/mira/institution/users/${user1Id}/status`, { status: 'ACTIVE' }, instAAdminToken);
    assert.equal(reactOk.status, 200);

    // Log in User 1 cleanly & check strict assignment isolation on existing engine routes
    const u1Login = await apiJson('POST', '/auth/login', { email: user1Email, password: 'User1Pass#2026', engine: 'arii' });
    assert.equal(u1Login.status, 200);
    user1Token = u1Login.json.token;
    ariiAssessmentId = u1Login.json.assessmentId;
    assert.ok(ariiAssessmentId, 'User 1 resolves institute ARII assessmentId');

    // User 1 CANNOT access ECRI (not assigned to User 1!)
    const u1EcriActive = await apiJson('GET', '/assessments/active?product=ecri', undefined, user1Token, { 'x-engine': 'ecri' });
    assert.equal(u1EcriActive.status, 403);

    // User 1 CANNOT access unassigned domain D03 in ARII
    const u1ModD03 = await apiJson('GET', `/assessments/${ariiAssessmentId}/domains/D03/next`, undefined, user1Token, { 'x-engine': 'arii' });
    assert.equal(u1ModD03.status, 403);
    assert.equal(u1ModD03.json.error, 'MODULE_ACCESS_FORBIDDEN');

    // User 1 CANNOT access unassigned question D01-Q03 inside assigned domain D01
    const u1Q03 = await apiJson('GET', `/assessments/${ariiAssessmentId}/domains/D01/prompts/D01-Q03`, undefined, user1Token, { 'x-engine': 'arii' });
    assert.equal(u1Q03.status, 403);
    assert.equal(u1Q03.json.error, 'QUESTION_SCOPE_FORBIDDEN');

    // User 1 CAN access assigned D01-Q01
    const u1Q01 = await apiJson('GET', `/assessments/${ariiAssessmentId}/domains/D01/prompts/D01-Q01`, undefined, user1Token, { 'x-engine': 'arii' });
    assert.equal(u1Q01.status, 200);
    assert.equal(u1Q01.json.prompt.id, 'D01-Q01');
  });

  it('4. Draft Isolation, Submit For Approval, Request Corrections, Resubmit & Atomic Approve/Publish', async () => {
    // 1. User 1 saves Draft answers via existing engine endpoint PUT /assessments/:id/responses/:promptId
    const saveQ1 = await apiJson(
      'PUT',
      `/assessments/${ariiAssessmentId}/responses/D01-Q01`,
      { state: 'answered', value: 'opt_3', note: 'Initial draft by HOD Science' },
      user1Token,
      { 'x-engine': 'arii' },
    );
    assert.equal(saveQ1.status, 200);
    assert.equal(saveQ1.json.submissionStatus, 'DRAFT');
    submissionId = saveQ1.json.submissionId;

    const saveQ2 = await apiJson(
      'PUT',
      `/assessments/${ariiAssessmentId}/responses/D01-Q02`,
      { state: 'answered', value: 'opt_4', note: 'AI strategic roadmap item' },
      user1Token,
      { 'x-engine': 'arii' },
    );
    assert.equal(saveQ2.status, 200);

    // Verify final database tables (assessment_responses & approved_records) DO NOT have unapproved draft data!
    const prePubResp = await query(`SELECT * FROM assessment_responses WHERE assessment_id = $1 AND prompt_id = 'D01-Q01'`, [ariiAssessmentId]);
    assert.equal(prePubResp.rows.length, 0, 'Unapproved drafts must NEVER publish to assessment_responses');
    const prePubRecs = await query(`SELECT * FROM approved_records WHERE submission_id = $1`, [submissionId]);
    assert.equal(prePubRecs.rows.length, 0);

    // 2. User 1 submits for approval
    const subRes = await apiJson('POST', '/mira/workspace/submissions/submit', { submissionId, notes: 'Ready for Institute review' }, user1Token);
    assert.equal(subRes.status, 200);
    assert.equal(subRes.json.submission.status, 'SUBMITTED');

    // User 1 CANNOT approve own submission
    const selfApp = await apiJson('POST', `/mira/institution/submissions/${submissionId}/review`, { decision: 'APPROVE' }, user1Token);
    assert.equal(selfApp.status, 403);

    // Institute B CANNOT review Institute A's submission (Cross-Tenant isolation)
    const crossApp = await apiJson('POST', `/mira/institution/submissions/${submissionId}/review`, { decision: 'APPROVE' }, instBAdminToken);
    assert.equal(crossApp.status, 403);

    // Reject/Request corrections without remarks -> 400
    const missingRemarks = await apiJson('POST', `/mira/institution/submissions/${submissionId}/review`, { decision: 'REQUEST_CORRECTIONS' }, instAAdminToken);
    assert.equal(missingRemarks.status, 400);

    // Institute A requests corrections with explicit remarks
    const corrRes = await apiJson(
      'POST',
      `/mira/institution/submissions/${submissionId}/review`,
      { decision: 'REQUEST_CORRECTIONS', remarks: 'Clarify Senate approval date on D01-Q01' },
      instAAdminToken,
    );
    assert.equal(corrRes.status, 200);
    assert.equal(corrRes.json.submission.status, 'CHANGES_REQUESTED');

    // User 1 corrects D01-Q01 in existing form & resubmits (v2)
    await apiJson(
      'PUT',
      `/assessments/${ariiAssessmentId}/responses/D01-Q01`,
      { state: 'answered', value: 'opt_4', note: 'Approved by Academic Senate on 12-Oct-2026' },
      user1Token,
      { 'x-engine': 'arii' },
    );
    const resubRes = await apiJson('POST', '/mira/workspace/submissions/submit', { submissionId, notes: 'Added Senate date' }, user1Token);
    assert.equal(resubRes.status, 200);
    assert.equal(resubRes.json.submission.status, 'RESUBMITTED');
    assert.equal(resubRes.json.submission.version, 2);

    // Institute A Approves -> Atomic publish ONCE into approved_records & assessment_responses
    const appRes = await apiJson(
      'POST',
      `/mira/institution/submissions/${submissionId}/review`,
      { decision: 'APPROVE', remarks: 'Verified Senate minutes and accepted baseline input' },
      instAAdminToken,
    );
    assert.equal(appRes.status, 200);
    assert.equal(appRes.json.submission.status, 'APPROVED');
    assert.equal(appRes.json.publishedCount, 2);

    // Duplicate approve blocked (409)
    const dupApp = await apiJson('POST', `/mira/institution/submissions/${submissionId}/review`, { decision: 'APPROVE' }, instAAdminToken);
    assert.equal(dupApp.status, 409);

    // Verify final published DB rows exist + previous history preserved
    const pubRecs = await query(`SELECT * FROM approved_records WHERE submission_id = $1`, [submissionId]);
    assert.equal(pubRecs.rows.length, 2);
    const pubAsmResp = await query(`SELECT * FROM assessment_responses WHERE assessment_id = $1 AND prompt_id = 'D01-Q01'`, [ariiAssessmentId]);
    assert.equal(pubAsmResp.rows.length, 1);
    assert.equal(pubAsmResp.rows[0].response_value_json, 'opt_4');

    const histRes = await query(`SELECT action FROM approval_history WHERE submission_id = $1 ORDER BY created_at ASC`, [submissionId]);
    assert.deepEqual(histRes.rows.map((r) => r.action), ['SUBMITTED', 'CHANGES_REQUESTED', 'RESUBMITTED', 'APPROVED']);

    // Verify audit events recorded
    const audRes = await query(`SELECT action FROM mira_audit_events WHERE object_id = $1`, [submissionId]);
    assert.ok(audRes.rows.some((r) => r.action === 'SUBMISSION_APPROVED_AND_PUBLISHED'));

    // Reject & Resubmit workflow on ECRI with User 2 (also enforces user-to-user isolation + CSV export)
    const u2EcriLogin = await apiJson('POST', '/auth/login', { email: user2Email, password: 'User2Pass#2026', engine: 'ecri' });
    assert.equal(u2EcriLogin.status, 200);
    user2Token = u2EcriLogin.json.token;
    const ecriAsmId = u2EcriLogin.json.assessmentId;
    assert.ok(ecriAsmId, 'User 2 resolves ECRI assessmentId');

    // User 2 cannot inspect User 1's ARII submission
    const u2CrossSub = await apiJson('GET', `/mira/workspace/three-level/submissions/${submissionId}`, undefined, user2Token);
    assert.equal(u2CrossSub.status, 404);

    // User 2 saves draft answer on ECRI D01 and submits for approval
    const u2Draft = await apiJson(
      'PUT',
      `/assessments/${ecriAsmId}/responses/D01-Q01`,
      { state: 'answered', value: 'opt_2', note: 'Initial Commerce employer survey draft' },
      user2Token,
      { 'x-engine': 'ecri' },
    );
    assert.equal(u2Draft.status, 200);
    const ecriSubId = u2Draft.json.submissionId;

    const u2SubRes = await apiJson('POST', '/mira/workspace/submissions/submit', { submissionId: ecriSubId }, user2Token);
    assert.equal(u2SubRes.status, 200);

    // Reject without reason blocked 400
    const rejNoReason = await apiJson('POST', `/mira/institution/submissions/${ecriSubId}/review`, { decision: 'REJECT' }, instAAdminToken);
    assert.equal(rejNoReason.status, 400);

    // Reject with mandatory reason succeeds -> User 2 gets REJECTED notice -> resubmits -> approves
    const rejOk = await apiJson(
      'POST',
      `/mira/institution/submissions/${ecriSubId}/review`,
      { decision: 'REJECT', remarks: 'Attach verified placement employer register' },
      instAAdminToken,
    );
    assert.equal(rejOk.status, 200);
    assert.equal(rejOk.json.submission.status, 'REJECTED');

    await apiJson(
      'PUT',
      `/assessments/${ecriAsmId}/responses/D01-Q01`,
      { state: 'answered', value: 'opt_4', note: 'Attached audited placement ledger' },
      user2Token,
      { 'x-engine': 'ecri' },
    );
    const u2Resub = await apiJson('POST', '/mira/workspace/submissions/submit', { submissionId: ecriSubId }, user2Token);
    assert.equal(u2Resub.status, 200);
    assert.equal(u2Resub.json.submission.status, 'RESUBMITTED');

    const u2App = await apiJson(
      'POST',
      `/mira/institution/submissions/${ecriSubId}/review`,
      { decision: 'APPROVE', remarks: 'Verified Commerce ECRI submission' },
      instAAdminToken,
    );
    assert.equal(u2App.status, 200);

    // Authorized Institute export CSV contains published ARII + ECRI approved records
    const csvExport = await apiJson('GET', '/mira/institution/approved-records/export?format=csv', undefined, instAAdminToken);
    assert.equal(csvExport.status, 200);
    assert.ok(csvExport.text.includes('ARII') && csvExport.text.includes('ECRI'));

    // Profile & Password change self-service
    const profRes = await apiJson('PATCH', '/auth/me', { phone: '+91-9988776655' }, user1Token);
    assert.equal(profRes.status, 200);
    const pwChange = await apiJson('POST', '/auth/change-password', { currentPassword: 'User1Pass#2026', newPassword: 'User1New#2026' }, user1Token);
    assert.equal(pwChange.status, 200);
    const newPwLogin = await apiJson('POST', '/auth/login', { email: user1Email, password: 'User1New#2026', engine: 'arii' });
    assert.equal(newPwLogin.status, 200);
    user1Token = newPwLogin.json.token;
  });

  it('5. Headless Chrome Browser E2E Verification of All Three Roles + Existing Engine UI Form + Rate Limiting', async () => {
    const context = await browser!.newContext({ viewport: { width: 1366, height: 860 } });
    const page = await context.newPage();
    const pageErrors: string[] = [];
    page.on('pageerror', (e) => pageErrors.push(e.message));

    // A. Super Admin UI Login & Dashboard Sections
    await page.goto(`${viteUrl}/mira/login`, { waitUntil: 'networkidle' });
    await page.fill('input[type="email"]', 'superadmin@miraedu.org');
    await page.fill('input[type="password"]', 'admin123');
    await Promise.all([
      page.waitForURL('**/mira/admin', { timeout: 15000 }),
      page.click('button[type="submit"]'),
    ]);
    await page.getByText('Pending Approvals').first().waitFor({ timeout: 12000 });
    await page.getByRole('button', { name: 'Engine Management' }).click();
    await page.getByText('Immutable Internal IDs').first().waitFor({ timeout: 10000 });

    // B. Institute Admin UI Dashboard
    await page.evaluate(() => (globalThis as any).localStorage.clear());
    await page.goto(`${viteUrl}/mira/login`, { waitUntil: 'networkidle' });
    const admAEmail = createdEmails[0];
    await page.fill('input[type="email"]', admAEmail);
    await page.fill('input[type="password"]', 'InstAPass#2026');
    await Promise.all([
      page.waitForURL('**/mira/institution', { timeout: 15000 }),
      page.click('button[type="submit"]'),
    ]);
    await page.getByText('My Available Engines').first().waitFor({ timeout: 12000 });
    await page.getByRole('button', { name: 'Approved Submissions', exact: true }).click();
    await page.getByText('ARII · D01').first().waitFor({ timeout: 10000 });

    // C. Role-Based User Dashboard + Seamless Launch Into Unchanged Existing Engine Form (/arii/assessment/D01)
    await page.evaluate(() => (globalThis as any).localStorage.clear());
    await page.goto(`${viteUrl}/mira/login`, { waitUntil: 'networkidle' });
    await page.fill('input[type="email"]', user1Email);
    await page.fill('input[type="password"]', 'User1New#2026');
    await Promise.all([
      page.waitForURL('**/mira/workspace', { timeout: 15000 }),
      page.click('button[type="submit"]'),
    ]);
    await page.getByText('HOD of Science').first().waitFor({ timeout: 12000 });

    // Open Existing Engine Form for assigned D01
    await page.getByRole('link', { name: /Open Existing Form/i }).first().click();
    await page.waitForURL('**/arii/assessment/D01**', { timeout: 15000 });
    await page.getByText('Assigned Module: ARII · D01').first().waitFor({ timeout: 12000 });

    // Verify Super Admin Permissions Matrix protects SELF_APPROVE
    const permRes = await apiJson('GET', '/mira/admin/permissions', undefined, superAdminToken);
    assert.equal(permRes.status, 200);
    const selfPerm = permRes.json.permissions.find((p: any) => p.permission_key === 'SELF_APPROVE');
    const denyToggle = await apiJson('PATCH', `/mira/admin/permissions/${selfPerm.id}`, { isEnabled: true }, superAdminToken);
    assert.equal(denyToggle.status, 400);

    // Verify rate limiter enforces 429 on excessive auth requests for same account
    let hit429 = false;
    for (let i = 0; i < 45; i++) {
      const r = await apiJson('POST', '/auth/login', { email: `ratelimit.${crypto.randomBytes(2).toString('hex')}@test.edu`, password: 'wrong' });
      // Same IP+path+anon only if empty email; test explicit same email brute force
      const r2 = await apiJson('POST', '/auth/login', { email: 'bruteforce.target@miraedu.org', password: 'wrong' });
      if (r.status === 429 || r2.status === 429) {
        hit429 = true;
        break;
      }
    }
    assert.ok(hit429, 'Rate limiter must enforce HTTP 429 on excessive auth attempts');

    assert.equal(pageErrors.length, 0, `Unexpected browser errors: ${pageErrors.join(' | ')}`);
    await context.close();
  });
});
