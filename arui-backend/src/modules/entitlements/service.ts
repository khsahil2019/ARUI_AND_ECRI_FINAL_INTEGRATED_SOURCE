import { query } from '../../db/index.js';
import { normalizeProductCode, displayEngineCode, toMiraEngineCode } from '../../engines/index.js';
import type {
  EngineEntitlement,
  EntitlementStatus,
  PortfolioSummary,
} from './types.js';

/** Maps legacy internal 'arui' code to canonical 'arii' while leaving other codes untouched. */
export function canonicalEntitlementKey(rawCode?: string | null): string {
  const code = String(rawCode || '').trim().toLowerCase();
  return code === 'arui' ? 'arii' : code;
}

function dbProductCodeVariants(rawCode: string): string[] {
  const normalized = normalizeProductCode(rawCode);
  return normalized === 'arui' ? ['arui', 'arii'] : [normalized];
}

function normalizeProvisionedStatus(raw?: string | null): EntitlementStatus {
  const upper = String(raw || '').toUpperCase();
  if (upper === 'ACTIVE') return 'ACTIVE';
  if (upper === 'SUSPENDED') return 'SUSPENDED';
  if (upper === 'EXPIRED') return 'EXPIRED';
  return 'NOT_PROVISIONED';
}

function pickHigherPriorityStatus(current: string | undefined, incoming: string): EntitlementStatus {
  const normIn = normalizeProvisionedStatus(incoming);
  if (!current) return normIn;
  if (current === 'ACTIVE' || normIn === 'ACTIVE') return 'ACTIVE';
  if (normIn !== 'NOT_PROVISIONED') return normIn;
  return normalizeProvisionedStatus(current);
}

export class EntitlementService {
  /**
   * Builds the institution's active/provisioned engines map using canonical keys ('arii', 'ecri', 'iira', etc.)
   * completely free of payment dependencies or payment-pending states.
   */
  static async getEngineEntitlementsMap(
    institutionId: string,
    options?: {
      includeLegacyArui?: boolean;
      queryRunner?: { query: typeof query };
    }
  ): Promise<Record<string, EntitlementStatus>> {
    const runner = options?.queryRunner ?? { query };
    const entitlementsMap: Record<string, EntitlementStatus> = {};
    if (!institutionId) return entitlementsMap;

    // 1. Authoritative MIRA institution_engines table
    const ieRes = await runner.query(
      `SELECT engine_code, activation_status FROM institution_engines WHERE institution_id = $1`,
      [institutionId]
    ).catch(() => ({ rows: [] as any[] }));

    for (const row of ieRes.rows) {
      const key = String(row.engine_code || '').trim().toLowerCase();
      if (!key) continue;
      const mappedStatus =
        row.activation_status === 'ACTIVE' || row.activation_status === 'COMPLETED'
          ? 'ACTIVE'
          : row.activation_status === 'SUSPENDED'
            ? 'SUSPENDED'
            : 'NOT_PROVISIONED';
      entitlementsMap[key] = pickHigherPriorityStatus(entitlementsMap[key], mappedStatus);
    }

    // 2. Legacy engine_entitlements synchronization (excluding removed payment statuses)
    const entRes = await runner.query(
      `SELECT product_code, status FROM engine_entitlements WHERE institution_id = $1`,
      [institutionId]
    );
    for (const ent of entRes.rows) {
      const canonical = canonicalEntitlementKey(ent.product_code);
      if (!canonical) continue;
      entitlementsMap[canonical] = pickHigherPriorityStatus(
        entitlementsMap[canonical],
        String(ent.status || 'NOT_PROVISIONED')
      );
    }

    if (options?.includeLegacyArui && entitlementsMap['arii'] !== undefined) {
      entitlementsMap['arui'] = entitlementsMap['arii'];
    }
    return entitlementsMap;
  }

