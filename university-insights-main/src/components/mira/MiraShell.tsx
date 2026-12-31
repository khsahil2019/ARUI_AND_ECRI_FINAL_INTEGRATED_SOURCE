import { useEffect, useState, type ReactNode } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  Building2,
  ClipboardCheck,
  Compass,
  Eye,
  LayoutGrid,
  LogOut,
  Shield,
  Users,
  X,
} from "lucide-react";
import { clearMiraSession, getMiraSession, getViewAsState, setViewAsState } from "@/api/mira";
import { roleLabels } from "@/lib/catalogue";

interface MiraShellProps {
  title: string;
  subtitle?: string;
  breadcrumbs?: Array<{ label: string; to?: string }>;
  actions?: ReactNode;
  children: ReactNode;
}

export function MiraShell({ title, subtitle, breadcrumbs, actions, children }: MiraShellProps) {
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [session, setSession] = useState<ReturnType<typeof getMiraSession>>(null);
  const [viewAs, setViewAs] = useState<ReturnType<typeof getViewAsState>>(null);

  useEffect(() => {
    setSession(getMiraSession());
    setViewAs(getViewAsState());
  }, [pathname]);

  const role = String(session?.user?.role || "").toLowerCase();

  const navLinks = [
    { label: "11-Engine Catalogue", to: "/mira/engines", icon: LayoutGrid, show: true },
    { label: "Super Admin", to: "/mira/admin", icon: Shield, show: role === "super_admin" },
    { label: "MIRA Operations", to: "/mira/operations", icon: Building2, show: role === "super_admin" || role === "mira_employee" },
    { label: "Institution Admin", to: "/mira/institution", icon: Users, show: role === "institution_admin" || (role === "super_admin" && Boolean(viewAs?.institutionId)) },
    { label: "Role Workspace", to: "/mira/workspace", icon: ClipboardCheck, show: ["role_owner", "contributor", "institution_admin"].includes(role) || (role === "super_admin" && Boolean(viewAs?.userId)) },
    { label: "Assessors & Tools", to: "/portfolio", icon: Compass, show: Boolean(session?.institution) && role === "institution_admin" },
  ].filter((item) => item.show);

  const handleLogout = () => {
    clearMiraSession();
    navigate({ to: "/mira/login" });
  };

  const exitViewAs = () => {
    setViewAsState(null);
    navigate({ to: "/mira/admin" });
    window.location.reload();
  };

  return (
    <div className="min-h-screen bg-[#f6f8fa] text-slate-900">
      {/* Controlled Read-Only View-As Banner (Section 4) */}
      {viewAs && role === "super_admin" && (
        <div className="bg-amber-950 text-amber-50 px-6 py-2.5 text-xs flex flex-wrap items-center justify-between gap-3 border-b border-amber-700">
          <div className="flex items-center gap-2">
            <Eye className="size-4 text-amber-300 shrink-0" />
            <span>
              <strong>ADMIN VIEW MODE (READ-ONLY):</strong> Inspecting{" "}
              <span className="underline">{viewAs.institutionName || viewAs.institutionId}</span>
              {viewAs.userName ? ` · User: ${viewAs.userName}` : ""} · Reason: {viewAs.reason}. No impersonation or write mutations permitted.
            </span>
          </div>
          <button
            onClick={exitViewAs}
            className="inline-flex items-center gap-1 rounded bg-amber-800 px-2.5 py-1 font-semibold hover:bg-amber-700"
          >
            <X className="size-3.5" /> Exit View-As
          </button>
        </div>
      )}

      {/* Calm Enterprise Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-slate-200/90 bg-white/95 backdrop-blur">
        <div className="mx-auto max-w-7xl px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="flex size-9 items-center justify-center rounded-lg bg-[#0f4c5c] text-white font-serif font-bold text-sm tracking-wide">
                MIRA
              </div>
              <div className="leading-tight">
                <div className="text-sm font-bold tracking-tight text-slate-900 group-hover:text-[#0f4c5c]">
                  MIRA Platform
                </div>
                <div className="text-[11px] text-slate-500">
                  Institutional Assessment &amp; Transformation
                </div>
              </div>
            </Link>

            <nav className="hidden md:flex items-center gap-1">
              {navLinks.map((item) => {
                const Icon = item.icon;
                const active = pathname.startsWith(item.to);
                return (
                  <Link
                    key={item.to}
                    to={item.to as any}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                      active
                        ? "bg-[#0f4c5c]/10 text-[#0f4c5c]"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                    }`}
                  >
                    <Icon className="size-3.5" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-3 text-xs">
            {session ? (
              <>
                <div className="hidden sm:block text-right">
                  <div className="font-semibold text-slate-900">{session.user.name}</div>
                  <div className="text-[11px] text-slate-500">
                    {(roleLabels as Record<string, string>)[role] || role.toUpperCase()}
                    {session.institution?.institutionCode ? ` · ${session.institution.institutionCode}` : ""}
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-semibold text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                >
                  <LogOut className="size-3.5" />
                  <span>Sign Out</span>
                </button>
              </>
            ) : (
              <Link
                to="/mira/login"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0f4c5c] px-3.5 py-2 font-semibold text-white hover:bg-[#0b3a47]"
              >
                Sign In to MIRA
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Frame */}
      <main className="mx-auto max-w-7xl px-6 py-8">
        {breadcrumbs && breadcrumbs.length > 0 && (
          <nav className="mb-3 flex flex-wrap items-center gap-1.5 text-xs text-slate-500" aria-label="Breadcrumb">
            {breadcrumbs.map((b, i) => (
              <span key={i} className="inline-flex items-center gap-1.5">
                {i > 0 && <span>/</span>}
                {b.to ? (
                  <Link to={b.to as any} className="hover:text-[#0f4c5c] font-medium">
                    {b.label}
                  </Link>
                ) : (
                  <span className="text-slate-800 font-semibold">{b.label}</span>
                )}
              </span>
            ))}
          </nav>
        )}

        <div className="mb-7 flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-5">
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
              {title}
            </h1>
            {subtitle && (
              <p className="mt-1.5 max-w-3xl text-sm text-slate-600 leading-relaxed">{subtitle}</p>
            )}
          </div>
          {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
        </div>

        {children}
      </main>
    </div>
  );
}
