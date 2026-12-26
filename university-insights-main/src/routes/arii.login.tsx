import { useId, useState } from "react";
import { createFileRoute, Link, redirect, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  AlertCircle,
} from "lucide-react";
import { Wordmark } from "@/components/ari/workspace-shell";
import { queries, useLogin, useRegister } from "@/api/hooks";
import {
  getPasswordRuleChecks,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  validateEmail,
  validateInstitutionName,
  validatePassword,
  validateRegistrationInput,
  validateUserName,
  type RegistrationFieldName,
} from "@/lib/auth-validation";
import { resolvePostLoginDestination } from "@/lib/role-routing";

export const Route = createFileRoute("/arii/login")({
  ssr: false,
  validateSearch: (search: Record<string, unknown>): { redirect?: string; tab?: string } => ({
    ...(typeof search["redirect"] === "string" ? { redirect: search["redirect"] } : {}),
    ...(typeof search["tab"] === "string" ? { tab: search["tab"] } : {}),
  }),
  beforeLoad: async ({ context, search }) => {
    const session = await context.queryClient.ensureQueryData(queries.session("arii"));
    if (
      session &&
      (session.engine === "arii" || session.engine === "arui" || !session.engine)
    ) {
      throw redirect({
        to: resolvePostLoginDestination(session, {
          redirectTo: search.redirect,
          defaultEngine: "arii",
        }) as any,
      });
    }
  },
  head: () => ({
    meta: [
      { title: "ARII — Institutional AI Resilience Index | Sign In & Account Registration" },
      {
        name: "description",
        content:
          "Sign in or create an authorized institutional account for Institutional AI Resilience Index (ARII).",
      },
    ],
  }),
  component: AruiLoginPage,
});

