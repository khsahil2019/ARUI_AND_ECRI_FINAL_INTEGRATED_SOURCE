import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Lock, ShieldCheck } from "lucide-react";
import { miraApi } from "@/api/mira";
import { resolveMiraDefaultDestination } from "@/lib/role-routing";

export const Route = createFileRoute("/mira/login")({
  component: MiraLoginPage,
});

export function MiraLoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const session = await miraApi.login(email.trim(), password);
      const dest = resolveMiraDefaultDestination(session.user?.role);
      navigate({ to: dest as any, replace: true });
    } catch (err: any) {
      setError(err?.message || "Invalid email or password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f6f8fa] lg:grid lg:grid-cols-[1.05fr_1fr]">
      {/* Left Narrative Panel */}
      <aside className="hidden lg:flex flex-col justify-between bg-[#0f2936] text-slate-100 p-12 border-r border-slate-800">
        <div>
          <Link to="/" className="inline-flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-lg bg-[#14b8a6]/20 border border-[#14b8a6]/40 text-teal-300 font-serif font-bold">
              MIRA
            </div>
            <div>
              <div className="text-sm font-bold tracking-wide text-white">MIRA PLATFORM</div>
              <div className="text-[11px] text-slate-400">Institutional Assessment &amp; Transformation</div>
            </div>
          </Link>

          <div className="mt-14 max-w-md space-y-5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-teal-200">
              <ShieldCheck className="size-3.5" /> 5-Level Governed Architecture
            </span>
            <h1 className="font-serif text-4xl font-semibold leading-tight text-white">
              Rigorous assessment without single-person bottlenecks.
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              Sign in once to access your role-specific workspace across MIRA Governance, Operations Onboarding, Institutional Administration, or Shared Question Contribution &amp; Consolidation.
            </p>
            <div className="pt-4 space-y-2.5 text-xs text-slate-300 border-t border-white/10">
              <div><strong className="text-white">Level 1–2 · MIRA Staff:</strong> Super Admin central governance &amp; MIRA Operations Advisor institution provisioning.</div>
              <div><strong className="text-white">Level 3 · Institutional Admin:</strong> Role Master nominations, shared question assignments, window control &amp; closure declarations.</div>
              <div><strong className="text-white">Level 4 · Role Owners &amp; Contributors:</strong> Scoped question inputs, attributable evidence uploads, clarification threads &amp; consolidation.</div>
            </div>
          </div>
        </div>

        <div className="text-xs text-slate-400 flex items-center justify-between">
          <span>Payment-free onboarding · Verified invitations only</span>
          <Link to="/mira/engines" className="text-teal-300 hover:underline font-semibold">
            View 11-Engine Catalogue →
          </Link>
        </div>
      </aside>

      {/* Right Sign-in Form */}
      <main className="flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 p-8 shadow-sm space-y-6">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-slate-900">Sign in to MIRA</h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Enter your provisioned credentials. New institutional administrators and role owners should open their single-use MIRA activation email link first.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Official Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@institution.edu"
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0f4c5c] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0f4c5c] focus:outline-none"
              />
            </div>

            {error && (
              <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-800 flex items-center gap-2">
                <Lock className="size-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#0f4c5c] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0b3a47] disabled:opacity-60"
            >
              <span>{loading ? "Signing in…" : "Sign in to Workspace"}</span>
              <ArrowRight className="size-4" />
            </button>
          </form>

          <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
            <Link to="/arii/forgot-password" className="hover:text-[#0f4c5c] font-medium">
              Reset forgotten password
            </Link>
            <Link to="/mira/engines" className="text-[#0f4c5c] font-semibold hover:underline">
              Explore 11-Engine Register →
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
