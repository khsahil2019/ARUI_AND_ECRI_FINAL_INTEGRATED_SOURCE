import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { AlertTriangle, CheckCircle2, Lock, ShieldCheck } from "lucide-react";
import { miraApi } from "@/api/mira";
import { resolveMiraDefaultDestination } from "@/lib/role-routing";

export const Route = createFileRoute("/mira/activate/$token")({
  component: MiraActivatePage,
});

export function MiraActivatePage() {
  const { token } = Route.useParams();
  const navigate = useNavigate();
  const [preview, setPreview] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [whatsappConsent, setWhatsappConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    miraApi
      .previewInvitation(token)
      .then((res) => setPreview(res.invitation))
      .catch((err) => setLoadError(err?.message || "Invalid or expired activation link."))
      .finally(() => setLoading(false));
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    if (password.length < 8) {
      setSubmitError("Password must be at least 8 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      setSubmitError("Passwords do not match.");
      return;
    }
    setSubmitting(true);
    try {
      const session = await miraApi.acceptInvitation({
        token,
        password,
        ...(phone.trim() ? { phone: phone.trim() } : {}),
        ...(whatsappNumber.trim() ? { whatsappNumber: whatsappNumber.trim() } : {}),
        whatsappConsent,
      });
      navigate({ to: resolveMiraDefaultDestination(session.user?.role) as any, replace: true });
    } catch (err: any) {
      setSubmitError(err?.message || "Failed to activate invitation.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f6f8fa] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-8 shadow-sm space-y-6">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-lg bg-[#0f4c5c] text-white font-serif font-bold">
            MIRA
          </div>
          <div>
            <h1 className="font-serif text-xl font-semibold text-slate-900">Single-Use Account Activation</h1>
            <p className="text-xs text-slate-500">Email verification &amp; private credential setup (no plaintext passwords).</p>
          </div>
        </div>

        {loading && <div className="py-10 text-center text-sm text-slate-500">Validating activation token…</div>}

        {!loading && loadError && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-5 space-y-3 text-sm text-rose-900">
            <div className="flex items-center gap-2 font-semibold">
              <AlertTriangle className="size-4" /> Activation Link Unavailable
            </div>
            <p className="text-xs leading-relaxed">{loadError}</p>
            <Link to="/mira/login" className="inline-block text-xs font-semibold text-[#0f4c5c] hover:underline">
              Return to MIRA Sign In →
            </Link>
          </div>
        )}

        {!loading && preview && (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-xs space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-900">{preview.fullName}</span>
                <span className="rounded bg-[#0f4c5c]/10 px-2 py-0.5 text-[11px] font-semibold text-[#0f4c5c]">
                  {preview.inviteType}
                </span>
              </div>
              <div className="text-slate-600">{preview.email} · {preview.designation}</div>
              {preview.institutionName && (
                <div className="text-slate-700 font-medium pt-1">
                  Institution: {preview.institutionName} ({preview.institutionCode})
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Set Private Password (min. 8 characters)</label>
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Confirm Password</label>
              <input
                type="password"
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Mobile Number</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91-98..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">WhatsApp Number (optional)</label>
                <input
                  type="tel"
                  value={whatsappNumber}
                  onChange={(e) => setWhatsappNumber(e.target.value)}
                  placeholder="Optional"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <label className="flex items-start gap-2.5 text-xs text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={whatsappConsent}
                onChange={(e) => setWhatsappConsent(e.target.checked)}
                className="mt-0.5"
              />
              <span>
                I consent to receive compliant assessment reminder templates on WhatsApp (optional; email and in-app notifications remain active either way).
              </span>
            </label>

            {submitError && (
              <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800 flex items-center gap-2">
                <Lock className="size-4 shrink-0" />
                <span>{submitError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#0f4c5c] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0b3a47] disabled:opacity-60"
            >
              <CheckCircle2 className="size-4" />
              <span>{submitting ? "Activating Account…" : "Verify Email & Activate Account"}</span>
            </button>

            <p className="text-[11px] text-slate-500 text-center flex items-center justify-center gap-1">
              <ShieldCheck className="size-3.5" /> Single-use token expires permanently once redeemed.
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
