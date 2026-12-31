import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  Clock,
  ExternalLink,
  FileEdit,
  History,
  KeyRound,
  Layers,
  Send,
  User,
} from "lucide-react";
import { miraApi } from "@/api/mira";

export type UserThreeLevelSection =
  | "overview"
  | "engines"
  | "modules"
  | "questions"
  | "drafts"
  | "submissions"
  | "pending"
  | "corrections"
  | "approved"
  | "profile";

interface WorkspaceThreeLevelProps {
  section: UserThreeLevelSection;
  onSectionChange: (s: UserThreeLevelSection) => void;
}

export function WorkspaceThreeLevelHub() {
  const [section, setSection] = useState<UserThreeLevelSection>("overview");
  return (
    <div className="mb-8 space-y-4">
      <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-white p-1.5">
        {[
          { id: "overview", label: "Dashboard Overview" },
          { id: "engines", label: "My Assigned Engines" },
          { id: "modules", label: "My Assigned Modules" },
          { id: "questions", label: "My Questions" },
          { id: "drafts", label: "My Drafts" },
          { id: "submissions", label: "My Submissions" },
          { id: "pending", label: "Pending Review" },
          { id: "corrections", label: "Correction Required" },
          { id: "approved", label: "Approved Data" },
          { id: "profile", label: "My Profile" },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSection(t.id as UserThreeLevelSection)}
            className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
              section === t.id ? "bg-[#0f4c5c] text-white" : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
      <WorkspaceThreeLevelPanels section={section} onSectionChange={setSection} />
    </div>
  );
}

export function WorkspaceThreeLevelPanels({ section, onSectionChange }: WorkspaceThreeLevelProps) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [historyDetail, setHistoryDetail] = useState<any>(null);

  const [profForm, setProfForm] = useState({
    name: "",
    designation: "",
    department: "",
    phone: "",
  });
  const [pwForm, setPwForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const loadData = async () => {
    setError(null);
    try {
      const res = await miraApi.workspaceThreeLevelOverview();
      setData(res);
      if (res?.user) {
        setProfForm({
          name: res.user.name || "",
          designation: res.user.designation || "",
          department: res.user.department || "",
          phone: res.user.phone || "",
        });
      }
    } catch (e: any) {
      setError(e?.message || "Failed to load role workspace overview.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [section]);

  const handleSubmitModule = async (mod: any) => {
    setError(null);
    setNotice(null);
    try {
      const res = await miraApi.workspaceSubmitForApproval({
        ...(mod.submissionId ? { submissionId: mod.submissionId } : {}),
        engineCode: mod.engineCode,
        moduleCode: mod.moduleCode,
      });
      setNotice(
        `Submitted ${mod.engineCode} · ${mod.moduleCode} (v${res.submission.version}) for Institute approval.`,
      );
      await loadData();
    } catch (e: any) {
      setError(e?.message || "Open the module form and save at least one response before submitting.");
    }
  };

  const viewSubmissionHistory = async (subId: string) => {
    try {
      const res = await miraApi.workspaceSubmissionDetail(subId);
      setHistoryDetail(res);
    } catch (e: any) {
      setError(e?.message || "Failed to load submission history.");
    }
  };

  if (loading && !data) {
    return <div className="py-10 text-center text-sm text-slate-500">Loading your assigned workspace…</div>;
  }

  const assignedEngines = data?.assignedEngines || [];
  const assignedModules = data?.assignedModules || [];
  const assignedQuestions = data?.assignedQuestions || [];
  const drafts = data?.drafts || [];
  const submissions = data?.submissions || [];
  const pendingReview = data?.pendingReview || [];
  const correctionRequired = data?.correctionRequired || [];
  const approvedRecords = data?.approvedRecords || [];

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

      {historyDetail && (
        <section className="rounded-xl border-2 border-[#0f4c5c] bg-white p-5 space-y-3 text-xs">
          <div className="flex items-center justify-between border-b border-slate-200 pb-2">
            <strong>
              Submission History · {historyDetail.submission.engine_code} {historyDetail.submission.module_code} (v{historyDetail.submission.version} · {historyDetail.submission.status})
            </strong>
            <button onClick={() => setHistoryDetail(null)} className="text-slate-500">Close</button>
          </div>
          {(historyDetail.approvalHistory || []).map((h: any) => (
            <div key={h.id} className="rounded bg-slate-50 border border-slate-200 p-2.5 flex justify-between">
              <span>
                <strong>v{h.submission_version} {h.action}</strong> by {h.actor_name || h.actor_role}
                {h.remarks ? ` — "${h.remarks}"` : ""}
              </span>
              <span className="text-slate-400">{new Date(h.created_at).toLocaleString()}</span>
            </div>
          ))}
        </section>
      )}

      {/* 1. DASHBOARD OVERVIEW */}
      {section === "overview" && (
        <div className="space-y-5">
          <div className="rounded-xl border border-slate-200 bg-white p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-xs font-mono text-[#0f4c5c]">{data?.institution?.name || "Institute"}</div>
              <h3 className="font-serif text-lg font-semibold text-slate-900">
                {data?.user?.name} — {data?.user?.designation || data?.user?.role_label || "Role User"}
              </h3>
              <p className="text-xs text-slate-500">{data?.user?.department || "Assigned Role Workspace"} · {data?.user?.email}</p>
            </div>
            <div className="grid grid-cols-3 gap-3 text-center text-xs">
              <button onClick={() => onSectionChange("modules")} className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2">
                <strong className="block text-base text-[#0f4c5c]">{assignedModules.length}</strong> Modules
              </button>
              <button onClick={() => onSectionChange("pending")} className="rounded-lg bg-amber-50 border border-amber-200 px-3 py-2">
                <strong className="block text-base text-amber-800">{pendingReview.length}</strong> Pending
              </button>
              <button onClick={() => onSectionChange("corrections")} className="rounded-lg bg-rose-50 border border-rose-200 px-3 py-2">
                <strong className="block text-base text-rose-800">{correctionRequired.length}</strong> Corrections
              </button>
            </div>
          </div>

          {correctionRequired.length > 0 && (
            <div className="rounded-xl border border-rose-300 bg-rose-50 p-4 text-xs text-rose-950 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <AlertTriangle className="size-4 text-rose-700" />
                <span><strong>{correctionRequired.length} submission(s)</strong> require correction or were rejected with remarks.</span>
              </div>
              <button onClick={() => onSectionChange("corrections")} className="rounded-lg bg-rose-700 px-3 py-1.5 font-semibold text-white">
                View &amp; Correct
              </button>
            </div>
          )}

          <div className="grid gap-3 md:grid-cols-2">
            {assignedModules.map((m: any) => (
              <div key={`${m.engineCode}-${m.moduleCode}`} className="rounded-xl border border-slate-200 bg-white p-4 text-xs space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-[#0f4c5c]">{m.engineCode} · {m.moduleCode}</span>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold">{m.submissionStatus}</span>
                </div>
                <div className="font-serif text-sm font-semibold text-slate-900">{m.moduleName}</div>
                <div className="text-slate-500">{m.answeredCount} / {m.questionCount} assigned questions drafted</div>
                <div className="flex flex-wrap gap-2 pt-1">
                  <Link
                    to={m.existingFormUrl as any}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#0f4c5c] px-3 py-1.5 font-semibold text-white"
                  >
                    Open Existing Form <ExternalLink className="size-3" />
                  </Link>
                  {["DRAFT", "CHANGES_REQUESTED", "REJECTED"].includes(m.submissionStatus) && (
                    <button
                      type="button"
                      onClick={() => handleSubmitModule(m)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#0f4c5c] px-3 py-1.5 font-semibold text-[#0f4c5c]"
                    >
                      <Send className="size-3" /> Submit For Approval
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2. MY ASSIGNED ENGINES */}
      {section === "engines" && (
        <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <h3 className="font-serif text-lg font-semibold text-slate-900 flex items-center gap-2">
            <Layers className="size-4 text-[#0f4c5c]" /> My Assigned Engines ({assignedEngines.length})
          </h3>
          {assignedEngines.length === 0 && <p className="text-xs text-slate-500">No engines assigned by your Institute yet.</p>}
          <div className="grid gap-4 md:grid-cols-2">
            {assignedEngines.map((e: any) => (
              <div key={e.engineCode} className="rounded-xl border border-slate-200 p-4 text-xs space-y-2">
                <span className="rounded bg-[#0f4c5c] px-2 py-0.5 font-mono font-bold text-white">{e.engineCode}</span>
                <h4 className="font-serif text-base font-semibold text-slate-900">{e.engineName}</h4>
                <p className="text-slate-600">{e.moduleCount} assigned modules · {e.questionCount} assigned questions</p>
                <Link
                  to={`/${e.routeSlug}/assessment` as any}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#0f4c5c] px-3 py-1.5 font-semibold text-white"
                >
                  Launch Existing {e.engineCode} Assessment <ExternalLink className="size-3" />
                </Link>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 3. MY ASSIGNED MODULES */}
      {section === "modules" && (
        <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <h3 className="font-serif text-lg font-semibold text-slate-900">My Assigned Modules ({assignedModules.length})</h3>
          <div className="space-y-3 text-xs">
            {assignedModules.map((m: any) => (
              <div key={`${m.engineCode}-${m.moduleCode}`} className="rounded-lg border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="font-mono font-bold text-[#0f4c5c]">{m.engineCode} · {m.moduleCode} — {m.moduleName}</div>
                  <div className="text-slate-500 mt-0.5">
                    {m.answeredCount} / {m.questionCount} answered · Status: <strong>{m.submissionStatus}</strong>
                    {m.latestRemarks ? ` · Remarks: "${m.latestRemarks}"` : ""}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Link
                    to={m.existingFormUrl as any}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#0f4c5c] px-3 py-1.5 font-semibold text-white"
                  >
                    Fill Existing Form <ExternalLink className="size-3" />
                  </Link>
                  {["DRAFT", "CHANGES_REQUESTED", "REJECTED"].includes(m.submissionStatus) && (
                    <button
                      type="button"
                      onClick={() => handleSubmitModule(m)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#0f4c5c] px-3 py-1.5 font-semibold text-[#0f4c5c]"
                    >
                      SUBMIT FOR APPROVAL
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 4. MY QUESTIONS */}
      {section === "questions" && (
        <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <h3 className="font-serif text-lg font-semibold text-slate-900 flex items-center gap-2">
            <ClipboardList className="size-4 text-[#0f4c5c]" /> My Assigned Questions ({assignedQuestions.length})
          </h3>
          <div className="space-y-2 text-xs">
            {assignedQuestions.map((q: any) => (
              <div key={`${q.engineCode}-${q.promptId}`} className="rounded-lg border border-slate-200 p-3 flex flex-wrap items-center justify-between gap-3">
                <div className="max-w-2xl">
                  <span className="font-mono font-bold text-[#0f4c5c]">{q.engineCode} · {q.promptId}</span>
                  <div className="text-slate-900 font-medium mt-0.5">{q.prompt}</div>
                  {q.savedState && <div className="text-[11px] text-emerald-700 mt-0.5">Saved ({q.savedState})</div>}
                </div>
                <Link to={q.existingFormUrl as any} className="rounded border border-slate-300 px-3 py-1.5 font-semibold hover:bg-slate-50">
                  Answer in Existing Form →
                </Link>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 5. MY DRAFTS */}
      {section === "drafts" && (
        <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4 text-xs">
          <h3 className="font-serif text-lg font-semibold text-slate-900 flex items-center gap-2">
            <FileEdit className="size-4 text-[#0f4c5c]" /> My Drafts ({drafts.length})
          </h3>
          {drafts.length === 0 && <p className="text-slate-500">No unsubmitted drafts.</p>}
          {drafts.map((s: any) => (
            <div key={s.id} className="rounded-lg border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <strong className="text-sm text-slate-900">{s.engine_code} · Module {s.module_code}</strong>
                <div className="text-slate-500">{s.answers_count} saved answers · Last updated {new Date(s.updated_at).toLocaleString()}</div>
              </div>
              <div className="flex gap-2">
                <Link to={`/${String(s.engine_code).toLowerCase()}/assessment/${s.module_code}` as any} className="rounded border border-slate-300 px-3 py-1.5 font-semibold">Edit Draft</Link>
                <button
                  onClick={() => handleSubmitModule({ submissionId: s.id, engineCode: s.engine_code, moduleCode: s.module_code })}
                  className="rounded bg-[#0f4c5c] px-3.5 py-1.5 font-semibold text-white"
                >
                  SUBMIT FOR APPROVAL
                </button>
              </div>
            </div>
          ))}
        </section>
      )}

      {/* 6. MY SUBMISSIONS */}
      {section === "submissions" && (
        <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4 text-xs">
          <h3 className="font-serif text-lg font-semibold text-slate-900 flex items-center gap-2">
            <History className="size-4 text-[#0f4c5c]" /> My Submission History ({submissions.length})
          </h3>
          {submissions.map((s: any) => (
            <div key={s.id} className="rounded-lg border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <strong className="text-sm text-slate-900">{s.engine_code} · {s.module_code} (v{s.version})</strong>
                <div className="text-slate-500">Status: <strong>{s.status}</strong> {s.latest_remarks ? `· Remarks: ${s.latest_remarks}` : ""}</div>
              </div>
              <button onClick={() => viewSubmissionHistory(s.id)} className="rounded border border-slate-300 px-3 py-1.5 font-semibold">View History &amp; Remarks</button>
            </div>
          ))}
        </section>
      )}

      {/* 7. PENDING REVIEW */}
      {section === "pending" && (
        <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4 text-xs">
          <h3 className="font-serif text-lg font-semibold text-slate-900 flex items-center gap-2">
            <Clock className="size-4 text-amber-600" /> Pending Institute Review ({pendingReview.length})
          </h3>
          {pendingReview.length === 0 && <p className="text-slate-500">No submissions currently pending Institute approval.</p>}
          {pendingReview.map((s: any) => (
            <div key={s.id} className="rounded-lg border border-amber-200 bg-amber-50/40 p-4 flex items-center justify-between">
              <div>
                <strong>{s.engine_code} · {s.module_code}</strong> (v{s.version} · {s.status})
                <div className="text-slate-600">Submitted {s.submitted_at ? new Date(s.submitted_at).toLocaleString() : ""}</div>
              </div>
              <button onClick={() => viewSubmissionHistory(s.id)} className="rounded border border-slate-300 bg-white px-3 py-1 font-semibold">History</button>
            </div>
          ))}
        </section>
      )}

      {/* 8. CORRECTION REQUIRED / REJECTED */}
      {section === "corrections" && (
        <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4 text-xs">
          <h3 className="font-serif text-lg font-semibold text-slate-900 flex items-center gap-2">
            <AlertTriangle className="size-4 text-rose-700" /> Correction Required &amp; Returned Submissions ({correctionRequired.length})
          </h3>
          {correctionRequired.length === 0 && <p className="text-slate-500">No submissions currently require corrections.</p>}
          {correctionRequired.map((s: any) => (
            <div key={s.id} className="rounded-lg border border-rose-200 bg-rose-50/50 p-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <strong className="text-sm text-slate-900">{s.engine_code} · {s.module_code} (v{s.version} · {s.status})</strong>
                <div className="flex gap-2">
                  <Link
                    to={`/${String(s.engine_code).toLowerCase()}/assessment/${s.module_code}` as any}
                    className="rounded-lg bg-[#0f4c5c] px-3 py-1.5 font-semibold text-white"
                  >
                    Correct Answers in Form
                  </Link>
                  <button
                    onClick={() => handleSubmitModule({ submissionId: s.id, engineCode: s.engine_code, moduleCode: s.module_code })}
                    className="rounded-lg border border-[#0f4c5c] bg-white px-3 py-1.5 font-semibold text-[#0f4c5c]"
                  >
                    Resubmit Corrected
                  </button>
                </div>
              </div>
              <div className="rounded bg-white border border-rose-200 p-2.5 text-rose-900">
                <strong>Institute Remarks:</strong> {s.latest_remarks}
              </div>
            </div>
          ))}
        </section>
      )}

      {/* 9. APPROVED DATA */}
      {section === "approved" && (
        <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4 text-xs">
          <h3 className="font-serif text-lg font-semibold text-slate-900 flex items-center gap-2">
            <CheckCircle2 className="size-4 text-emerald-700" /> Approved &amp; Published Data ({approvedRecords.length})
          </h3>
          {approvedRecords.length === 0 && <p className="text-slate-500">No approved records published yet.</p>}
          {approvedRecords.map((r: any) => (
            <div key={r.id} className="rounded-lg border border-emerald-200 bg-emerald-50/20 p-3 flex justify-between gap-3">
              <div>
                <span className="font-mono font-bold text-[#0f4c5c]">{r.engine_code} · {r.module_code} · {r.prompt_id}</span>
                <div className="text-slate-800 mt-0.5">Approved Answer: {typeof r.approved_value_json === "string" ? r.approved_value_json : JSON.stringify(r.approved_value_json)}</div>
              </div>
              <div className="text-right text-[11px] text-slate-500">
                v{r.submission_version} · Approved by {r.approved_by_name}
              </div>
            </div>
          ))}
        </section>
      )}

      {/* 10. MY PROFILE & PASSWORD */}
      {section === "profile" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setError(null);
              try {
                await miraApi.authUpdateProfile(profForm);
                setNotice("Profile details updated.");
                await loadData();
              } catch (err: any) {
                setError(err?.message || "Failed to update profile.");
              }
            }}
            className="rounded-xl border border-slate-200 bg-white p-6 space-y-4"
          >
            <h3 className="font-serif text-lg font-semibold text-slate-900 flex items-center gap-2">
              <User className="size-4 text-[#0f4c5c]" /> My Profile
            </h3>
            <input required placeholder="Full Name" value={profForm.name} onChange={(e) => setProfForm({ ...profForm, name: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <input placeholder="Designation" value={profForm.designation} onChange={(e) => setProfForm({ ...profForm, designation: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <input placeholder="Department" value={profForm.department} onChange={(e) => setProfForm({ ...profForm, department: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <input placeholder="Phone" value={profForm.phone} onChange={(e) => setProfForm({ ...profForm, phone: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <button type="submit" className="rounded-lg bg-[#0f4c5c] px-4 py-2 text-xs font-semibold text-white">Save Profile</button>
          </form>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setError(null);
              if (pwForm.newPassword !== pwForm.confirmPassword) {
                setError("Passwords do not match.");
                return;
              }
              try {
                await miraApi.authChangePassword({
                  currentPassword: pwForm.currentPassword,
                  newPassword: pwForm.newPassword,
                });
                setNotice("Password changed successfully.");
                setPwForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
              } catch (err: any) {
                setError(err?.message || "Failed to update password.");
              }
            }}
            className="rounded-xl border border-slate-200 bg-white p-6 space-y-4 h-fit"
          >
            <h3 className="font-serif text-lg font-semibold text-slate-900 flex items-center gap-2">
              <KeyRound className="size-4 text-[#0f4c5c]" /> Change Password
            </h3>
            <input required type="password" placeholder="Current Password" value={pwForm.currentPassword} onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <input required type="password" minLength={8} placeholder="New Password (min 8 chars)" value={pwForm.newPassword} onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <input required type="password" minLength={8} placeholder="Confirm New Password" value={pwForm.confirmPassword} onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <button type="submit" className="rounded-lg bg-[#0f4c5c] px-4 py-2 text-xs font-semibold text-white">Change Password</button>
          </form>
        </div>
      )}
    </div>
  );
}
