export type EntitlementStatus =
  | 'NOT_PROVISIONED'
  | 'ACTIVE'
  | 'SUSPENDED'
  | 'EXPIRED';

export interface EngineEntitlement {
  id: string;
  institutionId: string;
  productCode: string;
  canonicalProductCode?: string;
  legacyProductCode?: string;
  productName: string;
  status: EntitlementStatus;
  readinessStatus?: 'PRODUCTION_READY' | 'ROLE_EVIDENCE_MAPPED' | 'MAPPING_INCOMPLETE';
  isNormalActivationAllowed?: boolean;
  overrideBySuperAdmin?: boolean;
  cycle: string;
  activatedAt?: string;
  expiresAt?: string;
  assessmentId?: string;
  assessmentStatus?: string;
}

export interface PortfolioSummary {
  institutionId: string;
  institutionName: string;
  institutionCode?: string;
  entitlements: EngineEntitlement[];
  engineEntitlements: Record<string, EntitlementStatus>;
  totalActiveEngagements: number;
  totalAvailableEngagements: number;
}
