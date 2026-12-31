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

describe('MIRA End-to-End Platform, Shared-Role & Browser Verification Suite', () => {
  let apiServer: http.Server;
  let apiPort = 0;
  let apiBase = '';
  let viteProc: ChildProcess | null = null;
  let viteUrl = '';
  let browser: Browser | null = null;

  const createdInstIds: string[] = [];
  const createdEmails: string[] = [];

  let superAdminToken = '';
  let employeeToken = '';
  let employee2Token = '';
  let instAdminToken = '';
  let contribAToken = '';
  let contribBToken = '';
  let contribCToken = '';

  let institutionId = '';
  let otherInstitutionId = '';
  let cycleId = '';
  let sharedAssignmentId = '';
  let unassignedAssignmentId = '';
  let reportJobId = '';
  let publicSlug = '';

  async function apiJson(method: string, route: string, body?: any, token?: string, extraHeaders: Record<string, string> = {}) {
    const headers: Record<string, string> = { ...extraHeaders };
    if (!(body instanceof FormData) && body !== undefined) headers['content-type'] = 'application/json';
    if (token) headers['authorization'] = `Bearer ${token}`;
    const res = await fetch(`${apiBase}${route}`, {
      method,
      headers,
      body: body === undefined ? undefined : body instanceof FormData ? body : JSON.stringify(body),
    });
    const text = await res.text();
    let json: any = null;
    try {
      json = JSON.parse(text);
    } catch {}
    return { status: res.status, json, text };
  }

  before(async () => {
    await migrate();
    await seed();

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
    await waitForHttpReady(`${viteUrl}/mira/engines`);
    browser = await chromium.launch({ headless: true });
  });

  after(async () => {
    if (browser) await browser.close().catch(() => {});
    if (viteProc && !viteProc.killed) viteProc.kill('SIGTERM');
    if (apiServer) await new Promise<void>((resolve) => apiServer.close(() => resolve()));

    if (createdInstIds.length > 0) {
      await query(`DELETE FROM institutions WHERE id = ANY($1::uuid[])`, [createdInstIds]).catch(() => {});
    }
    if (createdEmails.length > 0) {
      await query(`DELETE FROM users WHERE LOWER(email) = ANY($1::text[])`, [createdEmails.map((e) => e.toLowerCase())]).catch(() => {});
    }
    await pool.end();
  });

  it('1. 11-Engine Register, Readiness Gate & Payment Workflow Removal', async () => {
    const cat = await apiJson('GET', '/mira/engines');
    assert.equal(cat.status, 200);
    assert.equal(cat.json.totalEngines, 11);
    assert.equal(cat.json.productionReadyCount, 3);
    assert.equal(cat.json.mappingIncompleteCount, 8);

    const tliDetail = await apiJson('GET', '/mira/engines/TLI');
    assert.equal(tliDetail.status, 200);
    assert.equal(tliDetail.json.engine.isNormalActivationAllowed, false);
    assert.ok(tliDetail.json.roles.length >= 4);

    // Super Admin login
    const saLogin = await apiJson('POST', '/auth/login', { email: 'superadmin@miraedu.org', password: 'admin123' });
    assert.equal(saLogin.status, 200);
    superAdminToken = saLogin.json.token;

    // Deprecated purchase route explicitly returns 410 PAYMENT_WORKFLOW_REMOVED
    const purchRes = await apiJson('POST', '/entitlements/ecri/purchase', { paymentMethod: 'CARD' }, superAdminToken);
    assert.equal(purchRes.status, 410);
    assert.equal(purchRes.json.error, 'PAYMENT_WORKFLOW_REMOVED');
  });

  it('2. Super Admin Provisions Employee & Employee Onboards Institution via Single-Use Invite (SHR-14 Gated)', async () => {
    const suf = crypto.randomBytes(3).toString('hex');
    const emp1Email = `emp1.${suf}@miraedu.org`;
    const emp2Email = `emp2.${suf}@miraedu.org`;
    const instAdmEmail = `principal.${suf}@mirauniv.edu`;
    createdEmails.push(emp1Email, emp2Email, instAdmEmail);

    const cEmp1 = await apiJson('POST', '/mira/admin/employees', {
      name: 'MIRA Advisor One',
      email: emp1Email,
      department: 'Onboarding',
      permissions: ['CREATE_INSTITUTION', 'PROVISION_ENGINES', 'ISSUE_INVITES', 'MONITOR_ALLOCATED', 'VIEW_REPORTS', 'TRIGGER_ASSESSMENT_JOBS'],
    }, superAdminToken);
    assert.equal(cEmp1.status, 201);
    const emp1TokenUrl: string = cEmp1.json.invitation.activationPath;
    const rawEmp1Tok = emp1TokenUrl.split('/').pop()!;

    // Single-use invite accept
    const accEmp1 = await apiJson('POST', '/mira/invitations/accept', {
      token: rawEmp1Tok,
      password: 'EmpPassword#2026',
    });
    assert.equal(accEmp1.status, 200);
    employeeToken = accEmp1.json.token;

    // Replay rejected (410)
    const replay = await apiJson('POST', '/mira/invitations/accept', { token: rawEmp1Tok, password: 'EmpPassword#2026' });
    assert.equal(replay.status, 410);

    // Incomplete engine blocked from normal activation (SHR-14)
    const blockedOnboard = await apiJson('POST', '/mira/operations/institutions', {
      legalName: `Blocked Engine Univ ${suf}`,
      location: 'Delhi, India',
      adminName: 'Registrar',
      adminEmail: `blk.${suf}@mirauniv.edu`,
      agreedEngines: ['TLI'],
    }, employeeToken);
    assert.equal(blockedOnboard.status, 422);
    assert.equal(blockedOnboard.json.error, 'INCOMPLETE_ENGINE_BLOCKED');

    // Employee creates valid institution with agreed ARII + ECRI
    const onboard = await apiJson('POST', '/mira/operations/institutions', {
      legalName: `MIRA Verified Test University ${suf}`,
      location: 'Pune, Maharashtra, India',
      website: 'https://miratest.edu',
      adminName: 'Dr. Kavita Rao',
      adminEmail: instAdmEmail,
      agreedEngines: ['ARII', 'ECRI'],
    }, employeeToken);
    assert.equal(onboard.status, 201);
    assert.ok(onboard.json.institution.institutionCode.startsWith('MIRA-'));
    institutionId = onboard.json.institution.id;
    cycleId = onboard.json.cycle.id;
    createdInstIds.push(institutionId);

    // Create second unallocated employee & verify isolation
    const cEmp2 = await apiJson('POST', '/mira/admin/employees', {
      name: 'MIRA Advisor Two',
      email: emp2Email,
      permissions: ['MONITOR_ALLOCATED'],
    }, superAdminToken);
    const accEmp2 = await apiJson('POST', '/mira/invitations/accept', {
      token: cEmp2.json.invitation.activationPath.split('/').pop()!,
      password: 'Emp2Password#2026',
    });
    employee2Token = accEmp2.json.token;

    const unallocCheck = await apiJson('GET', `/mira/operations/institutions/${institutionId}`, undefined, employee2Token);
    assert.equal(unallocCheck.status, 403);
    assert.equal(unallocCheck.json.error, 'ALLOCATION_REQUIRED');

    // Activate Inst Admin via single-use link
    const rawAdmTok = onboard.json.invitation.activationPath.split('/').pop()!;
    const accAdm = await apiJson('POST', '/mira/invitations/accept', {
      token: rawAdmTok,
      password: 'AdminPassword#2026',
      phone: '+91-9811112222',
    });
    assert.equal(accAdm.status, 200);
    instAdminToken = accAdm.json.token;

    // Verify MIRA Employee is blocked from modifying institutional closure / answers (Section 5)
    const empCloseAttempt = await apiJson('POST', `/mira/institution/cycles/${cycleId}/close`, { declarationText: 'Forbidden employee attempt' }, employeeToken);
    assert.equal(empCloseAttempt.status, 403);
    assert.equal(empCloseAttempt.json.error, 'MIRA_EMPLOYEE_CANNOT_SUBMIT_OR_CERTIFY');
  });

  it('3. Multi-Role Nomination (SHR-02), Equivalent Designation (SHR-13), Shared Question Assignment (SHR-01..04)', async () => {
    const suf = crypto.randomBytes(3).toString('hex');
    const cAEmail = `tpo.${suf}@mirauniv.edu`;
    const cBEmail = `dean.${suf}@mirauniv.edu`;
    const cCEmail = `isolated.${suf}@mirauniv.edu`;
    createdEmails.push(cAEmail, cBEmail, cCEmail);

    const ov = await apiJson('GET', '/mira/institution/overview', undefined, instAdminToken);
    assert.equal(ov.status, 200);
    assert.equal(ov.json.provisionedEngines.length, 2);

    const roles = ov.json.requiredRoles as any[];
    const tpoRole = roles.find((r) => r.engine_code === 'ECRI' && r.role_title.includes('TPO')) || roles[0];
    const senRole = roles.find((r) => r.engine_code === 'ARII') || roles[1];
    const regRole = roles.find((r) => r.role_title === 'Registrar') || roles[2];

    // Nominate Contrib A twice under SAME email (SHR-02 multi-role deduplication)
    const nom1 = await apiJson('POST', '/mira/institution/roles/nominations', {
      institutionalRoleId: tpoRole.id,
      personName: 'Arjun Mehta',
      officialEmail: cAEmail,
      mobileNumber: '+91-9800001111',
    }, instAdminToken);
    assert.equal(nom1.status, 201);
    assert.equal(nom1.json.deduplicatedExistingUser, false);
    const tokA = nom1.json.invitation.activationPath.split('/').pop()!;

    const nom1SecondRole = await apiJson('POST', '/mira/institution/roles/nominations', {
      institutionalRoleId: senRole.id,
      personName: 'Arjun Mehta',
      officialEmail: cAEmail,
    }, instAdminToken);
    assert.equal(nom1SecondRole.status, 201);
    assert.equal(nom1SecondRole.json.deduplicatedExistingUser, true);

    // Nominate Contrib B and Contrib C
    const nom2 = await apiJson('POST', '/mira/institution/roles/nominations', {
      institutionalRoleId: senRole.id,
      personName: 'Dr. Sunita Nair',
      officialEmail: cBEmail,
    }, instAdminToken);
    const tokB = nom2.json.invitation.activationPath.split('/').pop()!;

    const nom3 = await apiJson('POST', '/mira/institution/roles/nominations', {
      institutionalRoleId: regRole.id,
      personName: 'Other Dept Officer',
      officialEmail: cCEmail,
    }, instAdminToken);
    const tokC = nom3.json.invitation.activationPath.split('/').pop()!;

    // Activate A, B, C
    contribAToken = (await apiJson('POST', '/mira/invitations/accept', { token: tokA, password: 'ContribPass#2026' })).json.token;
    contribBToken = (await apiJson('POST', '/mira/invitations/accept', { token: tokB, password: 'ContribPass#2026' })).json.token;
    contribCToken = (await apiJson('POST', '/mira/invitations/accept', { token: tokC, password: 'ContribPass#2026' })).json.token;

    // Verify SHR-02: Contrib A login sees BOTH held roles under one account
    const wkA = await apiJson('GET', '/mira/workspace/overview', undefined, contribAToken);
    assert.equal(wkA.status, 200);
    assert.ok(wkA.json.heldRoles.length >= 2, 'One person holds multiple institutional roles cleanly');

    // Equivalent designation controlled approval (SHR-13)
    const eqReq = await apiJson('POST', '/mira/institution/roles/equivalent-request', {
      institutionalRoleId: regRole.id,
      proposedDesignation: 'Director Academic Operations',
      proposedOffice: 'Academic Operations Wing',
      nomineeName: 'Dr. Sunita Nair',
      nomineeEmail: cBEmail,
      rationale: 'Institution uses Director designation instead of Registrar.',
    }, instAdminToken);
    assert.equal(eqReq.status, 201);
    const eqList = await apiJson('GET', '/mira/admin/equivalent-designations', undefined, superAdminToken);
    const targetEq = eqList.json.requests.find((r: any) => r.id === eqReq.json.request.id);
    assert.equal(targetEq.status, 'PENDING');
    const eqApprove = await apiJson('PATCH', `/mira/admin/equivalent-designations/${targetEq.id}`, { decision: 'APPROVED', reviewNote: 'Verified equivalent mandate' }, superAdminToken);
    assert.equal(eqApprove.status, 200);
    assert.equal(eqApprove.json.status, 'APPROVED');

    // Generate Question Assignments & Configure Shared Question (ZERO duplicate copies)
    const genRes = await apiJson('POST', `/mira/institution/cycles/${cycleId}/assignments/generate`, {}, instAdminToken);
    assert.equal(genRes.status, 200);
    assert.ok(genRes.json.createdCount > 0);

    const listAs = await apiJson('GET', `/mira/institution/cycles/${cycleId}/assignments`, undefined, instAdminToken);
    const allAssigns = listAs.json.assignments as any[];
    sharedAssignmentId = allAssigns[0].id;
    unassignedAssignmentId = allAssigns[1].id;

    const uidA = wkA.json.heldRoles[0] ? (await apiJson('GET', '/auth/me', undefined, contribAToken)).json.user.id : '';
    const uidB = (await apiJson('GET', '/auth/me', undefined, contribBToken)).json.user.id;
    const uidC = (await apiJson('GET', '/auth/me', undefined, contribCToken)).json.user.id;

    // Configure Question 0 as SHARED_RESPONSE (Owner/Consolidator = A, Contributors = A + B)
    const confShared = await apiJson('PATCH', `/mira/institution/assignments/${sharedAssignmentId}`, {
      collaborationMode: 'SHARED_RESPONSE',
      primaryOwnerUserId: uidA,
      consolidationOwnerUserId: uidA,
      contributors: [
        { userId: uidA, contributionScope: 'Placement counts and salary figures' },
        { userId: uidB, contributionScope: 'Departmental cohort validation' },
      ],
    }, instAdminToken);
    assert.equal(confShared.status, 200);

    // Assign Question 1 ONLY to C so A/B cannot see Question 1 (SHR-06)
    await apiJson('PATCH', `/mira/institution/assignments/${unassignedAssignmentId}`, {
      collaborationMode: 'SINGLE_OWNER',
      primaryOwnerUserId: uidC,
      consolidationOwnerUserId: uidC,
      contributors: [],
    }, instAdminToken);

    // Launch window & notify
    const launchRes = await apiJson('POST', `/mira/institution/cycles/${cycleId}/launch`, {
      windowClosesAt: new Date(Date.now() + 14 * 86400000).toISOString(),
    }, instAdminToken);
    assert.equal(launchRes.status, 200);
    assert.ok(launchRes.json.notifiedUsersCount >= 2);
  });

  it('4. Contributor Scope (SHR-06), Conflict Detection without Silent Overwrite (SHR-09), Non-Evidence Declaration & Consolidation', async () => {
    // SHR-06: Contributor B CANNOT access unassigned Question 1
    const forbidden = await apiJson('GET', `/mira/workspace/assignments/${unassignedAssignmentId}`, undefined, contribBToken);
    assert.equal(forbidden.status, 403);
    assert.ok(forbidden.json.error.includes('QUESTION_SCOPE_FORBIDDEN'));

    // Contrib A saves draft without implying submission
    const draftA = await apiJson('POST', `/mira/workspace/assignments/${sharedAssignmentId}/contribute`, {
      action: 'SAVE_DRAFT',
      structuredValues: { selectedValue: 'opt_3', numericValue: 450, reportingPeriod: '2026-2027' },
      notes: 'Draft TPO figures',
    }, contribAToken);
    assert.equal(draftA.status, 200);
    assert.equal(draftA.json.contribution.is_draft, true);

    // Contrib A submits with individual declaration
    const subA = await apiJson('POST', `/mira/workspace/assignments/${sharedAssignmentId}/contribute`, {
      action: 'SUBMIT',
      responsePart: 'TPO Placement Registry',
      structuredValues: { selectedValue: 'opt_3', numericValue: 450, reportingPeriod: '2026-2027' },
      declarationText: 'I affirm TPO placement numbers based on employer offer letters.',
    }, contribAToken);
    assert.equal(subA.status, 200);

    // Contrib B submits conflicting value (520 instead of 450) -> automatic CONFLICT & CLARIFICATION_REQUIRED (SHR-09)
    const subB = await apiJson('POST', `/mira/workspace/assignments/${sharedAssignmentId}/contribute`, {
      action: 'SUBMIT',
      responsePart: 'Department Cohort Sign-off',
      structuredValues: { selectedValue: 'opt_4', numericValue: 520, reportingPeriod: '2026-2027' },
      declarationText: 'I affirm departmental cohort figures based on departmental graduation list.',
    }, contribBToken);
    assert.equal(subB.status, 200);
    assert.ok(subB.json.detectedConflict, 'Conflict must be automatically detected');

    // Verify both attributable versions remain intact side-by-side
    const detail = await apiJson('GET', `/mira/workspace/assignments/${sharedAssignmentId}`, undefined, contribAToken);
    assert.equal(detail.json.assignment.conflict_flag, true);
    assert.equal(detail.json.assignment.status, 'CLARIFICATION_REQUIRED');
    assert.equal(detail.json.allLatestContributions.length, 2);
    assert.ok(detail.json.clarifications.length >= 1);

    // Upload evidence linked to uploader A (SHR-08)
    const fd = new FormData();
    fd.append('file', new Blob(['MIRA Verified Institutional Placement Policy and Employer Ledger 2026-2027'], { type: 'text/plain' }), 'placement_ledger_2026.txt');
    fd.append('title', 'Verified Placement Ledger 2026');
    fd.append('periodCovered', '2026-2027');
    fd.append('sourceOrigin', 'Training & Placement Cell');
    const upRes = await apiJson('POST', `/mira/workspace/assignments/${sharedAssignmentId}/evidence`, fd, contribAToken);
    assert.equal(upRes.status, 201);
    assert.equal(upRes.json.evidenceCoverageCount, 1);

    // Contrib C marks unassignedQuestion as DECLARED_NOT_AVAILABLE (0 evidence weight)
    const unavailC = await apiJson('POST', `/mira/workspace/assignments/${unassignedAssignmentId}/contribute`, {
      action: 'DECLARE_NOT_AVAILABLE',
      declarationText: 'Department confirms centralized audit log not formally compiled for FY 2026.',
    }, contribCToken);
    assert.equal(unavailC.status, 200);
    const detC = await apiJson('GET', `/mira/workspace/assignments/${unassignedAssignmentId}`, undefined, contribCToken);
    assert.equal(detC.json.assignment.status, 'DECLARED_NOT_AVAILABLE');
    assert.equal(detC.json.assignment.evidence_coverage_count, 0, 'Declared Not Available must yield 0 evidence coverage');

    // Consolidator cannot silently consolidate conflict without conflictResolutionNotes
    const blockedCons = await apiJson('POST', `/mira/workspace/assignments/${sharedAssignmentId}/consolidate`, {
      responsePayload: { selectedValue: 'opt_3', numericValue: 485 },
      declarationText: 'Coordination check',
    }, contribAToken);
    assert.equal(blockedCons.status, 409);

    // With explicit reconciliation notes, consolidator submits single institutional response
    const okCons = await apiJson('POST', `/mira/workspace/assignments/${sharedAssignmentId}/consolidate`, {
      responsePayload: { selectedValue: 'opt_3', numericValue: 485 },
      coordinationNotes: 'Reconciled duplicate off-campus entries across depts',
      conflictResolutionNotes: 'TPO verified 485 unique offers excluding 35 dual-offers reported separately by department.',
      declarationText: 'Primary owner confirms coordinated consolidated institutional answer.',
    }, contribAToken);
    assert.equal(okCons.status, 200);
  });

  it('5. Institutional Closure Snapshot, Level 5 AI Processing & Report PDF, Publication Approval & Quarterly Cycle + Read-Only View-As', async () => {
    // Super Admin Read-Only View-As blocks writes (Section 4)
    const viewAsWriteBlock = await apiJson(
      'POST',
      `/mira/institution/cycles/${cycleId}/close`,
      { declarationText: 'Blocked write in View-As mode' },
      superAdminToken,
      { 'x-mira-view-as-institution': institutionId, 'x-mira-view-as-reason': 'Security test' }
    );
    assert.equal(viewAsWriteBlock.status, 403);
    assert.ok(String(viewAsWriteBlock.json.error).startsWith('VIEW_AS_READ_ONLY'));

    // Institutional Admin closes submission & locks immutable snapshot
    const closeRes = await apiJson('POST', `/mira/institution/cycles/${cycleId}/close`, {
      declarationText: 'Institutional Authority confirms assessment submission closed with unavailable gaps transparently disclosed.',
    }, instAdminToken);
    assert.equal(closeRes.status, 200);
    assert.ok(closeRes.json.snapshotHash);

    // Post-closure edits blocked
    const lockedEdit = await apiJson('POST', `/mira/workspace/assignments/${sharedAssignmentId}/contribute`, {
      action: 'SAVE_DRAFT',
      notes: 'Attempted post-closure mutation',
    }, contribAToken);
    assert.equal(lockedEdit.status, 409);

    // Level 5 AI & Deterministic Assessment Job
    const ajRes = await apiJson('POST', `/mira/cycles/${cycleId}/assessment-jobs`, {}, employeeToken);
    assert.equal(ajRes.status, 200);
    assert.ok(['COMPLETED', 'COMPLETED_WITH_EXCEPTIONS'].includes(ajRes.json.job.status));

    // Admin-Triggered Generate Assessment Report (PDF + Public HTML draft)
    const rjRes = await apiJson('POST', `/mira/cycles/${cycleId}/report-jobs`, {}, employeeToken);
    assert.equal(rjRes.status, 201);
    reportJobId = rjRes.json.reportJob.id;
    publicSlug = rjRes.json.publicProfile.public_slug;
    assert.equal(rjRes.json.publicProfile.publication_status, 'DRAFT_PENDING_APPROVAL');

    // PDF downloads cleanly with %PDF- signature
    const pdfRes = await fetch(`${apiBase}/mira/report-jobs/${reportJobId}/pdf`, {
      headers: { Authorization: `Bearer ${instAdminToken}` },
    });
    assert.equal(pdfRes.status, 200);
    const pdfBuf = Buffer.from(await pdfRes.arrayBuffer());
    assert.ok(pdfBuf.subarray(0, 5).toString('utf8').startsWith('%PDF-'));

    // Public profile blocked until Institutional Approval (Section 14)
    const unapprovedPub = await apiJson('GET', `/mira/public/profiles/${publicSlug}`);
    assert.equal(unapprovedPub.status, 403);
    assert.equal(unapprovedPub.json.error, 'PUBLIC_PROFILE_NOT_APPROVED');

    // Institutional Authority approves Public Profile -> public route opens 200 OK without private contacts
    const approveRes = await apiJson('POST', `/mira/institution/cycles/${cycleId}/public-profile/approve`, {
      decision: 'APPROVED',
      note: 'Approved for institutional website linking',
    }, instAdminToken);
    assert.equal(approveRes.status, 200, `approve failed: ${JSON.stringify(approveRes.json)}`);
    assert.equal(approveRes.json.publicProfile.publication_status, 'PUBLISHED');

    const approvedPub = await apiJson('GET', `/mira/public/profiles/${publicSlug}`);
    assert.equal(approvedPub.status, 200);
    assert.equal(approvedPub.json.profile.institution.id, institutionId);

    // Next Quarter (Q2) creation reuses profile & suggests reusable evidence without copying answers
    const q2Res = await apiJson('POST', '/mira/institution/cycles', {
      quarterStage: 'Q2_EFFECTIVENESS',
      priorCycleId: cycleId,
    }, instAdminToken);
    assert.equal(q2Res.status, 201);
    assert.equal(q2Res.json.cycle.quarter_stage, 'Q2_EFFECTIVENESS');
    assert.ok(q2Res.json.reusableEvidenceSuggestions.length >= 1);
  });

  it('6. Real Headless Chrome Verification of MIRA Screens (No Payment Forms, Zero Page Errors)', async () => {
    const context = await browser!.newContext({ viewport: { width: 1366, height: 860 } });
    const page = await context.newPage();
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));

    // Check 11-Engine Catalogue & Detail Page
    await page.goto(`${viteUrl}/mira/engines`, { waitUntil: 'networkidle' });
    await page.getByText('QAI').first().waitFor({ timeout: 12000 });
    const enginesText = await page.textContent('body');
    assert.ok(enginesText?.includes('ARII'));
    assert.ok(enginesText?.includes('QAI'));
    assert.ok(enginesText?.includes('Mapping Incomplete'));

    await page.goto(`${viteUrl}/mira/engines/RRI`, { waitUntil: 'networkidle' });
    await page.getByText('Research Readiness Index').first().waitFor({ timeout: 12000 });
    const rriText = await page.textContent('body');
    assert.ok(rriText?.includes('Research Readiness Index'));
    assert.ok(rriText?.includes('SHR-14'));

    // Check payment removal on /ecri/engagement
    await page.goto(`${viteUrl}/ecri/engagement`, { waitUntil: 'networkidle' });
    try {
      await page.getByText('Payment-Free').first().waitFor({ timeout: 12000 });
    } catch (e) {
      console.error('DEBUG /ecri/engagement body:', await page.textContent('body'));
      throw e;
    }
    const engText = await page.textContent('body');
    assert.ok(engText?.includes('Payment-Free Institutional Provisioning'));
    assert.ok(!engText?.toLowerCase().includes('card number'));

    // Check Approved Public Institutional Profile UI
    await page.goto(`${viteUrl}/mira/public/${publicSlug}`, { waitUntil: 'networkidle' });
    await page.getByText('MIRA Verified Test University').first().waitFor({ timeout: 12000 });
    const pubText = await page.textContent('body');
    assert.ok(pubText?.includes('MIRA Verified Test University'));
    assert.ok(pubText?.includes('Students'));
    assert.ok(pubText?.includes('Employers & Recruiters'));

    // Sign in via MIRA UI (/mira/login) as Super Admin and verify Admin Hub renders cleanly
    await page.goto(`${viteUrl}/mira/login`, { waitUntil: 'networkidle' });
    await page.fill('input[type="email"]', 'superadmin@miraedu.org');
    await page.fill('input[type="password"]', 'admin123');
    await Promise.all([
      page.waitForURL('**/mira/admin', { timeout: 15000 }),
      page.click('button[type="submit"]'),
    ]);
    await page.getByText('Total Institutions').first().waitFor({ timeout: 12000 });
    const adminText = await page.textContent('body');
    assert.ok(adminText?.includes('MIRA Super Admin Central Governance'));

    // Sign in via UI as MIRA Employee and verify /mira/operations renders
    await page.evaluate(() => (globalThis as any).localStorage.clear());
    await page.goto(`${viteUrl}/mira/login`, { waitUntil: 'networkidle' });
    await page.fill('input[type="email"]', 'advisor@miraedu.org');
    await page.fill('input[type="password"]', 'MiraEmployee#2026!');
    await Promise.all([
      page.waitForURL('**/mira/operations', { timeout: 15000 }),
      page.click('button[type="submit"]'),
    ]);
    await page.getByText('Allocated Institutions').first().waitFor({ timeout: 12000 });
    const opsText = await page.textContent('body');
    assert.ok(opsText?.includes('MIRA Operations & Institutional Onboarding Hub'));

    // Verify Role-Owner Multi-Role Task Workspace (/mira/workspace) renders live tasks & roles
    await page.evaluate((tok) => {
      (globalThis as any).localStorage.setItem('mira.session', JSON.stringify({
        token: tok,
        user: { id: 'u', email: 'contrib@mirauniv.edu', name: 'Arjun Mehta', role: 'role_owner' },
        institution: { id: 'i', name: 'MIRA Verified Test University' },
      }));
    }, contribAToken);
    await page.goto(`${viteUrl}/mira/workspace`, { waitUntil: 'networkidle' });
    await page.getByText('Held Institutional Roles').first().waitFor({ timeout: 12000 });
    const wkText = await page.textContent('body');
    assert.ok(wkText?.includes('Role-Owner & Contributor Task Workspace'));

    // Verify Institutional Admin Hub (/mira/institution) renders cleanly
    await page.evaluate((tok) => {
      (globalThis as any).localStorage.setItem('mira.session', JSON.stringify({
        token: tok,
        user: { id: 'ia', email: 'principal@mirauniv.edu', name: 'Dr. Kavita Rao', role: 'institution_admin' },
        institution: { id: 'i', name: 'MIRA Verified Test University' },
      }));
    }, instAdminToken);
    await page.goto(`${viteUrl}/mira/institution`, { waitUntil: 'networkidle' });
    await page.getByText('Provisioned Engines').first().waitFor({ timeout: 12000 });
    const instText = await page.textContent('body');
    assert.ok(instText?.includes('Institutional Admin Hub'));

    assert.equal(errors.length, 0, `Unexpected browser page errors: ${errors.join(' | ')}`);
    await context.close();
  });
});
