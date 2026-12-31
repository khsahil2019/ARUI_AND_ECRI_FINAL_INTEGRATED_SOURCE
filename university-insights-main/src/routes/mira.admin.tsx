import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  Activity,
  AlertTriangle,
  Building2,
  CheckCircle2,
  Clock,
  Eye,
  FileSearch,
  RefreshCw,
  Shield,
  Users,
} from "lucide-react";
import { MiraShell } from "@/components/mira/MiraShell";
import { getMiraSession, miraApi, setViewAsState } from "@/api/mira";

export const Route = createFileRoute("/mira/admin")({
  component: MiraSuperAdminPage,
});

const AVAILABLE_EMPLOYEE_PERMS = [
  "CREATE_INSTITUTION",
  "PROVISION_ENGINES",
  "ISSUE_INVITES",
  "MONITOR_ALLOCATED",
  "VIEW_REPORTS",
  "TRIGGER_ASSESSMENT_JOBS",
];

type AdminTab = "overview" | "institutions" | "employees" | "equivalents" | "jobs" | "analytics" | "audit";

export function MiraSuperAdminPage() {
  const navigate = useNavigate();
  const session = getMiraSession();
  const [tab, setTab] = useState<AdminTab>("overview");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [overview, setOverview] = useState<any>(null);
  const [institutions, setInstitutions] = useState<any[]>([]);
  const [searchQ, setSearchQ] = useState("");
  const [selectedTree, setSelectedTree] = useState<any>(null);
  const [employees, setEmployees] = useState<any[]>([]);
  const [equivRequests, setEquivRequests] = useState<any[]>([]);
  const [jobsData, setJobsData] = useState<any>(null);
  const [exceptions, setExceptions] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [auditEvents, setAuditEvents] = useState<any[]>([]);

  // Employee creation form
  const [empForm, setEmpForm] = useState({
    name: "",
    email: "",
    department: "Institutional Onboarding",
    phone: "",
    permissions: [...AVAILABLE_EMPLOYEE_PERMS],
    allocatedInstitutionId: "",
  });
  const [latestEmpInvite, setLatestEmpInvite] = useState<string | null>(null);

  // Allocation & window/status helpers
  const [allocForm, setAllocForm] = useState({ empId: "", instId: "", reason: "Regional workload allocation" });
  const [extCycle, setExtCycle] = useState({ cycleId: "", newCloseDate: "", reason: "" });

  const loadAll = async () => {
    setLoading(true);
    setError(null);
    try {
      const [ov, insts, emps, eqs, jobs, exc, anl, aud] = await Promise.all([
        miraApi.adminOverview(),
        miraApi.adminListInstitutions(searchQ),
        miraApi.adminListEmployees(),
        miraApi.adminListEquivalentRequests(),
        miraApi.adminListJobs(),
        miraApi.listExtractionExceptions(),
        miraApi.adminAnalytics(),
        miraApi.adminAuditEvents(),
      ]);
      setOverview(ov);
      setInstitutions(insts.institutions || []);
      setEmployees(emps.employees || []);
      setEquivRequests(eqs.requests || []);
      setJobsData(jobs);
      setExceptions(exc.items || []);
      setAnalytics(anl);
      setAuditEvents(aud.events || []);
    } catch (err: any) {
      setError(err?.message || "Failed to load Super Admin governance console.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!session || session.user?.role?.toLowerCase() !== "super_admin") {
      navigate({ to: "/mira/login" });
      return;
    }
    loadAll();
  }, []);

  const inspectTree = async (instId: string) => {
    try {
      const tree = await miraApi.adminInstitutionTree(instId);
      setSelectedTree(tree);
    } catch (err: any) {
      setError(err?.message);
    }
  };

  const launchViewAs = (inst: any, userId?: string, userName?: string) => {
    const reason = window.prompt(
      `Enter mandatory audit reason to open READ-ONLY Admin View-As for ${inst.name}:`,
      "Super Admin governance & quality review"
    );
    if (!reason || reason.trim().length < 3) return;
    setViewAsState({
      institutionId: inst.id,
      institutionName: inst.name,
      userId,
      userName,
      reason: reason.trim(),
    });
    navigate({ to: (userId ? "/mira/workspace" : "/mira/institution") as any });
  };

  const handleCreateEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    setError(null);
    try {
      const res = await miraApi.adminCreateEmployee({
        ...empForm,
        allocatedInstitutionIds: empForm.allocatedInstitutionId ? [empForm.allocatedInstitutionId] : [],
      });
      setLatestEmpInvite(`${window.location.origin}${res.invitation.activationPath}`);
      setNotice(`Provisioned MIRA Employee ${empForm.email} with single-use invitation link.`);
      setEmpForm({
        name: "",
        email: "",
        department: "Institutional Onboarding",
        phone: "",
        permissions: [...AVAILABLE_EMPLOYEE_PERMS],
        allocatedInstitutionId: "",
      });
      loadAll();
    } catch (err: any) {
      setError(err?.message);
    }
  };

  const handleDecideEquiv = async (reqId: string, decision: "APPROVED" | "REJECTED") => {
    const note = window.prompt(`Enter audit note for ${decision}:`, `${decision} per institutional governance structure`);
    if (!note) return;
    try {
      await miraApi.adminDecideEquivalentRequest(reqId, decision, note);
      setNotice(`Equivalent designation request ${decision.toLowerCase()}.`);
      loadAll();
    } catch (err: any) {
      setError(err?.message);
    }
  };

  const handleAllocate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!allocForm.empId || !allocForm.instId) return;
    try {
      await miraApi.adminAllocateInstitution(allocForm.empId, {
        institutionId: allocForm.instId,
        isActive: true,
        reason: allocForm.reason,
      });
      setNotice("Allocated institution to MIRA Employee.");
      loadAll();
    } catch (err: any) {
      setError(err?.message);
    }
  };

  return (
    <MiraShell
      title="MIRA Super Admin Central Governance"
      subtitle="Platform-wide oversight across institutions, MIRA employees, 11-engine readiness gates, equivalent role approvals, AI/report processing pipelines, and immutable security audit logs."
      breadcrumbs={[{ label: "Home", to: "/" }, { label: "Super Admin Control" }]}
      actions={
        <div className="flex items-center gap-2">
          <Link
            to="/mira/operations"
            className="rounded-lg bg-[#0f4c5c] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0b3a47]"
          >
            Open Operations Onboarding
          </Link>
          <button
            onClick={loadAll}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw className="size-3.5" /> Refresh
          </button>
        </div>
      }
    >
      {/* Navigation Tabs */}
      <div className="mb-6 flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-white p-1.5">
        {[
          { id: "overview", label: "Global Overview" },
          { id: "institutions", label: `Institutions (${institutions.length})` },
          { id: "employees", label: `MIRA Employees (${employees.length})` },
          { id: "equivalents", label: `Equivalent Roles (${equivRequests.filter((r) => r.status === "PENDING").length} pending)` },
          { id: "jobs", label: "AI & Report Jobs" },
          { id: "analytics", label: "Anonymised Analytics" },
          { id: "audit", label: "Security Audit Log" },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id as AdminTab)}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              tab === t.id ? "bg-[#0f4c5c] text-white" : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {notice && <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs font-medium text-emerald-900">{notice}</div>}
      {error && <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs font-medium text-rose-900">{error}</div>}
      {loading && <div className="py-12 text-center text-sm text-slate-500">Loading platform governance telemetry…</div>}

      {!loading && overview && tab === "overview" && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="text-xs font-semibold text-slate-500 flex items-center gap-1.5"><Building2 className="size-4 text-[#0f4c5c]" /> Total Institutions</div>
              <div className="mt-2 text-2xl font-bold text-slate-900">{institutions.length}</div>
              <div className="mt-1 text-[11px] text-slate-500">{overview.institutionsByStatus.map((x: any) => `${x.lifecycle_status}: ${x.count}`).join(" · ") || "Active"}</div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="text-xs font-semibold text-slate-500 flex items-center gap-1.5"><Users className="size-4 text-[#0f4c5c]" /> MIRA Staff &amp; Exceptions</div>
              <div className="mt-2 text-2xl font-bold text-slate-900">{employees.length} advisors</div>
              <div className="mt-1 text-[11px] text-amber-700 font-semibold">{overview.openExceptionsCount} AI extraction exceptions open</div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="text-xs font-semibold text-slate-500 flex items-center gap-1.5"><Clock className="size-4 text-rose-600" /> Overdue Tasks</div>
              <div className="mt-2 text-2xl font-bold text-slate-900">{overview.overdueAssignmentsCount}</div>
              <div className="mt-1 text-[11px] text-slate-500">{overview.pendingEquivalentRequests} equivalent role approvals pending</div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="text-xs font-semibold text-slate-500 flex items-center gap-1.5"><Shield className="size-4 text-emerald-700" /> 11-Engine Readiness</div>
              <div className="mt-2 text-2xl font-bold text-slate-900">3 Production Ready</div>
              <div className="mt-1 text-[11px] text-slate-500">2 Role-Mapped · 6 Master Pending (SHR-14 gated)</div>
            </div>
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
              <h3 className="font-serif text-base font-semibold text-slate-900">Recent AI Processing &amp; Report Jobs</h3>
              <div className="space-y-2 text-xs">
                {(jobsData?.reportJobs || []).slice(0, 6).map((j: any) => (
                  <div key={j.id} className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <div>
                      <strong className="text-slate-800">{j.institution_name}</strong> ({j.cycle_code})
                      <div className="text-[11px] text-slate-500">{j.report_code} · {j.pdf_page_count || 0} pages</div>
                    </div>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-semibold text-slate-700">{j.status}</span>
                  </div>
                ))}
                {(jobsData?.reportJobs || []).length === 0 && <p className="text-slate-500">No background report jobs run yet.</p>}
              </div>
            </section>

            <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
              <h3 className="font-serif text-base font-semibold text-slate-900">Recent Privileged Audit Events</h3>
              <div className="space-y-2 text-xs">
                {auditEvents.slice(0, 6).map((ev: any) => (
                  <div key={ev.id} className="border-b border-slate-100 pb-2">
                    <div className="flex justify-between font-semibold text-slate-800">
                      <span>{ev.action}</span>
                      <span className="text-[11px] text-slate-400">{new Date(ev.created_at).toLocaleString()}</span>
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Actor: {ev.actor_name || ev.actor_role || "System"} · Object: {ev.object_type} {ev.reason ? `· Reason: ${ev.reason}` : ""}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      )}

      {!loading && tab === "institutions" && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="text"
              placeholder="Search by legal name, Institution ID (MIRA-2026-...), or location"
              value={searchQ}
              onChange={(e) => setSearchQ(e.target.value)}
              className="flex-1 min-w-[260px] rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm"
            />
            <button
              onClick={loadAll}
              className="rounded-lg bg-[#0f4c5c] px-4 py-2 text-xs font-semibold text-white"
            >
              Search Registry
            </button>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <th className="p-3 font-semibold">Institution ID &amp; Name</th>
                  <th className="p-3 font-semibold">Provisioned Engines</th>
                  <th className="p-3 font-semibold">Allocated MIRA Advisor(s)</th>
                  <th className="p-3 font-semibold">Status</th>
                  <th className="p-3 font-semibold text-right">Governance Actions</th>
                </tr>
              </thead>
              <tbody>
                {institutions.map((inst) => (
                  <tr key={inst.id} className="border-b border-slate-100 align-top">
                    <td className="p-3">
                      <div className="font-mono text-[11px] font-bold text-[#0f4c5c]">{inst.institution_code || "UNASSIGNED"}</div>
                      <div className="font-semibold text-slate-900">{inst.name}</div>
                      <div className="text-[11px] text-slate-500">{inst.institution_type} · {inst.location}</div>
                    </td>
                    <td className="p-3">
                      <div className="flex flex-wrap gap-1">
                        {(inst.engines || []).map((e: any) => (
                          <span key={e.engineCode} className="rounded bg-slate-900 px-2 py-0.5 text-[10px] font-bold text-white">
                            {e.engineCode}{e.overrideBySuperAdmin ? "*" : ""}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="p-3 text-slate-600">
                      {(inst.allocated_employees || []).map((ae: any) => ae.name).join(", ") || "Unallocated"}
                    </td>
                    <td className="p-3">
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800 border border-emerald-200">
                        {inst.lifecycle_status}
                      </span>
                    </td>
                    <td className="p-3 text-right space-x-2 whitespace-nowrap">
                      <button
                        onClick={() => inspectTree(inst.id)}
                        className="inline-flex items-center gap-1 rounded border border-slate-300 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <FileSearch className="size-3" /> Institution Tree
                      </button>
                      <button
                        onClick={() => launchViewAs(inst)}
                        className="inline-flex items-center gap-1 rounded bg-amber-100 px-2.5 py-1 text-[11px] font-semibold text-amber-950 hover:bg-amber-200"
                      >
                        <Eye className="size-3" /> View-As (Read-Only)
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {selectedTree && (
            <section className="rounded-xl border border-[#0f4c5c]/30 bg-white p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
                <div>
                  <span className="text-[11px] font-mono font-bold text-[#0f4c5c]">{selectedTree.institution.institution_code}</span>
                  <h3 className="font-serif text-xl font-semibold text-slate-900">
                    Section 4 Full Institution Tree — {selectedTree.institution.name}
                  </h3>
                </div>
                <button onClick={() => setSelectedTree(null)} className="text-xs text-slate-500 hover:text-slate-900">Close Tree</button>
              </div>

              <div className="grid gap-4 md:grid-cols-4 text-xs">
                <div className="rounded-lg bg-slate-50 p-3 border border-slate-200"><strong>{selectedTree.engines.length}</strong> Provisioned Engines</div>
                <div className="rounded-lg bg-slate-50 p-3 border border-slate-200"><strong>{selectedTree.roleMemberships.length}</strong> Role Nominations</div>
                <div className="rounded-lg bg-slate-50 p-3 border border-slate-200"><strong>{selectedTree.assignments.length}</strong> Question Assignments</div>
                <div className="rounded-lg bg-slate-50 p-3 border border-slate-200"><strong>{selectedTree.declarations.length}</strong> Recorded Declarations</div>
              </div>

              {/* Cycle window extension/reopen controls */}
              {selectedTree.cycles?.length > 0 && (
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-3 text-xs">
                  <div className="font-bold text-slate-900">Workflow Window Control (Section 10 &amp; SHR-12 Audited Reopen)</div>
                  {selectedTree.cycles.map((c: any) => (
                    <div key={c.id} className="flex flex-wrap items-center justify-between gap-3 bg-white p-3 rounded border border-slate-200">
                      <div>
                        <strong>{c.cycle_code}</strong> ({c.quarter_stage}) · Status: <strong>{c.status}</strong> · Closes: {c.window_closes_at ? new Date(c.window_closes_at).toLocaleDateString() : "Unset"}
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={async () => {
                            const r = window.prompt("Audit reason to extend window +7 days:");
                            if (!r) return;
                            const nextD = new Date(Date.now() + 7 * 86400000).toISOString();
                            await miraApi.adminExtendWindow(c.id, nextD, r);
                            inspectTree(selectedTree.institution.id);
                            setNotice("Window extended and audited.");
                          }}
                          className="rounded border border-slate-300 px-2.5 py-1 font-semibold hover:bg-slate-50"
                        >
                          Extend +7d
                        </button>
                        {c.status === "LOCKED" && (
                          <button
                            onClick={async () => {
                              const r = window.prompt("Mandatory amendment reason to reopen closed snapshot:");
                              if (!r) return;
                              await miraApi.adminReopenCycle(c.id, r);
                              inspectTree(selectedTree.institution.id);
                              setNotice("Cycle reopened with immutable prior snapshot retained.");
                            }}
                            className="rounded bg-amber-600 px-2.5 py-1 font-semibold text-white hover:bg-amber-700"
                          >
                            Reopen Snapshot
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Individual user View-As launch */}
              {selectedTree.roleMemberships?.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-bold text-slate-800">Role Memberships &amp; Read-Only Contributor View-As</div>
                  <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 text-xs">
                    {selectedTree.roleMemberships.map((m: any) => (
                      <div key={m.id} className="flex items-center justify-between rounded-lg border border-slate-200 p-2.5">
                        <div>
                          <div className="font-semibold text-slate-900">{m.user_name}</div>
                          <div className="text-[11px] text-slate-500">{m.engine_code} · {m.role_title}</div>
                        </div>
                        <button
                          onClick={() => launchViewAs(selectedTree.institution, m.user_id, m.user_name)}
                          className="rounded bg-amber-100 px-2 py-1 text-[10px] font-semibold text-amber-950 hover:bg-amber-200"
                        >
                          View-As
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>
          )}
        </div>
      )}

      {!loading && tab === "employees" && (
        <div className="grid gap-6 lg:grid-cols-[1fr_1.15fr]">
          <form onSubmit={handleCreateEmployee} className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
            <h3 className="font-serif text-lg font-semibold text-slate-900">Provision MIRA Employee Account</h3>
            <p className="text-xs text-slate-600">
              Assign granular operational permissions. Employee activates their credentials via single-use invitation link (no plaintext password emailed).
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <input required placeholder="Full Name" value={empForm.name} onChange={(e) => setEmpForm({ ...empForm, name: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <input required type="email" placeholder="Official MIRA Email" value={empForm.email} onChange={(e) => setEmpForm({ ...empForm, email: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <input placeholder="Department" value={empForm.department} onChange={(e) => setEmpForm({ ...empForm, department: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <select value={empForm.allocatedInstitutionId} onChange={(e) => setEmpForm({ ...empForm, allocatedInstitutionId: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm">
                <option value="">Initial Institution Allocation (optional)</option>
                {institutions.map((i) => <option key={i.id} value={i.id}>{i.name} ({i.institution_code})</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-slate-700">Granular Permissions</div>
              <div className="grid grid-cols-2 gap-1.5 text-xs">
                {AVAILABLE_EMPLOYEE_PERMS.map((perm) => (
                  <label key={perm} className="flex items-center gap-2 bg-slate-50 p-2 rounded border border-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={empForm.permissions.includes(perm)}
                      onChange={(e) =>
                        setEmpForm({
                          ...empForm,
                          permissions: e.target.checked
                            ? [...empForm.permissions, perm]
                            : empForm.permissions.filter((p) => p !== perm),
                        })
                      }
                    />
                    <span className="font-mono text-[11px]">{perm}</span>
                  </label>
                ))}
              </div>
            </div>
            <button type="submit" className="w-full rounded-lg bg-[#0f4c5c] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#0b3a47]">
              Create Employee &amp; Issue Activation Invite
            </button>
            {latestEmpInvite && (
              <div className="rounded-lg bg-teal-50 border border-teal-200 p-3 text-xs text-teal-950 break-all">
                <strong>Single-Use Activation Link:</strong> {latestEmpInvite}
              </div>
            )}
          </form>

          <div className="space-y-5">
            <form onSubmit={handleAllocate} className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
              <h4 className="font-serif text-base font-semibold text-slate-900">Allocate / Transfer Institution Ownership</h4>
              <div className="grid gap-2 sm:grid-cols-2 text-xs">
                <select value={allocForm.empId} onChange={(e) => setAllocForm({ ...allocForm, empId: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2">
                  <option value="">Select Employee…</option>
                  {employees.map((e) => <option key={e.id} value={e.id}>{e.name} ({e.employee_code})</option>)}
                </select>
                <select value={allocForm.instId} onChange={(e) => setAllocForm({ ...allocForm, instId: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2">
                  <option value="">Select Institution…</option>
                  {institutions.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
                </select>
              </div>
              <button type="submit" className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold hover:bg-slate-50">
                Assign Institution Allocation
              </button>
            </form>

            <div className="space-y-3">
              {employees.map((emp) => (
                <div key={emp.id} className="rounded-xl border border-slate-200 bg-white p-4 text-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <strong className="text-sm text-slate-900">{emp.name}</strong> · <span className="font-mono text-[#0f4c5c]">{emp.employee_code}</span>
                      <div className="text-slate-500">{emp.email} · {emp.department}</div>
                    </div>
                    <button
                      onClick={async () => {
                        const nextStatus = emp.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE";
                        await miraApi.adminUpdateEmployee(emp.id, { status: nextStatus, reason: `Status toggled to ${nextStatus}` });
                        loadAll();
                      }}
                      className={`rounded-full px-2.5 py-0.5 font-semibold border ${
                        emp.status === "ACTIVE" ? "bg-emerald-50 text-emerald-800 border-emerald-200" : "bg-rose-50 text-rose-800 border-rose-200"
                      }`}
                    >
                      {emp.status}
                    </button>
                  </div>
                  <div className="text-[11px] text-slate-600">
                    <strong>Allocated Institutions:</strong> {(emp.allocations || []).filter((a: any) => a.isActive).map((a: any) => a.institutionName).join(", ") || "None"}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {!loading && tab === "equivalents" && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <h3 className="font-serif text-lg font-semibold text-slate-900">Controlled Equivalent Designation Requests (SHR-13)</h3>
          {equivRequests.length === 0 && <p className="text-xs text-slate-500">No equivalent designation requests submitted.</p>}
          {equivRequests.map((r) => (
            <div key={r.id} className="rounded-lg border border-slate-200 p-4 text-xs flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="font-semibold text-slate-900">
                  {r.institution_name} · Canonical Role: <span className="text-[#0f4c5c]">{r.canonical_role_title} ({r.engine_code})</span>
                </div>
                <div>Proposed Title: <strong>{r.proposed_designation}</strong> ({r.proposed_office}) · Nominee: {r.nominee_name} ({r.nominee_email})</div>
                <div className="text-slate-500">Rationale: {r.rationale}</div>
              </div>
              <div className="flex items-center gap-2">
                {r.status === "PENDING" ? (
                  <>
                    <button onClick={() => handleDecideEquiv(r.id, "APPROVED")} className="rounded bg-emerald-700 px-3 py-1.5 font-semibold text-white">Approve</button>
                    <button onClick={() => handleDecideEquiv(r.id, "REJECTED")} className="rounded bg-rose-700 px-3 py-1.5 font-semibold text-white">Reject</button>
                  </>
                ) : (
                  <span className="rounded-full bg-slate-100 px-3 py-1 font-semibold text-slate-700">{r.status}</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && tab === "jobs" && (
        <div className="space-y-6">
          <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
            <h3 className="font-serif text-lg font-semibold text-slate-900 flex items-center gap-2">
              <AlertTriangle className="size-4 text-amber-600" /> AI Extraction Exception Queue (GAP-10)
            </h3>
            {exceptions.length === 0 && <p className="text-xs text-slate-500">No extraction exceptions queued.</p>}
            {exceptions.map((ex) => (
              <div key={ex.id} className="rounded-lg border border-slate-200 p-3 text-xs flex flex-wrap items-center justify-between gap-3">
                <div>
                  <strong className="text-slate-900">{ex.institution_name}</strong> · {ex.engine_code} {ex.question_code || ex.metric_code} ·{" "}
                  <span className="font-mono font-bold text-amber-800">{ex.extraction_status}</span>
                  <div className="text-slate-600">{ex.exception_reason || "Extracted cleanly"}</div>
                </div>
                {!["EXTRACTED", "EXCEPTION_RESOLVED"].includes(ex.extraction_status) && (
                  <button
                    onClick={async () => {
                      const note = window.prompt("Enter verified resolution note:");
                      if (!note) return;
                      await miraApi.resolveExtractionException(ex.id, note);
                      loadAll();
                    }}
                    className="rounded border border-slate-300 px-3 py-1.5 font-semibold hover:bg-slate-50"
                  >
                    Resolve Exception
                  </button>
                )}
              </div>
            ))}
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
            <h3 className="font-serif text-lg font-semibold text-slate-900">Report Generation Jobs &amp; Public Profiles</h3>
            {(jobsData?.reportJobs || []).map((j: any) => (
              <div key={j.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3 text-xs">
                <div>
                  <strong>{j.institution_name}</strong> · {j.report_code} · {j.status} ({j.pdf_page_count || 0} pages)
                  {j.error_message && <div className="text-rose-700">{j.error_message}</div>}
                </div>
                <div className="flex gap-2">
                  {j.status === "COMPLETED" && (
                    <button onClick={() => miraApi.downloadReportPdf(j.id, `${j.report_code}.pdf`)} className="rounded bg-[#0f4c5c] px-3 py-1.5 font-semibold text-white">Download PDF</button>
                  )}
                  {j.status === "FAILED" && (
                    <button onClick={async () => { await miraApi.retryReportJob(j.id); loadAll(); }} className="rounded bg-amber-600 px-3 py-1.5 font-semibold text-white">Retry Job</button>
                  )}
                </div>
              </div>
            ))}
          </section>
        </div>
      )}

      {!loading && tab === "analytics" && analytics && (
        <div className="grid gap-5 md:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
            <h3 className="font-serif text-base font-semibold text-slate-900 flex items-center gap-2"><Activity className="size-4 text-[#0f4c5c]" /> Provisioned Engine Distribution</h3>
            {analytics.engineProvisioningBreakdown.map((r: any, idx: number) => (
              <div key={idx} className="flex justify-between text-xs border-b border-slate-100 pb-1.5">
                <span className="font-semibold text-slate-800">{r.engine_code} ({r.activation_status})</span>
                <span className="font-mono font-bold text-[#0f4c5c]">{r.count} institutions</span>
              </div>
            ))}
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
            <h3 className="font-serif text-base font-semibold text-slate-900 flex items-center gap-2"><CheckCircle2 className="size-4 text-emerald-700" /> Anonymised Permissioned Aggregates</h3>
            <p className="text-xs text-slate-500">Aggregated across consented institutions without exposing confidential raw files or identity mappings.</p>
            {analytics.anonymisedBenchmarkAggregates.map((b: any, idx: number) => (
              <div key={idx} className="flex justify-between text-xs border-b border-slate-100 pb-1.5">
                <span className="font-semibold text-slate-800 uppercase">{b.product_code}</span>
                <span>N={b.sample_size} · Avg Score: <strong>{b.avg_score}</strong></span>
              </div>
            ))}
          </div>
        </div>
      )}

      {!loading && tab === "audit" && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 overflow-x-auto">
          <h3 className="font-serif text-lg font-semibold text-slate-900 mb-4">Tamper-Evident Security &amp; Governance Audit Log</h3>
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2 pr-4 font-semibold">Timestamp</th>
                <th className="py-2 pr-4 font-semibold">Action</th>
                <th className="py-2 pr-4 font-semibold">Actor</th>
                <th className="py-2 pr-4 font-semibold">Object</th>
                <th className="py-2 font-semibold">Reason / Details</th>
              </tr>
            </thead>
            <tbody>
              {auditEvents.map((ev) => (
                <tr key={ev.id} className="border-b border-slate-100 align-top">
                  <td className="py-2 pr-4 whitespace-nowrap text-slate-500">{new Date(ev.created_at).toLocaleString()}</td>
                  <td className="py-2 pr-4 font-mono font-semibold text-[#0f4c5c]">{ev.action}</td>
                  <td className="py-2 pr-4">{ev.actor_name || ev.actor_role || "System"}</td>
                  <td className="py-2 pr-4 text-slate-700">{ev.object_type}</td>
                  <td className="py-2 text-slate-600">{ev.reason || JSON.stringify(ev.after_json || {})}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </MiraShell>
  );
}
