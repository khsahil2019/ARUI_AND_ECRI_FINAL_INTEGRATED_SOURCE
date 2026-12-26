import { createFileRoute, Outlet, redirect, useRouterState } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { WorkspaceShell, ariiNav } from "@/components/ari/workspace-shell";
import { queries } from "@/api/hooks";
import { isAssessorRole } from "@/lib/role-routing";

export const Route = createFileRoute("/arii")({
  ssr: false,
  beforeLoad: async ({ context, location }) => {
    // Public routes under /arui do not require session
    if (
      location.pathname === "/arii" ||
      location.pathname === "/arii/" ||
      location.pathname.startsWith("/arii/login") ||
      location.pathname.startsWith("/arii/register") ||
      location.pathname.startsWith("/arii/request-access") ||
      location.pathname.startsWith("/arii/forgot-password") ||
      location.pathname.startsWith("/arii/reset-password") ||
      location.pathname.startsWith("/arii/sample")
    ) {
      return {};
    }
    const session = await context.queryClient.ensureQueryData(queries.session("arii"));
    if (!session || (session.engine && session.engine !== "arii" && session.engine !== "arui")) {
      throw redirect({ to: "/arii/login", search: { redirect: location.href } });
    }
    if (isAssessorRole(session.user?.role)) {
      throw redirect({ to: "/assessor" });
    }
    return { session, assessmentId: session.assessmentId };
  },
  component: AruiLayout,
});

function AruiLayout() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const ctx = Route.useRouteContext();
  const session = (ctx as any)?.session;
  const assessmentId = (ctx as any)?.assessmentId;
  const isPublic =
    pathname === "/arii" ||
    pathname === "/arii/" ||
    pathname.startsWith("/arii/login") ||
    pathname.startsWith("/arii/register") ||
    pathname.startsWith("/arii/request-access") ||
    pathname.startsWith("/arii/forgot-password") ||
    pathname.startsWith("/arii/reset-password") ||
    pathname.startsWith("/arii/sample") ||
    !session;

  const status = useQuery({
    ...queries.status(assessmentId || ""),
    enabled: !isPublic && !!assessmentId,
  });

  if (isPublic) {
    return <Outlet />;
  }

  return (
    <WorkspaceShell
      session={session}
      nav={ariiNav}
      navLabel="ARII Framework"
      engine="arii"
      status={status.data ?? null}
    >
      <Outlet />
    </WorkspaceShell>
  );
}
