import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, CheckCircle2, KeyRound, ShieldAlert, Sparkles } from "lucide-react";
import { Wordmark } from "@/components/ari/workspace-shell";
import { useForgotPassword } from "@/api/hooks";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/arii/forgot-password")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Reset Password — Institutional AI Resilience Index (ARII)" },
      {
        name: "description",
        content: "Institutional password recovery for ARII assessment workspace.",
      },
    ],
  }),
  component: AruiForgotPasswordPage,
});

function AruiForgotPasswordPage() {
  const forgotPassword = useForgotPassword();
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [resetToken, setResetToken] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await forgotPassword.mutateAsync({
        email: email.trim().toLowerCase(),
        productCode: "arii",
      });
      if (res?.resetToken) {
        setResetToken(res.resetToken);
      }
      setSubmitted(true);
    } catch {
      // Still set submitted to avoid account enumeration
      setSubmitted(true);
    }
  };

  const resetTargetUrl = `/arii/reset-password?email=${encodeURIComponent(email.trim().toLowerCase())}${resetToken ? `&token=${encodeURIComponent(resetToken)}` : ""}`;

  return (
    <div className="min-h-screen bg-background lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
      {/* Left Sidebar */}
      <aside className="hidden flex-col justify-between bg-sidebar px-12 py-10 text-sidebar-foreground lg:flex">
        <Wordmark inverse engine="arii" />
        <div className="max-w-md">
          <span className="rounded bg-navy/30 px-2.5 py-1 text-[11px] font-bold text-sidebar-primary uppercase tracking-wider">
            Security & Recovery
          </span>
          <h1 className="mt-5 text-4xl leading-[1.12] text-sidebar-primary">
            Institutional credential recovery.
          </h1>
          <p className="mt-6 text-[15px] leading-relaxed text-sidebar-foreground/70">
            Secure password recovery for verified institutional personnel. Reset links allow instant
            creation of a new password.
          </p>
        </div>
        <div className="text-xs text-sidebar-foreground/50">
          © 2026 ARII — Institutional AI Resilience Index
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex min-h-screen flex-col px-6 py-10 md:px-14 justify-center">
        <div className="mx-auto w-full max-w-md">
          <Link
            to="/arii/login"
            className="inline-flex items-center gap-2 text-xs font-semibold text-muted-foreground hover:text-foreground mb-6"
          >
            <ArrowLeft className="size-3.5" /> Back to Sign In
          </Link>

          {submitted ? (
            <div className="rounded-xl border border-border bg-card p-8 text-center shadow-raised">
              <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-teal-soft text-teal mb-4">
                <CheckCircle2 className="size-8" strokeWidth={2.2} />
              </div>
              <h2 className="text-2xl font-bold text-foreground">Recovery Link Prepared</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Password recovery has been initiated for{" "}
                <strong className="text-foreground">{email}</strong>.
              </p>

              {/* Reset Action / Inbox Guidance Card */}
              {resetToken ? (
                <div className="mt-6 rounded-lg border border-teal/30 bg-teal/5 p-4 text-left">
                  <div className="flex items-start gap-2.5">
                    <Sparkles className="size-4 text-teal shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-bold text-foreground">
                        Instant Password Reset Available
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        Development recovery link prepared. Proceed to set a new password
                        immediately.
                      </p>
                    </div>
                  </div>
                  <div className="mt-4">
                    <Button
                      asChild
                      className="w-full bg-navy text-white hover:bg-navy-deep font-semibold"
                    >
                      <Link to={resetTargetUrl as any}>
                        Set New Password Now <ArrowRight className="size-4 ml-1" />
                      </Link>
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="mt-6 rounded-lg border border-teal/30 bg-teal/5 p-4 text-left">
                  <p className="text-xs font-bold text-foreground">
                    Check Your Institutional Inbox
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                    If an authorized account exists for{" "}
                    <strong className="text-foreground">{email}</strong>, a single-use password
                    recovery link has been sent to your email.
                  </p>
                  <div className="mt-4">
                    <Button asChild variant="outline" className="w-full font-semibold">
                      <Link to={resetTargetUrl as any}>
                        Enter Reset Token Manually <ArrowRight className="size-4 ml-1" />
                      </Link>
                    </Button>
                  </div>
                </div>
              )}

              <div className="mt-6 pt-4 border-t border-border flex items-center justify-between text-xs text-muted-foreground">
                <Link to="/arii/login" className="hover:text-foreground hover:underline">
                  ← Return to Sign In
                </Link>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="hover:text-foreground hover:underline cursor-pointer"
                >
                  Enter different email
                </button>
              </div>
            </div>
          ) : (
            <div>
              <div className="mb-6">
                <div className="flex size-10 items-center justify-center rounded-lg bg-navy/10 text-navy mb-4">
                  <KeyRound className="size-5" />
                </div>
                <h2 className="text-2xl font-bold text-foreground">Reset Account Password</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Enter your registered institutional email to reset your account password.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-foreground/80">
                    Institutional Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="lead@institution.edu"
                    className="w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm text-foreground shadow-sm placeholder:text-muted-foreground/60 focus:border-navy focus:outline-none focus:ring-1 focus:ring-navy"
                  />
                </div>

                <button
                  type="submit"
                  disabled={forgotPassword.isPending}
                  className="mt-2 inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-navy text-[14px] font-semibold text-white shadow-raised transition-colors hover:bg-navy-deep disabled:opacity-60"
                >
                  {forgotPassword.isPending ? "Preparing reset link…" : "Proceed to Reset Password"}
                  <ArrowRight className="size-4" />
                </button>
              </form>

              <div className="mt-6 text-center">
                <p className="text-xs text-muted-foreground">
                  Remember your password?{" "}
                  <Link to="/arii/login" className="font-semibold text-navy hover:underline">
                    Sign in here
                  </Link>
                </p>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
