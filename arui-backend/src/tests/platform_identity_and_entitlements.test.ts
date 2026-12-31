import { query } from '../db/index.js';
import { EntitlementService } from '../modules/entitlements/service.js';
import assert from 'assert';
import bcrypt from 'bcryptjs';

console.log('================================================================');
console.log('🏛️ MIRA PLATFORM IDENTITY & PAYMENT-FREE ENGINE PROVISIONING SUITE');
console.log('================================================================\n');

async function runPlatformIdentityTestSuite() {
  let passed = 0;
  let failed = 0;

  function test(name: string, fn: () => void | Promise<void>) {
    return (async () => {
      try {
        await fn();
        console.log(`  ✅ [PASS] ${name}`);
        passed++;
      } catch (err: any) {
        console.error(`  ❌ [FAIL] ${name}:`, err.message);
        failed++;
      }
    })();
  }

  const testEmail = `registrar_${Date.now()}@starlight.edu`;
  const testInstName = `Starlight Global University ${Date.now().toString().slice(-4)}`;
  let testInstitutionId: string;
  let testUserId: string;

  await test('Creates institution once and initializes unprovisioned engine scope (no payment status)', async () => {
    const instRes = await query(
      `INSERT INTO institutions (name, slug, institution_code) VALUES ($1, $2, $3) RETURNING id`,
      [testInstName, `starlight-${Date.now()}`, `MIRA-T-${Date.now().toString().slice(-5)}`]
    );
    testInstitutionId = instRes.rows[0].id;

    const hash = await bcrypt.hash('SecureUnivPass2026!', 10);
    const userRes = await query(
      `INSERT INTO users (institution_id, email, password_hash, name, role, designation, phone, email_verified)
       VALUES ($1, $2, $3, 'Dr. Marcus Vance', 'INSTITUTION_ADMIN', 'Vice-Chancellor', '+1-555-0199', true)
       RETURNING id`,
      [testInstitutionId, testEmail, hash]
    );
    testUserId = userRes.rows[0].id;

    const portfolio = await EntitlementService.getInstitutionPortfolio(testInstitutionId);
    assert.strictEqual(portfolio.institutionName, testInstName);
    assert.strictEqual(portfolio.totalActiveEngagements, 0);
    const ariiEnt = portfolio.entitlements.find((e) => e.canonicalProductCode === 'arii');
    const ecriEnt = portfolio.entitlements.find((e) => e.canonicalProductCode === 'ecri');
    assert.strictEqual(ariiEnt?.status, 'NOT_PROVISIONED');
    assert.strictEqual(ecriEnt?.status, 'NOT_PROVISIONED');
  });

  await test('Provisioning ARII activates ARII scope without payment while keeping ECRI unprovisioned', async () => {
    const prov = await EntitlementService.provisionEngine(testInstitutionId, 'ARII', testUserId, {
      actorRole: 'MIRA_EMPLOYEE',
    });
    assert.strictEqual(prov.status, 'ACTIVE');
    assert.strictEqual(prov.assessmentId !== undefined, true);

    const ariiCheck = await EntitlementService.checkEngineAccess(testInstitutionId, 'arui');
    const ecriCheck = await EntitlementService.checkEngineAccess(testInstitutionId, 'ecri');
    assert.strictEqual(ariiCheck.isAllowed, true);
    assert.strictEqual(ecriCheck.isAllowed, false);
    assert.strictEqual(ecriCheck.status, 'NOT_PROVISIONED');
  });

  await test('Provisioning ECRI adds ECRI under same institution without re-onboarding', async () => {
    const ecriProv = await EntitlementService.provisionEngine(testInstitutionId, 'ECRI', testUserId, {
      actorRole: 'MIRA_EMPLOYEE',
    });
    assert.strictEqual(ecriProv.status, 'ACTIVE');

    const portfolio = await EntitlementService.getInstitutionPortfolio(testInstitutionId);
    assert.strictEqual(portfolio.totalActiveEngagements, 2);
  });

  await test('Incomplete engines are blocked from normal activation absent Super Admin override (SHR-14)', async () => {
    let blocked = false;
    try {
      await EntitlementService.provisionEngine(testInstitutionId, 'TLI', testUserId, {
        actorRole: 'MIRA_EMPLOYEE',
      });
    } catch (err: any) {
      blocked = err.code === 'INCOMPLETE_ENGINE_BLOCKED';
    }
    assert.strictEqual(blocked, true);
  });

  console.log(`\nMIRA IDENTITY & PROVISIONING SUITE: ${passed} PASSED | ${failed} FAILED\n`);
  process.exit(failed > 0 ? 1 : 0);
}

runPlatformIdentityTestSuite().catch((err) => {
  console.error('Fatal Test Suite Error:', err);
  process.exit(1);
});
