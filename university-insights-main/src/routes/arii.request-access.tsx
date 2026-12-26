import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Building2,
  ShieldCheck,
  Mail,
  User,
  Briefcase,
  FileText,
} from "lucide-react";
import { Wordmark } from "@/components/ari/workspace-shell";
import { useRequestAccess } from "@/api/hooks";
import { Button } from "@/components/ui/button";
import {
  validateEmail,
  validateInstitutionName,
  validateUserName,
} from "@/lib/auth-validation";

export const Route = createFileRoute("/arii/request-access")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Request Institutional Access — Institutional AI Resilience Index (ARII)" },
      {
        name: "description",
        content:
          "Apply for authorized institutional evaluation access for universities, colleges, and higher education institutions.",
      },
    ],
  }),
  component: AruiRequestAccessPage,
});

function AruiRequestAccessPage() {
  const requestAccess = useRequestAccess();

  const [institutionName, setInstitutionName] = useState("");
  const [institutionType, setInstitutionType] = useState("university");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  const [notes, setNotes] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [submittedData, setSubmittedData] = useState<any | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    const instCheck = validateInstitutionName(institutionName);
    if (!instCheck.ok) {
      setValidationError(instCheck.message);
      return;
    }
    const nameCheck = validateUserName(name, "Applicant name");
    if (!nameCheck.ok) {
      setValidationError(nameCheck.message);
      return;
    }
    const emailCheck = validateEmail(email);
    if (!emailCheck.ok) {
      setValidationError(emailCheck.message);
      return;
    }

    try {
      const res = await requestAccess.mutateAsync({
        institutionName: instCheck.value,
        institutionType,
        name: nameCheck.value,
        email: emailCheck.value,
        role: role.trim(),
        notes: notes.trim(),
        productCode: "arii",
      });
      setSubmittedData({
        institutionName: instCheck.value,
        institutionType,
        name: nameCheck.value,
        email: emailCheck.value,
        role: role.trim(),
        message: res.message,
      });
    } catch {
      // error handled by requestAccess.isError
    }
  };

  return (
    <div className="min-h-screen bg-background lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
      {/* Left Sidebar */}
      <aside className="hidden flex-col justify-between bg-sidebar px-12 py-10 text-sidebar-foreground lg:flex">
        <Wordmark inverse engine="arii" />
        <div className="max-w-md">
          <span className="rounded bg-navy/30 px-2.5 py-1 text-[11px] font-bold text-sidebar-primary uppercase tracking-wider">
            Institutional Onboarding
          </span>
          <h1 className="mt-5 text-4xl leading-[1.12] text-sidebar-primary">
            Request accredited institutional access.
          </h1>
          <p className="mt-6 text-[15px] leading-relaxed text-sidebar-foreground/70">
            ARII evaluates AI resilience across 11 critical domains and 143 metrics. Access is
            granted to verified institutional leadership, academic executives, and digital
            transformation officers.
          </p>

          <div className="mt-8 space-y-3 text-xs text-sidebar-foreground/70 border-t border-sidebar-border pt-6">
            <div className="flex items-center gap-2">
              <ShieldCheck className="size-4 text-teal" />
              <span>Accreditation & institutional domain verification</span>
            </div>
            <div className="flex items-center gap-2">
              <Building2 className="size-4 text-teal" />
              <span>Available for universities, colleges, and polytechnics</span>
            </div>
          </div>
        </div>
        <div className="text-xs text-sidebar-foreground/50">
          © 2026 ARII — Institutional AI Resilience Index
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex min-h-screen flex-col px-6 py-10 md:px-14 justify-center">
        <div className="mx-auto w-full max-w-lg">
          <Link
            to="/arii/login"
            className="inline-flex items-center gap-2 text-xs font-semibold text-muted-foreground hover:text-foreground mb-6"
          >
            <ArrowLeft className="size-3.5" /> Back to Sign In
          </Link>

          {submittedData ? (
            <div className="rounded-xl border border-border bg-card p-8 text-center shadow-raised">
              <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-teal-soft text-teal mb-5">
                <CheckCircle2 className="size-8" strokeWidth={2.2} />
              </div>
              <h2 className="text-2xl font-bold text-foreground">Access Request Received</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Thank you for submitting your request for{" "}
                <strong>{submittedData.institutionName}</strong>.
              </p>

              <div className="my-6 rounded-lg border border-border bg-muted/40 p-4 text-left text-xs space-y-2">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Institution:</span>
                  <span className="font-semibold text-foreground">
                    {submittedData.institutionName}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Type:</span>
                  <span className="font-semibold text-foreground capitalize">
                    {submittedData.institutionType}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Authorized Contact:</span>
                  <span className="font-semibold text-foreground">
                    {submittedData.name} ({submittedData.role || "Lead"})
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Verification Email:</span>
                  <span className="font-mono font-medium text-foreground">
                    {submittedData.email}
                  </span>
                </div>
              </div>

              <div className="rounded-lg bg-teal-soft/40 border border-teal/20 p-3.5 text-xs text-foreground/80 text-left">
                <p className="font-semibold text-teal mb-1">Next steps:</p>
                <p className="leading-relaxed">
                  Our accreditation verification team will review your submission within 1–2
                  business days. Once verified, activation credentials will be dispatched to your
                  institutional inbox.
                </p>
              </div>

              <div className="mt-6">
                <Button asChild className="w-full bg-navy text-white hover:bg-navy-deep">
                  <Link to="/arii/login">Return to Sign In</Link>
                </Button>
              </div>
            </div>
          ) : (
            <div>
              <div className="mb-6">
                <span className="rounded bg-navy/10 px-2.5 py-1 text-xs font-bold text-navy uppercase tracking-wider">
                  Accreditation & Enrollment
                </span>
                <h2 className="mt-3 text-2xl font-bold text-foreground">
                  Request Institutional Access
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Complete this form to request access to the ARII assessment workspace for your
                  institution.
                </p>
              </div>

              <form noValidate onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-foreground/80">
                    Institution Legal Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={institutionName}
                    onChange={(e) => setInstitutionName(e.target.value)}
                    placeholder="e.g. University of Technology & Design"
                    className="w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm text-foreground shadow-sm placeholder:text-muted-foreground/60 focus:border-navy focus:outline-none focus:ring-1 focus:ring-navy"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-foreground/80">
                      Institution Type *
                    </label>
                    <select
                      value={institutionType}
                      onChange={(e) => setInstitutionType(e.target.value)}
                      className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm text-foreground shadow-sm focus:border-navy focus:outline-none focus:ring-1 focus:ring-navy"
                    >
                      <option value="university">University / Research Institution</option>
                      <option value="college">College / Undergraduate Institution</option>
                      <option value="polytechnic">Polytechnic / Technical Institute</option>
                      <option value="community_college">Community / Vocational College</option>
                      <option value="higher_ed">Other Higher Education Institution</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-foreground/80">
                      Applicant Role / Title *
                    </label>
                    <input
                      type="text"
                      required
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      placeholder="e.g. Provost, Dean, CIO, Lead"
                      className="w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm text-foreground shadow-sm placeholder:text-muted-foreground/60 focus:border-navy focus:outline-none focus:ring-1 focus:ring-navy"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-foreground/80">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Dr. Eleanor Vance"
                      className="w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm text-foreground shadow-sm placeholder:text-muted-foreground/60 focus:border-navy focus:outline-none focus:ring-1 focus:ring-navy"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-foreground/80">
                      Institutional Email *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="e.vance@institution.edu"
                      className="w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm text-foreground shadow-sm placeholder:text-muted-foreground/60 focus:border-navy focus:outline-none focus:ring-1 focus:ring-navy"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-foreground/80">
                    Assessment Scope or Context (Optional)
                  </label>
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Briefly describe your institution's strategic objectives for the AI resilience assessment..."
                    className="w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm text-foreground shadow-sm placeholder:text-muted-foreground/60 focus:border-navy focus:outline-none focus:ring-1 focus:ring-navy resize-none"
                  />
                </div>

                {(validationError || requestAccess.isError) && (
                  <div
                    role="alert"
                    className="rounded-lg bg-rose-500/10 border border-rose-500/20 p-3 text-xs text-rose-600 dark:text-rose-400 font-medium"
                  >
                    {validationError ||
                      (requestAccess.error as any)?.message ||
                      "Failed to submit request. Please check details and try again."}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={requestAccess.isPending}
                  className="mt-2 inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-navy text-[14px] font-semibold text-white shadow-raised transition-colors hover:bg-navy-deep disabled:opacity-60"
                >
                  {requestAccess.isPending ? "Submitting request…" : "Submit Access Request"}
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