  /**
   * Retrieves institutional assessment portfolio across MIRA catalogue & provisioned engines (zero payment fields).
   */
  static async getInstitutionPortfolio(
    institutionId: string,
    options?: { canonicalProductCodes?: boolean; includeLegacyArui?: boolean }
  ): Promise<PortfolioSummary> {
    const instRes = await query(`SELECT id, name, institution_code FROM institutions WHERE id = $1`, [institutionId]);
    if (instRes.rows.length === 0) {
      throw new Error(`Institution not found: ${institutionId}`);
    }
    const institutionName = instRes.rows[0].name;
    const institutionCode = instRes.rows[0].institution_code;

    const enginesRes = await query(
      `SELECT code, internal_product_code, name, readiness_status, is_normal_activation_allowed
       FROM mira_engines
       ORDER BY sort_order ASC`
    );

    const ieRes = await query(
      `SELECT ie.*, a.id AS assessment_id, a.status AS assessment_status
       FROM institution_engines ie
       LEFT JOIN assessments a ON a.institution_id = ie.institution_id
         AND (
           (ie.engine_code = 'ARII' AND LOWER(a.product_code) IN ('arui','arii'))
           OR LOWER(a.product_code) = LOWER(ie.engine_code)
         )
       WHERE ie.institution_id = $1
       ORDER BY ie.activated_at DESC, a.created_at DESC NULLS LAST`,
      [institutionId]
    );

    const ieMap = new Map<string, any>();
    for (const r of ieRes.rows) {
      const k = String(r.engine_code || '').toUpperCase();
      if (!ieMap.has(k)) ieMap.set(k, r);
    }

    const legRes = await query(
      `SELECT DISTINCT ON (LOWER(ee.product_code)) ee.*, a.id AS assessment_id, a.status AS assessment_status
       FROM engine_entitlements ee
       LEFT JOIN assessments a ON a.institution_id = ee.institution_id AND a.product_code = ee.product_code
       WHERE ee.institution_id = $1
       ORDER BY LOWER(ee.product_code), ee.created_at DESC, a.created_at DESC NULLS LAST`,
      [institutionId]
    );
    const legMap = new Map<string, any>();
    for (const r of legRes.rows) {
      const c = canonicalEntitlementKey(r.product_code);
      if (!legMap.has(c) || r.status === 'ACTIVE') legMap.set(c, r);
    }

    const entitlements: EngineEntitlement[] = [];
    const engineEntitlements: Record<string, EntitlementStatus> = {};
    let totalActive = 0;

    for (const eng of enginesRes.rows) {
      const engineCodeUpper = String(eng.code || '').toUpperCase();
      const canonicalCode = engineCodeUpper.toLowerCase();
      const internalCode = String(eng.internal_product_code || canonicalCode).toLowerCase();
      const exposedCode = options?.canonicalProductCodes ? canonicalCode : internalCode;
      const ieRow = ieMap.get(engineCodeUpper);
      const legRow = legMap.get(canonicalCode);

      let status: EntitlementStatus = 'NOT_PROVISIONED';
      if (ieRow) {
        status = ieRow.activation_status === 'ACTIVE' || ieRow.activation_status === 'COMPLETED'
          ? 'ACTIVE'
          : ieRow.activation_status === 'SUSPENDED'
            ? 'SUSPENDED'
            : 'NOT_PROVISIONED';
      } else if (legRow) {
        status = normalizeProvisionedStatus(legRow.status);
      }

      if (status === 'ACTIVE') totalActive++;

      engineEntitlements[canonicalCode] = status;
      if (options?.includeLegacyArui && internalCode === 'arui') {
        engineEntitlements['arui'] = status;
      }

      entitlements.push({
        id: ieRow?.id || legRow?.id || `prov-${exposedCode}`,
        institutionId,
        productCode: exposedCode,
        canonicalProductCode: canonicalCode,
        ...(internalCode !== exposedCode ? { legacyProductCode: internalCode } : {}),
        productName: `${eng.name} (${engineCodeUpper})`,
        status,
        readinessStatus: eng.readiness_status,
        isNormalActivationAllowed: Boolean(eng.is_normal_activation_allowed),
        overrideBySuperAdmin: Boolean(ieRow?.override_by_super_admin),
        cycle: ieRow?.cycle_label || legRow?.cycle || '2026-2027',
        activatedAt: ieRow?.activated_at || legRow?.activated_at,
        expiresAt: legRow?.expires_at,
        assessmentId: ieRow?.assessment_id || legRow?.assessment_id,
        assessmentStatus: ieRow?.assessment_status || legRow?.assessment_status,
      });
    }

    return {
      institutionId,
      institutionName,
      institutionCode,
      entitlements,
      engineEntitlements,
      totalActiveEngagements: totalActive,
      totalAvailableEngagements: enginesRes.rows.length,
    };
  }

