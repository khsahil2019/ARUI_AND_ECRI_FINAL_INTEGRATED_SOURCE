import type { Session } from "@/api/types";

export const ASSESSOR_WORKSPACE_ROLES = ["assessor", "lead_auditor"] as const;
export const ASSESSOR_ROUTE_ALLOWED_ROLES = ["assessor", "lead_auditor", "super_admin"] as const;

export function normalizeRole(role?: string | null): string {
  return String(role ?? "").trim().toLowerCase();
}

export function isAssessorRole(role?: string | null): boolean {
  return (ASSESSOR_WORKSPACE_ROLES as readonly string[]).includes(normalizeRole(role));
}

export function canAccessAssessorWorkspace(role?: string | null): boolean {
  return (ASSESSOR_ROUTE_ALLOWED_ROLES as readonly string[]).includes(normalizeRole(role));
}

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
  const r = normalizeRole(session.user?.role);
  return !isAssessorRole(r) && r !== "mira_employee";
}

export function resolveMiraDefaultDestination(role?: string | null): string {
  const r = normalizeRole(role);
  if (r === "super_admin") return "/mira/admin";
  if (r === "mira_employee") return "/mira/operations";
  if (r === "institution_admin") return "/mira/institution";
  if (r === "role_owner" || r === "contributor") return "/mira/workspace";
  if (isAssessorRole(r)) return "/assessor";
  return "/mira/institution";
}

export function resolvePostLoginDestination(
  session: Session,
  options?: {
    redirectTo?: string | undefined;
    defaultEngine?: "arii" | "ecri" | "iira" | undefined;
  },
): string {
  const role = normalizeRole(session.user?.role);
  const redirectTo = options?.redirectTo?.trim();

  if (role === "super_admin") {
    return redirectTo && redirectTo.startsWith("/") ? redirectTo : "/mira/admin";
  }
  if (role === "mira_employee") {
    return redirectTo && redirectTo.startsWith("/mira/operations") ? redirectTo : "/mira/operations";
  }
  if (role === "role_owner" || role === "contributor") {
    return redirectTo && redirectTo.startsWith("/mira/workspace") ? redirectTo : "/mira/workspace";
  }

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
