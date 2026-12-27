import type { Session } from "@/api/types";

export const ASSESSOR_WORKSPACE_ROLES = ["assessor", "lead_auditor"] as const;
export const ASSESSOR_ROUTE_ALLOWED_ROLES = ["assessor", "lead_auditor", "super_admin"] as const;

/**
 * Normalizes a role string to trimmed lowercase for consistent comparisons.
 */
export function normalizeRole(role?: string | null): string {
  return String(role ?? "").trim().toLowerCase();
}

/**
 * Returns true for dedicated assessor-workspace roles (ASSESSOR, LEAD_AUDITOR).
 */
export function isAssessorRole(role?: string | null): boolean {
  return (ASSESSOR_WORKSPACE_ROLES as readonly string[]).includes(normalizeRole(role));
}

/**
 * Returns true for roles permitted inside `/assessor` review routes.
 */
export function canAccessAssessorWorkspace(role?: string | null): boolean {
  return (ASSESSOR_ROUTE_ALLOWED_ROLES as readonly string[]).includes(normalizeRole(role));
}

/**
 * Returns true when institutional ARII notifications can be queried without
 * triggering cross-tenant / missing-institution 403 errors.
 */
export function canFetchInstitutionalNotifications(
  engine: string,
  session?: Session | null,
  hasAssessorIdentity?: boolean,
): boolean {
  if (engine.toLowerCase() !== "arii" || hasAssessorIdentity) {
    return false;
  }
  if (!session?.institution?.id || !session?.token) {
    return false;
  }
  if (typeof window !== "undefined") {
    const raw =
      window.localStorage.getItem("arii.session") ||
      window.localStorage.getItem("arui.session");
    if (!raw) {
      return false;
    }
  }
  return !isAssessorRole(session.user?.role);
}

/**
 * Resolves the post-login landing path by user role while preventing
 * cross-role redirect traps (e.g. bouncing assessors to /arii/overview).
 */
export function resolvePostLoginDestination(
  session: Session,
  options?: {
    redirectTo?: string | undefined;
    defaultEngine?: "arii" | "ecri" | "iira" | undefined;
  },
): string {
  const role = normalizeRole(session.user?.role);
  const redirectTo = options?.redirectTo?.trim();
  const rawEngine = (options?.defaultEngine || session.engine || session.productCode || "arii").toLowerCase();
  const fallbackOverview =
    rawEngine === "ecri"
      ? "/ecri/overview"
      : rawEngine === "iira"
        ? "/iira/overview"
        : "/arii/overview";

  if (isAssessorRole(role)) {
    if (redirectTo && redirectTo.startsWith("/assessor")) {
      return redirectTo;
    }
    return "/assessor";
  }

  if (redirectTo) {
    if (redirectTo.startsWith("/assessor") && !canAccessAssessorWorkspace(role)) {
      return fallbackOverview;
    }
    return redirectTo;
  }

  return fallbackOverview;
}
