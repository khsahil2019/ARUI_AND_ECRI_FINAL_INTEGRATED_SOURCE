import { ReactNode, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Bell,
  Check,
  ClipboardList,
  Compass,
  FolderOpen,
  FileText,
  Route,
  LayoutDashboard,
  LogOut,
  Radio,
  RefreshCw,
  SlidersHorizontal,
} from "lucide-react";
import { StatusBadge } from "./status-badge";
import { DemoBanner } from "./demo-banner";
import { cn } from "@/lib/utils";
import { assessmentStatusLabels } from "@/lib/catalogue";
import { apiMode } from "@/api/client";
import { queries, useLogout, useMarkNotificationRead } from "@/api/hooks";
import type { AssessmentStatusView, Session } from "@/api/types";
import { canFetchInstitutionalNotifications } from "@/lib/role-routing";

export type NavStatus = "complete" | "current" | "pending" | "disabled";

export type EngineType = "arii" | "arui" | "ecri" | "iira";

export interface EngineConfig {
  code: EngineType;
  title: string;
  shortTitle: string;
  domainsLabel: string;
}

export function getEngineConfig(engine?: EngineType | string): EngineConfig {
  const isEcri = engine?.toLowerCase() === "ecri";
  if (isEcri) {
    return {
      code: "ecri",
      title: "Employability & Career Readiness Index",
      shortTitle: "ECRI",
      domainsLabel: "11 Dimensions · 132 Metrics",
    };
  }
  const isIira = engine?.toLowerCase() === "iira";
  if (isIira) {
    return {
      code: "iira",
      title: "Industry Integration Readiness Assessment",
      shortTitle: "IIRA",
      domainsLabel: "11 Dimensions · 55 Metrics · 25 Evidence Packs",
    };
  }
  return {
    code: "arii",
    title: "ARII — Institutional AI Resilience Index",
    shortTitle: "ARII",
    domainsLabel: "11 Domains · 143 Metrics",
  };
}

export interface NavItem {
  to: string;
  label: string;
  icon: typeof LayoutDashboard;
  exact?: boolean | undefined;
  params?: Record<string, string> | undefined;
  status?: NavStatus | undefined;
  stage?: "profile" | "pulse" | "assessment" | "evidence" | "results" | undefined;
}

const roleLabels: Record<string, string> = {
  institution_admin: "Institutional Lead",
  role_owner: "Role-Based User",
  contributor: "Department Contributor",
  assessor: "Independent Assessor",
  lead_auditor: "Lead Auditor",
  super_admin: "Platform Administrator",
  superadmin: "Platform Administrator",
};

export const ariiNav: NavItem[] = [
  { to: "/arii/overview", label: "Overview", icon: LayoutDashboard, exact: true },
  { to: "/arii/profile", label: "Context Profile", icon: SlidersHorizontal, stage: "profile" },
  { to: "/arii/orientation", label: "Orientation", icon: Compass },
  { to: "/arii/pulse", label: "Institutional Pulse", icon: Radio, stage: "pulse" },
  {
    to: "/arii/assessment",
    label: "11 Domains Assessment",
    icon: ClipboardList,
    stage: "assessment",
  },
  { to: "/arii/evidence", label: "Evidence Vault", icon: FolderOpen, stage: "evidence" },
  { to: "/arii/lifecycle", label: "Lifecycle & Adaptive Probes", icon: RefreshCw },
  { to: "/arii/audience-reports", label: "Audience Reports", icon: FileText, stage: "results" },
  {
    to: "/arii/transformation",
    label: "Transformation & Continuity",
    icon: Route,
    stage: "results",
  },
  { to: "/arii/intelligence", label: "Strategic Intelligence", icon: Compass, stage: "results" },
];

export const aruiNav = ariiNav;

