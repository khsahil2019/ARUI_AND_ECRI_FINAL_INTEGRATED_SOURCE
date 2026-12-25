import { before, describe, it, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import app from '../server.js';
import { query } from '../db/index.js';
import { migrate } from '../db/migrate.js';
import { seed } from '../db/seed.js';
import { getJwtSecret } from '../middleware/auth.js';

function startTestServer(): Promise<{ server: http.Server; baseUrl: string }> {
  return new Promise((resolve) => {
    const server = app.listen(0, '127.0.0.1', () => {
      const addr = server.address() as { port: number };
      resolve({ server, baseUrl: `http://127.0.0.1:${addr.port}/api/v1` });
    });
  });
}

function buildValidPdfBuffer(label: string): Buffer {
  const randomPayload = crypto.randomBytes(64).toString('hex');
  return Buffer.from(
    `%PDF-1.4\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n2 0 obj\n<< /Type /Pages /Kids [] /Count 0 >>\nendobj\n% ${label} ${randomPayload}\n%%EOF\n`,
    'utf8',
  );
}

describe('ARII Evidence Repository, Canonical 20 Seed & Multipart Upload/Download', () => {
  const cleanupInstIds: string[] = [];
  const cleanupUserIds: string[] = [];
  const cleanupUploadPaths: string[] = [];

  before(async () => {
    await migrate();
    await seed();
  });

  after(async () => {
    for (const relPath of cleanupUploadPaths) {
      const abs = path.resolve(process.cwd(), relPath);
      if (abs.startsWith(path.resolve(process.cwd(), 'uploads')) && fs.existsSync(abs)) {
        fs.unlinkSync(abs);
      }
    }
    for (const uId of cleanupUserIds) {
      await query(`DELETE FROM users WHERE id = $1`, [uId]).catch(() => {});
    }
    for (const iId of cleanupInstIds) {
      await query(`DELETE FROM institutions WHERE id = $1`, [iId]).catch(() => {});
    }
  });

  it('seeds all 20 canonical ARII v4.0 evidence requirements without mixing ECRI or IIRA', async () => {

    const aruiMv = (
      await query(`SELECT id FROM methodology_versions WHERE product_code = 'arui' AND is_active = true LIMIT 1`)
    ).rows[0];
    const ecriMv = (
      await query(`SELECT id FROM methodology_versions WHERE product_code = 'ecri' AND is_active = true LIMIT 1`)
    ).rows[0];
    const iiraMv = (
      await query(`SELECT id FROM methodology_versions WHERE product_code = 'iira' AND is_active = true LIMIT 1`)
    ).rows[0];

    assert.ok(aruiMv?.id, 'ARII methodology version must exist');
    assert.ok(ecriMv?.id, 'ECRI methodology version must exist');
    assert.ok(iiraMv?.id, 'IIRA methodology version must exist');

    const aruiReqs = (
      await query(`SELECT * FROM evidence_requirements WHERE methodology_version_id = $1 ORDER BY domain_code, code`, [
        aruiMv.id,
      ])
    ).rows;
    const ecriReqs = (
      await query(`SELECT * FROM evidence_requirements WHERE methodology_version_id = $1`, [ecriMv.id])
    ).rows;
    const iiraReqs = (
      await query(`SELECT * FROM evidence_requirements WHERE methodology_version_id = $1`, [iiraMv.id])
    ).rows;

    assert.equal(aruiReqs.length, 20, `Expected exactly 20 canonical ARII v4.0 requirements, got ${aruiReqs.length}`);
    assert.equal(ecriReqs.length, 132, `Expected 132 ECRI requirements, got ${ecriReqs.length}`);
    assert.equal(iiraReqs.length, 25, `Expected 25 IIRA requirements, got ${iiraReqs.length}`);

    const aruiDomains = new Set(aruiReqs.map((r: any) => r.domain_code));
    assert.equal(aruiDomains.size, 11, 'All 11 ARII domains (D01-D11) must be represented in the 20 requirements');

    for (const r of aruiReqs) {
      const lower = `${r.title} ${r.display_title || ''}`.toLowerCase();
      assert.ok(!lower.includes('employer demand'), `ARII requirement leaked ECRI term: ${r.title}`);
      assert.ok(!lower.includes('corporate advisory'), `ARII requirement leaked ECRI term: ${r.title}`);
      assert.notEqual(r.domain_code, 'GLOBAL', 'ARII requirements must not contain IIRA GLOBAL pack rows');
      assert.ok(r.metric_link && /^D\d{2}-I\d{2}$/.test(r.metric_link), `ARII requirement missing canonical metric_link: ${r.code}`);
    }
  });

  it('handles multipart PDF uploads, SHA-256 hashes, duplicate rejection, pack preservation, validation errors, and byte-exact downloads', async () => {

    const { server, baseUrl } = await startTestServer();
    try {
      const aruiVerId = (
        await query(`SELECT id FROM methodology_versions WHERE product_code = 'arui' AND is_active = true LIMIT 1`)
      ).rows[0].id;
      const ecriVerId = (
        await query(`SELECT id FROM methodology_versions WHERE product_code = 'ecri' AND is_active = true LIMIT 1`)
      ).rows[0].id;

      const suffix = `${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
      const instA = (
        await query(
          `INSERT INTO institutions (name, slug, country, state, district)
           VALUES ($1, $2, 'India', 'Karnataka', 'Bengaluru Urban') RETURNING id`,
          [`Evidence Test Univ A ${suffix}`, `ev-test-a-${suffix}`],
        )
      ).rows[0];
      cleanupInstIds.push(instA.id);

      const instB = (
        await query(
          `INSERT INTO institutions (name, slug, country, state, district)
           VALUES ($1, $2, 'India', 'Delhi', 'New Delhi') RETURNING id`,
          [`Evidence Test Univ B ${suffix}`, `ev-test-b-${suffix}`],
        )
      ).rows[0];
      cleanupInstIds.push(instB.id);

      const hash = await bcrypt.hash('EvidenceTest#2026!', 6);
      const userA = (
        await query(
          `INSERT INTO users (institution_id, email, password_hash, name, role)
           VALUES ($1, $2, $3, 'Univ A Lead', 'INSTITUTION_ADMIN') RETURNING id`,
          [instA.id, `uva.${suffix}@test.edu`, hash],
        )
      ).rows[0];
      cleanupUserIds.push(userA.id);

      const userB = (
        await query(
          `INSERT INTO users (institution_id, email, password_hash, name, role)
           VALUES ($1, $2, $3, 'Univ B Lead', 'INSTITUTION_ADMIN') RETURNING id`,
          [instB.id, `uvb.${suffix}@test.edu`, hash],
        )
      ).rows[0];
      cleanupUserIds.push(userB.id);

      await query(
        `INSERT INTO engine_entitlements (institution_id, product_code, status, cycle, activated_at)
         VALUES ($1, 'arui', 'ACTIVE', '2026-2027', NOW()),
                ($1, 'ecri', 'ACTIVE', '2026-2027', NOW()),
                ($2, 'arui', 'ACTIVE', '2026-2027', NOW())`,
        [instA.id, instB.id],
      );

      const asmA = (
        await query(
          `INSERT INTO assessments (product_code, institution_id, methodology_version_id, title, status, stage)
           VALUES ('arui', $1, $2, 'ARII Evidence Test A', 'EVIDENCE', 'evidence') RETURNING id`,
          [instA.id, aruiVerId],
        )
      ).rows[0].id;

      const asmAEcri = (
        await query(
          `INSERT INTO assessments (product_code, institution_id, methodology_version_id, title, status, stage)
           VALUES ('ecri', $1, $2, 'ECRI Isolation Check A', 'EVIDENCE', 'evidence') RETURNING id`,
          [instA.id, ecriVerId],
        )
      ).rows[0].id;

      const asmB = (
        await query(
          `INSERT INTO assessments (product_code, institution_id, methodology_version_id, title, status, stage)
           VALUES ('arui', $1, $2, 'ARII Evidence Test B', 'EVIDENCE', 'evidence') RETURNING id`,
          [instB.id, aruiVerId],
        )
      ).rows[0].id;

      const secret = getJwtSecret();
      const tokenA = jwt.sign(
        { id: userA.id, email: `uva.${suffix}@test.edu`, role: 'INSTITUTION_ADMIN', institutionId: instA.id, engine: 'arii', productCode: 'arii' },
        secret,
      );
      const tokenAEcri = jwt.sign(
        { id: userA.id, email: `uva.${suffix}@test.edu`, role: 'INSTITUTION_ADMIN', institutionId: instA.id, engine: 'ecri', productCode: 'ecri' },
        secret,
      );
      const tokenB = jwt.sign(
        { id: userB.id, email: `uvb.${suffix}@test.edu`, role: 'INSTITUTION_ADMIN', institutionId: instB.id, engine: 'arii', productCode: 'arii' },
        secret,
      );

      // 1. Verify GET /assessments/:id/evidence returns 20 canonical ARII requirements and no ECRI mix
      const aruiViewRes = await fetch(`${baseUrl}/assessments/${asmA}/evidence`, {
        headers: { Authorization: `Bearer ${tokenA}`, 'x-engine': 'arii' },
      });
      assert.equal(aruiViewRes.status, 200);
      const aruiView = (await aruiViewRes.json()) as any;
      assert.equal(aruiView.requests.length, 20, `ARII endpoint must return all 20 canonical requirements`);
      const hasEcriText = aruiView.requests.some((r: any) => /employer demand|corporate advisory/i.test(r.label));
      assert.equal(hasEcriText, false, 'ARII evidence view must never contain ECRI requirements');

      const ecriViewRes = await fetch(`${baseUrl}/assessments/${asmAEcri}/evidence`, {
        headers: { Authorization: `Bearer ${tokenAEcri}`, 'x-engine': 'ecri' },
      });
      assert.equal(ecriViewRes.status, 200);
      const ecriView = (await ecriViewRes.json()) as any;
      assert.equal(ecriView.requests.length, 20);
      assert.ok(
        ecriView.requests.every((r: any) => !/Representative evidence supporting/i.test(r.label)),
        'ECRI evidence view must remain strictly isolated from ARII items',
      );

      // 2. Real multipart/form-data PDF upload with metadata & selected evidence pack IDs
      const pdfBytes1 = buildValidPdfBuffer(`AI-Governance-Policy-${suffix}`);
      const expectedHash1 = crypto.createHash('sha256').update(pdfBytes1).digest('hex');

      const fd1 = new FormData();
      fd1.append('file', new Blob([pdfBytes1], { type: 'application/pdf' }), 'AI_Governance_Charter_2026.pdf');
      fd1.append('assessmentId', asmA);
      fd1.append('title', 'Institutional AI Governance Charter 2026');
      fd1.append('kind', 'document');
      fd1.append('evidenceType', 'policy');
      fd1.append('scope', 'Faculty / school');
      fd1.append('periodStart', '2025-01');
      fd1.append('periodEnd', '2026-12');
      fd1.append('description', 'Senate-approved charter covering generative AI governance');
      fd1.append('fulfilsRequestIds', JSON.stringify(['D01-E01', 'D02-E01']));
      fd1.append('selectedPackIds', JSON.stringify(['EV01', 'EV03']));

      const upRes1 = await fetch(`${baseUrl}/assessments/${asmA}/evidence`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${tokenA}`, 'x-engine': 'arii' },
        body: fd1,
      });
      assert.equal(upRes1.status, 201, `Expected 201 for valid PDF upload, got ${upRes1.status}`);
      const item1 = (await upRes1.json()) as any;
      assert.equal(item1.title, 'Institutional AI Governance Charter 2026');
      assert.equal(item1.evidenceType, 'policy');
      assert.equal(item1.assessmentId, asmA);
      assert.equal(item1.fileName, 'AI_Governance_Charter_2026.pdf');
      assert.equal(item1.fileSize, pdfBytes1.length);
      assert.equal(item1.fileHash, expectedHash1);
      assert.deepEqual(item1.fulfilsRequestIds, ['D01-E01', 'D02-E01']);
      assert.deepEqual(item1.selectedPackIds, ['EV01', 'EV03']);
      assert.ok(item1.proposedSupports.includes('D01-I01'));
      assert.ok(item1.proposedSupports.includes('D02-I01'));

      const dbRow1 = (await query(`SELECT * FROM evidence_items WHERE id = $1`, [item1.id])).rows[0];
      assert.ok(dbRow1?.file_path);
      cleanupUploadPaths.push(dbRow1.file_path);
      assert.equal(dbRow1.file_hash, expectedHash1);
      assert.deepEqual(dbRow1.fulfils_request_ids_json, ['D01-E01', 'D02-E01']);
      assert.deepEqual(dbRow1.selected_pack_ids_json, ['EV01', 'EV03']);

      // 3. Duplicate file upload to the SAME assessment -> HTTP 409
      const dupFd = new FormData();
      dupFd.append('file', new Blob([pdfBytes1], { type: 'application/pdf' }), 'Renamed_Copy_Charter.pdf');
      dupFd.append('assessmentId', asmA);
      dupFd.append('title', 'Renamed Duplicate Copy');
      dupFd.append('kind', 'document');
      dupFd.append('evidenceType', 'policy');

      const dupRes = await fetch(`${baseUrl}/assessments/${asmA}/evidence`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${tokenA}`, 'x-engine': 'arii' },
        body: dupFd,
      });
      assert.equal(dupRes.status, 409, 'Identical binary upload inside same assessment must be rejected with 409');
      const dupBody = (await dupRes.json()) as any;
      assert.equal(dupBody.code, 'DUPLICATE_FILE');
      assert.equal(dupBody.existingEvidenceId, item1.id);

      // Same file uploaded to a DIFFERENT assessment (Tenant B) succeeds independently
      const crossAsmFd = new FormData();
      crossAsmFd.append('file', new Blob([pdfBytes1], { type: 'application/pdf' }), 'Tenant_B_Charter.pdf');
      crossAsmFd.append('assessmentId', asmB);
      crossAsmFd.append('title', 'Tenant B Shared Template');
      crossAsmFd.append('kind', 'document');
      crossAsmFd.append('evidenceType', 'policy');

      const crossAsmRes = await fetch(`${baseUrl}/assessments/${asmB}/evidence`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${tokenB}`, 'x-engine': 'arii' },
        body: crossAsmFd,
      });
      assert.equal(crossAsmRes.status, 201);
      const itemB = (await crossAsmRes.json()) as any;
      const dbRowB = (await query(`SELECT file_path FROM evidence_items WHERE id = $1`, [itemB.id])).rows[0];
      if (dbRowB?.file_path) cleanupUploadPaths.push(dbRowB.file_path);

      // 4. Unsupported extension (.exe), spoofed PDF, empty 0-byte file, mismatched assessmentId, oversized file
      const exeFd = new FormData();
      exeFd.append('file', new Blob([Buffer.from('MZ\x90\x00binary')], { type: 'application/x-msdownload' }), 'malware.exe');
      exeFd.append('title', 'Executable Test');
      exeFd.append('evidenceType', 'policy');
      const exeRes = await fetch(`${baseUrl}/assessments/${asmA}/evidence`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${tokenA}`, 'x-engine': 'arii' },
        body: exeFd,
      });
      assert.equal(exeRes.status, 400, '.exe extension must return clean HTTP 400 (never 500)');
      const exeBody = (await exeRes.json()) as any;
      assert.equal(exeBody.code, 'UNSUPPORTED_FILE');

      const spoofFd = new FormData();
      spoofFd.append('file', new Blob([Buffer.from('MZ\x90\x00not-a-pdf')], { type: 'application/pdf' }), 'spoofed.pdf');
      spoofFd.append('title', 'Spoofed PDF');
      spoofFd.append('evidenceType', 'policy');
      const spoofRes = await fetch(`${baseUrl}/assessments/${asmA}/evidence`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${tokenA}`, 'x-engine': 'arii' },
        body: spoofFd,
      });
      assert.equal(spoofRes.status, 400, 'Non-PDF bytes with .pdf extension must return 400');
      assert.equal(((await spoofRes.json()) as any).code, 'INVALID_PDF');

      const emptyFd = new FormData();
      emptyFd.append('file', new Blob([Buffer.alloc(0)], { type: 'application/pdf' }), 'empty.pdf');
      emptyFd.append('title', 'Empty PDF');
      emptyFd.append('evidenceType', 'policy');
      const emptyRes = await fetch(`${baseUrl}/assessments/${asmA}/evidence`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${tokenA}`, 'x-engine': 'arii' },
        body: emptyFd,
      });
      assert.equal(emptyRes.status, 400, '0-byte file must return 400');
      assert.equal(((await emptyRes.json()) as any).code, 'EMPTY_FILE');

      // Oversized (> 25 MB) file -> HTTP 413 cleanly
      const overBuf = Buffer.alloc(25 * 1024 * 1024 + 2048);
      Buffer.from('%PDF-1.4\n').copy(overBuf, 0);
      const overFd = new FormData();
      overFd.append('file', new Blob([overBuf], { type: 'application/pdf' }), 'huge_25mb_plus.pdf');
      overFd.append('title', 'Oversized PDF');
      overFd.append('evidenceType', 'policy');
      const overRes = await fetch(`${baseUrl}/assessments/${asmA}/evidence`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${tokenA}`, 'x-engine': 'arii' },
        body: overFd,
      });
      assert.equal(overRes.status, 413, 'Oversized upload (>25MB) must return HTTP 413 cleanly');
      assert.equal(((await overRes.json()) as any).code, 'FILE_TOO_LARGE');

      // Mismatched assessmentId -> HTTP 400
      const mismatchFd = new FormData();
      mismatchFd.append('file', new Blob([buildValidPdfBuffer('Mismatch')], { type: 'application/pdf' }), 'mismatch.pdf');
      mismatchFd.append('assessmentId', asmB);
      mismatchFd.append('title', 'Mismatch');
      mismatchFd.append('evidenceType', 'policy');
      const mismatchRes = await fetch(`${baseUrl}/assessments/${asmA}/evidence`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${tokenA}`, 'x-engine': 'arii' },
        body: mismatchFd,
      });
      assert.equal(mismatchRes.status, 400, 'Mismatched assessmentId must return 400');

      // 5. Authenticated Download & Byte-Exact Verification
      const unauthDl = await fetch(`${baseUrl}/assessments/${asmA}/evidence/${item1.id}/file`);
      assert.equal(unauthDl.status, 401, 'Unauthenticated download must return 401');

      const wrongTenantDl = await fetch(`${baseUrl}/assessments/${asmA}/evidence/${item1.id}/file`, {
        headers: { Authorization: `Bearer ${tokenB}`, 'x-engine': 'arii' },
      });
      assert.equal(wrongTenantDl.status, 403, 'Cross-tenant download must return 403');

      const authDl = await fetch(`${baseUrl}/assessments/${asmA}/evidence/${item1.id}/file`, {
        headers: { Authorization: `Bearer ${tokenA}`, 'x-engine': 'arii' },
      });
      assert.equal(authDl.status, 200, 'Authenticated owner download must return 200');
      assert.equal(authDl.headers.get('x-content-sha256'), expectedHash1);
      const downloadedBytes = Buffer.from(await authDl.arrayBuffer());
      assert.equal(
        Buffer.compare(downloadedBytes, pdfBytes1),
        0,
        'Downloaded bytes must match original uploaded PDF byte-for-byte',
      );
      assert.equal(
        crypto.createHash('sha256').update(downloadedBytes).digest('hex'),
        expectedHash1,
        'Downloaded byte SHA-256 must match stored fileHash',
      );

      // Cookie-based authenticated download check
      const cookieDl = await fetch(`${baseUrl}/assessments/${asmA}/evidence/${item1.id}/file`, {
        headers: { Cookie: `token=${tokenA}`, 'x-engine': 'arii' },
      });
      assert.equal(cookieDl.status, 200, 'Cookie-authenticated download must return 200');
      assert.equal(Buffer.compare(Buffer.from(await cookieDl.arrayBuffer()), pdfBytes1), 0);
    } finally {
      await new Promise((r) => server.close(r));
    }
  });
});
