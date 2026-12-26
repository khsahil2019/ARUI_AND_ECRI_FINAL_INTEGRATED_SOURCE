import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { pool, query } from '../db/index.js';
import { migrate } from '../db/migrate.js';
import { seed } from '../db/seed.js';
import { evaluateSafeguardGates } from '../modules/arii/safeguards.service.js';
import { evaluateAndSyncAdaptiveProbes } from '../modules/arii/adaptiveProbes.service.js';

describe('Safeguards & Adaptive Probes Evidence Schema Integration', () => {
  const cleanupInstIds: string[] = [];
  const cleanupUserIds: string[] = [];

  let instId = '';
  let userId = '';
  let assessorId = '';
  let asmId = '';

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
        [`Safeguard Schema Uni ${hex}`, `safeguard-schema-${hex}`]
      )
    ).rows[0].id;
    cleanupInstIds.push(instId);

    const hash = await bcrypt.hash('SafeguardTest#2026!', 6);
    userId = (
      await query(
        `INSERT INTO users (institution_id, email, password_hash, name, role)
         VALUES ($1, $2, $3, 'Inst Admin', 'INSTITUTION_ADMIN') RETURNING id`,
        [instId, `sg.inst.${hex}@test.edu`, hash]
      )
    ).rows[0].id;
    cleanupUserIds.push(userId);

    assessorId = (
      await query(
        `INSERT INTO users (institution_id, email, password_hash, name, role)
         VALUES (NULL, $1, $2, 'Schema Assessor', 'ASSESSOR') RETURNING id`,
        [`sg.assessor.${hex}@test.edu`, hash]
      )
    ).rows[0].id;
    cleanupUserIds.push(assessorId);

    asmId = (
      await query(
        `INSERT INTO assessments (product_code, institution_id, methodology_version_id, title, status, stage)
         VALUES ('arui', $1, $2, 'Safeguard & Probe Integration Test', 'ASSESSOR_REVIEW', 'assessor_review') RETURNING id`,
        [instId, verId]
      )
    ).rows[0].id;
  });

  after(async () => {
    for (const iId of cleanupInstIds) {
      await query(`DELETE FROM arii_adaptive_probe_instances WHERE institution_id = $1`, [iId]).catch(() => {});
      await query(`DELETE FROM assessments WHERE institution_id = $1`, [iId]).catch(() => {});
      await query(`DELETE FROM institutions WHERE id = $1`, [iId]).catch(() => {});
    }
    for (const uId of cleanupUserIds) {
      await query(`DELETE FROM users WHERE id = $1`, [uId]).catch(() => {});
    }
    await pool.end().catch(() => {});
  });

  it('executes zero failing SQL queries or invalid evidence_items.temporal_validity_status references', async () => {
    const executedQueries: Array<{ sql: string; error?: string }> = [];
    const originalQuery = pool.query.bind(pool) as any;

    // Spy on every SQL query sent to PostgreSQL so swallowed fallbacks / 42703 errors are impossible to hide
    (pool as any).query = async (text: any, params?: any) => {
      const sql = typeof text === 'string' ? text : String(text?.text || '');
      const entry: { sql: string; error?: string } = { sql };
      executedQueries.push(entry);
      try {
        return await originalQuery(text, params);
      } catch (err: any) {
        entry.error = `${err?.code || 'ERR'}: ${err?.message || String(err)}`;
        throw err;
      }
    };

    try {
      await evaluateSafeguardGates(asmId);
      await evaluateAndSyncAdaptiveProbes({ assessmentId: asmId });
    } finally {
      (pool as any).query = originalQuery;
    }

    const failedQueries = executedQueries.filter((q) => q.error);
    assert.equal(
      failedQueries.length,
      0,
      `Expected zero PostgreSQL errors, but caught: ${JSON.stringify(failedQueries)}`
    );

    for (const q of executedQueries) {
      assert.equal(
        /\be\.temporal_validity_status\b/i.test(q.sql),
        false,
        `SQL must never reference e.temporal_validity_status: ${q.sql}`
      );
      if (/\bFROM\s+evidence_items\b/i.test(q.sql) && !/\bevidence_reviews\b/i.test(q.sql)) {
        assert.equal(
          /\btemporal_validity_status\b/i.test(q.sql),
          false,
          `Plain evidence_items query must not select temporal_validity_status: ${q.sql}`
        );
      }
    }

    // Real SQL errors (e.g. malformed UUID) must surface rather than being silently swallowed
    await assert.rejects(
      () => evaluateSafeguardGates('not-a-valid-uuid'),
      (err: any) => Boolean(err?.code || err?.message)
    );
    await assert.rejects(
      () => evaluateAndSyncAdaptiveProbes({ assessmentId: 'not-a-valid-uuid' }),
      (err: any) => Boolean(err?.code || err?.message)
    );
  });

  it('uses latest evidence_reviews temporal validity without duplicating evidence records across multiple reviews', async () => {
    // Seed metric_assessments for GATE-01 (D02-I04) + test metrics D03-I01, D04-I01, D01-I01
    for (const code of ['D02-I04', 'D03-I01', 'D04-I01', 'D01-I01']) {
      await query(
        `INSERT INTO metric_assessments (assessment_id, metric_full_code, domain_code, maturity, implementation, outcomes, is_na, score)
         VALUES ($1, $2, $3, 4, 4, 1, false, 70.00)
         ON CONFLICT DO NOTHING`,
        [asmId, code, code.split('-')[0]]
      );
    }

    // Helper to insert an evidence item linked to a metric
    async function insertEvidence(title: string, metricCode: string | null, status = 'REVIEWED', expiresAt: string | null = null) {
      const evId = (
        await query(
          `INSERT INTO evidence_items
             (assessment_id, title, file_name, file_path, evidence_level, status, uploader_id, expires_at)
           VALUES ($1, $2, $3, $4, 'E2', $5, $6, $7)
           RETURNING id`,
          [asmId, title, `${title}.pdf`, `/tmp/${title}.pdf`, status, userId, expiresAt]
        )
      ).rows[0].id;
      if (metricCode) {
        await query(
          `INSERT INTO evidence_metric_links (evidence_id, metric_full_code, is_primary)
           VALUES ($1, $2, true)`,
          [evId, metricCode]
        );
      }
      return evId as string;
    }

    // 1. ev1 (D02-I04 / GATE-01) has multiple reviews: stale old 'expired'/'E1', newer 'valid'/'E3'
    const ev1 = await insertEvidence('sg-ev1-recovered', 'D02-I04');
    await query(
      `INSERT INTO evidence_reviews (evidence_id, assessor_id, level, authenticity_status, temporal_validity_status, created_at)
       VALUES ($1, $2, 'E1', 'verified', 'expired', NOW() - INTERVAL '10 days'),
              ($1, $2, 'E2', 'verified', 'expired', NOW() - INTERVAL '5 days'),
              ($1, $2, 'E3', 'verified', 'valid', NOW() - INTERVAL '1 day')`,
      [ev1, assessorId]
    );

    // 2. ev2 (D04-I01) recovered from older 'expired'/'E1' to latest 'valid'/'E3' -> must NOT trigger EXPIRED_EVIDENCE or WEAK_EVIDENCE
    const ev2 = await insertEvidence('ap-ev2-recovered', 'D04-I01');
    await query(
      `INSERT INTO evidence_reviews (evidence_id, assessor_id, level, authenticity_status, temporal_validity_status, created_at)
       VALUES ($1, $2, 'E1', 'verified', 'expired', NOW() - INTERVAL '8 days'),
              ($1, $2, 'E3', 'verified', 'valid', NOW() - INTERVAL '1 day')`,
      [ev2, assessorId]
    );

    // 3. ev3 (D03-I01) degraded from older 'valid'/'E3' to latest 'expired'/'E3' -> MUST trigger EXPIRED_EVIDENCE
    const ev3 = await insertEvidence('ap-ev3-expired-latest', 'D03-I01');
    await query(
      `INSERT INTO evidence_reviews (evidence_id, assessor_id, level, authenticity_status, temporal_validity_status, created_at)
       VALUES ($1, $2, 'E3', 'verified', 'valid', NOW() - INTERVAL '8 days'),
              ($1, $2, 'E3', 'verified', 'expired', NOW() - INTERVAL '1 hour')`,
      [ev3, assessorId]
    );

    // 4. ev4 (D01-I01) downgraded from older 'E3'/'valid' to latest 'E1'/'valid' -> MUST trigger WEAK_EVIDENCE
    const ev4 = await insertEvidence('ap-ev4-downgraded-level', 'D01-I01');
    await query(
      `INSERT INTO evidence_reviews (evidence_id, assessor_id, level, authenticity_status, temporal_validity_status, created_at)
       VALUES ($1, $2, 'E3', 'verified', 'valid', NOW() - INTERVAL '8 days'),
              ($1, $2, 'E1', 'verified', 'valid', NOW() - INTERVAL '1 hour')`,
      [ev4, assessorId]
    );

    const gatesBefore = await evaluateSafeguardGates(asmId);
    const gate01Before = gatesBefore.gates.find((g) => g.gateId === 'GATE-01');
    const gate06Before = gatesBefore.gates.find((g) => g.gateId === 'GATE-06');
    assert.equal(gate01Before?.result, 'PASS', 'Latest E3+valid review should satisfy GATE-01');
    assert.equal(gate06Before?.result, 'PASS', 'Reviewed evidence with latest valid status should satisfy GATE-06');

    const probeSync = await evaluateAndSyncAdaptiveProbes({ assessmentId: asmId });
    const hasProbe = (metricCode: string, triggerType: string) =>
      probeSync.probes.some((p: any) => p.metric_code === metricCode && p.trigger_type === triggerType);

    assert.equal(hasProbe('D04-I01', 'EXPIRED_EVIDENCE'), false, 'Older expired review must not falsely trigger EXPIRED_EVIDENCE');
    assert.equal(hasProbe('D04-I01', 'WEAK_EVIDENCE'), false, 'Latest E3 review must satisfy operational evidence check');
    assert.equal(hasProbe('D03-I01', 'EXPIRED_EVIDENCE'), true, 'Latest expired review must trigger EXPIRED_EVIDENCE');
    assert.equal(hasProbe('D01-I01', 'WEAK_EVIDENCE'), true, 'Latest E1 review must trigger WEAK_EVIDENCE');

    // Now expire ev1 with a newer review and add unlinked invalid evidence review -> GATE-01 degrades and GATE-06 fails
    await query(
      `INSERT INTO evidence_reviews (evidence_id, assessor_id, level, authenticity_status, temporal_validity_status, created_at)
       VALUES ($1, $2, 'E3', 'verified', 'expired', NOW())`,
      [ev1, assessorId]
    );
    const evUnlinkedInvalid = await insertEvidence('sg-ev-unlinked-invalid', null, 'REVIEWED');
    await query(
      `INSERT INTO evidence_reviews (evidence_id, assessor_id, level, authenticity_status, temporal_validity_status, created_at)
       VALUES ($1, $2, 'E2', 'verified', 'invalid', NOW())`,
      [evUnlinkedInvalid, assessorId]
    );

    const gatesAfter = await evaluateSafeguardGates(asmId);
    const gate01After = gatesAfter.gates.find((g) => g.gateId === 'GATE-01');
    const gate06After = gatesAfter.gates.find((g) => g.gateId === 'GATE-06');
    assert.equal(gate01After?.result, 'CONDITIONAL', 'Latest expired review must prevent PASS on GATE-01');
    assert.equal(gate06After?.result, 'FAIL', 'Invalid temporal_validity_status on evidence review must fail GATE-06');
  });
});