export const ecriNav: NavItem[] = [
  { to: "/ecri/overview", label: "Scoreboard Overview", icon: LayoutDashboard, exact: true },
  {
    to: "/ecri/profile",
    label: "Institutional & WIL Profile",
    icon: SlidersHorizontal,
    stage: "profile",
  },
  { to: "/ecri/orientation", label: "Benchmark Scope", icon: Compass },
  { to: "/ecri/pulse", label: "Placement Pulse", icon: Radio, stage: "pulse" },
  { to: "/ecri/assessment", label: "11 Dimensions Hub", icon: ClipboardList, stage: "assessment" },
  { to: "/ecri/evidence", label: "WIL Evidence Vault", icon: FolderOpen, stage: "evidence" },
  { to: "/ecri/audience-reports", label: "Audience Reports", icon: FileText, stage: "results" },
  {
    to: "/ecri/transformation",
    label: "Transformation & Quarterly Reviews",
    icon: Route,
    stage: "results",
  },
  { to: "/ecri/intelligence", label: "Career Intelligence", icon: Compass, stage: "results" },
];

export const iiraNav: NavItem[] = [
  { to: "/iira/overview", label: "Readiness Overview", icon: LayoutDashboard, exact: true },
  { to: "/iira/profile", label: "Context Profile", icon: SlidersHorizontal, stage: "profile" },
  {
    to: "/iira/assessment",
    label: "11 Dimensions Assessment",
    icon: ClipboardList,
    stage: "assessment",
  },
  { to: "/iira/evidence", label: "Evidence Packs Vault", icon: FolderOpen, stage: "evidence" },
  { to: "/iira/intelligence", label: "Diagnostic Intelligence", icon: Compass, stage: "results" },
  { to: "/iira/transformation", label: "Transformation & Roadmaps", icon: Route, stage: "results" },
  {
    to: "/iira/audience-reports",
    label: "Institutional Reports",
    icon: FileText,
    stage: "results",
  },
];

export const workspaceNav: NavItem[] = [
  { to: "/overview", label: "Overview", icon: LayoutDashboard, exact: true },
  { to: "/profile", label: "Institution Profile", icon: SlidersHorizontal, stage: "profile" },
  { to: "/orientation", label: "Orientation", icon: Compass },
  { to: "/pulse", label: "Institutional Pulse", icon: Radio, stage: "pulse" },
  { to: "/assessment", label: "Assessment", icon: ClipboardList, stage: "assessment" },
  { to: "/evidence", label: "Evidence", icon: FolderOpen, stage: "evidence" },
  { to: "/intelligence", label: "Preliminary results", icon: Compass, stage: "results" },
];

export function Wordmark({
  className,
  inverse,
  engine = "arii",
  to,
}: {
  className?: string;
  inverse?: boolean;
  engine?: EngineType | string;
  to?: string;
}) {
  const config = getEngineConfig(engine);
  const isEcri = config.code === "ecri";
  const isIira = config.code === "iira";
  const homeTarget = to ?? (isEcri ? "/ecri/overview" : isIira ? "/iira/overview" : "/overview");

  return (
    <Link to={homeTarget as any} className={cn("group inline-flex items-center gap-3", className)}>
      <span
        className={cn(
          "flex size-8 shrink-0 items-center justify-center rounded-[3px] border font-serif text-[13px] font-bold leading-none tracking-tight",
          inverse
            ? isEcri
              ? "border-teal/60 bg-teal/20 text-[#faf8f3]"
              : isIira
                ? "border-orange/60 bg-navy-2 text-[#e7b58c]"
                : "border-orange/60 bg-navy-2 text-[#faf8f3]"
            : isEcri
              ? "border-teal bg-teal text-white"
              : isIira
                ? "border-orange/70 bg-navy text-white"
                : "border-orange/70 bg-navy text-[#faf8f3]",
        )}
      >
        {isEcri ? "EC" : isIira ? "II" : "MI"}
      </span>
      <span className="leading-tight">
        <span
          className={cn(
            "block font-serif text-[15px] font-medium tracking-[-0.005em]",
            inverse ? "text-sidebar-primary" : "text-foreground",
          )}
        >
          {config.title}
        </span>
        <span
          className={cn(
            "block text-[10px] uppercase tracking-[0.14em]",
            inverse ? "text-sidebar-foreground/60" : "text-muted-foreground",
          )}
        >
          {config.domainsLabel}
        </span>
      </span>
    </Link>
  );
}

interface WorkspaceShellProps {
  children: ReactNode;
  session: Session;
  nav?: NavItem[];
  navLabel?: string;
  engine?: EngineType;
  /** Institution status block (respondent workspace). */
  status?: AssessmentStatusView | null;
  /** Identity line under the nav (assessor workspace). */
  identity?: { title: string; subtitle: string; badge?: ReactNode };
}