function AruiLoginPage() {
  const navigate = useNavigate();
  const { redirect: back, tab } = Route.useSearch();
  const login = useLogin();
  const register = useRegister();

  // Mode: "signin" or "register"
  const [mode, setMode] = useState<"signin" | "register">(
    tab === "register" ? "register" : "signin",
  );

  // Sign In Form States
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Registration Form States
  const formUid = useId();
  const [regInstitution, setRegInstitution] = useState("");
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regDesignation, setRegDesignation] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regConfirmPassword, setRegConfirmPassword] = useState("");
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [regError, setRegError] = useState<string | null>(null);
  const [regFieldErrors, setRegFieldErrors] = useState<
    Partial<Record<RegistrationFieldName, string>>
  >({});

  const passwordChecks = getPasswordRuleChecks(regPassword);

  const clearRegFieldError = (field: RegistrationFieldName) => {
    setRegFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
    if (regError) setRegError(null);
  };

  const setSingleFieldError = (field: RegistrationFieldName, message?: string) => {
    if (message) {
      setRegFieldErrors((prev) => ({ ...prev, [field]: message }));
    } else {
      clearRegFieldError(field);
    }
  };

  const validateSingleRegField = (field: RegistrationFieldName) => {
    if (field === "institutionName" && regInstitution) {
      const res = validateInstitutionName(regInstitution);
      setSingleFieldError("institutionName", res.ok ? undefined : res.message);
    } else if (field === "name" && regName) {
      const res = validateUserName(regName);
      setSingleFieldError("name", res.ok ? undefined : res.message);
    } else if (field === "email" && regEmail) {
      const res = validateEmail(regEmail);
      setSingleFieldError("email", res.ok ? undefined : res.message);
    } else if (field === "password" && regPassword) {
      const res = validatePassword(regPassword, "Password");
      setSingleFieldError("password", res.ok ? undefined : res.message);
    } else if (field === "confirmPassword" && regConfirmPassword) {
      setSingleFieldError(
        "confirmPassword",
        regConfirmPassword !== regPassword
          ? "Passwords do not match. Please ensure both passwords match."
          : undefined,
      );
    }
  };

  const handleLogin = async (userEmail: string, userPass: string) => {
    try {
      const session = await login.mutateAsync({
        email: userEmail.trim(),
        password: userPass.trim(),
        productCode: "arii",
        engine: "arii",
      });
      const destination = resolvePostLoginDestination(session, {
        redirectTo: back,
        defaultEngine: "arii",
      });
      navigate({
        to: destination as any,
        replace: true,
      });
    } catch {
      // Handled by login.isError
    }
  };

  const handleRegister = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setRegError(null);

    const validation = validateRegistrationInput(
      {
        institutionName: regInstitution,
        name: regName,
        email: regEmail,
        password: regPassword,
        confirmPassword: regConfirmPassword,
        designation: regDesignation,
        productCode: "arii",
      },
      { defaultProductCode: "arii", requireConfirmPassword: true },
    );

    if (!validation.ok) {
      setRegFieldErrors(validation.fieldErrors);
      setRegError(validation.message);
      const firstInvalid = (
        ["institutionName", "name", "email", "password", "confirmPassword"] as const
      ).find((f) => validation.fieldErrors[f]);
      if (firstInvalid) {
        document.getElementById(`${formUid}-${firstInvalid}`)?.focus();
      }
      return;
    }

    setRegFieldErrors({});

    try {
      const regPayload: import("@/api/types").RegisterRequest = {
        institutionName: validation.data.institutionName,
        name: validation.data.name,
        email: validation.data.email,
        password: validation.data.password,
        productCode: "arii",
      };
      if (validation.data.designation) {
        regPayload.designation = validation.data.designation;
      }
      await register.mutateAsync(regPayload);
      navigate({
        to: (back ?? "/arii/overview") as any,
        replace: true,
      });
    } catch (err: any) {
      const msg = err?.message || err?.error || "Registration failed. Please verify your details.";
      setRegError(msg);
    }
  };

  const submitLogin = (e: React.FormEvent) => {
    e.preventDefault();
    handleLogin(email, password);
  };

  return (
    <div className="min-h-screen bg-background lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
      {/* Left Sidebar */}
      <aside className="hidden flex-col justify-between bg-sidebar px-12 py-10 text-sidebar-foreground lg:flex">
        <Wordmark inverse engine="arii" />
        <div className="max-w-md">
          <span className="rounded bg-navy/30 px-2.5 py-1 text-[11px] font-bold text-sidebar-primary uppercase tracking-wider">
            ARII Assessment Engine
          </span>
          <h1 className="mt-5 text-4xl leading-[1.12] text-sidebar-primary">
            Institutional AI resilience and intelligence.
          </h1>
          <p className="mt-6 text-[15px] leading-relaxed text-sidebar-foreground/70">
            AI resilience and institutional intelligence for universities, colleges and other higher
            education institutions across 11 critical domains and 143 metrics.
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
          <span>© 2026 ARII — Institutional AI Resilience Index</span>
          <Link to="/ecri/login" className="text-teal hover:underline font-semibold">
            Switch to ECRI Engine Login →
          </Link>
        </div>
      </aside>

      {/* Right Content */}
      <main className="flex min-h-screen flex-col px-6 py-8 md:px-12 justify-center">
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-6">
          <div className="mb-6">
            <div className="flex items-center justify-between mb-3">
              <span className="rounded bg-navy/10 px-2.5 py-1 text-xs font-bold text-navy uppercase tracking-wider">
                ARII · AI Resilience
              </span>
              <Link to="/ecri/login" className="text-xs text-muted-foreground hover:text-teal">
                Switch to <strong>ECRI Engine</strong>
              </Link>
            </div>

            {/* Mode Switcher Tabs */}
            <div className="grid grid-cols-2 rounded-lg bg-muted p-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setMode("signin")}
                className={`rounded-md py-2 text-center transition-all cursor-pointer ${
                  mode === "signin"
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => setMode("register")}
                className={`rounded-md py-2 text-center transition-all cursor-pointer ${
                  mode === "register"
                    ? "bg-background text-navy shadow-sm font-bold"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Create Account & Password
              </button>
            </div>
          </div>

          {/* ===================== MODE: SIGN IN ===================== */}
          {mode === "signin" && (
            <div>
              <div className="mb-5">
                <h2 className="text-2xl font-bold text-foreground">Sign in to ARII Workspace</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Enter authorized institutional credentials to access your assessment workspace.
                </p>
              </div>

              <form onSubmit={submitLogin} className="space-y-4">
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
                      to="/arii/forgot-password"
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
                  {login.isPending ? "Signing in…" : "Sign in to ARII Workspace"}
                  <ArrowRight className="size-4" />
                </button>
              </form>

              {/* Quick switch to register */}
              <div className="mt-6 rounded-lg border border-border bg-muted/30 p-4 text-center">
                <p className="text-xs font-semibold text-foreground">
                  Need to evaluate your institution?
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Create an authorized account and set your password to begin assessment
                  immediately.
                </p>
                <div className="mt-3">
                  <button
                    type="button"
                    onClick={() => setMode("register")}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-navy hover:underline cursor-pointer"
                  >
                    Create Account & Set Password <ArrowRight className="size-3.5" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ===================== MODE: CREATE ACCOUNT & PASSWORD ===================== */}
          {mode === "register" && (
            <div>
              <div className="mb-5">
                <h2 className="text-2xl font-bold text-foreground">Create Institutional Account</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Register your institution and create your password to access your dedicated
                  assessment environment.
                </p>
              </div>

              <form noValidate onSubmit={handleRegister} className="space-y-3.5">
                <div className="space-y-1">
                  <label
                    htmlFor={`${formUid}-institutionName`}
                    className="block text-xs font-semibold uppercase tracking-wider text-foreground/80"
                  >
                    Institution / University Name *
                  </label>
                  <div className="relative">
                    <input
                      id={`${formUid}-institutionName`}
                      name="institutionName"
                      type="text"
                      required
                      minLength={2}
                      maxLength={200}
                      autoComplete="organization"
                      enterKeyHint="next"
                      value={regInstitution}
                      aria-invalid={regFieldErrors.institutionName ? "true" : "false"}
                      aria-describedby={
                        regFieldErrors.institutionName ? `${formUid}-inst-error` : undefined
                      }
                      onChange={(e) => {
                        setRegInstitution(e.target.value);
                        clearRegFieldError("institutionName");
                      }}
                      onBlur={() => validateSingleRegField("institutionName")}
                      placeholder="e.g. Apex Metropolitan University"
                      className={`w-full rounded-lg border bg-background px-3.5 py-2 text-sm text-foreground shadow-sm placeholder:text-muted-foreground/60 focus:outline-none focus:ring-1 ${
                        regFieldErrors.institutionName
                          ? "border-rose-500 focus:border-rose-500 focus:ring-rose-500"
                          : "border-input focus:border-navy focus:ring-navy"
                      }`}
                    />
                  </div>
                  {regFieldErrors.institutionName && (
                    <p id={`${formUid}-inst-error`} className="text-xs text-rose-600 dark:text-rose-400">
                      {regFieldErrors.institutionName}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label
                      htmlFor={`${formUid}-name`}
                      className="block text-xs font-semibold uppercase tracking-wider text-foreground/80"
                    >
                      Authorized Lead Name *
                    </label>
                    <input
                      id={`${formUid}-name`}
                      name="name"
                      type="text"
                      required
                      minLength={2}
                      maxLength={120}
                      autoComplete="name"
                      enterKeyHint="next"
                      value={regName}
                      aria-invalid={regFieldErrors.name ? "true" : "false"}
                      aria-describedby={regFieldErrors.name ? `${formUid}-name-error` : undefined}
                      onChange={(e) => {
                        setRegName(e.target.value);
                        clearRegFieldError("name");
                      }}
                      onBlur={() => validateSingleRegField("name")}
                      placeholder="e.g. Dr. Jane Smith"
                      className={`w-full rounded-lg border bg-background px-3.5 py-2 text-sm text-foreground shadow-sm placeholder:text-muted-foreground/60 focus:outline-none focus:ring-1 ${
                        regFieldErrors.name
                          ? "border-rose-500 focus:border-rose-500 focus:ring-rose-500"
                          : "border-input focus:border-navy focus:ring-navy"
                      }`}
                    />
                    {regFieldErrors.name && (
                      <p id={`${formUid}-name-error`} className="text-xs text-rose-600 dark:text-rose-400">
                        {regFieldErrors.name}
                      </p>
                    )}
                  </div>
                  <div className="space-y-1">
                    <label
                      htmlFor={`${formUid}-designation`}
                      className="block text-xs font-semibold uppercase tracking-wider text-foreground/80"
                    >
                      Designation / Role
                    </label>
                    <input
                      id={`${formUid}-designation`}
                      name="designation"
                      type="text"
                      maxLength={120}
                      autoComplete="organization-title"
                      enterKeyHint="next"
                      value={regDesignation}
                      onChange={(e) => {
                        setRegDesignation(e.target.value);
                        clearRegFieldError("designation");
                      }}
                      placeholder="e.g. Vice Chancellor / CIO"
                      className="w-full rounded-lg border border-input bg-background px-3.5 py-2 text-sm text-foreground shadow-sm placeholder:text-muted-foreground/60 focus:border-navy focus:outline-none focus:ring-1 focus:ring-navy"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor={`${formUid}-email`}
                    className="block text-xs font-semibold uppercase tracking-wider text-foreground/80"
                  >
                    Institutional Email Address *
                  </label>
                  <input
                    id={`${formUid}-email`}
                    name="email"
                    type="email"
                    required
                    autoComplete="username"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    enterKeyHint="next"
                    value={regEmail}
                    aria-invalid={regFieldErrors.email ? "true" : "false"}
                    aria-describedby={regFieldErrors.email ? `${formUid}-email-error` : undefined}
                    onChange={(e) => {
                      setRegEmail(e.target.value);
                      clearRegFieldError("email");
                    }}
                    onBlur={() => validateSingleRegField("email")}
                    placeholder="lead@institution.edu"
                    className={`w-full rounded-lg border bg-background px-3.5 py-2 text-sm text-foreground shadow-sm placeholder:text-muted-foreground/60 focus:outline-none focus:ring-1 ${
                      regFieldErrors.email
                        ? "border-rose-500 focus:border-rose-500 focus:ring-rose-500"
                        : "border-input focus:border-navy focus:ring-navy"
                    }`}
                  />
                  {regFieldErrors.email && (
                    <p id={`${formUid}-email-error`} className="text-xs text-rose-600 dark:text-rose-400">
                      {regFieldErrors.email}
                    </p>
                  )}
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor={`${formUid}-password`}
                    className="block text-xs font-semibold uppercase tracking-wider text-foreground/80"
                  >
                    Create Password * (min. {PASSWORD_MIN_LENGTH} characters)
                  </label>
                  <ul
                    id={`${formUid}-password-rules`}
                    className="grid grid-cols-2 gap-x-3 gap-y-0.5 text-[11px] text-muted-foreground pb-1"
                  >
                    {[
                      { met: passwordChecks.minLength, label: "At least 8 characters" },
                      { met: passwordChecks.hasUppercase && passwordChecks.hasLowercase, label: "Upper & lowercase letters" },
                      { met: passwordChecks.hasNumber, label: "At least 1 number" },
                      { met: passwordChecks.hasSpecialChar && passwordChecks.noWhitespace, label: "Special char, no spaces" },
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
                  <div className="relative">
                    <input
                      id={`${formUid}-password`}
                      name="password"
                      type={showRegPassword ? "text" : "password"}
                      required
                      minLength={PASSWORD_MIN_LENGTH}
                      maxLength={PASSWORD_MAX_LENGTH}
                      autoComplete="new-password"
                      enterKeyHint="next"
                      value={regPassword}
                      aria-invalid={regFieldErrors.password ? "true" : "false"}
                      aria-describedby={
                        regFieldErrors.password
                          ? `${formUid}-password-rules ${formUid}-password-error`
                          : `${formUid}-password-rules`
                      }
                      onChange={(e) => {
                        setRegPassword(e.target.value);
                        clearRegFieldError("password");
                      }}
                      onBlur={() => validateSingleRegField("password")}
                      placeholder="Create strong password"
                      className={`w-full rounded-lg border bg-background px-3.5 py-2 pr-10 text-sm text-foreground shadow-sm placeholder:text-muted-foreground/60 focus:outline-none focus:ring-1 ${
                        regFieldErrors.password
                          ? "border-rose-500 focus:border-rose-500 focus:ring-rose-500"
                          : "border-input focus:border-navy focus:ring-navy"
                      }`}
                    />
                    <button
                      type="button"
                      aria-pressed={showRegPassword}
                      aria-label={showRegPassword ? "Hide password" : "Show password"}
                      onClick={() => setShowRegPassword(!showRegPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground/60 hover:text-foreground cursor-pointer"
                      tabIndex={-1}
                    >
                      {showRegPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </button>
                  </div>
                  {regFieldErrors.password && (
                    <p id={`${formUid}-password-error`} className="text-xs text-rose-600 dark:text-rose-400">
                      {regFieldErrors.password}
                    </p>
                  )}
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor={`${formUid}-confirmPassword`}
                    className="block text-xs font-semibold uppercase tracking-wider text-foreground/80"
                  >
                    Confirm Password *
                  </label>
                  <input
                    id={`${formUid}-confirmPassword`}
                    name="confirmPassword"
                    type={showRegPassword ? "text" : "password"}
                    required
                    minLength={PASSWORD_MIN_LENGTH}
                    maxLength={PASSWORD_MAX_LENGTH}
                    autoComplete="new-password"
                    enterKeyHint="done"
                    value={regConfirmPassword}
                    aria-invalid={regFieldErrors.confirmPassword ? "true" : "false"}
                    aria-describedby={
                      regFieldErrors.confirmPassword ? `${formUid}-confirm-error` : undefined
                    }
                    onChange={(e) => {
                      setRegConfirmPassword(e.target.value);
                      clearRegFieldError("confirmPassword");
                    }}
                    onBlur={() => validateSingleRegField("confirmPassword")}
                    placeholder="Confirm your password"
                    className={`w-full rounded-lg border bg-background px-3.5 py-2 text-sm text-foreground shadow-sm placeholder:text-muted-foreground/60 focus:outline-none focus:ring-1 ${
                      regFieldErrors.confirmPassword
                        ? "border-rose-500 focus:border-rose-500 focus:ring-rose-500"
                        : "border-input focus:border-navy focus:ring-navy"
                    }`}
                  />
                  {regFieldErrors.confirmPassword && (
                    <p id={`${formUid}-confirm-error`} className="text-xs text-rose-600 dark:text-rose-400">
                      {regFieldErrors.confirmPassword}
                    </p>
                  )}
                </div>

                {regError && (
                  <div
                    role="alert"
                    className="rounded-lg bg-rose-500/10 border border-rose-500/20 p-3 text-xs text-rose-600 dark:text-rose-400 font-medium flex items-center gap-2"
                  >
                    <AlertCircle className="size-4 shrink-0" />
                    <span>{regError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={register.isPending}
                  className="mt-2 inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-navy text-[14px] font-semibold text-primary-foreground shadow-raised transition-colors hover:bg-navy-deep disabled:opacity-60"
                >
                  {register.isPending
                    ? "Creating Account & Setting Password…"
                    : "Create Account & Launch Workspace"}
                  <ArrowRight className="size-4" />
                </button>
              </form>

              <div className="mt-4 text-center">
                <button
                  type="button"
                  onClick={() => setMode("signin")}
                  className="text-xs text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  Already have an account? <strong className="text-navy">Sign In</strong>
                </button>
              </div>
            </div>
          )}

          <div className="mt-6 flex items-center justify-between border-t border-border pt-4 text-xs text-muted-foreground">
            <Link to="/" className="hover:underline">
              ← Master Portal Home
            </Link>
            <span className="font-mono text-[11px]">ARII v4.0 Master</span>
          </div>
        </div>
      </main>
    </div>
  );
}
