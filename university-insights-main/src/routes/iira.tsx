import { createFileRoute, Outlet, redirect, useRouterState } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { WorkspaceShell, iiraNav } from "@/components/ari/workspace-shell";
import { queries } from "@/api/hooks";
import { isAssessorRole } from "@/lib/role-routing";

export const Route = createFileRoute("/iira")({
  ssr: false,
  beforeLoad: async ({ context, location }) => {
    // Public routes under /iira do not require session
    if (
      location.pathname === "/iira" ||
      location.pathname === "/iira/" ||
      location.pathname.startsWith("/iira/login") ||
      location.pathname.startsWith("/iira/register") ||
      location.pathname.startsWith("/iira/sample")
    ) {
      return {};
    }
    const session = await context.queryClient
      .ensureQueryData(queries.session("iira"))
      .catch(() => null);
    if (!session || (session.engine && session.engine !== "iira")) {
      throw redirect({ to: "/iira/login", search: { redirect: location.href } });
    }
    if (isAssessorRole(session.user?.role)) {
      throw redirect({ to: "/assessor" });
    }
    let resolvedAssessmentId = session.assessmentId;
    if (!resolvedAssessmentId && session.token) {
      const apiBase = ((import.meta as any).env?.VITE_ARUI_API_BASE_URL || "/api/v1").replace(/\/$/, "");
      const activeRes = await fetch(`${apiBase}/assessments/active?product=iira`, {
        headers: { Authorization: `Bearer ${session.token}`, "x-engine": "iira" },
      }).catch(() => null);
      if (activeRes && activeRes.ok) {
        const activeJson = await activeRes.json().catch(() => null);
        resolvedAssessmentId = activeJson?.id || undefined;
      } else if (activeRes && activeRes.status === 403) {
        throw redirect({ to: "/mira/workspace" });
      }
    }
    const roleLower = String(session.user?.role || "").toLowerCase();
    if (
      (roleLower === "role_owner" || roleLower === "contributor") &&
      !location.pathname.startsWith("/iira/assessment") &&
      !location.pathname.startsWith("/iira/evidence")
    ) {
      throw redirect({ to: "/mira/workspace" });
    }
    return {
      session: resolvedAssessmentId ? { ...session, assessmentId: resolvedAssessmentId } : session,
      assessmentId: resolvedAssessmentId,
    };
  },
  component: IiraLayout,
});

function IiraLayout() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const ctx = Route.useRouteContext();
  const session = (ctx as any)?.session;
  const assessmentId = (ctx as any)?.assessmentId;
  const isPublic =
    pathname === "/iira" ||
    pathname === "/iira/" ||
    pathname.startsWith("/iira/login") ||
    pathname.startsWith("/iira/register") ||
    pathname.startsWith("/iira/sample") ||
    !session;

  const status = useQuery({
    ...queries.status(assessmentId || "", "iira"),
    enabled: !isPublic && !!assessmentId,
  });

  if (isPublic) {
    return <Outlet />;
  }

  return (
    <WorkspaceShell
      session={session}
      nav={iiraNav}
      navLabel="IIRA Benchmark"
      engine="iira"
      status={status.data ?? null}
    >
      <Outlet />
    </WorkspaceShell>
  );
}
