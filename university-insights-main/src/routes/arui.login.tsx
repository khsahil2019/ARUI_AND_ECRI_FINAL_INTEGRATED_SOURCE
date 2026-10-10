import { useState } from "react";
import { createFileRoute, Link, redirect, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Eye, EyeOff, Lock, ShieldCheck } from "lucide-react";
import { Wordmark } from "@/components/ari/workspace-shell";
import { queries, useLogin } from "@/api/hooks";

export const Route = createFileRoute("/arui/login")({
  ssr: false,
  validateSearch: (search: Record<string, unknown>): { redirect?: string } =>
    typeof search["redirect"] === "string" ? { redirect: search["redirect"] } : {},
  beforeLoad: async ({ context, search }) => {
    const session = await context.queryClient.ensureQueryData(queries.session("arui"));
    if (session && (session.engine === "arui" || !session.engine))
      throw redirect({
        to: search.redirect ?? "/arui/overview",
      });
  },
  head: () => ({
    meta: [
      { title: "MIRA — Institutional AI Resilience Index | Sign In" },
      {
        name: "description",
        content: "Sign in to MIRA — Institutional AI Resilience Index workspace.",
      },
    ],
  }),
  component: AruiLoginPage,
});

function AruiLoginPage() {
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
        productCode: "arui",
        engine: "arui",
      });
      navigate({
        to: (back ?? "/arui/overview") as any,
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
      <aside className="hidden flex-col justify-between bg-sidebar px-12 py-10 text-sidebar-foreground lg:flex">
        <Wordmark inverse engine="arui" />
        <div className="max-w-md">
          <span className="rounded bg-navy/30 px-2.5 py-1 text-[11px] font-bold text-sidebar-primary uppercase tracking-wider">
            MIRA Assessment Engine
          </span>
          <h1 className="mt-5 text-4xl leading-[1.12] text-sidebar-primary">
            Institutional AI resilience and intelligence.
          </h1>
          <p className="mt-6 text-[15px] leading-relaxed text-sidebar-foreground/70">
            AI resilience and institutional intelligence for universities, colleges and other higher education institutions across 11 critical domains and 143 metrics.
          </p>

          <div className="mt-8 grid grid-cols-2 gap-3 text-xs text-sidebar-foreground/60 border-t border-sidebar-border pt-6">
            <div>
              <p className="font-bold text-sidebar-primary">11 Domains</p>
              <p className="text-[11px]">Strategy to Adaptability</p>
            </div>
            <div>
              <p className="font-bold text-sidebar-primary">143 Metrics</p>
              <p className="text-[11px]">Calibrated Rubric</p>
            </div>
          </div>
        </div>
        <div className="flex items-center justify-between text-xs text-sidebar-foreground/50">
          <span>© 2026 MIRA — Institutional AI Resilience Index</span>
          <Link to="/ecri/login" className="text-teal hover:underline font-semibold">
            Switch to ECRI Engine Login →
          </Link>
        </div>
      </aside>

      {/* Right Content */}
      <main className="flex min-h-screen flex-col px-6 py-8 md:px-12 justify-center">
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-8">
          <div className="mb-8">
            <div className="flex items-center justify-between">
              <span className="rounded bg-navy/10 px-2.5 py-1 text-xs font-bold text-navy uppercase tracking-wider">
                MIRA · AI Resilience
              </span>
              <Link to="/ecri/login" className="text-xs text-muted-foreground hover:text-teal">
                Switch to <strong>ECRI Engine</strong>
              </Link>
            </div>
            <h2 className="mt-3 text-2xl font-bold text-foreground">Sign in to MIRA Workspace</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Enter authorized institutional credentials to access your assessment workspace.
            </p>
          </div>

          <form onSubmit={submit} className="space-y-5">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-foreground/80">
                Institutional Email
              </label>
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="lead@institution.edu"
                className="w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm text-foreground shadow-sm placeholder:text-muted-foreground/60 focus:border-navy focus:outline-none focus:ring-1 focus:ring-navy"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold uppercase tracking-wider text-foreground/80">
                  Password
                </label>
                <Link
                  to="/arui/forgot-password"
                  className="text-xs text-navy hover:underline font-medium"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-lg border border-input bg-background px-3.5 py-2.5 pr-10 text-sm text-foreground shadow-sm placeholder:text-muted-foreground/60 focus:border-navy focus:outline-none focus:ring-1 focus:ring-navy"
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
              className="mt-2 inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-navy text-[14px] font-semibold text-primary-foreground shadow-raised transition-colors hover:bg-navy-deep disabled:opacity-60"
            >
              {login.isPending ? "Signing in…" : "Sign in to MIRA Workspace"}
              <ArrowRight className="size-4" />
            </button>
          </form>

          {/* First-time access journey */}
          <div className="mt-6 rounded-lg border border-border bg-muted/30 p-4 text-center">
            <p className="text-xs font-semibold text-foreground">First-time evaluating your institution?</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Universities, colleges, and higher education institutions can apply for accredited access.
            </p>
            <div className="mt-3">
              <Link
                to="/arui/request-access"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy hover:underline"
              >
                Request Institutional Access <ArrowRight className="size-3.5" />
              </Link>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-border pt-4 text-xs text-muted-foreground">
            <Link to="/" className="hover:underline">
              ← Master Portal Home
            </Link>
            <span className="font-mono text-[11px]">MIRA v4.0 Master</span>
          </div>
        </div>
      </main>
    </div>
  );
}
