import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { WorkspaceShell, workspaceNav } from "@/components/ari/workspace-shell";
import { queries } from "@/api/hooks";
import { isAssessorRole } from "@/lib/role-routing";

/**
 * Respondent workspace. Client-only: the session and all assessment data come
 * from the API boundary, which in mock mode lives in the browser.
 */
export const Route = createFileRoute("/_workspace")({
  ssr: false,
  beforeLoad: async ({ context, location }) => {
    const session = await context.queryClient.ensureQueryData(queries.session());
    if (!session) throw redirect({ to: "/login", search: { redirect: location.href } });
    if (isAssessorRole(session.user?.role)) {
      throw redirect({ to: "/assessor" });
    }
    const isEcri = (session.engine || session.productCode || "").toLowerCase() === "ecri";
    const cleanPath = location.pathname.replace(/^\/_workspace/, "");
    if (location.pathname === "/pulse" || cleanPath === "/pulse") {
      throw redirect({ to: isEcri ? "/ecri/pulse" : "/arii/pulse" });
    }
    if (location.pathname === "/overview" || cleanPath === "/overview") {
      throw redirect({ to: isEcri ? "/ecri/overview" : "/arii/overview" });
    }
    if (location.pathname === "/evidence" || cleanPath === "/evidence") {
      throw redirect({ to: isEcri ? "/ecri/evidence" : "/arii/evidence" });
    }
    if (location.pathname === "/profile" || cleanPath === "/profile") {
      throw redirect({ to: isEcri ? "/ecri/profile" : "/arii/profile" });
    }
    if (location.pathname === "/intelligence" || cleanPath === "/intelligence") {
      throw redirect({ to: isEcri ? "/ecri/intelligence" : "/arii/intelligence" });
    }
    if (location.pathname === "/orientation" || cleanPath === "/orientation") {
      throw redirect({ to: isEcri ? "/ecri/orientation" : "/arii/orientation" });
    }
    if (location.pathname === "/assessment" || cleanPath === "/assessment") {
      throw redirect({ to: isEcri ? "/ecri/assessment" : "/arii/assessment" });
    }
    if (location.pathname.startsWith("/assessment/")) {
      const parts = location.pathname.split("/");
      const domain = parts[2] || "D01";
      if (isEcri) {
        throw redirect({ to: "/ecri/assessment/$domain", params: { domain } });
      }
      throw redirect({ to: "/arii/assessment/$domain", params: { domain } });
    }
    return { session, assessmentId: session.assessmentId || "active" };
  },
  component: WorkspaceLayout,
});

function WorkspaceLayout() {
  const { session, assessmentId } = Route.useRouteContext();
  const status = useQuery(queries.status(assessmentId));
  return (
    <WorkspaceShell
      session={session}
      nav={workspaceNav}
      navLabel="Workspace"
      status={status.data ?? null}
    >
      <Outlet />
    </WorkspaceShell>
  );
}
