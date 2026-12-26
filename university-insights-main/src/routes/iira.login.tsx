import { useState } from "react";
import { createFileRoute, Link, redirect, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Building2, Eye, EyeOff, Lock, Network, ShieldCheck } from "lucide-react";
import { Wordmark } from "@/components/ari/workspace-shell";
import { queries, useLogin } from "@/api/hooks";
import { resolvePostLoginDestination } from "@/lib/role-routing";

export const Route = createFileRoute("/iira/login")({
  ssr: false,
  validateSearch: (search: Record<string, unknown>): { redirect?: string } =>
    typeof search["redirect"] === "string" ? { redirect: search["redirect"] } : {},
  beforeLoad: async ({ context, search }) => {
    const session = await context.queryClient
      .ensureQueryData(queries.session("iira"))
      .catch(() => null);
    if (session && session.engine === "iira") {
      throw redirect({
        to: resolvePostLoginDestination(session, {
          redirectTo: search.redirect,
          defaultEngine: "iira",
        }) as any,
      });
    }
  },
  head: () => ({
    meta: [
      { title: "IIRA Engine Sign In — Industry Integration Readiness Assessment" },
      {
        name: "description",
        content: "Sign in to your institution's IIRA Industry Integration Readiness workspace.",
      },
    ],
  }),
  component: IiraLoginPage,
});