export function WorkspaceShell({
  children,
  session,
  nav,
  navLabel = "Workspace",
  engine: explicitEngine,
  status,
  identity,
}: WorkspaceShellProps) {
  const routerState = useRouterState();
  const pathname = routerState.location.pathname;
  const rawEngine =
    explicitEngine ||
    (pathname.startsWith("/ecri") ? "ecri" : pathname.startsWith("/iira") ? "iira" : "arii");
  const engine: EngineType =
    rawEngine?.toLowerCase() === "ecri"
      ? "ecri"
      : rawEngine?.toLowerCase() === "iira"
        ? "iira"
        : "arii";
  const engineConfig = getEngineConfig(engine);

  const defaultNav =
    engine === "ecri"
      ? ecriNav
      : engine === "iira"
        ? iiraNav
        : pathname.startsWith("/arii") || pathname.startsWith("/arui")
          ? ariiNav
          : nav || workspaceNav;
  const activeNav = nav || defaultNav;

  const qc = useQueryClient();
  const logout = useLogout();
  const userRoleLower = String(session.user?.role || "").toLowerCase();
  const isRoleSubUser = userRoleLower === "role_owner" || userRoleLower === "contributor";

  const scopedNav: NavItem[] = isRoleSubUser
    ? [
        { to: "/mira/workspace", label: "My Role Dashboard", icon: LayoutDashboard, exact: true },
        ...activeNav.filter(
          (item) =>
            item.stage === "assessment" ||
            item.stage === "evidence" ||
            item.to.endsWith("/assessment"),
        ),
      ]
    : activeNav;

  const items: NavItem[] = scopedNav.map((item) => ({
    ...item,
    status:
      item.status ??
      (item.stage && status
        ? (status.stages.find((s) => s.id === item.stage)?.state as NavStatus | undefined)
        : undefined),
  }));
  const resolve = (item: NavItem) =>
    Object.entries(item.params ?? {}).reduce((acc, [k, v]) => acc.replace(`$${k}`, v), item.to);
  const isActive = (to: string) => pathname === to || pathname.startsWith(`${to}/`);
  const current = [...items].reverse().find((n) => isActive(resolve(n)))?.label ?? navLabel;

  const isDemo =
    Boolean((session as any)?.isDemo) ||
    Boolean(session.institution?.name?.toLowerCase().includes("apex")) ||
    Boolean(session.institution?.name?.toLowerCase().includes("metropolitan")) ||
    Boolean(status?.institutionName?.toLowerCase().includes("apex")) ||
    Boolean(status?.institutionName?.toLowerCase().includes("metropolitan"));

  const id = identity ?? {
    title:
      status?.institutionName ??
      session.institution?.name ??
      (engine === "ecri"
        ? "Institutional ECRI Workspace"
        : engine === "iira"
          ? "Institutional IIRA Workspace"
          : "Institutional ARII Workspace"),
    subtitle: `${engineConfig.shortTitle} Cycle · 2026`,
    badge: status ? (
      <StatusBadge tone="outline" className="border-sidebar-border text-sidebar-foreground/80">
        Status · {assessmentStatusLabels[status.status]}
      </StatusBadge>
    ) : null,
  };

  const [isSigningOut, setIsSigningOut] = useState(false);

  const signOut = async () => {
    setIsSigningOut(true);
    await qc.cancelQueries({ queryKey: ["arii", "notifications"] });
    try {
      await logout.mutateAsync();
    } catch {}
    if (typeof window !== "undefined") {
      window.localStorage.removeItem("arii.session");
      window.localStorage.removeItem("arui.session");
      window.localStorage.removeItem("ecri.session");
      window.localStorage.removeItem("iira.session");
      window.localStorage.removeItem("session");
      window.localStorage.removeItem("token");
      window.localStorage.removeItem("user");
      window.sessionStorage.clear();
    }
    await qc.cancelQueries();
    qc.clear();
    const dest =
      userRoleLower === "role_owner" || userRoleLower === "contributor"
        ? "/mira/login"
        : engine === "ecri"
          ? "/ecri/login"
          : engine === "iira"
            ? "/iira/login"
            : "/arii/login";
    window.location.href = dest;
  };

  const [notifOpen, setNotifOpen] = useState(false);
  const showInstitutionalNotifications =
    !isSigningOut &&
    canFetchInstitutionalNotifications(engine, session, Boolean(identity));
  const notificationsQuery = useQuery({
    ...queries.ariiNotifications(),
    enabled: showInstitutionalNotifications,
    retry: false,
  });
  const markRead = useMarkNotificationRead();
  const notifications = showInstitutionalNotifications
    ? (notificationsQuery.data?.notifications ?? [])
    : [];
  const unreadCount = showInstitutionalNotifications
    ? (notificationsQuery.data?.unreadCount ?? 0)
    : 0;

  return (
    <div className="min-h-screen bg-background lg:grid lg:grid-cols-[16.5rem_1fr]">
      <aside className="hidden border-r border-sidebar-border bg-sidebar text-sidebar-foreground lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col">
        <div className="px-6 pb-6 pt-6">
          <Wordmark inverse engine={engine} />
        </div>

        <nav className="flex-1 px-3">
          <p className="eyebrow mb-2 px-3 text-sidebar-foreground/50">{navLabel}</p>
          <ul className="space-y-0.5">
            {items.map((item) => {
              const active = item.exact ? pathname === resolve(item) : isActive(resolve(item));
              const Icon = item.icon;

              return (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    params={item.params ?? {}}
                    className={cn(
                      "group flex items-center gap-3 rounded-md px-3 py-2.5 text-[13.5px] transition-colors",
                      active
                        ? "bg-sidebar-primary text-sidebar-primary-foreground font-semibold"
                        : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-foreground",
                    )}
                  >
                    <Icon className="size-4 shrink-0 opacity-80" />
                    <span className="flex-1">{item.label}</span>
                    {item.status && <NavStatusDot status={item.status} active={active} />}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="border-t border-sidebar-border px-6 py-5">
          <p className="eyebrow text-sidebar-foreground/50">
            {identity ? "Signed in as" : "Institution"}
          </p>
          <p className="mt-1.5 text-sm font-medium text-sidebar-primary">{id.title}</p>
          <p className="text-xs text-sidebar-foreground/60">{id.subtitle}</p>
          {id.badge && <div className="mt-3 flex items-center gap-2">{id.badge}</div>}
        </div>
      </aside>

      <div className="flex min-h-screen flex-col">
        <header className="sticky top-0 z-20 border-b border-border bg-background/90 backdrop-blur">
          <div className="flex h-14 items-center justify-between gap-4 px-5 md:px-8">
            <div className="flex items-center gap-4 lg:hidden">
              <Wordmark engine={engine} />
            </div>
            <div className="hidden items-center gap-2 text-xs text-muted-foreground lg:flex">
              <span className="font-semibold text-foreground">{id.title}</span>
              <span className="text-border">/</span>
              <span
                className={cn(
                  "font-bold px-2 py-0.5 rounded-[2px] text-[11px]",
                  engine === "ecri"
                    ? "bg-teal-soft text-teal"
                    : engine === "iira"
                      ? "bg-orange-soft text-navy"
                      : "bg-cream text-navy",
                )}
              >
                {engineConfig.shortTitle} Platform
              </span>
              <span className="text-border">/</span>
              <span className="text-foreground">{current}</span>
            </div>
            <div className="flex items-center gap-3">
              {showInstitutionalNotifications && (
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setNotifOpen((o) => !o)}
                    aria-label="ARII notifications"
                    className="relative inline-flex cursor-pointer items-center justify-center rounded-md border border-border p-1.5 text-foreground hover:bg-ivory-deep"
                  >
                    <Bell className="size-4" />
                    {unreadCount > 0 && (
                      <span className="absolute -right-1.5 -top-1.5 inline-flex min-w-4 items-center justify-center rounded-full bg-orange px-1 text-[10px] font-bold text-white">
                        {unreadCount}
                      </span>
                    )}
                  </button>
                  {notifOpen && (
                    <div className="absolute right-0 mt-2 w-80 rounded-lg border border-border bg-card p-3 shadow-lg z-50">
                      <div className="flex items-center justify-between border-b border-border pb-2">
                        <span className="text-xs font-semibold text-foreground">
                          ARII Lifecycle Notifications
                        </span>
                        <Link
                          to={"/arii/lifecycle" as any}
                          onClick={() => setNotifOpen(false)}
                          className="text-[11px] font-medium text-teal hover:underline"
                        >
                          Open inbox →
                        </Link>
                      </div>
                      <div className="mt-2 max-h-64 space-y-2 overflow-y-auto">
                        {notifications.length === 0 ? (
                          <p className="py-3 text-center text-xs text-muted-foreground">
                            No lifecycle notifications yet.
                          </p>
                        ) : (
                          notifications.slice(0, 6).map((n) => (
                            <div
                              key={n.id}
                              className={cn(
                                "rounded-md border p-2.5 text-xs",
                                n.read_at
                                  ? "border-border bg-background/60 opacity-75"
                                  : "border-teal/40 bg-teal-soft/20",
                              )}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <span className="font-semibold text-foreground">{n.title}</span>
                                {!n.read_at && (
                                  <button
                                    type="button"
                                    onClick={() => markRead.mutate(n.id)}
                                    className="shrink-0 text-[10px] font-medium text-teal hover:underline"
                                  >
                                    Mark read
                                  </button>
                                )}
                              </div>
                              <p className="mt-1 text-[11px] text-muted-foreground">{n.body}</p>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}
              <StatusBadge tone="demo">
                {isDemo ? "Demo Mode" : apiMode === "mock" ? "Mock data" : "Live"}
              </StatusBadge>
              <span className="hidden text-xs text-muted-foreground sm:inline">
                {session.user.name} · {roleLabels[session.user.role] ?? session.user.role}
              </span>
              <button
                type="button"
                onClick={signOut}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border px-2.5 py-1.5 text-xs font-medium text-foreground hover:bg-ivory-deep"
                aria-label="Sign out"
              >
                <LogOut className="size-3.5" />
                <span className="hidden sm:inline">Sign out</span>
              </button>
            </div>
          </div>
          <nav className="overflow-x-auto border-t border-border lg:hidden">
            <ul className="flex min-w-max gap-1 px-3">
              {items.map((item) => {
                const active = item.exact ? pathname === resolve(item) : isActive(resolve(item));
                return (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      params={item.params ?? {}}
                      className={cn(
                        "block border-b-2 px-3 py-2.5 text-[13px] font-medium transition-colors",
                        active
                          ? "border-orange text-foreground font-semibold"
                          : "border-transparent text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </header>
        <main className="flex-1 flex flex-col">
          {isDemo && <DemoBanner engine={engine} />}
          <div className="flex-1">{children}</div>
        </main>
      </div>
    </div>
  );
}

function NavStatusDot({ status, active }: { status: NavStatus; active: boolean }) {
  if (status === "complete") {
    return (
      <span
        className={cn(
          "flex size-4 items-center justify-center rounded-full",
          active ? "bg-teal/15 text-teal" : "bg-sidebar-accent text-teal",
        )}
      >
        <Check className="size-2.5" strokeWidth={3} />
      </span>
    );
  }
  if (status === "current") {
    return <span className={cn("size-1.5 rounded-full", active ? "bg-orange" : "bg-orange/90")} />;
  }
  return (
    <span
      className={cn("size-1.5 rounded-full", active ? "bg-navy/30" : "bg-sidebar-foreground/20")}
    />
  );
}

/** Standard content container for workspace pages. */
export function PageContainer({
  children,
  className,
  width = "default",
}: {
  children: ReactNode;
  className?: string;
  width?: "default" | "narrow" | "wide";
}) {
  return (
    <div
      className={cn(
        "mx-auto w-full px-5 py-8 md:px-8 md:py-10 lg:px-12",
        width === "default" && "max-w-6xl",
        width === "narrow" && "max-w-4xl",
        width === "wide" && "max-w-7xl",
        className,
      )}
    >
      {children}
    </div>
  );
}

/** Loading placeholder that keeps the layout stable. */
export function PagePending({ label = "Loading…" }: { label?: string }) {
  return (
    <PageContainer>
      <div
        className="flex h-64 items-center justify-center text-sm text-muted-foreground"
        role="status"
        aria-live="polite"
      >
        {label}
      </div>
    </PageContainer>
  );
}
