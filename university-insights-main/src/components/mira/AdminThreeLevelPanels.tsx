import { useEffect, useState } from "react";
import {
  Activity,
  Award,
  Bell,
  Building2,
  CheckCircle2,
  Clock,
  Edit3,
  Eye,
  FileCheck2,
  FileSearch,
  KeyRound,
  Layers,
  Lock,
  PlusCircle,
  Power,
  Send,
  Settings,
  Shield,
  Sliders,
  Users,
  XCircle,
} from "lucide-react";
import { miraApi } from "@/api/mira";

interface AdminThreeLevelProps {
  activeSection:
    | "overview"
    | "institutes"
    | "engines"
    | "modules"
    | "users"
    | "permissions"
    | "submissions"
    | "approved"
    | "reports"
    | "audit"
    | "notifications"
    | "settings";
  institutions: any[];
  searchQ: string;
  setSearchQ: (v: string) => void;
  onRefreshParent: () => Promise<void> | void;
  onInspectTree: (instId: string) => void;
  onLaunchViewAs: (inst: any, userId?: string, userName?: string) => void;
  auditEvents: any[];
  analytics: any;
  jobsData: any;
  exceptions: any[];
}

export function AdminThreeLevelPanels({
  activeSection,
  institutions,
  searchQ,
  setSearchQ,
  onRefreshParent,
  onInspectTree,
  onLaunchViewAs,
  auditEvents,
  analytics,
  jobsData,
  exceptions,
}: AdminThreeLevelProps) {
  const [tlOverview, setTlOverview] = useState<any>(null);
  const [enginesCatalog, setEnginesCatalog] = useState<any[]>([]);
  const [modulesOverview, setModulesOverview] = useState<any[]>([]);
  const [selectedModEngine, setSelectedModEngine] = useState<string>("ARII");
  const [globalUsers, setGlobalUsers] = useState<any[]>([]);
  const [globalSubs, setGlobalSubs] = useState<any[]>([]);
  const [subFilterStatus, setSubFilterStatus] = useState<string>("");
  const [approvedRows, setApprovedRows] = useState<any[]>([]);
  const [rolePerms, setRolePerms] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);

  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [inviteBanner, setInviteBanner] = useState<string | null>(null);

  // Create Institute form
  const [createOpen, setCreateOpen] = useState(false);
  const [newInst, setNewInst] = useState({
    legalName: "",
    institutionType: "Comprehensive Multidisciplinary University",
    location: "",
    website: "",
    contactEmail: "",
    contactPhone: "",
    adminName: "",
    adminEmail: "",
    adminDesignation: "Registrar & Institutional Coordinator",
    agreedEngines: ["ARII", "ECRI"] as string[],
  });

  // Edit Institute modal/panel
  const [editingInst, setEditingInst] = useState<any>(null);
  const [editInstForm, setEditInstForm] = useState({
    name: "",
    institutionType: "",
    location: "",
    website: "",
    contactEmail: "",
    contactPhone: "",
    address: "",
    notes: "",
  });

  // Engine rename form
  const [renamingCode, setRenamingCode] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState<string>("");

  // Account settings / change password
  const [pwForm, setPwForm] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });

  const loadSectionData = async () => {
    setError(null);
    try {
      const [ov, cat] = await Promise.all([
        miraApi.adminThreeLevelOverview(),
        miraApi.listEngines(),
      ]);
      setTlOverview(ov);
      setEnginesCatalog(cat.engines || []);

      if (activeSection === "modules") {
        const mo = await miraApi.adminModulesOverview(selectedModEngine || undefined);
        setModulesOverview(mo.engines || []);
      } else if (activeSection === "users") {
        const us = await miraApi.adminListUsers();
        setGlobalUsers(us.users || []);
      } else if (activeSection === "submissions") {
        const sb = await miraApi.adminListSubmissions(subFilterStatus ? { status: subFilterStatus } : undefined);
        setGlobalSubs(sb.submissions || []);
      } else if (activeSection === "approved") {
        const ap = await miraApi.adminListApprovedRecords();
        setApprovedRows(ap.records || []);
      } else if (activeSection === "settings") {
        const pm = await miraApi.adminListPermissions();
        setRolePerms(pm.permissions || []);
      } else if (activeSection === "notifications") {
        const nf = await miraApi.adminNotifications();
        setNotifications(nf.notifications || []);
      }
    } catch (e: any) {
      setError(e?.message || "Failed to load Super Admin section data.");
    }
  };

  useEffect(() => {
    loadSectionData();
  }, [activeSection, selectedModEngine, subFilterStatus]);

  const stats = tlOverview?.stats || {
    totalInstitutes: institutions.length,
    activeInstitutes: institutions.filter((i) => !["SUSPENDED", "DEACTIVATED"].includes(i.lifecycle_status)).length,
    inactiveInstitutes: institutions.filter((i) => ["SUSPENDED", "DEACTIVATED"].includes(i.lifecycle_status)).length,
    totalEngines: enginesCatalog.length || 11,
    totalUsers: 0,
    totalAssignments: 0,
    totalSubmissions: 0,
    pendingApprovals: 0,
    approvedSubmissions: 0,
    rejectedSubmissions: 0,
  };

  const handleCreateInstitute = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setInviteBanner(null);
    try {
      const res = await miraApi.adminCreateInstitution(newInst);
      setNotice(`Created institute ${res.institution.name} (${res.institution.institutionCode}).`);
      setInviteBanner(`${window.location.origin}${res.invitation.activationPath}`);
      setCreateOpen(false);
      setNewInst({
        legalName: "",
        institutionType: "Comprehensive Multidisciplinary University",
        location: "",
        website: "",
        contactEmail: "",
        contactPhone: "",
        adminName: "",
        adminEmail: "",
        adminDesignation: "Registrar & Institutional Coordinator",
        agreedEngines: ["ARII", "ECRI"],
      });
      await onRefreshParent();
      await loadSectionData();
    } catch (e: any) {
      setError(e?.message || "Failed to create institute.");
    }
  };

  const handleSaveEditInstitute = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingInst) return;
    setError(null);
    try {
      await miraApi.adminUpdateInstitution(editingInst.id, editInstForm);
      setNotice(`Updated institute details for ${editInstForm.name}.`);
      setEditingInst(null);
      await onRefreshParent();
      await loadSectionData();
    } catch (e: any) {
      setError(e?.message || "Failed to update institute.");
    }
  };

  const handleToggleInstStatus = async (inst: any) => {
    const isDeactivated = ["SUSPENDED", "DEACTIVATED"].includes(String(inst.lifecycle_status || "").toUpperCase());
    const nextStatus = isDeactivated ? "ACTIVE" : "SUSPENDED";
    try {
      await miraApi.adminUpdateInstitutionStatus(
        inst.id,
        nextStatus,
        `Super Admin set institute to ${nextStatus}`,
      );
      setNotice(`${inst.name} status updated to ${nextStatus}.`);
      await onRefreshParent();
      await loadSectionData();
    } catch (e: any) {
      setError(e?.message || "Failed to update institute status.");
    }
  };

  const handleGenerateAccount = async (inst: any) => {
    const email = window.prompt(`Enter Institute Admin email for ${inst.name}:`, inst.contact_email || "");
    if (!email) return;
    const name = window.prompt("Administrator Full Name:", `${inst.name} Administrator`) || `${inst.name} Administrator`;
    try {
      const res = await miraApi.adminGenerateInstitutionAccount(inst.id, { email: email.trim(), name });
      setNotice(`Generated single-use account activation invite for ${res.invitation.email}.`);
      setInviteBanner(`${window.location.origin}${res.invitation.activationPath}`);
      await loadSectionData();
    } catch (e: any) {
      setError(e?.message || "Failed to generate institute account.");
    }
  };

  const handleToggleEngineForInstitute = async (inst: any, engineCode: string, currentlyActive: boolean) => {
    setError(null);
    try {
      if (currentlyActive) {
        await miraApi.adminRevokeInstitutionEngine(inst.id, engineCode, "Revoked by Super Admin via Permissions Matrix");
        setNotice(`Revoked ${engineCode} access for ${inst.name}.`);
      } else {
        await miraApi.adminAssignInstitutionEngines(inst.id, { engineCode });
        setNotice(`Authorized ${engineCode} for ${inst.name}.`);
      }
      await onRefreshParent();
      await loadSectionData();
    } catch (e: any) {
      setError(e?.message || `Failed to update ${engineCode} for ${inst.name}.`);
    }
  };

  const handleRenameEngine = async (code: string) => {
    if (!renameValue.trim()) return;
    setError(null);
    try {
      await miraApi.adminRenameEngine(code, { displayName: renameValue.trim() });
      setNotice(`Renamed engine display title for permanent ID ${code} to "${renameValue.trim()}".`);
      setRenamingCode(null);
      await loadSectionData();
    } catch (e: any) {
      setError(e?.message || "Failed to rename engine.");
    }
  };

  return (
    <div className="space-y-6">
      {notice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs font-medium text-emerald-900">
          {notice}
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs font-medium text-rose-900">
          {error}
        </div>
      )}
      {inviteBanner && (
        <div className="rounded-xl border border-teal-200 bg-teal-50 p-4 text-xs text-teal-950 space-y-1">
          <div className="font-bold">Single-Use Activation Link Ready (No Plaintext Password Issued):</div>
          <div className="font-mono break-all select-all bg-white p-2 rounded border border-teal-200">{inviteBanner}</div>
        </div>
      )}

      {/* 1. DASHBOARD OVERVIEW WITH ALL 10 REQUIRED STATISTICS */}
      {activeSection === "overview" && (
        <div className="space-y-6">
          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
            {[
              { label: "Total Institutes", value: stats.totalInstitutes, icon: Building2, tone: "text-[#0f4c5c]" },
              { label: "Active Institutes", value: stats.activeInstitutes, icon: CheckCircle2, tone: "text-emerald-700" },
              { label: "Inactive Institutes", value: stats.inactiveInstitutes, icon: XCircle, tone: "text-rose-700" },
              { label: "Total Engines", value: stats.totalEngines, icon: Layers, tone: "text-[#0f4c5c]" },
              { label: "Total Users", value: stats.totalUsers, icon: Users, tone: "text-slate-900" },
              { label: "Total Assignments", value: stats.totalAssignments, icon: Sliders, tone: "text-indigo-700" },
              { label: "Total Submissions", value: stats.totalSubmissions, icon: FileCheck2, tone: "text-slate-900" },
              { label: "Pending Approvals", value: stats.pendingApprovals, icon: Clock, tone: "text-amber-700" },
              { label: "Approved Submissions", value: stats.approvedSubmissions, icon: CheckCircle2, tone: "text-emerald-700" },
              { label: "Rejected Submissions", value: stats.rejectedSubmissions, icon: XCircle, tone: "text-rose-700" },
            ].map((card, i) => {
              const Icon = card.icon;
              return (
                <div key={i} className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                    <Icon className={`size-3.5 ${card.tone}`} />
                    <span>{card.label}</span>
                  </div>
                  <div className={`mt-2 text-2xl font-bold ${card.tone}`}>{card.value}</div>
                </div>
              );
            })}
          </div>

          <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-base font-semibold text-slate-900">
                Institute-Wise Activity &amp; Performance Overview
              </h3>
              <span className="text-[11px] text-slate-500">Live telemetry across institutes</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2 pr-3 font-semibold">Institute</th>
                    <th className="py-2 pr-3 font-semibold">Status</th>
                    <th className="py-2 pr-3 font-semibold">Engines</th>
                    <th className="py-2 pr-3 font-semibold">Users</th>
                    <th className="py-2 pr-3 font-semibold">Assignments</th>
                    <th className="py-2 pr-3 font-semibold">Pending / Approved / Rejected</th>
                  </tr>
                </thead>
                <tbody>
                  {(tlOverview?.institutePerformance || []).slice(0, 12).map((row: any) => (
                    <tr key={row.id} className="border-b border-slate-100">
                      <td className="py-2 pr-3 font-semibold text-slate-900">
                        {row.name} <span className="font-mono text-[10px] text-slate-500">({row.institution_code || "—"})</span>
                      </td>
                      <td className="py-2 pr-3">
                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${row.lifecycle_status === "SUSPENDED" ? "bg-rose-50 text-rose-800" : "bg-emerald-50 text-emerald-800"}`}>
                          {row.lifecycle_status}
                        </span>
                      </td>
                      <td className="py-2 pr-3">{row.active_engines_count}</td>
                      <td className="py-2 pr-3">{row.role_users_count}</td>
                      <td className="py-2 pr-3">{row.assignments_count}</td>
                      <td className="py-2 pr-3 font-mono text-[11px]">
                        <span className="text-amber-700">{row.pending_count}P</span> ·{" "}
                        <span className="text-emerald-700">{row.approved_count}A</span> ·{" "}
                        <span className="text-rose-700">{row.rejected_count}R</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* 2. INSTITUTE MANAGEMENT */}
      {activeSection === "institutes" && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-1 min-w-[260px] items-center gap-2">
              <input
                type="text"
                placeholder="Search institutes by legal name, code, or location…"
                value={searchQ}
                onChange={(e) => setSearchQ(e.target.value)}
                className="flex-1 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm"
              />
              <button
                type="button"
                onClick={() => onRefreshParent()}
                className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Search
              </button>
            </div>
            <button
              type="button"
              onClick={() => setCreateOpen(!createOpen)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0f4c5c] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0b3a47]"
            >
              <PlusCircle className="size-3.5" /> Create New Institute
            </button>
          </div>

          {createOpen && (
            <form onSubmit={handleCreateInstitute} className="rounded-xl border border-[#0f4c5c]/30 bg-white p-6 space-y-4">
              <h3 className="font-serif text-lg font-semibold text-slate-900">
                Create Institute &amp; Generate Login Account
              </h3>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 text-xs">
                <input required placeholder="Institute Legal Name *" value={newInst.legalName} onChange={(e) => setNewInst({ ...newInst, legalName: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                <input placeholder="Location (City, State)" value={newInst.location} onChange={(e) => setNewInst({ ...newInst, location: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                <input placeholder="Institute Type" value={newInst.institutionType} onChange={(e) => setNewInst({ ...newInst, institutionType: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                <input required placeholder="Institute Admin Full Name *" value={newInst.adminName} onChange={(e) => setNewInst({ ...newInst, adminName: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                <input required type="email" placeholder="Institute Admin Email *" value={newInst.adminEmail} onChange={(e) => setNewInst({ ...newInst, adminEmail: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                <input placeholder="Contact Phone" value={newInst.contactPhone} onChange={(e) => setNewInst({ ...newInst, contactPhone: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              </div>

              <div>
                <div className="text-xs font-semibold text-slate-700 mb-2">Assign Existing Production-Ready Engines:</div>
                <div className="flex flex-wrap gap-2">
                  {enginesCatalog
                    .filter((eng) => eng.isNormalActivationAllowed)
                    .map((eng) => {
                      const checked = newInst.agreedEngines.includes(eng.code);
                      return (
                        <label key={eng.code} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs cursor-pointer">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(e) =>
                              setNewInst({
                                ...newInst,
                                agreedEngines: e.target.checked
                                  ? [...newInst.agreedEngines, eng.code]
                                  : newInst.agreedEngines.filter((c) => c !== eng.code),
                              })
                            }
                          />
                          <span className="font-mono font-bold text-[#0f4c5c]">{eng.code}</span>
                          <span className="text-slate-700">{eng.name}</span>
                        </label>
                      );
                    })}
                </div>
              </div>

              <div className="flex gap-2">
                <button type="submit" className="rounded-lg bg-[#0f4c5c] px-4 py-2 text-xs font-semibold text-white">
                  Create Institute &amp; Issue Activation Email
                </button>
                <button type="button" onClick={() => setCreateOpen(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700">
                  Cancel
                </button>
              </div>
            </form>
          )}

          {editingInst && (
            <form onSubmit={handleSaveEditInstitute} className="rounded-xl border border-amber-300 bg-white p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-serif text-base font-semibold text-slate-900">Edit Institute: {editingInst.name}</h4>
                <button type="button" onClick={() => setEditingInst(null)} className="text-xs text-slate-500">Close</button>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 text-xs">
                <input required placeholder="Legal Name" value={editInstForm.name} onChange={(e) => setEditInstForm({ ...editInstForm, name: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                <input placeholder="Type" value={editInstForm.institutionType} onChange={(e) => setEditInstForm({ ...editInstForm, institutionType: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                <input placeholder="Location" value={editInstForm.location} onChange={(e) => setEditInstForm({ ...editInstForm, location: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                <input placeholder="Contact Email" value={editInstForm.contactEmail} onChange={(e) => setEditInstForm({ ...editInstForm, contactEmail: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                <input placeholder="Website" value={editInstForm.website} onChange={(e) => setEditInstForm({ ...editInstForm, website: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                <input placeholder="Phone" value={editInstForm.contactPhone} onChange={(e) => setEditInstForm({ ...editInstForm, contactPhone: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              </div>
              <button type="submit" className="rounded-lg bg-[#0f4c5c] px-4 py-2 text-xs font-semibold text-white">Save Changes</button>
            </form>
          )}

          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <th className="p-3 font-semibold">Institute ID &amp; Name</th>
                  <th className="p-3 font-semibold">Authorized Engines</th>
                  <th className="p-3 font-semibold">Status</th>
                  <th className="p-3 font-semibold text-right">Super Admin Controls</th>
                </tr>
              </thead>
              <tbody>
                {institutions.map((inst) => {
                  const isSuspended = ["SUSPENDED", "DEACTIVATED"].includes(String(inst.lifecycle_status || "").toUpperCase());
                  return (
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
                              {e.engineCode}
                            </span>
                          ))}
                          {(inst.engines || []).length === 0 && <span className="text-slate-400">None assigned</span>}
                        </div>
                      </td>
                      <td className="p-3">
                        <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold border ${isSuspended ? "bg-rose-50 text-rose-800 border-rose-200" : "bg-emerald-50 text-emerald-800 border-emerald-200"}`}>
                          {inst.lifecycle_status || "ACTIVE"}
                        </span>
                      </td>
                      <td className="p-3 text-right space-x-1.5 whitespace-nowrap">
                        <button
                          onClick={() => {
                            setEditingInst(inst);
                            setEditInstForm({
                              name: inst.name || "",
                              institutionType: inst.institution_type || "",
                              location: inst.location || "",
                              website: inst.website || "",
                              contactEmail: inst.contact_email || "",
                              contactPhone: inst.contact_phone || "",
                              address: inst.address || "",
                              notes: inst.notes || "",
                            });
                          }}
                          className="inline-flex items-center gap-1 rounded border border-slate-300 px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          <Edit3 className="size-3" /> Edit
                        </button>
                        <button
                          onClick={() => handleToggleInstStatus(inst)}
                          className={`inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-semibold border ${isSuspended ? "border-emerald-300 bg-emerald-50 text-emerald-800" : "border-rose-300 bg-rose-50 text-rose-800"}`}
                        >
                          <Power className="size-3" /> {isSuspended ? "Activate" : "Deactivate"}
                        </button>
                        <button
                          onClick={() => handleGenerateAccount(inst)}
                          className="inline-flex items-center gap-1 rounded border border-slate-300 px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          <Send className="size-3" /> Account Invite
                        </button>
                        <button
                          onClick={() => onInspectTree(inst.id)}
                          className="inline-flex items-center gap-1 rounded border border-slate-300 px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          <FileSearch className="size-3" /> Tree
                        </button>
                        <button
                          onClick={() => onLaunchViewAs(inst)}
                          className="inline-flex items-center gap-1 rounded bg-amber-100 px-2 py-1 text-[11px] font-semibold text-amber-950 hover:bg-amber-200"
                        >
                          <Eye className="size-3" /> View-As
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3. ENGINE MANAGEMENT (RENAME DISPLAY NAME WITHOUT ALTERING INTERNAL ID) */}
      {activeSection === "engines" && (
        <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
            <div>
              <h3 className="font-serif text-lg font-semibold text-slate-900">
                Existing Engine Management (Immutable Internal IDs)
              </h3>
              <p className="text-xs text-slate-500">
                Rename any engine display name safely. Permanent internal IDs, relationships, questions, and scoring formulas remain locked and unchanged.
              </p>
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {enginesCatalog.map((eng) => (
              <div key={eng.code} className="rounded-xl border border-slate-200 p-4 space-y-2.5 text-xs">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded bg-slate-900 px-2 py-0.5 font-mono text-[11px] font-bold text-white">
                        <Lock className="size-2.5" /> ID: {eng.code} ({eng.internalProductCode})
                      </span>
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${eng.isNormalActivationAllowed ? "bg-emerald-50 text-emerald-800" : "bg-amber-50 text-amber-800"}`}>
                        {eng.readinessStatus}
                      </span>
                    </div>
                    <h4 className="mt-2 font-serif text-base font-semibold text-slate-900">{eng.name}</h4>
                    <p className="mt-0.5 text-slate-600">{eng.whatItAssesses}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setRenamingCode(eng.code);
                      setRenameValue(eng.name);
                    }}
                    className="shrink-0 rounded border border-slate-300 px-2.5 py-1 font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Rename Display Name
                  </button>
                </div>

                {renamingCode === eng.code && (
                  <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                    <input
                      value={renameValue}
                      onChange={(e) => setRenameValue(e.target.value)}
                      className="flex-1 rounded border border-slate-300 px-2.5 py-1.5 text-xs"
                      placeholder="New display name…"
                    />
                    <button
                      type="button"
                      onClick={() => handleRenameEngine(eng.code)}
                      className="rounded bg-[#0f4c5c] px-3 py-1.5 font-semibold text-white"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setRenamingCode(null)}
                      className="text-slate-500 px-2"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 4. MODULE & QUESTION OVERVIEW (READ-ONLY PRESERVATION) */}
      {activeSection === "modules" && (
        <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
            <div>
              <h3 className="font-serif text-lg font-semibold text-slate-900">Existing Modules &amp; Question Bank Overview</h3>
              <p className="text-xs text-slate-500">Preserved read-only inventory of modules and questions across active engines.</p>
            </div>
            <select
              value={selectedModEngine}
              onChange={(e) => setSelectedModEngine(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold"
            >
              <option value="ARII">ARII</option>
              <option value="ECRI">ECRI</option>
              <option value="IIRA">IIRA</option>
              <option value="">All Engines</option>
            </select>
          </div>

          {modulesOverview.map((eng) => (
            <div key={eng.engineCode} className="space-y-3 rounded-xl border border-slate-200 p-4 text-xs">
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-mono font-bold text-[#0f4c5c]">{eng.engineCode}</span> · <strong>{eng.displayName}</strong>
                </div>
                <span className="text-slate-600">{eng.modulesCount} Modules · {eng.questionsCount} Questions</span>
              </div>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {eng.modules.map((m: any) => (
                  <div key={m.code} className="rounded-lg bg-slate-50 border border-slate-200 p-2.5">
                    <div className="font-mono font-bold text-slate-900">{m.code}</div>
                    <div className="text-slate-700">{m.name}</div>
                    <div className="text-[11px] text-slate-500 mt-1">
                      {eng.questions.filter((q: any) => q.domain_code === m.code).length} questions
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </section>
      )}

      {/* 5. GLOBAL USER MANAGEMENT */}
      {activeSection === "users" && (
        <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <h3 className="font-serif text-lg font-semibold text-slate-900">All Institute &amp; Role-Based Users ({globalUsers.length})</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <th className="p-2.5 font-semibold">User</th>
                  <th className="p-2.5 font-semibold">Institute</th>
                  <th className="p-2.5 font-semibold">Role / Designation</th>
                  <th className="p-2.5 font-semibold">Assignments</th>
                  <th className="p-2.5 font-semibold">Submissions</th>
                  <th className="p-2.5 font-semibold text-right">Status</th>
                </tr>
              </thead>
              <tbody>
                {globalUsers.map((u) => (
                  <tr key={u.id} className="border-b border-slate-100">
                    <td className="p-2.5">
                      <div className="font-semibold text-slate-900">{u.name}</div>
                      <div className="text-[11px] text-slate-500">{u.email}</div>
                    </td>
                    <td className="p-2.5 text-slate-700">{u.institution_name || "Platform Governance"}</td>
                    <td className="p-2.5">
                      <span className="font-mono font-semibold text-[#0f4c5c]">{u.role}</span>
                      {(u.designation || u.department) && (
                        <div className="text-[11px] text-slate-500">{[u.designation, u.department].filter(Boolean).join(" · ")}</div>
                      )}
                    </td>
                    <td className="p-2.5 text-[11px]">
                      {(u.assignments || []).map((a: any, idx: number) => (
                        <div key={idx}>{a.engineCode}: {(a.modules || []).join(", ")}</div>
                      ))}
                    </td>
                    <td className="p-2.5 font-mono text-[11px]">{u.submissions_count} ({u.approved_count} approved)</td>
                    <td className="p-2.5 text-right">
                      <button
                        type="button"
                        onClick={async () => {
                          const next = u.account_status === "SUSPENDED" ? "ACTIVE" : "SUSPENDED";
                          await miraApi.adminUpdateUserStatus(u.id, next);
                          await loadSectionData();
                        }}
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold border ${u.account_status === "SUSPENDED" ? "bg-rose-50 text-rose-800 border-rose-200" : "bg-emerald-50 text-emerald-800 border-emerald-200"}`}
                      >
                        {u.account_status || "ACTIVE"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* 6. INSTITUTE ENGINE PERMISSIONS MATRIX */}
      {activeSection === "permissions" && (
        <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <h3 className="font-serif text-lg font-semibold text-slate-900">Institute Engine Access Permissions</h3>
          <p className="text-xs text-slate-500">Assign or revoke authorized existing engines per institute. Historical answers and audit logs remain preserved when access is revoked.</p>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <th className="p-2.5 font-semibold">Institute</th>
                  {enginesCatalog.filter((e) => e.isNormalActivationAllowed).map((eng) => (
                    <th key={eng.code} className="p-2.5 font-semibold text-center">{eng.code}<div className="text-[10px] font-normal text-slate-500">{eng.name}</div></th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {institutions.map((inst) => (
                  <tr key={inst.id} className="border-b border-slate-100">
                    <td className="p-2.5 font-semibold text-slate-900">
                      {inst.name} <span className="font-mono text-[10px] text-slate-500">({inst.institution_code})</span>
                    </td>
                    {enginesCatalog.filter((e) => e.isNormalActivationAllowed).map((eng) => {
                      const active = (inst.engines || []).some(
                        (ie: any) => ie.engineCode === eng.code && ie.activationStatus === "ACTIVE",
                      );
                      return (
                        <td key={eng.code} className="p-2.5 text-center">
                          <button
                            type="button"
                            onClick={() => handleToggleEngineForInstitute(inst, eng.code, active)}
                            className={`rounded-full px-3 py-1 text-[11px] font-semibold border ${active ? "bg-emerald-600 text-white border-emerald-700" : "bg-white text-slate-600 border-slate-300 hover:bg-slate-50"}`}
                          >
                            {active ? "Authorized ✓ (Revoke)" : "+ Grant Access"}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* 7. SUBMISSION MANAGEMENT */}
      {activeSection === "submissions" && (
        <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-serif text-lg font-semibold text-slate-900">All Submissions Monitor ({globalSubs.length})</h3>
            <select value={subFilterStatus} onChange={(e) => setSubFilterStatus(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs">
              <option value="">All Statuses</option>
              <option value="SUBMITTED">SUBMITTED (Pending)</option>
              <option value="RESUBMITTED">RESUBMITTED (Pending)</option>
              <option value="APPROVED">APPROVED</option>
              <option value="CHANGES_REQUESTED">CHANGES_REQUESTED</option>
              <option value="REJECTED">REJECTED</option>
              <option value="DRAFT">DRAFT</option>
            </select>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <th className="p-2.5 font-semibold">Institute</th>
                  <th className="p-2.5 font-semibold">Submitted By</th>
                  <th className="p-2.5 font-semibold">Engine · Module</th>
                  <th className="p-2.5 font-semibold">Version · Answers</th>
                  <th className="p-2.5 font-semibold">Status</th>
                  <th className="p-2.5 font-semibold">Remarks</th>
                </tr>
              </thead>
              <tbody>
                {globalSubs.map((s) => (
                  <tr key={s.id} className="border-b border-slate-100">
                    <td className="p-2.5 font-semibold text-slate-900">{s.institution_name}</td>
                    <td className="p-2.5">{s.user_name}<div className="text-[11px] text-slate-500">{s.user_email}</div></td>
                    <td className="p-2.5 font-mono font-bold text-[#0f4c5c]">{s.engine_code} · {s.module_code}</td>
                    <td className="p-2.5">v{s.version} ({s.answers_count} answers)</td>
                    <td className="p-2.5"><span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-semibold">{s.status}</span></td>
                    <td className="p-2.5 text-slate-600">{s.latest_remarks || "—"}</td>
                  </tr>
                ))}
                {globalSubs.length === 0 && (
                  <tr><td colSpan={6} className="p-6 text-center text-slate-500">No role-based submissions matching filter yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* 8. APPROVED DATA */}
      {activeSection === "approved" && (
        <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <h3 className="font-serif text-lg font-semibold text-slate-900">Published Final Approved Records ({approvedRows.length})</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <th className="p-2.5 font-semibold">Institute</th>
                  <th className="p-2.5 font-semibold">Engine / Module / Question</th>
                  <th className="p-2.5 font-semibold">Approved Answer</th>
                  <th className="p-2.5 font-semibold">Submitted By</th>
                  <th className="p-2.5 font-semibold">Approved By</th>
                  <th className="p-2.5 font-semibold">Published At</th>
                </tr>
              </thead>
              <tbody>
                {approvedRows.map((r) => (
                  <tr key={r.id} className="border-b border-slate-100 align-top">
                    <td className="p-2.5 font-semibold">{r.institution_name}</td>
                    <td className="p-2.5 font-mono text-[#0f4c5c]">{r.engine_code} · {r.module_code} · {r.prompt_id}</td>
                    <td className="p-2.5 text-slate-800">{typeof r.approved_value_json === "string" ? r.approved_value_json : JSON.stringify(r.approved_value_json)}</td>
                    <td className="p-2.5">{r.submitted_by_name}</td>
                    <td className="p-2.5">{r.approved_by_name}</td>
                    <td className="p-2.5 text-slate-500 whitespace-nowrap">{new Date(r.published_at).toLocaleString()}</td>
                  </tr>
                ))}
                {approvedRows.length === 0 && (
                  <tr><td colSpan={6} className="p-6 text-center text-slate-500">No approved records published yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* 9. REPORTS & ANALYTICS */}
      {activeSection === "reports" && (
        <div className="space-y-5">
          {analytics && (
            <div className="grid gap-5 md:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
                <h3 className="font-serif text-base font-semibold text-slate-900 flex items-center gap-2">
                  <Activity className="size-4 text-[#0f4c5c]" /> Provisioned Engine Distribution
                </h3>
                {(analytics.engineProvisioningBreakdown || []).map((r: any, idx: number) => (
                  <div key={idx} className="flex justify-between text-xs border-b border-slate-100 pb-1.5">
                    <span className="font-semibold text-slate-800">{r.engine_code} ({r.activation_status})</span>
                    <span className="font-mono font-bold text-[#0f4c5c]">{r.count} institutes</span>
                  </div>
                ))}
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
                <h3 className="font-serif text-base font-semibold text-slate-900 flex items-center gap-2">
                  <Award className="size-4 text-emerald-700" /> Anonymised Benchmark Aggregates
                </h3>
                {(analytics.anonymisedBenchmarkAggregates || []).map((b: any, idx: number) => (
                  <div key={idx} className="flex justify-between text-xs border-b border-slate-100 pb-1.5">
                    <span className="font-semibold text-slate-800 uppercase">{b.product_code}</span>
                    <span>N={b.sample_size} · Avg Score: <strong>{b.avg_score}</strong></span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
            <h3 className="font-serif text-base font-semibold text-slate-900">Report Generation Jobs ({(jobsData?.reportJobs || []).length}) · Open AI Exceptions ({exceptions.length})</h3>
            {(jobsData?.reportJobs || []).map((j: any) => (
              <div key={j.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-2 text-xs">
                <div><strong>{j.institution_name}</strong> · {j.report_code} · {j.status} ({j.pdf_page_count || 0} pages)</div>
                {j.status === "COMPLETED" && (
                  <button onClick={() => miraApi.downloadReportPdf(j.id, `${j.report_code}.pdf`)} className="rounded bg-[#0f4c5c] px-3 py-1 font-semibold text-white">Download PDF</button>
                )}
              </div>
            ))}
          </section>
        </div>
      )}

      {/* 10. AUDIT LOGS */}
      {activeSection === "audit" && (
        <section className="rounded-xl border border-slate-200 bg-white p-6 overflow-x-auto">
          <h3 className="font-serif text-lg font-semibold text-slate-900 mb-4">Complete Security &amp; Governance Audit Logs</h3>
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2 pr-4 font-semibold">Timestamp</th>
                <th className="py-2 pr-4 font-semibold">Action</th>
                <th className="py-2 pr-4 font-semibold">Actor</th>
                <th className="py-2 pr-4 font-semibold">Object</th>
                <th className="py-2 font-semibold">Details / Reason</th>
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
        </section>
      )}

      {/* 11. NOTIFICATIONS */}
      {activeSection === "notifications" && (
        <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
          <h3 className="font-serif text-lg font-semibold text-slate-900 flex items-center gap-2">
            <Bell className="size-4 text-[#0f4c5c]" /> Global Platform Notification Log ({notifications.length})
          </h3>
          {notifications.map((n) => (
            <div key={n.id} className="rounded-lg border border-slate-200 p-3 text-xs space-y-1">
              <div className="flex justify-between font-semibold text-slate-900">
                <span>{n.title}</span>
                <span className="text-[11px] text-slate-400">{new Date(n.created_at).toLocaleString()}</span>
              </div>
              <p className="text-slate-600">{n.body}</p>
            </div>
          ))}
        </section>
      )}

      {/* 12. ACCOUNT SETTINGS & GLOBAL PERMISSIONS */}
      {activeSection === "settings" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
            <h3 className="font-serif text-lg font-semibold text-slate-900 flex items-center gap-2">
              <Shield className="size-4 text-[#0f4c5c]" /> Global Role Permissions Matrix
            </h3>
            <div className="space-y-2.5 text-xs">
              {rolePerms.map((p) => (
                <div key={p.id} className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 p-3">
                  <div>
                    <div className="font-semibold text-slate-900">{p.role_code} · {p.label}</div>
                    <div className="text-[11px] text-slate-500">{p.description}</div>
                  </div>
                  <button
                    type="button"
                    disabled={p.permission_key === "SELF_APPROVE"}
                    onClick={async () => {
                      await miraApi.adminTogglePermission(p.id, !p.is_enabled);
                      setNotice(`Permission ${p.permission_key} updated.`);
                      await loadSectionData();
                    }}
                    className={`rounded-full px-3 py-1 font-semibold border disabled:opacity-50 ${p.is_enabled ? "bg-emerald-50 text-emerald-800 border-emerald-200" : "bg-slate-100 text-slate-600 border-slate-200"}`}
                  >
                    {p.is_enabled ? "Enabled" : "Disabled"}
                  </button>
                </div>
              ))}
            </div>
          </section>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setError(null);
              if (pwForm.newPassword !== pwForm.confirmPassword) {
                setError("New passwords do not match.");
                return;
              }
              try {
                await miraApi.authChangePassword({
                  currentPassword: pwForm.currentPassword,
                  newPassword: pwForm.newPassword,
                });
                setNotice("Super Admin password updated successfully.");
                setPwForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
              } catch (err: any) {
                setError(err?.message || "Failed to update password.");
              }
            }}
            className="rounded-xl border border-slate-200 bg-white p-6 space-y-4 h-fit"
          >
            <h3 className="font-serif text-lg font-semibold text-slate-900 flex items-center gap-2">
              <KeyRound className="size-4 text-[#0f4c5c]" /> Super Admin Account Security
            </h3>
            <input required type="password" placeholder="Current Password" value={pwForm.currentPassword} onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <input required type="password" minLength={8} placeholder="New Password (min 8 chars)" value={pwForm.newPassword} onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <input required type="password" minLength={8} placeholder="Confirm New Password" value={pwForm.confirmPassword} onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <button type="submit" className="rounded-lg bg-[#0f4c5c] px-4 py-2 text-xs font-semibold text-white">
              Update Super Admin Password
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
