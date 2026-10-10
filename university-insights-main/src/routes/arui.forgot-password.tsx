import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, CheckCircle2, KeyRound } from "lucide-react";
import { Wordmark } from "@/components/ari/workspace-shell";
import { useForgotPassword } from "@/api/hooks";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/arui/forgot-password")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Reset Password — MIRA Institutional AI Resilience Index" },
      {
        name: "description",
        content: "Institutional password recovery for MIRA assessment workspace.",
      },
    ],
  }),
  component: AruiForgotPasswordPage,
});

function AruiForgotPasswordPage() {
  const forgotPassword = useForgotPassword();
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await forgotPassword.mutateAsync({
        email: email.trim().toLowerCase(),
        productCode: "arui",
      });
      setSubmitted(true);
    } catch {
      // Still set submitted to avoid account enumeration
      setSubmitted(true);
    }
  };

  return (
    <div className="min-h-screen bg-background lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
      {/* Left Sidebar */}
      <aside className="hidden flex-col justify-between bg-sidebar px-12 py-10 text-sidebar-foreground lg:flex">
        <Wordmark inverse engine="arui" />
        <div className="max-w-md">
          <span className="rounded bg-navy/30 px-2.5 py-1 text-[11px] font-bold text-sidebar-primary uppercase tracking-wider">
            Security & Recovery
          </span>
          <h1 className="mt-5 text-4xl leading-[1.12] text-sidebar-primary">
            Institutional credential recovery.
          </h1>
          <p className="mt-6 text-[15px] leading-relaxed text-sidebar-foreground/70">
            For institutional security, password reset links are dispatched only to verified institutional domains.
          </p>
        </div>
        <div className="text-xs text-sidebar-foreground/50">
          © 2026 MIRA — Institutional AI Resilience Index
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex min-h-screen flex-col px-6 py-10 md:px-14 justify-center">
        <div className="mx-auto w-full max-w-md">
          <Link
            to="/arui/login"
            className="inline-flex items-center gap-2 text-xs font-semibold text-muted-foreground hover:text-foreground mb-6"
          >
            <ArrowLeft className="size-3.5" /> Back to Sign In
          </Link>

          {submitted ? (
            <div className="rounded-xl border border-border bg-card p-8 text-center shadow-raised">
              <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-teal-soft text-teal mb-5">
                <CheckCircle2 className="size-8" strokeWidth={2.2} />
              </div>
              <h2 className="text-2xl font-bold text-foreground">Recovery Link Dispatched</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                If an authorized institutional account is registered for <strong className="text-foreground">{email}</strong>, a secure password reset link has been dispatched to your inbox.
              </p>
              <p className="mt-4 text-xs text-muted-foreground/80">
                Please check your inbox (and spam/quarantine folder) within the next few minutes. Reset links remain valid for 24 hours.
              </p>
              <div className="mt-8">
                <Button asChild className="w-full bg-navy text-white hover:bg-navy-deep">
                  <Link to="/arui/login">Return to Sign In</Link>
                </Button>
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
                  Enter your registered institutional email to receive a password reset link.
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
                  {forgotPassword.isPending ? "Sending instructions…" : "Send Recovery Instructions"}
                  <ArrowRight className="size-4" />
                </button>
              </form>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
