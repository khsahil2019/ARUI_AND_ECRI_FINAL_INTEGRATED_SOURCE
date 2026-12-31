import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Building2, CheckCircle2, Info, ShieldCheck } from "lucide-react";
import { MiraShell } from "@/components/mira/MiraShell";
import { getApi } from "@/api/client";
import type { Session } from "@/api/types";

export const Route = createFileRoute("/ecri/engagement")({
  component: EcriScopeProvisioningPage,
});

export function EcriScopeProvisioningPage() {
  const api = getApi();
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getSession("ecri")
      .then(setSession)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const isProvisioned =
    session?.engineEntitlements?.ecri === "ACTIVE" ||
    session?.user?.role === "super_admin";

  return (
    <MiraShell
      title="ECRI Engine Provisioning & Assessment Scope"
      subtitle="Commercial arrangements occur outside the operational platform. MIRA Operations Advisors activate agreed assessment engines directly during institutional onboarding."
      breadcrumbs={[
        { label: "MIRA Portal", to: "/" },
        { label: "11-Engine Catalogue", to: "/mira/engines" },
        { label: "ECRI Scope" },
      ]}
    >
      <div className="max-w-3xl space-y-6">
        <div className="rounded-xl border border-slate-200 bg-white p-7 shadow-sm space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800 border border-teal-200">
                <ShieldCheck className="size-3.5" />
                Payment-Free Institutional Provisioning
              </span>
              <h2 className="text-xl font-serif font-semibold text-slate-900 pt-2">
                Employability &amp; Career Readiness Index (ECRI)
              </h2>
            </div>
            {!loading && session && (
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  isProvisioned
                    ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                    : "bg-slate-100 text-slate-700 border border-slate-200"
                }`}
              >
                {isProvisioned ? "Provisioned & Active" : "Not Provisioned"}
              </span>
            )}
          </div>

          <p className="text-sm text-slate-600 leading-relaxed">
            In accordance with MIRA governance standards, there is no in-app checkout or payment gateway. Once your institutional engagement agreement is finalized externally, your allocated MIRA Operations Advisor enables ECRI directly inside your institution workspace and dispatches single-use activation links to your Institutional Administrator.
          </p>

          <div className="rounded-lg bg-slate-50 border border-slate-200 p-4 text-xs text-slate-700 space-y-2">
            <div className="flex items-center gap-2 font-semibold text-slate-900">
              <Info className="size-4 text-[#0f4c5c]" /> Next Steps for Your Institution
            </div>
            <ul className="list-disc pl-5 space-y-1">
              <li>If your institution already received a MIRA onboarding link, sign in at the MIRA Portal or Institutional Admin Hub.</li>
              <li>To add ECRI to your agreed engine scope, contact your allocated MIRA Operations Advisor.</li>
            </ul>
          </div>

          <div className="pt-2 flex flex-wrap gap-3">
            {isProvisioned ? (
              <Link
                to="/ecri/overview"
                className="inline-flex items-center gap-2 rounded-lg bg-[#0f4c5c] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#0b3a47]"
              >
                <span>Open ECRI Assessment Workspace</span>
                <ArrowRight className="size-3.5" />
              </Link>
            ) : (
              <Link
                to="/mira/login"
                className="inline-flex items-center gap-2 rounded-lg bg-[#0f4c5c] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#0b3a47]"
              >
                <Building2 className="size-3.5" />
                <span>Sign In to MIRA</span>
              </Link>
            )}
            <Link
              to="/mira/engines/$code"
              params={{ code: "ECRI" }}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <CheckCircle2 className="size-3.5 text-teal-700" />
              <span>View ECRI Full Engine Specification</span>
            </Link>
          </div>
        </div>
      </div>
    </MiraShell>
  );
}