  /**
   * Server-side independent validation of provisioned engine scope (zero payment gating).
   */
  static async checkEngineAccess(
    institutionId: string,
    productCode: string
  ): Promise<{ isAllowed: boolean; status: EntitlementStatus; reason?: string }> {
    const engineCode = toMiraEngineCode(productCode);
    const variants = dbProductCodeVariants(productCode);
    const label = displayEngineCode(productCode);

    const ieRes = await query(
      `SELECT activation_status FROM institution_engines WHERE institution_id = $1 AND engine_code = $2 LIMIT 1`,
      [institutionId, engineCode]
    ).catch(() => ({ rows: [] as any[] }));

    if (ieRes.rows.length > 0) {
      const actStatus = String(ieRes.rows[0].activation_status || '');
      if (actStatus === 'ACTIVE' || actStatus === 'COMPLETED') {
        return { isAllowed: true, status: 'ACTIVE' };
      }
      if (actStatus === 'SUSPENDED') {
        return {
          isAllowed: false,
          status: 'SUSPENDED',
          reason: `${label} engagement is currently suspended for this institution.`,
        };
      }
    }

    const res = await query(
      `SELECT status, activated_at, expires_at 
       FROM engine_entitlements 
       WHERE institution_id = $1 AND LOWER(product_code) = ANY($2::text[])
       ORDER BY CASE WHEN status = 'ACTIVE' THEN 0 ELSE 1 END ASC, updated_at DESC NULLS LAST
       LIMIT 1`,
      [institutionId, variants]
    );

    if (res.rows.length === 0) {
      return {
        isAllowed: false,
        status: 'NOT_PROVISIONED',
        reason: `${label} has not been provisioned as an agreed engine for this institution. Contact MIRA Operations to enable agreed scope.`,
      };
    }

    const entitlement = res.rows[0];
    const status = normalizeProvisionedStatus(entitlement.status);

    if (status === 'ACTIVE') {
      if (entitlement.expires_at && new Date(entitlement.expires_at) < new Date()) {
        return {
          isAllowed: false,
          status: 'EXPIRED',
          reason: `${label} engagement cycle has expired.`,
        };
      }
      return { isAllowed: true, status: 'ACTIVE' };
    }

    return {
      isAllowed: false,
      status,
      reason: `${label} engine provisioning status is ${status}.`,
    };
  }

