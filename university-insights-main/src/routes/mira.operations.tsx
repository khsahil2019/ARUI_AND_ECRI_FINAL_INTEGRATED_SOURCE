import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  FileDown,
  Play,
  PlusCircle,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { MiraShell } from "@/components/mira/MiraShell";
import { getMiraSession, miraApi } from "@/api/mira";

export const Route = createFileRoute("/mira/operations")({
  component: MiraOperationsPage,
});

export function MiraOperationsPage() {
  const navigate = useNavigate();
  const session = getMiraSession();
  const role = String(session?.user?.role || "").toLowerCase();

  const [institutions, setInstitutions] = useState<any[]>([]);
  const [enginesCatalog, setEnginesCatalog] = useState<any[]>([]);
  const [selectedInstDetail, setSelectedInstDetail] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [createdInviteUrl, setCreatedInviteUrl] = useState<string | null>(null);

  const [form, setForm] = useState({
    legalName: "",
    institutionType: "Comprehensive Multidisciplinary University",
    location: "",
    website: "",
    adminName: "",
    adminEmail: "",
    adminDesignation: "Registrar & Institutional Assessment Administrator",
    adminPhone: "",
    agreedEngines: ["ARII", "ECRI"] as string[],
    overrideIncomplete: false,
    overrideReason: "",
    cycleTitle: "",
  });

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [instRes, engRes] = await Promise.all([
        miraApi.operationsListInstitutions(),
        miraApi.listEngines(),
      ]);
      setInstitutions(instRes.institutions || []);
      setEnginesCatalog(engRes.engines || []);
    } catch (err: any) {
      setError(err?.message || "Failed to load allocated institutions.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!session || !["super_admin", "mira_employee"].includes(role)) {
      navigate({ to: "/mira/login" });
      return;
    }
    loadData();
  }, []);

  const inspectInst = async (id: string) => {
    setError(null);
    try {
      const d = await miraApi.operationsGetInstitution(id);
      setSelectedInstDetail(d);
    } catch (err: any) {
      setError(err?.message);
    }
  };

  const handleOnboard = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setCreatedInviteUrl(null);
    try {
      const res = await miraApi.operationsCreateInstitution(form);
      setNotice(
        `Created ${res.institution.name} (${res.institution.institutionCode}) and issued single-use invite to ${res.invitation.email}.`
      );
      setCreatedInviteUrl(`${window.location.origin}${res.invitation.activationPath}`);
      setForm({
        ...form,
        legalName: "",
        location: "",
        website: "",
        adminName: "",
        adminEmail: "",
        adminPhone: "",
        cycleTitle: "",
      });
      await loadData();
      await inspectInst(res.institution.id);
    } catch (err: any) {
      setError(err?.message || "Institution onboarding failed.");
    }
  };

  const runAssessmentProcessing = async (cycleId: string) => {
    setError(null);
    setNotice(null);
    try {
      const res = await miraApi.runAssessmentJob(cycleId);
      setNotice(
        `Level 5 AI & Deterministic Assessment complete (${res.job.status}): Completion ${res.summary.responseCompletionPct}%, Verified Evidence ${res.summary.evidenceCoveragePct}%, Exceptions ${res.summary.exceptionCount}.`
      );
      if (selectedInstDetail?.institution?.id) inspectInst(selectedInstDetail.institution.id);
    } catch (err: any) {
      setError(err?.message);
    }
  };

  const triggerReportJob = async (cycleId: string) => {
    setError(null);
    setNotice(null);
    try {
      const res = await miraApi.generateReportJob(cycleId);
      setNotice(
        `Generated Report ${res.reportJob.report_code} (${res.reportJob.pdf_page_count} pages) and staged Public Profile (${res.publicProfile.public_slug}) pending institution approval.`
      );
      if (selectedInstDetail?.institution?.id) inspectInst(selectedInstDetail.institution.id);
    } catch (err: any) {
      setError(err?.message);
    }
  };

  return (
    <MiraShell
      title="MIRA Operations & Institutional Onboarding Hub"
      subtitle="Onboard institutions with agreed engine scope (no payment workflow), issue single-use activation invites, monitor allocated institutions read-only, and initiate post-closure AI processing & reports."
      breadcrumbs={[{ label: "Home", to: "/" }, { label: "MIRA Operations" }]}
    >
      {/* Integrity Guard Notice (Section 5) */}
      <div className="mb-6 rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-xs text-slate-700 flex items-center gap-3">
        <ShieldAlert className="size-4 text-[#0f4c5c] shrink-0" />
        <span>
          <strong>Governance Boundary (Section 5):</strong> MIRA employees onboard institutions, select agreed engines, and monitor allocated progress — employees strictly cannot edit institutional questionnaire answers, upload institutional evidence, or certify submissions.
        </span>
      </div>

      {notice && <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs font-medium text-emerald-900">{notice}</div>}
      {error && <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs font-medium text-rose-900">{error}</div>}
      {createdInviteUrl && (
        <div className="mb-6 rounded-xl border border-teal-300 bg-teal-50 p-4 text-xs text-teal-950 space-y-1">
          <div className="font-bold">Single-Use Activation Link Ready for Institutional Administrator:</div>
          <div className="font-mono break-all select-all bg-white p-2 rounded border border-teal-200">{createdInviteUrl}</div>
          <div className="text-[11px] text-teal-800">Expires in 72 hours · No plaintext password issued · Single use only.</div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.05fr_1.15fr]">
        {/* Section 5: Create Institution Form */}
        <form onSubmit={handleOnboard} className="rounded-xl border border-slate-200 bg-white p-6 space-y-4 h-fit">
          <div className="flex items-center gap-2">
            <PlusCircle className="size-4 text-[#0f4c5c]" />
            <h2 className="font-serif text-lg font-semibold text-slate-900">Create Institution &amp; Provision Scope</h2>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Institution Legal Name</label>
            <input
              required
              value={form.legalName}
              onChange={(e) => setForm({ ...form, legalName: e.target.value })}
              placeholder="e.g., Horizon Global Institute of Technology"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Institution Type</label>
              <select
                value={form.institutionType}
                onChange={(e) => setForm({ ...form, institutionType: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option>Comprehensive Multidisciplinary University</option>
                <option>Technical &amp; Engineering Institute</option>
                <option>Private Deemed University</option>
                <option>Autonomous College</option>
                <option>Affiliated College</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Location (City, State)</label>
              <input
                required
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="e.g., Bengaluru, Karnataka"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Official Website</label>
            <input
              value={form.website}
              onChange={(e) => setForm({ ...form, website: e.target.value })}
              placeholder="https://institution.edu"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="pt-2 border-t border-slate-100 space-y-3">
            <div className="text-xs font-bold text-slate-800">First Institutional Administrator Nomination</div>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                required
                placeholder="Full Name"
                value={form.adminName}
                onChange={(e) => setForm({ ...form, adminName: e.target.value })}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                required
                type="email"
                placeholder="Official Email ID"
                value={form.adminEmail}
                onChange={(e) => setForm({ ...form, adminEmail: e.target.value })}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <input
              placeholder="Official Designation"
              value={form.adminDesignation}
              onChange={(e) => setForm({ ...form, adminDesignation: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="pt-2 border-t border-slate-100 space-y-2">
            <div className="text-xs font-bold text-slate-800">Agreed Engines (Direct Provisioning — No Payment Gate)</div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
              {enginesCatalog.map((eng) => {
                const checked = form.agreedEngines.includes(eng.code);
                const disabledNormal = !eng.isNormalActivationAllowed && role !== "super_admin";
                return (
                  <label
                    key={eng.code}
                    className={`flex items-start gap-2 rounded-lg border p-2 cursor-pointer ${
                      disabledNormal ? "bg-slate-50 border-slate-200 opacity-65" : checked ? "bg-teal-50 border-[#0f4c5c]" : "bg-white border-slate-200"
                    }`}
                  >
                    <input
                      type="checkbox"
                      disabled={disabledNormal}
                      checked={checked}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          agreedEngines: e.target.checked
                            ? [...form.agreedEngines, eng.code]
                            : form.agreedEngines.filter((c) => c !== eng.code),
                        })
                      }
                      className="mt-0.5"
                    />
                    <div>
                      <div className="font-bold text-slate-900">{eng.code}</div>
                      <div className="text-[10px] text-slate-500">
                        {eng.isNormalActivationAllowed ? "Ready" : "Master incomplete"}
                      </div>
                    </div>
                  </label>
                );
              })}
            </div>
            {role === "super_admin" && (
              <div className="pt-1 space-y-1.5 text-xs">
                <label className="flex items-center gap-2 text-amber-800 font-semibold">
                  <input
                    type="checkbox"
                    checked={form.overrideIncomplete}
                    onChange={(e) => setForm({ ...form, overrideIncomplete: e.target.checked })}
                  />
                  Super Admin Override for Mapping-Incomplete Engines (SHR-14)
                </label>
                {form.overrideIncomplete && (
                  <input
                    placeholder="Mandatory documented override reason"
                    value={form.overrideReason}
                    onChange={(e) => setForm({ ...form, overrideReason: e.target.value })}
                    className="w-full rounded border border-amber-300 px-2.5 py-1.5 text-xs"
                  />
                )}
              </div>
            )}
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-[#0f4c5c] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0b3a47]"
          >
            Create Institution, Generate ID &amp; Issue Admin Invite
          </button>
        </form>

        {/* Allocated Institutions Monitor & Level 5 Jobs */}
        <div className="space-y-6">
          <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Building2 className="size-4 text-[#0f4c5c]" />
                <h2 className="font-serif text-lg font-semibold text-slate-900">
                  Allocated Institutions ({institutions.length})
                </h2>
              </div>
              <span className="text-[11px] text-slate-500">Strictly scoped to allocation</span>
            </div>

            {loading ? (
              <p className="text-xs text-slate-500">Loading institutions…</p>
            ) : (
              <div className="space-y-2.5">
                {institutions.map((inst) => (
                  <div
                    key={inst.id}
                    className={`rounded-lg border p-3.5 text-xs flex flex-wrap items-center justify-between gap-3 cursor-pointer transition-colors ${
                      selectedInstDetail?.institution?.id === inst.id
                        ? "border-[#0f4c5c] bg-teal-50/40"
                        : "border-slate-200 hover:bg-slate-50"
                    }`}
                    onClick={() => inspectInst(inst.id)}
                  >
                    <div>
                      <div className="font-mono text-[11px] font-bold text-[#0f4c5c]">{inst.institution_code}</div>
                      <div className="font-semibold text-sm text-slate-900">{inst.name}</div>
                      <div className="text-slate-500">{inst.location} · Status: {inst.lifecycle_status}</div>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {(inst.engines || []).map((e: any) => (
                        <span key={e.engineCode} className="rounded bg-slate-900 px-2 py-0.5 text-[10px] font-bold text-white">
                          {e.engineCode}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
                {institutions.length === 0 && (
                  <p className="text-xs text-slate-500">No institutions allocated yet. Onboard a new institution using the form.</p>
                )}
              </div>
            )}
          </section>

          {selectedInstDetail && (
            <section className="rounded-xl border border-[#0f4c5c]/30 bg-white p-6 space-y-5">
              <div className="border-b border-slate-200 pb-3 flex items-center justify-between">
                <div>
                  <div className="text-[11px] font-mono font-bold text-[#0f4c5c]">{selectedInstDetail.institution.institution_code}</div>
                  <h3 className="font-serif text-lg font-semibold text-slate-900">{selectedInstDetail.institution.name}</h3>
                </div>
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                  {selectedInstDetail.roleMemberships.length} nominated officers
                </span>
              </div>

              {/* Assessment Cycles & Level 5 AI / Report Pipeline */}
              <div className="space-y-3">
                <div className="text-xs font-bold text-slate-800">Cycles &amp; Level 5 Post-Closure Processing</div>
                {selectedInstDetail.cycles.map((c: any) => (
                  <div key={c.id} className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-xs space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <strong className="text-slate-900">{c.cycle_code}</strong> · {c.quarter_stage}
                        <span className="ml-2 rounded-full bg-white border border-slate-300 px-2 py-0.5 text-[11px] font-semibold">{c.status}</span>
                      </div>
                      <div className="text-[11px] text-slate-500">Snapshot: {c.snapshot_id ? "Locked" : "Pending Institutional Closure"}</div>
                    </div>

                    {c.snapshot_id ? (
                      <div className="flex flex-wrap gap-2">
                        <button
                          onClick={() => runAssessmentProcessing(c.id)}
                          className="inline-flex items-center gap-1.5 rounded bg-slate-900 px-3 py-1.5 font-semibold text-white hover:bg-slate-800"
                        >
                          <Sparkles className="size-3.5" /> Run AI Evidence &amp; Scoring Job
                        </button>
                        <button
                          onClick={() => triggerReportJob(c.id)}
                          className="inline-flex items-center gap-1.5 rounded bg-[#0f4c5c] px-3 py-1.5 font-semibold text-white hover:bg-[#0b3a47]"
                        >
                          <Play className="size-3.5" /> Generate Assessment Report (PDF + HTML)
                        </button>
                      </div>
                    ) : (
                      <div className="text-[11px] text-amber-800 flex items-center gap-1.5">
                        <AlertTriangle className="size-3.5" /> Awaiting Institutional Administrator process-closure declaration before Level 5 processing can begin.
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {selectedInstDetail.reportJobs?.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-bold text-slate-800">Generated Reports</div>
                  {selectedInstDetail.reportJobs.map((rj: any) => (
                    <div key={rj.id} className="flex items-center justify-between rounded-lg border border-slate-200 p-3 text-xs">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="size-4 text-emerald-700" />
                        <span><strong>{rj.report_code}</strong> · {rj.status} ({rj.pdf_page_count || 0} pages)</span>
                      </div>
                      {rj.status === "COMPLETED" && (
                        <button
                          onClick={() => miraApi.downloadReportPdf(rj.id, `${rj.report_code}.pdf`)}
                          className="inline-flex items-center gap-1 rounded border border-slate-300 px-2.5 py-1 font-semibold hover:bg-slate-50"
                        >
                          <FileDown className="size-3.5" /> PDF
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}
        </div>
      </div>
    </MiraShell>
  );
}
