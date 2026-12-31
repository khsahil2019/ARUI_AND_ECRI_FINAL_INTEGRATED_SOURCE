import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  FileCheck2,
  Globe,
  Lock,
  Play,
  RefreshCw,
  Send,
  Sliders,
  UserPlus,
} from "lucide-react";
import { MiraShell } from "@/components/mira/MiraShell";
import { InstitutionThreeLevelPanels, type InstThreeLevelSection } from "@/components/mira/InstitutionThreeLevelPanels";
import { getMiraSession, miraApi } from "@/api/mira";

export const Route = createFileRoute("/mira/institution")({
  component: MiraInstitutionAdminPage,
});

type InstTab = "overview" | "roles" | "assignments" | "closure" | "quarterly" | "public";

export function MiraInstitutionAdminPage() {
  const navigate = useNavigate();
  const session = getMiraSession();

  const [tab, setTab] = useState<InstTab>("overview");
  const [data, setData] = useState<any>(null);
  const [assignments, setAssignments] = useState<any[]>([]);
  const [engineFilter, setEngineFilter] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [latestRoleInvite, setLatestRoleInvite] = useState<string | null>(null);

  // Profile validation form
  const [profForm, setProfForm] = useState({
    legalName: "",
    institutionType: "",
    location: "",
    website: "",
    primaryContactName: "",
    primaryContactEmail: "",
    primaryContactPhone: "",
  });

  // Role nomination form (SHR-02 email-deduplicated)
  const [nomForm, setNomForm] = useState({
    institutionalRoleId: "",
    personName: "",
    officialEmail: "",
    mobileNumber: "",
    customDesignation: "",
    officeDepartment: "",
    backupPersonName: "",
    backupOfficialEmail: "",
    assignmentConfirmed: true,
  });

  // Equivalent designation form (SHR-13)
  const [equivMode, setEquivMode] = useState(false);
  const [equivForm, setEquivForm] = useState({
    institutionalRoleId: "",
    proposedDesignation: "",
    proposedOffice: "",
    nomineeName: "",
    nomineeEmail: "",
    rationale: "",
  });

  // Collaboration assignment editor modal state
  const [editingAssign, setEditingAssign] = useState<any>(null);
  const [collabDraft, setCollabDraft] = useState({
    collaborationMode: "SINGLE_OWNER",
    primaryOwnerUserId: "",
    consolidationOwnerUserId: "",
    contributors: [] as Array<{ userId: string; contributionScope: string; requiredFlag: boolean }>,
  });

  // Window launch & Closure forms
  const [windowCloseDate, setWindowCloseDate] = useState(
    new Date(Date.now() + 21 * 86400000).toISOString().slice(0, 10)
  );
  const [closureText, setClosureText] = useState(
    "On behalf of the institution, I confirm that all departments were invited, available responses and supporting documents have been submitted to the best of institutional records, and any unavailable items are openly disclosed."
  );

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const ov = await miraApi.institutionOverview();
      setData(ov);
      setProfForm({
        legalName: ov.institution?.name || "",
        institutionType: ov.institution?.institution_type || "",
        location: ov.institution?.location || "",
        website: ov.institution?.website || "",
        primaryContactName: ov.institution?.primary_contact_name || "",
        primaryContactEmail: ov.institution?.primary_contact_email || "",
        primaryContactPhone: ov.institution?.primary_contact_phone || "",
      });
      if (ov.activeCycle?.id) {
        const asRes = await miraApi.institutionListAssignments(ov.activeCycle.id, engineFilter || undefined);
        setAssignments(asRes.assignments || []);
      }
    } catch (err: any) {
      setError(err?.message || "Failed to load Institutional Admin hub.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!session) {
      navigate({ to: "/mira/login" });
      return;
    }
    loadData();
  }, [engineFilter]);

  const activeCycle = data?.activeCycle;

  // Deduplicate nominated institution users for dropdowns (SHR-02)
  const uniquePeople = Array.from(
    new Map<string, { id: string; name: string; email: string }>(
      (data?.nominations || []).map((n: any) => [
        n.user_id,
        { id: n.user_id, name: n.user_name, email: n.user_email },
      ])
    ).values()
  );

  const handleValidateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await miraApi.institutionValidateProfile({ cycleId: activeCycle?.id, ...profForm });
      setNotice("Institutional profile validated and saved.");
      loadData();
    } catch (err: any) {
      setError(err?.message);
    }
  };

  const handleNominate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setLatestRoleInvite(null);
    try {
      const res = await miraApi.institutionNominateRole(nomForm);
      if (res.deduplicatedExistingUser) {
        setNotice(`Added additional role to existing institutional account (${nomForm.officialEmail}) under SHR-02 email deduplication.`);
      } else {
        setNotice(`Nominated ${nomForm.personName} and dispatched single-use activation link.`);
        if (res.invitation?.activationPath) {
          setLatestRoleInvite(`${window.location.origin}${res.invitation.activationPath}`);
        }
      }
      setNomForm({ ...nomForm, personName: "", officialEmail: "", customDesignation: "", officeDepartment: "", backupPersonName: "", backupOfficialEmail: "" });
      loadData();
    } catch (err: any) {
      setError(err?.message);
    }
  };

  const handleEquivSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await miraApi.institutionRequestEquivalent(equivForm);
      setNotice("Equivalent designation request submitted for MIRA Super Admin review (SHR-13).");
      setEquivMode(false);
      loadData();
    } catch (err: any) {
      setError(err?.message);
    }
  };

  const handleGenerateAssignments = async () => {
    if (!activeCycle?.id) return;
    setError(null);
    try {
      const res = await miraApi.institutionGenerateAssignments(activeCycle.id);
      setNotice(`Generated ${res.createdCount} canonical question assignments (zero duplicates) mapped to nominated Role Owners.`);
      loadData();
    } catch (err: any) {
      setError(err?.message);
    }
  };

  const saveCollaborationConfig = async () => {
    if (!editingAssign) return;
    try {
      await miraApi.institutionConfigureAssignment(editingAssign.id, collabDraft);
      setNotice(`Updated shared-role collaboration for ${editingAssign.question_code}.`);
      setEditingAssign(null);
      loadData();
    } catch (err: any) {
      setError(err?.message);
    }
  };

  const handleLaunchCycle = async () => {
    if (!activeCycle?.id) return;
    try {
      const res = await miraApi.institutionLaunchCycle(activeCycle.id, {
        windowOpensAt: new Date().toISOString(),
        windowClosesAt: new Date(windowCloseDate).toISOString(),
        reminder72hEnabled: true,
        reminder24hEnabled: true,
      });
      setNotice(`Assessment window opened! Notifications logged & sent to ${res.notifiedUsersCount} assigned institutional officer(s).`);
      loadData();
    } catch (err: any) {
      setError(err?.message);
    }
  };

  const handleCloseCycle = async () => {
    if (!activeCycle?.id) return;
    if (!window.confirm("Confirm Institutional Process-Closure Declaration? This locks all answers into an immutable MIRA snapshot.")) return;
    try {
      const res = await miraApi.institutionCloseCycle(activeCycle.id, closureText, []);
      setNotice(`Cycle closed & immutable snapshot created (${res.snapshotHash.slice(0, 12)}). Ready for MIRA automated assessment & reporting.`);
      loadData();
    } catch (err: any) {
      setError(err?.message);
    }
  };

  const handleApprovePublicProfile = async (decision: "APPROVED" | "REJECTED" | "WITHDRAWN") => {
    if (!activeCycle?.id) return;
    const note = window.prompt(`Optional publication note (${decision}):`, "Reviewed and approved by Institutional Authority") || "";
    try {
      const res = await miraApi.institutionApprovePublicProfile(activeCycle.id, decision, note);
      setNotice(`Public Profile status updated to ${res.publicProfile.publication_status}.`);
      loadData();
    } catch (err: any) {
      setError(err?.message);
    }
  };

  return (
    <MiraShell
      title={data?.institution ? `${data.institution.name} — Institutional Admin Hub` : "Institutional Administrator Hub"}
      subtitle="Nominate institutional role owners (multiple roles under one email), assign shared questions without duplicate questionnaires, launch assessment windows, close submissions, and approve public profiles."
      breadcrumbs={[{ label: "Home", to: "/" }, { label: "Institutional Admin Hub" }]}
      actions={
        <div className="flex items-center gap-2">
          <Link to="/mira/workspace" className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50">
            My Role-Owner Tasks
          </Link>
          <button onClick={loadData} className="inline-flex items-center gap-1 rounded-lg bg-[#0f4c5c] px-3 py-2 text-xs font-semibold text-white">
            <RefreshCw className="size-3.5" /> Refresh
          </button>
        </div>
      }
    >
      <div className="mb-4 flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-white p-1.5">
        {[
          { id: "overview", label: "Dashboard Overview" },
          { id: "engines", label: "My Available Engines" },
          { id: "modules", label: "My Modules" },
          { id: "users", label: "User Management" },
          { id: "create-user", label: "Create New User" },
          { id: "assign-modules", label: "Assign Modules" },
          { id: "assign-questions", label: "Assign Questions" },
          { id: "progress", label: "User Progress" },
          { id: "pending", label: "Pending Submissions" },
          { id: "approved", label: "Approved Submissions" },
          { id: "rejected", label: "Rejected Submissions" },
          { id: "reports", label: "Reports" },
          { id: "notifications", label: "Notifications" },
          { id: "profile", label: "Institute Profile" },
          { id: "roles", label: `MIRA Role Master (${data?.nominations?.length || 0})` },
          { id: "assignments", label: `MIRA Shared Planner (${assignments.length})` },
          { id: "closure", label: "Window & Closure" },
          { id: "quarterly", label: "Quarterly Progression" },
          { id: "public", label: "Public Profile Approval" },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id as any)}
            className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
              tab === (t.id as any) ? "bg-[#0f4c5c] text-white" : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {[
        "overview",
        "engines",
        "modules",
        "users",
        "create-user",
        "assign-modules",
        "assign-questions",
        "progress",
        "pending",
        "approved",
        "rejected",
        "reports",
        "notifications",
        "profile",
      ].includes(tab as string) && (
        <div className="mb-6">
          <InstitutionThreeLevelPanels
            section={(tab as InstThreeLevelSection) || "overview"}
            onSectionChange={(s) => setTab(s as any)}
            onRefreshParent={loadData}
          />
        </div>
      )}

      {notice && <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs font-medium text-emerald-900">{notice}</div>}
      {error && <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs font-medium text-rose-900">{error}</div>}
      {latestRoleInvite && (
        <div className="mb-4 rounded-xl border border-teal-200 bg-teal-50 p-3.5 text-xs text-teal-950">
          <strong>Nominee Single-Use Invite Link:</strong> <span className="font-mono break-all select-all">{latestRoleInvite}</span>
        </div>
      )}
      {loading && <div className="py-12 text-center text-sm text-slate-500">Loading institution governance workspace…</div>}

      {!loading && data && tab === "overview" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <form onSubmit={handleValidateProfile} className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-lg font-semibold text-slate-900">Validate Short Institutional Profile</h2>
              {activeCycle?.profile_validated && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800 border border-emerald-200">
                  <CheckCircle2 className="size-3" /> Validated
                </span>
              )}
            </div>
            <div className="text-xs text-slate-500 font-mono">Institution ID: {data.institution?.institution_code}</div>
            <input required placeholder="Legal Name" value={profForm.legalName} onChange={(e) => setProfForm({ ...profForm, legalName: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <div className="grid gap-3 sm:grid-cols-2">
              <input placeholder="Institution Type" value={profForm.institutionType} onChange={(e) => setProfForm({ ...profForm, institutionType: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <input placeholder="Location" value={profForm.location} onChange={(e) => setProfForm({ ...profForm, location: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <input placeholder="Website" value={profForm.website} onChange={(e) => setProfForm({ ...profForm, website: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <button type="submit" className="rounded-lg bg-[#0f4c5c] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0b3a47]">
              Confirm &amp; Validate Profile
            </button>
          </form>

          <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
            <h2 className="font-serif text-lg font-semibold text-slate-900">Provisioned Engines (Agreed Scope Only)</h2>
            <p className="text-xs text-slate-500">Only engines provisioned for your institution appear here. Unselected engines are excluded.</p>
            <div className="space-y-3">
              {data.provisionedEngines.map((eng: any) => (
                <div key={eng.engine_code} className="rounded-lg border border-slate-200 p-4 flex items-center justify-between">
                  <div>
                    <div className="font-bold text-slate-900">{eng.engine_code} — {eng.name}</div>
                    <div className="text-xs text-slate-500">{eng.dimensions_count_label} dimensions · {eng.readiness_status}</div>
                  </div>
                  <Link to="/mira/engines/$code" params={{ code: eng.engine_code }} className="text-xs font-semibold text-[#0f4c5c] hover:underline">
                    Engine Spec →
                  </Link>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100 text-xs">
              <div className="rounded-lg bg-slate-50 p-3">Ownership Gaps: <strong className="text-amber-700">{data.ownershipGapsCount}</strong></div>
              <div className="rounded-lg bg-slate-50 p-3">Open Conflicts: <strong className="text-rose-700">{data.openConflictsCount}</strong></div>
            </div>
          </section>
        </div>
      )}

      {!loading && data && tab === "roles" && (
        <div className="grid gap-6 lg:grid-cols-[1fr_1.15fr]">
          <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4 h-fit">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-lg font-semibold text-slate-900 flex items-center gap-2"><UserPlus className="size-4 text-[#0f4c5c]" /> {equivMode ? "Request Equivalent Designation" : "Nominate Officer from Role Master"}</h2>
              <button onClick={() => setEquivMode(!equivMode)} className="text-xs font-semibold text-[#0f4c5c] hover:underline">
                {equivMode ? "Standard Nomination" : "Propose Equivalent Title (SHR-13)"}
              </button>
            </div>

            {!equivMode ? (
              <form onSubmit={handleNominate} className="space-y-3 text-xs">
                <select required value={nomForm.institutionalRoleId} onChange={(e) => setNomForm({ ...nomForm, institutionalRoleId: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
                  <option value="">Select Role from Provisioned Engine Role Master…</option>
                  {data.requiredRoles.map((r: any) => (
                    <option key={r.id} value={r.id}>[{r.engine_code}] {r.role_title} ({r.likely_department})</option>
                  ))}
                </select>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <input required placeholder="Officer Full Name" value={nomForm.personName} onChange={(e) => setNomForm({ ...nomForm, personName: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                  <input required type="email" placeholder="Official Email (deduplicated)" value={nomForm.officialEmail} onChange={(e) => setNomForm({ ...nomForm, officialEmail: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                </div>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <input placeholder="Mobile Number" value={nomForm.mobileNumber} onChange={(e) => setNomForm({ ...nomForm, mobileNumber: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                  <input placeholder="Office / Department" value={nomForm.officeDepartment} onChange={(e) => setNomForm({ ...nomForm, officeDepartment: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                </div>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <input placeholder="Backup Person Name (recommended)" value={nomForm.backupPersonName} onChange={(e) => setNomForm({ ...nomForm, backupPersonName: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                  <input type="email" placeholder="Backup Official Email" value={nomForm.backupOfficialEmail} onChange={(e) => setNomForm({ ...nomForm, backupOfficialEmail: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                </div>
                <button type="submit" className="w-full rounded-lg bg-[#0f4c5c] px-4 py-2.5 font-semibold text-white hover:bg-[#0b3a47]">
                  Confirm Nomination &amp; Issue Invite (Deduplicates Existing Email)
                </button>
              </form>
            ) : (
              <form onSubmit={handleEquivSubmit} className="space-y-3 text-xs">
                <select required value={equivForm.institutionalRoleId} onChange={(e) => setEquivForm({ ...equivForm, institutionalRoleId: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
                  <option value="">Canonical Role Being Mapped…</option>
                  {data.requiredRoles.map((r: any) => <option key={r.id} value={r.id}>[{r.engine_code}] {r.role_title}</option>)}
                </select>
                <input required placeholder="Actual Institutional Designation" value={equivForm.proposedDesignation} onChange={(e) => setEquivForm({ ...equivForm, proposedDesignation: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                <input required placeholder="Office / Cell Name" value={equivForm.proposedOffice} onChange={(e) => setEquivForm({ ...equivForm, proposedOffice: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <input required placeholder="Nominee Name" value={equivForm.nomineeName} onChange={(e) => setEquivForm({ ...equivForm, nomineeName: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                  <input required type="email" placeholder="Nominee Official Email" value={equivForm.nomineeEmail} onChange={(e) => setEquivForm({ ...equivForm, nomineeEmail: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                </div>
                <textarea required placeholder="Why this designation holds equivalent institutional responsibility" value={equivForm.rationale} onChange={(e) => setEquivForm({ ...equivForm, rationale: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" rows={3} />
                <button type="submit" className="w-full rounded-lg bg-amber-700 px-4 py-2.5 font-semibold text-white">Submit Equivalent Request for Approval</button>
              </form>
            )}
          </div>

          <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
            <h3 className="font-serif text-lg font-semibold text-slate-900">Nominated Institutional Role Roster (Multi-Role Grouped)</h3>
            <div className="space-y-2.5 text-xs">
              {data.nominations.map((n: any) => (
                <div key={n.id} className="rounded-lg border border-slate-200 p-3 flex items-center justify-between gap-3">
                  <div>
                    <div className="font-semibold text-slate-900">{n.user_name} <span className="text-slate-500 font-normal">({n.user_email})</span></div>
                    <div className="text-[#0f4c5c] font-medium">[{n.engine_code}] {n.role_title} · {n.office_department}</div>
                    {n.backup_person_name && <div className="text-[11px] text-slate-500">Backup: {n.backup_person_name} ({n.backup_official_email})</div>}
                  </div>
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${n.email_verified ? "bg-emerald-50 text-emerald-800" : "bg-amber-50 text-amber-800"}`}>
                    {n.email_verified ? "Active" : "Invite Pending"}
                  </span>
                </div>
              ))}
              {data.nominations.length === 0 && <p className="text-slate-500">No role nominations recorded yet.</p>}
            </div>
          </section>
        </div>
      )}

      {!loading && data && tab === "assignments" && (
        <div className="space-y-5">
          <div className="rounded-xl border border-slate-200 bg-white p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="text-xs text-slate-600">
              <strong className="text-slate-900 block text-sm">Question-Level Shared Ownership Planner (SHR-01 – SHR-04)</strong>
              One question assignment per engine/question/cycle. Add Primary Response Owner and optional Contributors without duplicating questions.
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select value={engineFilter} onChange={(e) => setEngineFilter(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-xs">
                <option value="">All Provisioned Engines</option>
                {data.provisionedEngines.map((e: any) => <option key={e.engine_code} value={e.engine_code}>{e.engine_code}</option>)}
              </select>
              <button onClick={handleGenerateAssignments} className="rounded-lg bg-[#0f4c5c] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0b3a47]">
                Generate / Sync Question Assignments
              </button>
            </div>
          </div>

          {editingAssign && (
            <div className="rounded-xl border-2 border-[#0f4c5c] bg-white p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <div>
                  <span className="font-mono text-xs font-bold text-[#0f4c5c]">{editingAssign.question_code}</span>
                  <h3 className="font-serif text-base font-semibold text-slate-900">{editingAssign.question_prompt}</h3>
                </div>
                <button onClick={() => setEditingAssign(null)} className="text-xs text-slate-500">Cancel</button>
              </div>
              <div className="grid gap-3 sm:grid-cols-3 text-xs">
                <div>
                  <label className="block font-semibold mb-1">Collaboration Mode</label>
                  <select value={collabDraft.collaborationMode} onChange={(e) => setCollabDraft({ ...collabDraft, collaborationMode: e.target.value })} className="w-full rounded border border-slate-300 px-2.5 py-2">
                    <option value="SINGLE_OWNER">SINGLE_OWNER</option>
                    <option value="SHARED_RESPONSE">SHARED_RESPONSE</option>
                    <option value="SEPARATE_CONTRIBUTIONS">SEPARATE_CONTRIBUTIONS</option>
                    <option value="REVIEWER_CONFIRMATION">REVIEWER_CONFIRMATION</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold mb-1">Primary Response Owner</label>
                  <select value={collabDraft.primaryOwnerUserId} onChange={(e) => setCollabDraft({ ...collabDraft, primaryOwnerUserId: e.target.value })} className="w-full rounded border border-slate-300 px-2.5 py-2">
                    <option value="">Unassigned…</option>
                    {uniquePeople.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.email})</option>)}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold mb-1">Consolidation Owner</label>
                  <select value={collabDraft.consolidationOwnerUserId} onChange={(e) => setCollabDraft({ ...collabDraft, consolidationOwnerUserId: e.target.value })} className="w-full rounded border border-slate-300 px-2.5 py-2">
                    <option value="">Same as Primary Owner…</option>
                    {uniquePeople.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.email})</option>)}
                  </select>
                </div>
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <strong>Additional Contributors (same question — zero copies)</strong>
                  <button
                    type="button"
                    onClick={() =>
                      setCollabDraft({
                        ...collabDraft,
                        contributors: [...collabDraft.contributors, { userId: uniquePeople[0]?.id || "", contributionScope: "Departmental records verification", requiredFlag: true }],
                      })
                    }
                    className="rounded border border-slate-300 px-2.5 py-1 font-semibold hover:bg-slate-50"
                  >
                    + Add Contributor
                  </button>
                </div>
                {collabDraft.contributors.map((c, idx) => (
                  <div key={idx} className="grid gap-2 sm:grid-cols-[1fr_1.4fr_auto] items-center bg-slate-50 p-2 rounded border border-slate-200">
                    <select value={c.userId} onChange={(e) => { const next = [...collabDraft.contributors]; if (next[idx]) next[idx].userId = e.target.value; setCollabDraft({ ...collabDraft, contributors: next }); }} className="rounded border border-slate-300 px-2 py-1.5">
                      <option value="">Select person…</option>
                      {uniquePeople.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                    <input value={c.contributionScope} onChange={(e) => { const next = [...collabDraft.contributors]; if (next[idx]) next[idx].contributionScope = e.target.value; setCollabDraft({ ...collabDraft, contributors: next }); }} placeholder="Contribution scope" className="rounded border border-slate-300 px-2 py-1.5" />
                    <button type="button" onClick={() => setCollabDraft({ ...collabDraft, contributors: collabDraft.contributors.filter((_, i) => i !== idx) })} className="text-rose-700 font-semibold px-2">Remove</button>
                  </div>
                ))}
              </div>
              <button onClick={saveCollaborationConfig} className="rounded-lg bg-[#0f4c5c] px-4 py-2 text-xs font-semibold text-white">Save Collaboration Plan</button>
            </div>
          )}

          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <th className="p-3 font-semibold">Question</th>
                  <th className="p-3 font-semibold">Collaboration</th>
                  <th className="p-3 font-semibold">Primary &amp; Contributors</th>
                  <th className="p-3 font-semibold">Status</th>
                  <th className="p-3 font-semibold text-right">Configure</th>
                </tr>
              </thead>
              <tbody>
                {assignments.slice(0, 80).map((a) => (
                  <tr key={a.id} className="border-b border-slate-100 align-top">
                    <td className="p-3 max-w-md">
                      <div className="font-mono font-bold text-[#0f4c5c]">{a.question_code}</div>
                      <div className="text-slate-800 line-clamp-2">{a.question_prompt}</div>
                    </td>
                    <td className="p-3 font-mono text-[11px] text-slate-700">{a.collaboration_mode}</td>
                    <td className="p-3">
                      <div className="font-semibold text-slate-900">{a.primary_owner_name || <span className="text-amber-700">Unassigned</span>}</div>
                      {(a.contributors || []).length > 0 && (
                        <div className="text-[11px] text-slate-500">+{a.contributors.length} contributor(s): {a.contributors.map((c: any) => c.userName).join(", ")}</div>
                      )}
                    </td>
                    <td className="p-3">
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${a.conflict_flag ? "bg-rose-100 text-rose-800" : "bg-slate-100 text-slate-700"}`}>
                        {a.conflict_flag ? "CONFLICT / CLARIFICATION" : a.status}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      <button
                        disabled={a.is_locked}
                        onClick={() => {
                          setEditingAssign(a);
                          setCollabDraft({
                            collaborationMode: a.collaboration_mode || "SINGLE_OWNER",
                            primaryOwnerUserId: a.primary_owner_user_id || "",
                            consolidationOwnerUserId: a.consolidation_owner_user_id || "",
                            contributors: (a.contributors || []).map((c: any) => ({ userId: c.userId, contributionScope: c.contributionScope, requiredFlag: c.requiredFlag })),
                          });
                        }}
                        className="inline-flex items-center gap-1 rounded border border-slate-300 px-2.5 py-1 font-semibold hover:bg-slate-50 disabled:opacity-40"
                      >
                        <Sliders className="size-3" /> Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {!loading && activeCycle && tab === "closure" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
            <h2 className="font-serif text-lg font-semibold text-slate-900 flex items-center gap-2"><Calendar className="size-4 text-[#0f4c5c]" /> Launch Assessment Window &amp; Reminders</h2>
            <div className="text-xs text-slate-600">Current Cycle Status: <strong className="text-slate-900">{activeCycle.status}</strong></div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Proposed Closing Date</label>
              <input type="date" value={windowCloseDate} onChange={(e) => setWindowCloseDate(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <div className="flex flex-wrap gap-2">
              <button onClick={handleLaunchCycle} className="inline-flex items-center gap-1.5 rounded-lg bg-[#0f4c5c] px-4 py-2 text-xs font-semibold text-white">
                <Play className="size-3.5" /> Start Window &amp; Send Invites
              </button>
              <button
                onClick={async () => {
                  const res = await miraApi.institutionDispatchReminders(activeCycle.id);
                  setNotice(`Marked ${res.markedOverdueCount} overdue tasks and dispatched ${res.remindersDispatched} reminders.`);
                  loadData();
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700"
              >
                <Send className="size-3.5" /> Run Overdue &amp; Reminder Sweep
              </button>
            </div>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
            <h2 className="font-serif text-lg font-semibold text-slate-900 flex items-center gap-2"><Lock className="size-4 text-slate-800" /> Institutional Process-Closure Declaration</h2>
            <p className="text-xs text-slate-600">
              Confirms that institutional submission processes completed cleanly and discloses unavailable/missing items without personally certifying every departmental fact (SHR-10). Creates an immutable assessment snapshot.
            </p>
            <textarea value={closureText} onChange={(e) => setClosureText(e.target.value)} rows={4} className="w-full rounded-lg border border-slate-300 p-3 text-xs" />
            <button
              disabled={["LOCKED", "AI_PROCESSING", "REPORT_READY", "PUBLIC_APPROVED"].includes(activeCycle.status)}
              onClick={handleCloseCycle}
              className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
            >
              <FileCheck2 className="size-4" /> Submit Closure Declaration &amp; Lock Immutable Snapshot
            </button>
          </section>
        </div>
      )}

      {!loading && tab === "quarterly" && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <h2 className="font-serif text-lg font-semibold text-slate-900">Quarterly Reassessment Progression (Q1–Q4 · Section 15)</h2>
          <p className="text-xs text-slate-600">
            Creates next quarter cycle reusing verified institutional profile and valid role nominations while surfacing non-expired reusable evidence. Previous answers are never silently copied forward.
          </p>
          <div className="flex flex-wrap gap-2">
            {["Q2_EFFECTIVENESS", "Q3_INSTITUTIONALISATION", "Q4_OUTCOMES_SUSTAINABILITY"].map((stage) => (
              <button
                key={stage}
                onClick={async () => {
                  const res = await miraApi.institutionCreateQuarterlyCycle({ quarterStage: stage, priorCycleId: activeCycle?.id });
                  setNotice(`Initialized ${res.cycle.cycle_code}. Identified ${res.reusableEvidenceSuggestions.length} valid reusable evidence record(s).`);
                  loadData();
                }}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
              >
                + Launch {stage.replace(/_/g, " ")}
              </button>
            ))}
          </div>
          <div className="space-y-2 pt-3 border-t border-slate-100">
            {(data?.cycles || []).map((c: any) => (
              <div key={c.id} className="rounded-lg border border-slate-200 p-3 text-xs flex justify-between">
                <span><strong>{c.cycle_code}</strong> ({c.quarter_stage})</span>
                <span className="font-semibold text-[#0f4c5c]">{c.status}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {!loading && tab === "public" && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <h2 className="font-serif text-lg font-semibold text-slate-900 flex items-center gap-2"><Globe className="size-4 text-[#0f4c5c]" /> Institutional Public Profile Publication Gate (Section 14)</h2>
          {data?.publicProfiles?.length === 0 ? (
            <div className="text-xs text-slate-500 flex items-center gap-2">
              <AlertTriangle className="size-4 text-amber-600" /> Public HTML profile is generated by MIRA Operations after Institutional Closure &amp; Report Generation.
            </div>
          ) : (
            data.publicProfiles.map((pp: any) => (
              <div key={pp.id} className="rounded-xl border border-slate-200 p-5 space-y-3 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="font-bold text-sm text-slate-900">Slug: /mira/public/{pp.public_slug}</div>
                    <div className="text-slate-600">Status: <strong>{pp.publication_status}</strong></div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Link to="/mira/public/$slug" params={{ slug: pp.public_slug }} search={{ preview: "1" } as any} className="rounded border border-slate-300 px-3 py-1.5 font-semibold">
                      Preview Public Page
                    </Link>
                    <button onClick={() => handleApprovePublicProfile("APPROVED")} className="rounded bg-emerald-700 px-3 py-1.5 font-semibold text-white">Approve &amp; Publish</button>
                    <button onClick={() => handleApprovePublicProfile("WITHDRAWN")} className="rounded bg-rose-700 px-3 py-1.5 font-semibold text-white">Withdraw</button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </MiraShell>
  );
}
