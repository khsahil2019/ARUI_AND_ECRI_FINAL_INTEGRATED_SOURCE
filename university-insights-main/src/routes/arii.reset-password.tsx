import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";
import { Wordmark } from "@/components/ari/workspace-shell";
import { useResetPassword } from "@/api/hooks";
import { Button } from "@/components/ui/button";
import {
  getPasswordRuleChecks,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  validateEmail,
  validatePassword,
} from "@/lib/auth-validation";

export const Route = createFileRoute("/arii/reset-password")({
  ssr: false,
  validateSearch: (search: Record<string, unknown>): { email?: string; token?: string } => ({
    ...(typeof search["email"] === "string" ? { email: search["email"] } : {}),
    ...(typeof search["token"] === "string" ? { token: search["token"] } : {}),
  }),
  head: () => ({
    meta: [
      { title: "Set New Password — Institutional AI Resilience Index (ARII)" },
      {
        name: "description",
        content: "Set a new password for your ARII assessment workspace.",
      },
    ],
  }),
  component: AruiResetPasswordPage,
});

function AruiResetPasswordPage() {
  const navigate = useNavigate();
  const search = Route.useSearch();
  const resetPassword = useResetPassword();

  const [email, setEmail] = useState(search.email || "");
  const [token, setToken] = useState(search.token || "");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!token.trim()) {
      setErrorMessage(
        "A valid password reset token is required. Request one from Forgot Password.",
      );
      return;
    }

    const emailCheck = validateEmail(email);
    if (!emailCheck.ok) {
      setErrorMessage(emailCheck.message);
      return;
    }

    const passwordCheck = validatePassword(newPassword, "New password");
    if (!passwordCheck.ok) {
      setErrorMessage(passwordCheck.message);
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMessage("Passwords do not match. Please verify both password fields.");
      return;
    }

    try {
      const resetPayload: import("@/api/types").ResetPasswordInput = {
        email: emailCheck.value,
        token: token.trim(),
        newPassword: passwordCheck.value,
      };
      await resetPassword.mutateAsync(resetPayload);
      setIsSuccess(true);
    } catch (err: any) {
      setErrorMessage(err?.message || err?.error || "Failed to update password. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-background lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
      {/* Left Sidebar */}
      <aside className="hidden flex-col justify-between bg-sidebar px-12 py-10 text-sidebar-foreground lg:flex">
        <Wordmark inverse engine="arii" />
        <div className="max-w-md">
          <span className="rounded bg-navy/30 px-2.5 py-1 text-[11px] font-bold text-sidebar-primary uppercase tracking-wider">
            Password Security
          </span>
          <h1 className="mt-5 text-4xl leading-[1.12] text-sidebar-primary">
            Create your new institutional password.
          </h1>
          <p className="mt-6 text-[15px] leading-relaxed text-sidebar-foreground/70">
            Set a strong, verified credential to protect your institution's AI resilience assessment
            and evidence data.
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

          {isSuccess ? (
            <div className="rounded-xl border border-border bg-card p-8 text-center shadow-raised">
              <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 mb-5">
                <CheckCircle2 className="size-8" strokeWidth={2.2} />
              </div>
              <h2 className="text-2xl font-bold text-foreground">Password Successfully Updated</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Your new password has been securely saved. You can now sign in to your ARII
                workspace immediately.
              </p>
              <div className="mt-6">
                <Button
                  asChild
                  className="w-full bg-navy text-white hover:bg-navy-deep font-semibold"
                >
                  <Link to="/arii/login">
                    Proceed to Sign In <ArrowRight className="size-4 ml-1" />
                  </Link>
                </Button>
              </div>
            </div>
          ) : (
            <div>
              <div className="mb-6">
                <div className="flex size-10 items-center justify-center rounded-lg bg-navy/10 text-navy mb-4">
                  <Lock className="size-5" />
                </div>
                <h2 className="text-2xl font-bold text-foreground">Set New Password</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Enter and confirm your new institutional account password.
                </p>
              </div>

              <form noValidate onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="reset-email"
                    className="block text-xs font-semibold uppercase tracking-wider text-foreground/80"
                  >
                    Institutional Email *
                  </label>
                  <input
                    id="reset-email"
                    name="email"
                    type="email"
                    required
                    autoComplete="username"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="lead@institution.edu"
                    className="w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm text-foreground shadow-sm placeholder:text-muted-foreground/60 focus:border-navy focus:outline-none focus:ring-1 focus:ring-navy"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="reset-token"
                    className="block text-xs font-semibold uppercase tracking-wider text-foreground/80"
                  >
                    Reset Token *
                  </label>
                  <input
                    id="reset-token"
                    name="token"
                    type="text"
                    required
                    value={token}
                    onChange={(e) => setToken(e.target.value)}
                    placeholder="Paste your password reset token"
                    className="w-full rounded-lg border border-input bg-background px-3.5 py-2.5 font-mono text-xs text-foreground shadow-sm placeholder:text-muted-foreground/60 focus:border-navy focus:outline-none focus:ring-1 focus:ring-navy"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="reset-new-password"
                    className="block text-xs font-semibold uppercase tracking-wider text-foreground/80"
                  >
                    New Password * (min. {PASSWORD_MIN_LENGTH} characters)
                  </label>
                  {(() => {
                    const checks = getPasswordRuleChecks(newPassword);
                    return (
                      <ul
                        id="reset-password-rules"
                        className="grid grid-cols-2 gap-x-3 gap-y-0.5 text-[11px] text-muted-foreground"
                      >
                        {[
                          { met: checks.minLength, label: "At least 8 characters" },
                          { met: checks.hasUppercase && checks.hasLowercase, label: "Upper & lowercase letters" },
                          { met: checks.hasNumber, label: "At least 1 number" },
                          { met: checks.hasSpecialChar && checks.noWhitespace, label: "Special char, no spaces" },
                        ].map((rule) => (
                          <li
                            key={rule.label}
                            className={`flex items-center gap-1 ${
                              rule.met ? "text-emerald-600 dark:text-emerald-400 font-medium" : ""
                            }`}
                          >
                            <CheckCircle2 className="size-3 shrink-0" />
                            <span>{rule.label}</span>
                          </li>
                        ))}
                      </ul>
                    );
                  })()}
                  <div className="relative">
                    <input
                      id="reset-new-password"
                      name="newPassword"
                      type={showPassword ? "text" : "password"}
                      required
                      minLength={PASSWORD_MIN_LENGTH}
                      maxLength={PASSWORD_MAX_LENGTH}
                      autoComplete="new-password"
                      aria-describedby="reset-password-rules"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full rounded-lg border border-input bg-background px-3.5 py-2.5 pr-10 text-sm text-foreground shadow-sm placeholder:text-muted-foreground/60 focus:border-navy focus:outline-none focus:ring-1 focus:ring-navy"
                    />
                    <button
                      type="button"
                      aria-pressed={showPassword}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground/60 hover:text-foreground cursor-pointer"
                      tabIndex={-1}
                    >
                      {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="reset-confirm-password"
                    className="block text-xs font-semibold uppercase tracking-wider text-foreground/80"
                  >
                    Confirm New Password *
                  </label>
                  <input
                    id="reset-confirm-password"
                    name="confirmPassword"
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={PASSWORD_MIN_LENGTH}
                    maxLength={PASSWORD_MAX_LENGTH}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm text-foreground shadow-sm placeholder:text-muted-foreground/60 focus:border-navy focus:outline-none focus:ring-1 focus:ring-navy"
                  />
                </div>

                {errorMessage && (
                  <div
                    role="alert"
                    className="rounded-lg bg-rose-500/10 border border-rose-500/20 p-3 text-xs text-rose-600 dark:text-rose-400 font-medium flex items-center gap-2"
                  >
                    <AlertCircle className="size-4 shrink-0" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={resetPassword.isPending}
                  className="mt-2 inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-navy text-[14px] font-semibold text-white shadow-raised transition-colors hover:bg-navy-deep disabled:opacity-60"
                >
                  {resetPassword.isPending ? "Updating Password…" : "Save New Password & Sign In"}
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
