import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  Bell,
  Building2,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  FileCheck2,
  Layers,
  ListChecks,
  Mail,
  Power,
  Send,
  Sliders,
  UserPlus,
  Users,
  XCircle,
} from "lucide-react";
import { miraApi } from "@/api/mira";

export type InstThreeLevelSection =
  | "overview"
  | "engines"
  | "modules"
  | "users"
  | "create-user"
  | "assign-modules"
  | "assign-questions"
  | "progress"
  | "pending"
  | "approved"
  | "rejected"
  | "reports"
  | "notifications"
  | "profile";

interface InstitutionThreeLevelProps {
  section: InstThreeLevelSection;
  onSectionChange: (s: InstThreeLevelSection) => void;
  onRefreshParent: () => Promise<void> | void;
}

const DESIGNATION_PRESETS = [
  "HOD of Science",
  "HOD of Commerce",
  "HOD of Engineering",
  "Principal",
  "Department Coordinator",
  "Faculty Member",
  "Dean Academics",
  "Training & Placement Officer",
  "IQAC Coordinator",
];

export function InstitutionThreeLevelPanels({
  section,
  onSectionChange,
  onRefreshParent,
}: InstitutionThreeLevelProps) {
  const [overview, setOverview] = useState<any>(null);
  const [modulesData, setModulesData] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [approvedRecords, setApprovedRecords] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);

  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [latestInviteUrl, setLatestInviteUrl] = useState<string | null>(null);

  // Selected submission for inspect & Approve / Reject / Request Corrections
  const [reviewingSub, setReviewingSub] = useState<any>(null);
  const [reviewRemarks, setReviewRemarks] = useState<string>("");
  const [reviewBusy, setReviewBusy] = useState(false);

  // Create Role-Based User Form
  const [createForm, setCreateForm] = useState({
    fullName: "",
    email: "",
    designation: "HOD of Science",
    department: "",
    roleLabel: "HOD of Science",
    role: "ROLE_OWNER",
    phone: "",
    engineCode: "",
    moduleCodes: [] as string[],
    questionScopeMode: "ALL_IN_MODULES" as "ALL_IN_MODULES" | "SPECIFIC_QUESTIONS",
    questionCodes: [] as string[],
  });

  // Assign Modules / Assign Questions selector state
  const [selectedUserId, setSelectedUserId] = useState<string>("");
  const [assignEngine, setAssignEngine] = useState<string>("");
  const [assignModules, setAssignModules] = useState<string[]>([]);
  const [assignQuestions, setAssignQuestions] = useState<string[]>([]);

  // Institute profile edit
  const [profForm, setProfForm] = useState({
    name: "",
    institutionType: "",
    location: "",
    website: "",
    contactEmail: "",
    contactPhone: "",
    address: "",
  });

  const loadData = async () => {
    setError(null);
    try {
      const [ov, modRes, usrRes, subRes, appRes, notRes] = await Promise.all([
        miraApi.institutionThreeLevelOverview(),
        miraApi.institutionModules(),
        miraApi.institutionUsers(),
        miraApi.institutionSubmissions(),
        miraApi.institutionApprovedRecords(),
        miraApi.institutionNotifications(),
      ]);
      setOverview(ov);
      const engList = modRes.engines || [];
      setModulesData(engList);
      const uList = usrRes.users || [];
      setUsers(uList);
      setSubmissions(subRes.submissions || []);
      setApprovedRecords(appRes.records || []);
      setNotifications(notRes.notifications || []);

      if (ov?.institution) {
        setProfForm({
          name: ov.institution.name || "",
          institutionType: ov.institution.institution_type || "",
          location: ov.institution.location || "",
          website: ov.institution.website || "",
          contactEmail: ov.institution.contact_email || "",
          contactPhone: ov.institution.contact_phone || "",
          address: ov.institution.address || "",
        });
      }

      if (!createForm.engineCode && engList.length > 0) {
        setCreateForm((prev) => ({
          ...prev,
          engineCode: engList[0].engineCode,
          moduleCodes: engList[0].modules[0]?.code ? [engList[0].modules[0].code] : [],
        }));
      }
      if (!selectedUserId && uList.length > 0) {
        setSelectedUserId(uList[0].id);
      }
      if (!assignEngine && engList.length > 0) {
        setAssignEngine(engList[0].engineCode);
      }
    } catch (e: any) {
      setError(e?.message || "Failed to load Institute governance data.");
    }
  };

  useEffect(() => {
    loadData();
  }, [section]);

  // Sync user's existing module/question selections when changing user/engine in assign tabs
  useEffect(() => {
    const u = users.find((x) => x.id === selectedUserId);
    const a = (u?.assignments || []).find((as: any) => as.engineCode === assignEngine);
    setAssignModules(Array.isArray(a?.moduleCodes) ? a.moduleCodes : []);
    setAssignQuestions(Array.isArray(a?.questionCodes) ? a.questionCodes : []);
  }, [selectedUserId, assignEngine, users]);

  const activeCreateEng = modulesData.find((e) => e.engineCode === createForm.engineCode);
  const activeAssignEng = modulesData.find((e) => e.engineCode === assignEngine);

  const handleCreateRoleUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setLatestInviteUrl(null);
    try {
      const payload = {
        fullName: createForm.fullName,
        email: createForm.email,
        designation: createForm.designation,
        department: createForm.department,
        roleLabel: createForm.roleLabel || createForm.designation,
        role: createForm.role,
        phone: createForm.phone || undefined,
        engineCode: createForm.engineCode,
        moduleCodes: createForm.moduleCodes,
        questionCodes:
          createForm.questionScopeMode === "SPECIFIC_QUESTIONS" ? createForm.questionCodes : [],
      };
      const res = await miraApi.institutionCreateUser(payload);
      setNotice(
        `Created user ${res.user.name} (${res.user.email}) with single-use activation link & assigned ${createForm.engineCode} modules.`,
      );
      setLatestInviteUrl(`${window.location.origin}${res.invitation.activationPath}`);
      setCreateForm((prev) => ({
        ...prev,
        fullName: "",
        email: "",
        department: "",
        phone: "",
        questionCodes: [],
      }));
      await loadData();
      await onRefreshParent();
    } catch (e: any) {
      setError(e?.message || "Failed to create role-based user.");
    }
  };

  const handleSaveUserAssignments = async (mode: "modules" | "questions") => {
    if (!selectedUserId || !assignEngine) return;
    setError(null);
    setNotice(null);
    try {
      await miraApi.institutionUpdateUserAssignments(selectedUserId, {
        engineCode: assignEngine,
        moduleCodes: assignModules,
        questionCodes: mode === "questions" ? assignQuestions : assignQuestions,
      });
      setNotice(`Updated ${assignEngine} assignments successfully and notified user.`);
      await loadData();
    } catch (e: any) {
      setError(e?.message || "Failed to update assignments.");
    }
  };

  const inspectSubmission = async (subId: string) => {
    setError(null);
    setReviewRemarks("");
    try {
      const det = await miraApi.institutionSubmissionDetail(subId);
      setReviewingSub(det);
    } catch (e: any) {
      setError(e?.message || "Failed to load submission answers.");
    }
  };

  const submitDecision = async (decision: "APPROVE" | "REJECT" | "REQUEST_CORRECTIONS" | "UNDER_REVIEW") => {
    if (!reviewingSub?.submission?.id) return;
    if ((decision === "REJECT" || decision === "REQUEST_CORRECTIONS") && !reviewRemarks.trim()) {
      setError(
        decision === "REJECT"
          ? "Please enter a rejection reason before rejecting."
          : "Please enter correction remarks before requesting changes.",
      );
      return;
    }
    setError(null);
    setReviewBusy(true);
    try {
      const res = await miraApi.institutionReviewSubmission(reviewingSub.submission.id, {
        decision,
        ...(reviewRemarks.trim() ? { remarks: reviewRemarks.trim() } : {}),
      });
      setNotice(
        decision === "APPROVE"
          ? `Submission approved & published (${res.publishedCount} record(s) committed to final database).`
          : `Submission marked ${res.submission.status} and user notified via email & dashboard.`,
      );
      setReviewingSub(null);
      setReviewRemarks("");
      await loadData();
    } catch (e: any) {
      setError(e?.message || "Review action failed.");
    } finally {
      setReviewBusy(false);
    }
  };

  const stats = overview?.stats || {};
  const pendingList = submissions.filter((s) =>
    ["SUBMITTED", "UNDER_REVIEW", "RESUBMITTED"].includes(s.status),
  );
  const approvedList = submissions.filter((s) => s.status === "APPROVED");
  const rejectedList = submissions.filter((s) =>
    ["REJECTED", "CHANGES_REQUESTED"].includes(s.status),
  );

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
      {latestInviteUrl && (
        <div className="rounded-xl border border-teal-200 bg-teal-50 p-4 text-xs text-teal-950 space-y-1">
          <div className="font-bold">Single-Use Activation Link Dispatched to User:</div>
          <div className="font-mono break-all select-all bg-white p-2 rounded border border-teal-200">
            {latestInviteUrl}
          </div>
        </div>
      )}

      {/* Submission Review Drawer / Card */}
      {reviewingSub && (
        <section className="rounded-xl border-2 border-[#0f4c5c] bg-white p-6 space-y-5 shadow-md">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
            <div>
              <span className="font-mono text-xs font-bold text-[#0f4c5c]">
                {reviewingSub.submission.engine_code} · Module {reviewingSub.submission.module_code} · v{reviewingSub.submission.version}
              </span>
              <h3 className="font-serif text-lg font-semibold text-slate-900">
                Review Submission from {reviewingSub.submission.user_name} ({reviewingSub.submission.designation || reviewingSub.submission.department || "User"})
              </h3>
            </div>
            <button onClick={() => setReviewingSub(null)} className="rounded border border-slate-300 px-3 py-1 text-xs font-semibold">
              Close Review
            </button>
          </div>

          <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
            {(reviewingSub.answers || []).map((ans: any) => (
              <div key={ans.id} className="rounded-lg border border-slate-200 bg-slate-50/60 p-3.5 text-xs space-y-1.5">
                <div className="flex justify-between font-semibold text-slate-900">
                  <span>{ans.prompt_id}</span>
                  <span className="rounded bg-white px-2 py-0.5 border border-slate-200 uppercase text-[10px]">
                    {ans.state}
                  </span>
                </div>
                <div className="text-slate-700 font-medium">{ans.questionPrompt}</div>
                <div className="rounded bg-white border border-slate-200 p-2 font-mono text-[11px] text-slate-900">
                  Answer: {typeof ans.response_value_json === "string" ? ans.response_value_json : JSON.stringify(ans.response_value_json)}
                </div>
                {ans.notes && <div className="text-slate-600"><strong>Notes:</strong> {ans.notes}</div>}
              </div>
            ))}
          </div>

          {reviewingSub.approvalHistory?.length > 0 && (
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs space-y-1.5">
              <div className="font-bold text-slate-800">Version &amp; Approval History</div>
              {reviewingSub.approvalHistory.map((h: any) => (
                <div key={h.id} className="flex justify-between text-[11px] border-b border-slate-200/60 pb-1 last:border-0">
                  <span>
                    <strong>v{h.submission_version} {h.action}</strong> by {h.actor_name || h.actor_role}
                    {h.remarks ? ` — "${h.remarks}"` : ""}
                  </span>
                  <span className="text-slate-400">{new Date(h.created_at).toLocaleString()}</span>
                </div>
              ))}
            </div>
          )}

          {["SUBMITTED", "UNDER_REVIEW", "RESUBMITTED"].includes(reviewingSub.submission.status) && (
            <div className="space-y-3 border-t border-slate-200 pt-4 text-xs">
              <textarea
                rows={2}
                value={reviewRemarks}
                onChange={(e) => setReviewRemarks(e.target.value)}
                placeholder="Enter approval remarks, correction instructions, or mandatory rejection reason…"
                className="w-full rounded-lg border border-slate-300 p-2.5 text-sm"
              />
              <div className="flex flex-wrap gap-2">
                <button
                  disabled={reviewBusy}
                  onClick={() => submitDecision("APPROVE")}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-2 font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
                >
                  <CheckCircle2 className="size-3.5" /> APPROVE &amp; PUBLISH TO DATABASE
                </button>
                <button
                  disabled={reviewBusy}
                  onClick={() => submitDecision("REQUEST_CORRECTIONS")}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-4 py-2 font-semibold text-white hover:bg-amber-700 disabled:opacity-50"
                >
                  <AlertTriangle className="size-3.5" /> REQUEST CORRECTIONS
                </button>
                <button
                  disabled={reviewBusy}
                  onClick={() => submitDecision("REJECT")}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-rose-700 px-4 py-2 font-semibold text-white hover:bg-rose-800 disabled:opacity-50"
                >
                  <XCircle className="size-3.5" /> REJECT
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      {/* 1. DASHBOARD OVERVIEW */}
      {section === "overview" && (
        <div className="space-y-5">
          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "My Authorized Engines", value: stats.authorizedEngines || 0, icon: Layers, action: "engines" as const },
              { label: "Role-Based Users", value: `${stats.activeUsers || 0} / ${stats.totalUsers || 0}`, icon: Users, action: "users" as const },
              { label: "Pending Submissions", value: stats.pendingSubmissions || 0, icon: Clock, action: "pending" as const },
              { label: "Approved Submissions", value: stats.approvedSubmissions || 0, icon: CheckCircle2, action: "approved" as const },
            ].map((card, i) => {
              const Icon = card.icon;
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => onSectionChange(card.action)}
                  className="rounded-xl border border-slate-200 bg-white p-5 text-left hover:border-[#0f4c5c]/50 transition-colors"
                >
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                    <Icon className="size-4 text-[#0f4c5c]" /> {card.label}
                  </div>
                  <div className="mt-2 text-2xl font-bold text-slate-900">{card.value}</div>
                </button>
              );
            })}
          </div>

          <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-lg font-semibold text-slate-900">
                Provisioned Engines &amp; Quick Workflows
              </h3>
              <button
                type="button"
                onClick={() => onSectionChange("create-user")}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0f4c5c] px-3.5 py-2 text-xs font-semibold text-white"
              >
                <UserPlus className="size-3.5" /> + Create Role-Based User
              </button>
            </div>
            <div className="grid gap-3 md:grid-cols-3 text-xs">
              {(overview?.authorizedEngines || []).map((eng: any) => (
                <div key={eng.engine_code} className="rounded-lg border border-slate-200 p-4 space-y-1.5">
                  <div className="font-mono font-bold text-[#0f4c5c]">{eng.engine_code}</div>
                  <div className="font-semibold text-sm text-slate-900">{eng.engine_name}</div>
                  <div className="text-slate-500">{eng.dimensions_count_label} dimensions · ACTIVE</div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* 2. MY AVAILABLE ENGINES */}
      {section === "engines" && (
        <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <h3 className="font-serif text-lg font-semibold text-slate-900">
            My Available Engines (Super-Admin Authorized Scope Only)
          </h3>
          <div className="grid gap-4 md:grid-cols-2">
            {(overview?.authorizedEngines || []).map((eng: any) => {
              const routeSlug = eng.engine_code === "ARII" ? "arii" : String(eng.engine_code).toLowerCase();
              return (
                <div key={eng.engine_code} className="rounded-xl border border-slate-200 p-5 flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="rounded bg-[#0f4c5c] px-2.5 py-0.5 font-mono text-xs font-bold text-white">{eng.engine_code}</span>
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">{eng.activation_status}</span>
                    </div>
                    <h4 className="mt-2 font-serif text-lg font-semibold text-slate-900">{eng.engine_name}</h4>
                    <p className="mt-1 text-xs text-slate-600">{eng.tagline}</p>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                    <Link
                      to={`/${routeSlug}/overview` as any}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#0f4c5c] px-3 py-1.5 text-xs font-semibold text-white"
                    >
                      Open Existing Engine <ExternalLink className="size-3" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setCreateForm((prev) => ({ ...prev, engineCode: eng.engine_code }));
                        onSectionChange("create-user");
                      }}
                      className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700"
                    >
                      Assign User to {eng.engine_code}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 3. MY MODULES */}
      {section === "modules" && (
        <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <h3 className="font-serif text-lg font-semibold text-slate-900">
            Authorized Engine Modules &amp; Existing Questions
          </h3>
          {modulesData.map((eng) => (
            <div key={eng.engineCode} className="rounded-xl border border-slate-200 p-4 space-y-3 text-xs">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <strong className="text-sm text-slate-900">{eng.engineCode} — {eng.engineName}</strong>
                <span className="text-slate-500">{eng.modulesCount} modules · {eng.questionsCount} questions</span>
              </div>
              <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {eng.modules.map((m: any) => (
                  <div key={m.code} className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                    <div className="font-mono font-bold text-[#0f4c5c]">{m.code}</div>
                    <div className="font-semibold text-slate-900">{m.name}</div>
                    <div className="text-[11px] text-slate-500 mt-1">
                      {eng.questions.filter((q: any) => q.moduleCode === m.code).length} questions
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </section>
      )}

      {/* 4. USER MANAGEMENT */}
      {section === "users" && (
        <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-serif text-lg font-semibold text-slate-900">Institute Role-Based Users ({users.length})</h3>
            <button
              type="button"
              onClick={() => onSectionChange("create-user")}
              className="rounded-lg bg-[#0f4c5c] px-3.5 py-2 text-xs font-semibold text-white"
            >
              + Create New User
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <th className="p-2.5 font-semibold">User</th>
                  <th className="p-2.5 font-semibold">Designation &amp; Department</th>
                  <th className="p-2.5 font-semibold">Assigned Engines / Modules</th>
                  <th className="p-2.5 font-semibold">Status</th>
                  <th className="p-2.5 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => {
                  const suspended = u.account_status === "SUSPENDED";
                  return (
                    <tr key={u.id} className="border-b border-slate-100 align-top">
                      <td className="p-2.5">
                        <div className="font-semibold text-slate-900">{u.name}</div>
                        <div className="text-[11px] text-slate-500">{u.email}</div>
                      </td>
                      <td className="p-2.5">
                        <div className="font-medium text-slate-800">{u.designation || u.role_label || u.role}</div>
                        <div className="text-[11px] text-slate-500">{u.department || "—"}</div>
                      </td>
                      <td className="p-2.5 text-[11px]">
                        {(u.assignments || []).map((a: any, i: number) => (
                          <div key={i}>
                            <strong className="text-[#0f4c5c]">{a.engineCode}:</strong> {(a.moduleCodes || []).join(", ")}
                            {a.questionScopeMode === "SPECIFIC_QUESTIONS" ? ` (${(a.questionCodes || []).length} Qs)` : " (All Qs)"}
                          </div>
                        ))}
                      </td>
                      <td className="p-2.5">
                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${suspended ? "bg-rose-50 text-rose-800" : u.email_verified ? "bg-emerald-50 text-emerald-800" : "bg-amber-50 text-amber-800"}`}>
                          {suspended ? "SUSPENDED" : u.email_verified ? "ACTIVE" : "INVITE PENDING"}
                        </span>
                      </td>
                      <td className="p-2.5 text-right space-x-1.5 whitespace-nowrap">
                        <button
                          onClick={() => {
                            setSelectedUserId(u.id);
                            if (u.assignments?.[0]?.engineCode) setAssignEngine(u.assignments[0].engineCode);
                            onSectionChange("assign-modules");
                          }}
                          className="rounded border border-slate-300 px-2 py-1 text-[11px] font-semibold hover:bg-slate-50"
                        >
                          Edit Modules
                        </button>
                        <button
                          onClick={async () => {
                            const r = await miraApi.institutionResendActivation(u.id);
                            setNotice(`Fresh activation link sent to ${u.email}.`);
                            setLatestInviteUrl(`${window.location.origin}${r.invitation.activationPath}`);
                          }}
                          className="inline-flex items-center gap-1 rounded border border-slate-300 px-2 py-1 text-[11px] font-semibold hover:bg-slate-50"
                        >
                          <Mail className="size-3" /> Resend Invite
                        </button>
                        <button
                          onClick={async () => {
                            await miraApi.institutionUpdateUserStatus(u.id, suspended ? "ACTIVE" : "SUSPENDED");
                            await loadData();
                          }}
                          className={`inline-flex items-center gap-1 rounded border px-2 py-1 text-[11px] font-semibold ${suspended ? "border-emerald-300 text-emerald-800" : "border-rose-300 text-rose-800"}`}
                        >
                          <Power className="size-3" /> {suspended ? "Activate" : "Deactivate"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {users.length === 0 && (
                  <tr><td colSpan={5} className="p-6 text-center text-slate-500">No role-based users created yet. Click Create New User to onboard department officers.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* 5. CREATE NEW USER */}
      {section === "create-user" && (
        <form onSubmit={handleCreateRoleUser} className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
          <div>
            <h3 className="font-serif text-lg font-semibold text-slate-900">Create Role-Based User &amp; Assign Modules</h3>
            <p className="text-xs text-slate-500">
              System generates a unique login account and dispatches a single-use activation email with portal &amp; assigned module details (never plaintext passwords).
            </p>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Full Name *</label>
              <input required value={createForm.fullName} onChange={(e) => setCreateForm({ ...createForm, fullName: e.target.value })} placeholder="e.g., Prof. Rajesh Verma" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Email Address *</label>
              <input required type="email" value={createForm.email} onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })} placeholder="hod.science@institute.edu" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Designation *</label>
              <input list="designation-presets" required value={createForm.designation} onChange={(e) => setCreateForm({ ...createForm, designation: e.target.value, roleLabel: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <datalist id="designation-presets">
                {DESIGNATION_PRESETS.map((d) => <option key={d} value={d} />)}
              </datalist>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Department</label>
              <input value={createForm.department} onChange={(e) => setCreateForm({ ...createForm, department: e.target.value })} placeholder="e.g., School of Sciences" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">System Access Level</label>
              <select value={createForm.role} onChange={(e) => setCreateForm({ ...createForm, role: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
                <option value="ROLE_OWNER">Module Owner / HOD / Principal</option>
                <option value="CONTRIBUTOR">Department Contributor / Faculty</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Assigned Authorized Engine *</label>
              <select
                required
                value={createForm.engineCode}
                onChange={(e) => {
                  const nextEng = e.target.value;
                  const meta = modulesData.find((x) => x.engineCode === nextEng);
                  setCreateForm({
                    ...createForm,
                    engineCode: nextEng,
                    moduleCodes: meta?.modules?.[0]?.code ? [meta.modules[0].code] : [],
                    questionCodes: [],
                  });
                }}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                {modulesData.map((m) => (
                  <option key={m.engineCode} value={m.engineCode}>{m.engineCode} — {m.engineName}</option>
                ))}
              </select>
            </div>
          </div>

          {activeCreateEng && (
            <div className="space-y-3 border-t border-slate-200 pt-4 text-xs">
              <div className="font-semibold text-slate-800">Select Assigned Modules ({activeCreateEng.engineCode}):</div>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {activeCreateEng.modules.map((mod: any) => {
                  const checked = createForm.moduleCodes.includes(mod.code);
                  return (
                    <label key={mod.code} className="flex items-start gap-2 rounded-lg border border-slate-200 bg-slate-50 p-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) =>
                          setCreateForm({
                            ...createForm,
                            moduleCodes: e.target.checked
                              ? [...createForm.moduleCodes, mod.code]
                              : createForm.moduleCodes.filter((c) => c !== mod.code),
                          })
                        }
                      />
                      <span>
                        <strong className="font-mono text-[#0f4c5c]">{mod.code}</strong> · {mod.name}
                      </span>
                    </label>
                  );
                })}
              </div>

              <div className="pt-2 space-y-2">
                <div className="flex flex-wrap items-center gap-4">
                  <span className="font-semibold text-slate-800">Question Scope:</span>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input type="radio" checked={createForm.questionScopeMode === "ALL_IN_MODULES"} onChange={() => setCreateForm({ ...createForm, questionScopeMode: "ALL_IN_MODULES", questionCodes: [] })} />
                    All Questions inside Selected Modules
                  </label>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input type="radio" checked={createForm.questionScopeMode === "SPECIFIC_QUESTIONS"} onChange={() => setCreateForm({ ...createForm, questionScopeMode: "SPECIFIC_QUESTIONS" })} />
                    Specific Questions Only
                  </label>
                </div>

                {createForm.questionScopeMode === "SPECIFIC_QUESTIONS" && (
                  <div className="max-h-56 overflow-y-auto rounded-lg border border-slate-200 p-3 space-y-1.5 bg-slate-50/50">
                    {activeCreateEng.questions
                      .filter((q: any) => createForm.moduleCodes.includes(q.moduleCode))
                      .map((q: any) => {
                        const checked = createForm.questionCodes.includes(q.promptId);
                        return (
                          <label key={q.promptId} className="flex items-start gap-2 text-xs cursor-pointer">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={(e) =>
                                setCreateForm({
                                  ...createForm,
                                  questionCodes: e.target.checked
                                    ? [...createForm.questionCodes, q.promptId]
                                    : createForm.questionCodes.filter((id) => id !== q.promptId),
                                })
                              }
                            />
                            <span>
                              <strong className="font-mono text-[#0f4c5c]">{q.promptId}</strong> — {q.prompt}
                            </span>
                          </label>
                        );
                      })}
                  </div>
                )}
              </div>
            </div>
          )}

          <button type="submit" className="inline-flex items-center gap-2 rounded-lg bg-[#0f4c5c] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#0b3a47]">
            <Send className="size-3.5" /> Create User &amp; Send Activation Email
          </button>
        </form>
      )}

      {/* 6 & 7. ASSIGN MODULES / ASSIGN QUESTIONS */}
      {(section === "assign-modules" || section === "assign-questions") && (
        <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-5 text-xs">
          <h3 className="font-serif text-lg font-semibold text-slate-900 flex items-center gap-2">
            {section === "assign-modules" ? <Sliders className="size-4 text-[#0f4c5c]" /> : <ListChecks className="size-4 text-[#0f4c5c]" />}
            {section === "assign-modules" ? "Assign Modules to Role-Based User" : "Assign Specific Questions"}
          </h3>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Select User</label>
              <select value={selectedUserId} onChange={(e) => setSelectedUserId(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
                {users.map((u) => <option key={u.id} value={u.id}>{u.name} ({u.designation || u.email})</option>)}
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Authorized Engine</label>
              <select value={assignEngine} onChange={(e) => setAssignEngine(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
                {modulesData.map((m) => <option key={m.engineCode} value={m.engineCode}>{m.engineCode} — {m.engineName}</option>)}
              </select>
            </div>
          </div>

          {activeAssignEng && (
            <>
              <div>
                <div className="font-semibold text-slate-800 mb-2">Modules in {activeAssignEng.engineCode}:</div>
                <div className="grid gap-2 sm:grid-cols-3">
                  {activeAssignEng.modules.map((m: any) => {
                    const checked = assignModules.includes(m.code);
                    return (
                      <label key={m.code} className="flex items-start gap-2 rounded-lg border border-slate-200 p-2.5 cursor-pointer bg-slate-50">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) =>
                            setAssignModules(
                              e.target.checked
                                ? [...assignModules, m.code]
                                : assignModules.filter((c) => c !== m.code),
                            )
                          }
                        />
                        <span><strong className="font-mono">{m.code}</strong> · {m.name}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {section === "assign-questions" && (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold text-slate-800">Specific Questions (leave unchecked to allow all questions in selected modules):</span>
                    <button type="button" onClick={() => setAssignQuestions([])} className="text-[#0f4c5c] hover:underline font-semibold">Clear Specific Picks (All in Module)</button>
                  </div>
                  <div className="max-h-72 overflow-y-auto rounded-lg border border-slate-200 p-3 space-y-2">
                    {activeAssignEng.questions
                      .filter((q: any) => assignModules.includes(q.moduleCode))
                      .map((q: any) => {
                        const checked = assignQuestions.includes(q.promptId);
                        return (
                          <label key={q.promptId} className="flex items-start gap-2 cursor-pointer border-b border-slate-100 pb-1.5">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={(e) =>
                                setAssignQuestions(
                                  e.target.checked
                                    ? [...assignQuestions, q.promptId]
                                    : assignQuestions.filter((id) => id !== q.promptId),
                                )
                              }
                            />
                            <span><strong className="font-mono text-[#0f4c5c]">{q.promptId}</strong> — {q.prompt}</span>
                          </label>
                        );
                      })}
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={() => handleSaveUserAssignments(section === "assign-questions" ? "questions" : "modules")}
                className="rounded-lg bg-[#0f4c5c] px-4 py-2 font-semibold text-white hover:bg-[#0b3a47]"
              >
                Save Assignments &amp; Notify User
              </button>
            </>
          )}
        </section>
      )}

      {/* 8. USER PROGRESS */}
      {section === "progress" && (
        <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <h3 className="font-serif text-lg font-semibold text-slate-900">User Submission Progress Tracker</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <th className="p-2.5 font-semibold">User</th>
                  <th className="p-2.5 font-semibold">Designation</th>
                  <th className="p-2.5 font-semibold">Drafts</th>
                  <th className="p-2.5 font-semibold">Pending Approval</th>
                  <th className="p-2.5 font-semibold">Approved</th>
                  <th className="p-2.5 font-semibold">Returned / Rejected</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-b border-slate-100">
                    <td className="p-2.5 font-semibold text-slate-900">{u.name}</td>
                    <td className="p-2.5 text-slate-600">{u.designation || u.department || "—"}</td>
                    <td className="p-2.5 font-mono">{u.draft_count}</td>
                    <td className="p-2.5 font-mono text-amber-700 font-bold">{u.pending_count}</td>
                    <td className="p-2.5 font-mono text-emerald-700 font-bold">{u.approved_count}</td>
                    <td className="p-2.5 font-mono text-rose-700">{u.returned_count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* 9. PENDING SUBMISSIONS */}
      {section === "pending" && (
        <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <h3 className="font-serif text-lg font-semibold text-slate-900">Pending Submissions Awaiting Institute Review ({pendingList.length})</h3>
          {pendingList.length === 0 && <p className="text-xs text-slate-500">No submissions currently pending review.</p>}
          <div className="space-y-3">
            {pendingList.map((s) => (
              <div key={s.id} className="rounded-lg border border-slate-200 p-4 text-xs flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="font-semibold text-slate-900">
                    {s.user_name} <span className="text-slate-500 font-normal">({s.designation || s.user_email})</span>
                  </div>
                  <div className="text-[#0f4c5c] font-mono font-bold mt-0.5">
                    {s.engine_code} · Module {s.module_code} · v{s.version} · {s.answers_count} answers · Status: {s.status}
                  </div>
                </div>
                <button
                  onClick={() => inspectSubmission(s.id)}
                  className="rounded-lg bg-[#0f4c5c] px-4 py-2 font-semibold text-white hover:bg-[#0b3a47]"
                >
                  Review &amp; Decide
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 10. APPROVED SUBMISSIONS */}
      {section === "approved" && (
        <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <h3 className="font-serif text-lg font-semibold text-slate-900">Approved Submissions ({approvedList.length}) &amp; Published Records ({approvedRecords.length})</h3>
          <div className="space-y-2.5 text-xs">
            {approvedList.map((s) => (
              <div key={s.id} className="rounded-lg border border-emerald-200 bg-emerald-50/30 p-3.5 flex items-center justify-between">
                <div>
                  <strong>{s.engine_code} · {s.module_code}</strong> (v{s.version}) submitted by {s.user_name} · Approved {new Date(s.approved_at).toLocaleString()}
                </div>
                <button onClick={() => inspectSubmission(s.id)} className="rounded border border-slate-300 bg-white px-3 py-1 font-semibold">Inspect Snapshot</button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 11. REJECTED / CORRECTIONS SUBMISSIONS */}
      {section === "rejected" && (
        <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <h3 className="font-serif text-lg font-semibold text-slate-900">Rejected &amp; Correction-Requested Submissions ({rejectedList.length})</h3>
          {rejectedList.length === 0 && <p className="text-xs text-slate-500">No rejected or returned submissions.</p>}
          <div className="space-y-2.5 text-xs">
            {rejectedList.map((s) => (
              <div key={s.id} className="rounded-lg border border-rose-200 bg-rose-50/40 p-3.5 flex items-center justify-between gap-3">
                <div>
                  <div className="font-semibold text-slate-900">{s.engine_code} · {s.module_code} ({s.status} · v{s.version}) — {s.user_name}</div>
                  <div className="text-rose-800 mt-0.5">Remarks: {s.latest_remarks}</div>
                </div>
                <button onClick={() => inspectSubmission(s.id)} className="rounded border border-slate-300 bg-white px-3 py-1 font-semibold">History</button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 12. REPORTS */}
      {section === "reports" && (
        <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4 text-xs">
          <h3 className="font-serif text-lg font-semibold text-slate-900 flex items-center gap-2">
            <FileCheck2 className="size-4 text-[#0f4c5c]" /> Export Institute-Authorized Approved Reports
          </h3>
          <p className="text-slate-600">Download official approved dataset containing only authorized and approved institutional submissions.</p>
          <div className="flex flex-wrap gap-3">
            <button onClick={() => miraApi.institutionDownloadApprovedExport("csv")} className="inline-flex items-center gap-1.5 rounded-lg bg-[#0f4c5c] px-4 py-2 font-semibold text-white">
              <Download className="size-3.5" /> Export Approved Data (CSV)
            </button>
            <button onClick={() => miraApi.institutionDownloadApprovedExport("json")} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 font-semibold text-slate-800">
              <Download className="size-3.5" /> Export Approved Data (JSON)
            </button>
          </div>
        </section>
      )}

      {/* 13. NOTIFICATIONS */}
      {section === "notifications" && (
        <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-3 text-xs">
          <h3 className="font-serif text-lg font-semibold text-slate-900 flex items-center gap-2">
            <Bell className="size-4 text-[#0f4c5c]" /> Institute Notification Inbox ({notifications.length})
          </h3>
          {notifications.length === 0 && <p className="text-slate-500">No notifications yet.</p>}
          {notifications.map((n) => (
            <div key={n.id} className={`rounded-lg border p-3 ${n.read_at ? "border-slate-200 opacity-75" : "border-[#0f4c5c]/40 bg-teal-50/30"}`}>
              <div className="flex items-center justify-between font-semibold text-slate-900">
                <span>{n.title}</span>
                {!n.read_at && (
                  <button
                    onClick={async () => {
                      await miraApi.institutionMarkNotificationRead(n.id);
                      await loadData();
                    }}
                    className="text-[#0f4c5c] hover:underline"
                  >
                    Mark read
                  </button>
                )}
              </div>
              <p className="mt-1 text-slate-600">{n.body}</p>
            </div>
          ))}
        </section>
      )}

      {/* 14. INSTITUTE PROFILE */}
      {section === "profile" && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setError(null);
            try {
              await miraApi.institutionUpdateProfile(profForm);
              setNotice("Institute profile saved.");
              await loadData();
            } catch (err: any) {
              setError(err?.message || "Failed to update profile.");
            }
          }}
          className="rounded-xl border border-slate-200 bg-white p-6 space-y-4 max-w-2xl"
        >
          <h3 className="font-serif text-lg font-semibold text-slate-900 flex items-center gap-2">
            <Building2 className="size-4 text-[#0f4c5c]" /> Institute Profile Settings
          </h3>
          <div className="grid gap-3 sm:grid-cols-2 text-xs">
            <input required placeholder="Institute Name" value={profForm.name} onChange={(e) => setProfForm({ ...profForm, name: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <input placeholder="Type" value={profForm.institutionType} onChange={(e) => setProfForm({ ...profForm, institutionType: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <input placeholder="Location" value={profForm.location} onChange={(e) => setProfForm({ ...profForm, location: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <input placeholder="Website" value={profForm.website} onChange={(e) => setProfForm({ ...profForm, website: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <input placeholder="Contact Email" value={profForm.contactEmail} onChange={(e) => setProfForm({ ...profForm, contactEmail: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <input placeholder="Contact Phone" value={profForm.contactPhone} onChange={(e) => setProfForm({ ...profForm, contactPhone: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <textarea rows={2} placeholder="Campus Address" value={profForm.address} onChange={(e) => setProfForm({ ...profForm, address: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          <button type="submit" className="rounded-lg bg-[#0f4c5c] px-4 py-2 text-xs font-semibold text-white">Save Institute Profile</button>
        </form>
      )}
    </div>
  );
}