  /**
   * Provisions an agreed MIRA engine for an institution (MIRA Employee / Super Admin only; no payment step).
   * Enforces SHR-14: incomplete engines cannot be activated normally unless Super Admin provides explicit override.
   */
  static async provisionEngine(
    institutionId: string,
    rawEngineCode: string,
    actorUserId: string | null,
    options?: {
      actorRole?: string;
      overrideIncomplete?: boolean;
      overrideReason?: string;
      cycle?: string;
      notes?: string;
    }
  ): Promise<EngineEntitlement> {
    const engineCode = toMiraEngineCode(rawEngineCode);
    const engineRes = await query(`SELECT * FROM mira_engines WHERE code = $1 LIMIT 1`, [engineCode]);
    if (engineRes.rows.length === 0) {
      throw new Error(`UNKNOWN_ENGINE: ${engineCode}`);
    }
    const engineRow = engineRes.rows[0];
    const cycle = options?.cycle || '2026-2027';

    if (!engineRow.is_normal_activation_allowed) {
      const isSuperAdmin = String(options?.actorRole || '').toUpperCase() === 'SUPER_ADMIN';
      if (!isSuperAdmin || !options?.overrideIncomplete || !options?.overrideReason?.trim()) {
        const err: any = new Error(
          `${engineCode} (${engineRow.readiness_status}) cannot be normally activated until its approved metric/question/role master is completed and approved (SHR-14). Super Admin override with reason is required.`
        );
        err.code = 'INCOMPLETE_ENGINE_BLOCKED';
        err.status = 422;
        throw err;
      }
    }

    const internalCode = String(engineRow.internal_product_code || engineCode.toLowerCase()).toLowerCase();
    const mvRes = await query(
      `SELECT id FROM methodology_versions WHERE product_code = $1 AND is_active = true ORDER BY created_at DESC LIMIT 1`,
      [internalCode]
    );
    const versionId = mvRes.rows[0]?.id || null;

    const ieRes = await query(
      `INSERT INTO institution_engines (
         institution_id, engine_code, methodology_version_id, activation_status,
         override_by_super_admin, override_reason, activated_by, cycle_label, notes
       )
       VALUES ($1,$2,$3,'ACTIVE',$4,$5,$6,$7,$8)
       ON CONFLICT (institution_id, engine_code) DO UPDATE SET
         activation_status = 'ACTIVE',
         override_by_super_admin = EXCLUDED.override_by_super_admin,
         override_reason = COALESCE(EXCLUDED.override_reason, institution_engines.override_reason),
         activated_by = COALESCE(EXCLUDED.activated_by, institution_engines.activated_by),
         notes = COALESCE(EXCLUDED.notes, institution_engines.notes),
         updated_at = NOW()
       RETURNING *`,
      [
        institutionId,
        engineCode,
        versionId,
        Boolean(options?.overrideIncomplete),
        options?.overrideReason || null,
        actorUserId,
        cycle,
        options?.notes || null,
      ]
    );

    let assessmentId: string | undefined;
    let assessmentStatus: string | undefined;

    if (['ARII', 'ECRI', 'IIRA'].includes(engineCode) && versionId) {
      await query(
        `INSERT INTO engine_entitlements (
           institution_id, product_code, status, cycle, activated_at, updated_at
         )
         VALUES ($1, $2, 'ACTIVE', $3, NOW(), NOW())
         ON CONFLICT (institution_id, product_code, cycle) DO UPDATE SET
           status = 'ACTIVE',
           activated_at = COALESCE(engine_entitlements.activated_at, NOW()),
           updated_at = NOW()`,
        [institutionId, internalCode, cycle]
      );

      const existingAssess = await query(
        `SELECT id, status FROM assessments WHERE institution_id = $1 AND product_code = $2 LIMIT 1`,
        [institutionId, internalCode]
      );

      if (existingAssess.rows.length === 0) {
        const instRes = await query(`SELECT name FROM institutions WHERE id = $1`, [institutionId]);
        const instName = instRes.rows[0]?.name || 'Institution';
        const newAssess = await query(
          `INSERT INTO assessments (
             product_code, institution_id, methodology_version_id, title, status, stage
           )
           VALUES ($1, $2, $3, $4, 'DRAFT', 'profile')
           RETURNING id, status`,
          [internalCode, institutionId, versionId, `${instName} — ${engineCode} Assessment Engagement (${cycle})`]
        );
        assessmentId = newAssess.rows[0].id;
        assessmentStatus = newAssess.rows[0].status;

        await query(
          `INSERT INTO institution_profiles (institution_id, assessment_id, status, values_json)
           VALUES ($1, $2, 'in_progress', '{}')
           ON CONFLICT (institution_id, assessment_id) DO NOTHING`,
          [institutionId, assessmentId]
        );
      } else {
        assessmentId = existingAssess.rows[0].id;
        assessmentStatus = existingAssess.rows[0].status;
      }
    }

    const r = ieRes.rows[0];
    return {
      id: r.id,
      institutionId: r.institution_id,
      productCode: engineCode.toLowerCase(),
      canonicalProductCode: engineCode.toLowerCase(),
      productName: `${engineRow.name} (${engineCode})`,
      status: 'ACTIVE',
      readinessStatus: engineRow.readiness_status,
      isNormalActivationAllowed: Boolean(engineRow.is_normal_activation_allowed),
      overrideBySuperAdmin: Boolean(r.override_by_super_admin),
      cycle: r.cycle_label,
      activatedAt: r.activated_at,
      assessmentId,
      assessmentStatus,
    };
  }

  /**
   * Backward-compatible non-payment activation helper for existing engine test fixtures.
   */
  static async activateEngineEntitlement(
    institutionId: string,
    productCode: string,
    _unusedRef?: string,
    cycle: string = '2026-2027'
  ): Promise<EngineEntitlement> {
    return this.provisionEngine(institutionId, productCode, null, { cycle });
  }
}