function IiraLoginPage() {
  const navigate = useNavigate();
  const { redirect: back } = Route.useSearch();
  const login = useLogin();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async (userEmail: string, userPass: string) => {
    try {
      const session = await login.mutateAsync({
        email: userEmail.trim(),
        password: userPass.trim(),
        productCode: "iira",
        engine: "iira",
      });
      navigate({
        to: resolvePostLoginDestination(session, {
          redirectTo: back,
          defaultEngine: "iira",
        }) as any,
        replace: true,
      });
    } catch {
      // Error handled by query state
    }
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    handleLogin(email, password);
  };

  return (
    <div className="min-h-screen bg-background lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      {/* Left Sidebar */}
      <aside className="hidden flex-col justify-between bg-navy px-12 py-10 text-white lg:flex border-r border-orange/35">
        <Wordmark inverse engine="iira" />
        <div className="max-w-md">
          <span className="rounded bg-orange px-2.5 py-1 text-[11px] font-bold text-white uppercase tracking-wider">
            IIRA Benchmark Engine
          </span>
          <h1 className="mt-5 text-4xl leading-[1.12] text-white font-serif">
            Institutional Benchmark for Industry Integration & Enterprise Engagement.
          </h1>
          <p className="mt-6 text-[15px] leading-relaxed text-[#c0cbd3]">
            Authoritative evaluation of 11 Dimensions, 55 Canonical Metrics, 25 Evidence Packs,
            tripartite scoring (45/30/25), and 10 Diagnostic Rules (DR01–DR10).
          </p>

          <div className="mt-8 grid grid-cols-2 gap-3 text-xs text-[#c0cbd3] border-t border-orange/40 pt-6">
            <div>
              <p className="font-bold text-[#e7b58c]">11 Dimensions</p>
              <p className="text-[11px]">Foresight, WIL, R&D & Venture</p>
            </div>
            <div>
              <p className="font-bold text-[#e7b58c]">55 Metrics</p>
              <p className="text-[11px]">275 Maturity Level Anchors</p>
            </div>
            <div>
              <p className="font-bold text-[#e7b58c]">25 Evidence Packs</p>
              <p className="text-[11px]">Strict Proof & Discrepancy Gate</p>
            </div>
            <div>
              <p className="font-bold text-[#e7b58c]">8 Institutional Contexts</p>
              <p className="text-[11px]">Teaching to Research University</p>
            </div>
          </div>
        </div>
        <div className="flex items-center justify-between text-xs text-[#e7b58c]">
          <span>© 2026 IIRA Global Advisory</span>
          <div className="flex items-center gap-3">
            <Link to="/ecri/login" className="hover:underline text-teal-300">
              ECRI Login
            </Link>
            <span>·</span>
            <Link to="/arii/login" className="hover:underline text-[#e7b58c]">
              ARII Login
            </Link>
          </div>
        </div>
      </aside>

      {/* Main Form Area */}
      <main className="flex flex-col justify-between px-6 py-10 md:px-12 lg:px-16">
        <div className="flex items-center justify-between lg:hidden">
          <Wordmark engine="iira" />
          <Link to="/" className="text-xs text-muted-foreground hover:text-foreground">
            Back to Home
          </Link>
        </div>

        <div className="mx-auto w-full max-w-sm my-auto py-8">
          <div className="mb-8">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-orange-soft dark:bg-navy-2 border border-line dark:border-white/15 px-3 py-1 text-xs font-semibold text-navy dark:text-[#e7b58c] mb-3">
              <Network className="size-3.5" />
              <span>IIRA Methodology v3.0</span>
            </div>
            <h2 className="text-2xl font-serif font-bold text-foreground">
              Sign in to your account
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Access the Industry Integration Readiness Assessment workspace.
            </p>
          </div>

          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
                Work Email
              </label>
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="lead@institution.edu"
                className="w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm text-foreground shadow-sm placeholder:text-muted-foreground/60 focus:border-orange focus:outline-none focus:ring-1 focus:ring-teal"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1"
                >
                  {showPassword ? (
                    <>
                      <EyeOff className="size-3.5" /> Hide
                    </>
                  ) : (
                    <>
                      <Eye className="size-3.5" /> Show
                    </>
                  )}
                </button>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-lg border border-input bg-background px-3.5 py-2.5 pr-10 text-sm text-foreground shadow-sm placeholder:text-muted-foreground/60 focus:border-orange focus:outline-none focus:ring-1 focus:ring-teal"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground/60 hover:text-foreground cursor-pointer"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </div>

            {login.isError && (
              <div className="rounded-lg bg-rose-500/10 border border-rose-500/20 p-3 text-xs text-rose-600 dark:text-rose-400 font-medium flex items-center gap-2">
                <Lock className="size-4 shrink-0" />
                <span>Invalid credentials. Please verify your email and password.</span>
              </div>
            )}

            <button
              type="submit"
              disabled={login.isPending}
              className="mt-2 inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-navy text-[14px] font-semibold text-white shadow-raised transition-colors hover:bg-navy-2 disabled:opacity-60"
            >
              {login.isPending ? "Signing in…" : "Sign in to IIRA Workspace"}
              <ArrowRight className="size-4" />
            </button>
          </form>

          {/* Quick Demo Sign-In Options (Strictly Development-Only) */}
          {import.meta.env.DEV && import.meta.env["VITE_ENABLE_DEMO_CREDENTIALS"] === "true" && (
            <div className="mt-8 rounded-xl border border-line dark:border-white/15 bg-cream-2 dark:bg-navy-2 p-4">
              <p className="text-xs font-bold text-navy dark:text-[#f39a4b] uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                <Building2 className="size-4" /> 1-Click IIRA Demo Credentials
              </p>
              <div className="grid gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setEmail("admin@iira.org");
                    setPassword("admin123");
                    handleLogin("admin@iira.org", "admin123");
                  }}
                  disabled={login.isPending}
                  className="flex items-center justify-between rounded-lg border border-border bg-card px-3 py-2.5 text-xs font-medium text-foreground hover:border-orange hover:bg-card/80 transition-all cursor-pointer text-left shadow-sm"
                >
                  <div>
                    <p className="font-bold text-navy dark:text-[#f39a4b]">
                      🏛️ Metropolitan Apex University (Institutional Lead)
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      admin@iira.org / admin123 · 11 Dimensions · 55 Metrics
                    </p>
                  </div>
                  <ArrowRight className="size-4 text-orange shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setEmail("assessor@iira.org");
                    setPassword("assessor123");
                    handleLogin("assessor@iira.org", "assessor123");
                  }}
                  disabled={login.isPending}
                  className="flex items-center justify-between rounded-lg border border-border bg-card px-3 py-2 text-xs font-medium text-foreground hover:border-orange hover:bg-card/80 transition-all cursor-pointer text-left"
                >
                  <div>
                    <p className="font-semibold text-foreground">
                      🔍 Independent Assessor (Verification Lead)
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      assessor@iira.org / assessor123 · Audit & Discrepancy Gates
                    </p>
                  </div>
                  <ArrowRight className="size-4 text-orange shrink-0" />
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-border pt-4 text-xs text-muted-foreground">
          <span>Enterprise Grade · Data Confidential</span>
          <Link to="/" className="hover:text-foreground">
            Home
          </Link>
        </div>
      </main>
    </div>
  );
}
