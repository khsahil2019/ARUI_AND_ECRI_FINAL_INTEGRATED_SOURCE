import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  FileUp,
  MessageSquare,
  RefreshCw,
  Send,
  Users,
} from "lucide-react";
import { MiraShell } from "@/components/mira/MiraShell";
import { WorkspaceThreeLevelHub } from "@/components/mira/WorkspaceThreeLevelPanels";
import { getMiraSession, miraApi } from "@/api/mira";

export const Route = createFileRoute("/mira/workspace")({
  component: MiraRoleWorkspacePage,
});

export function MiraRoleWorkspacePage() {
  const navigate = useNavigate();
  const session = getMiraSession();

  const [overview, setOverview] = useState<any>(null);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [taskDetail, setTaskDetail] = useState<any>(null);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Contribution editor state
  const [selectedChoice, setSelectedChoice] = useState("");
  const [numericVal, setNumericVal] = useState("");
  const [narrativeNotes, setNarrativeNotes] = useState("");
  const [reportingPeriod, setReportingPeriod] = useState("2026-2027");
  const [declarationText, setDeclarationText] = useState(
    "I declare that this departmental contribution and attached provenance reflect institutional records within my assigned scope."
  );

  // Evidence upload & reuse
  const [evFile, setEvFile] = useState<File | null>(null);
  const [evTitle, setEvTitle] = useState("");
  const [evSourceOrigin, setEvSourceOrigin] = useState("Departmental Primary Ledger");
  const [evPeriod, setEvPeriod] = useState("2026-2027");

  // Consolidator final submission
  const [consChoice, setConsChoice] = useState("");
  const [consNumeric, setConsNumeric] = useState("");
  const [consNotes, setConsNotes] = useState("");
  const [conflictResolutionNotes, setConflictResolutionNotes] = useState("");
  const [consDecl, setConsDecl] = useState(
    "As Primary Response Owner / Consolidator, I confirm coordination of attributable departmental inputs into one consolidated institutional answer without personally warranting every departmental fact."
  );

  const loadOverview = async () => {
    setLoading(true);
    setError(null);
    try {
      const ov = await miraApi.workspaceOverview();
      setOverview(ov);
      if (ov.tasks?.length > 0 && !selectedTaskId) {
        loadTask(ov.tasks[0].id);
      }
    } catch (err: any) {
      setError(err?.message || "Failed to load task workspace.");
    } finally {
      setLoading(false);
    }
  };

  const loadTask = async (assignId: string) => {
    setSelectedTaskId(assignId);
    setError(null);
    try {
      const d = await miraApi.workspaceGetAssignment(assignId);
      setTaskDetail(d);
      const latestMy = d.myContributions?.[0];
      setSelectedChoice(latestMy?.structured_values_json?.selectedValue || "");
      setNumericVal(
        latestMy?.structured_values_json?.numericValue !== undefined
          ? String(latestMy.structured_values_json.numericValue)
          : ""
      );
      setNarrativeNotes(latestMy?.notes || "");
      const latestCons = d.consolidatedHistory?.[0];
      setConsChoice(latestCons?.response_payload_json?.selectedValue || "");
      setConsNumeric(
        latestCons?.response_payload_json?.numericValue !== undefined
          ? String(latestCons.response_payload_json.numericValue)
          : ""
      );
      setConsNotes(latestCons?.coordination_notes || "");
    } catch (err: any) {
      setError(err?.message);
    }
  };

  useEffect(() => {
    if (!session) {
      navigate({ to: "/mira/login" });
      return;
    }
    loadOverview();
  }, []);

  const submitContribution = async (
    action: "SAVE_DRAFT" | "SUBMIT" | "DECLARE_NOT_AVAILABLE" | "DECLARE_NO_FORMAL_DOCUMENT" | "REQUEST_NA"
  ) => {
    if (!selectedTaskId) return;
    setError(null);
    setNotice(null);
    try {
      const structuredValues: Record<string, any> = {
        reportingPeriod,
        ...(selectedChoice ? { selectedValue: selectedChoice } : {}),
        ...(numericVal.trim() !== "" ? { numericValue: Number(numericVal) } : {}),
      };
      const res = await miraApi.workspaceContribute(selectedTaskId, {
        action,
        structuredValues,
        notes: narrativeNotes,
        declarationText,
        naRationale: action === "REQUEST_NA" ? narrativeNotes || declarationText : undefined,
      });
      if (res.detectedConflict) {
        setNotice(`Contribution saved (v${res.contribution.version}). CONFLICT DETECTED: ${res.detectedConflict}`);
      } else {
        setNotice(action === "SAVE_DRAFT" ? "Draft autosaved without implying submission." : `Action (${action}) recorded with attributable audit trail.`);
      }
      await loadOverview();
      await loadTask(selectedTaskId);
    } catch (err: any) {
      setError(err?.message);
    }
  };

  const handleEvidenceUpload = async (e: React.FormEvent, existingEvidenceId?: string) => {
    e.preventDefault();
    if (!selectedTaskId) return;
    setError(null);
    try {
      const fd = new FormData();
      if (evFile && !existingEvidenceId) fd.append("file", evFile);
      if (existingEvidenceId) fd.append("existingEvidenceId", existingEvidenceId);
      fd.append("title", evTitle || evFile?.name || "Supporting Institutional Record");
      fd.append("sourceOrigin", evSourceOrigin);
      fd.append("periodCovered", evPeriod);
      await miraApi.workspaceUploadEvidence(selectedTaskId, fd);
      setNotice("Documentary evidence attached with uploader & reporting-period provenance.");
      setEvFile(null);
      setEvTitle("");
      await loadTask(selectedTaskId);
    } catch (err: any) {
      setError(err?.message);
    }
  };

  const handleConsolidate = async () => {
    if (!selectedTaskId) return;
    setError(null);
    try {
      await miraApi.workspaceConsolidate(selectedTaskId, {
        responsePayload: {
          selectedValue: consChoice || undefined,
          numericValue: consNumeric.trim() !== "" ? Number(consNumeric) : undefined,
        },
        coordinationNotes: consNotes,
        conflictResolutionNotes,
        declarationText: consDecl,
      });
      setNotice("Consolidated institutional answer submitted cleanly (attributable contributor inputs preserved).");
      await loadOverview();
      await loadTask(selectedTaskId);
    } catch (err: any) {
      setError(err?.message);
    }
  };

  const filteredTasks = (overview?.tasks || []).filter((t: any) =>
    statusFilter === "ALL" ? true : t.status === statusFilter
  );

  return (
    <MiraShell
      title="Role-Owner & Contributor Task Workspace"
      subtitle="View all held institutional roles under your single verified account, contribute assigned question parts, upload provenance-tracked evidence, resolve clarifications, or consolidate departmental responses."
      breadcrumbs={[{ label: "Home", to: "/" }, { label: "Task Workspace" }]}
      actions={
        <button onClick={loadOverview} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700">
          <RefreshCw className="size-3.5" /> Refresh Tasks
        </button>
      }
    >
      {notice && <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs font-medium text-emerald-900">{notice}</div>}
      {error && <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs font-medium text-rose-900">{error}</div>}
      {loading && <div className="py-12 text-center text-sm text-slate-500">Loading assigned tasks…</div>}

      {!loading && overview && (
        <div className="space-y-6">
          {/* Multiple Held Institutional Roles Banner (SHR-02) */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <Users className="size-3.5 text-[#0f4c5c]" /> Held Institutional Roles Under Single Verified Account (SHR-02)
              </div>
              <div className="flex flex-wrap gap-2 pt-1">
                {overview.heldRoles.map((r: any) => (
                  <span key={r.id} className="rounded-lg bg-slate-100 border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-800">
                    [{r.engine_code}] {r.role_title}
                  </span>
                ))}
                {overview.heldRoles.length === 0 && <span className="text-xs text-slate-500">Direct Question Assignee</span>}
              </div>
            </div>
            <div className="text-xs text-slate-600">
              Assigned Questions: <strong className="text-slate-900">{overview.tasks.length}</strong> · Open Clarifications: <strong className="text-amber-700">{overview.clarifications.length}</strong>
            </div>
          </section>

          <div className="grid gap-6 lg:grid-cols-[0.95fr_1.45fr]">
            {/* Left Task Queue */}
            <aside className="rounded-xl border border-slate-200 bg-white p-4 space-y-3 h-fit">
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100">
                <div className="font-serif text-base font-semibold text-slate-900 flex items-center gap-1.5">
                  <ClipboardList className="size-4 text-[#0f4c5c]" /> Question Tasks
                </div>
                <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded border border-slate-300 px-2 py-1 text-[11px]">
                  <option value="ALL">All Statuses</option>
                  <option value="NOT_STARTED">Not Started</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="CLARIFICATION_REQUIRED">Clarification Required</option>
                  <option value="SUBMITTED">Submitted</option>
                  <option value="DECLARED_NOT_AVAILABLE">Declared Not Available</option>
                  <option value="OVERDUE">Overdue</option>
                </select>
              </div>

              <div className="space-y-2 max-h-[600px] overflow-y-auto">
                {filteredTasks.map((t: any) => (
                  <button
                    key={t.id}
                    onClick={() => loadTask(t.id)}
                    className={`w-full text-left rounded-lg border p-3 text-xs transition-colors ${
                      selectedTaskId === t.id ? "border-[#0f4c5c] bg-teal-50/40" : "border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-bold text-[#0f4c5c]">{t.question_code}</span>
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${t.conflict_flag ? "bg-rose-100 text-rose-800" : "bg-slate-100 text-slate-700"}`}>
                        {t.status}
                      </span>
                    </div>
                    <div className="mt-1 font-medium text-slate-900 line-clamp-2">{t.question_prompt}</div>
                    <div className="mt-1.5 text-[11px] text-slate-500 flex justify-between">
                      <span>{t.am_i_consolidator ? "Consolidator / Owner" : "Contributor"}</span>
                      <span>{t.collaboration_mode}</span>
                    </div>
                  </button>
                ))}
                {filteredTasks.length === 0 && <p className="text-xs text-slate-500 py-6 text-center">No assigned tasks matching filter.</p>}
              </div>
            </aside>

            {/* Right Active Question Detail Workspace */}
            <div className="space-y-5">
              {taskDetail ? (
                <>
                  <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="rounded bg-slate-900 px-2 py-0.5 text-[11px] font-bold text-white">{taskDetail.assignment.engine_code}</span>
                        <span className="font-mono text-xs font-bold text-[#0f4c5c]">{taskDetail.assignment.question_code}</span>
                      </div>
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                        {taskDetail.assignment.collaboration_mode} · {taskDetail.assignment.status}
                      </span>
                    </div>
                    <h2 className="font-serif text-lg font-semibold text-slate-900">{taskDetail.assignment.question_prompt}</h2>

                    {taskDetail.permissions?.myScope && (
                      <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 text-xs text-slate-700">
                        <strong>Your Contribution Scope:</strong> {taskDetail.permissions.myScope}
                      </div>
                    )}
                    {taskDetail.responsibilityGuidance && (
                      <div className="rounded-lg bg-teal-50/50 border border-teal-200 p-3 text-xs text-slate-700 space-y-1">
                        <div><strong>Expected Evidence:</strong> {taskDetail.responsibilityGuidance.evidence_request}</div>
                        {taskDetail.responsibilityGuidance.proof_points && (
                          <div><strong>Proof Points:</strong> {taskDetail.responsibilityGuidance.proof_points}</div>
                        )}
                      </div>
                    )}

                    {/* Conflict Banner (SHR-09) */}
                    {taskDetail.assignment.conflict_flag && (
                      <div className="rounded-lg border border-rose-300 bg-rose-50 p-4 text-xs text-rose-950 flex items-start gap-2.5">
                        <AlertTriangle className="size-4 text-rose-700 shrink-0 mt-0.5" />
                        <div>
                          <strong className="block">Conflict Flagged — No Silent Overwrite Permitted</strong>
                          <p className="mt-0.5">{taskDetail.assignment.conflict_summary}</p>
                        </div>
                      </div>
                    )}

                    {/* Contributor Input Form */}
                    <div className="pt-2 border-t border-slate-100 space-y-3 text-xs">
                      <div className="font-bold text-slate-900">Your Attributable Contribution Input</div>
                      <div className="grid gap-3 sm:grid-cols-3">
                        <div>
                          <label className="block font-semibold text-slate-700 mb-1">Maturity / Selection</label>
                          <select value={selectedChoice} onChange={(e) => setSelectedChoice(e.target.value)} className="w-full rounded border border-slate-300 px-2.5 py-2">
                            <option value="">Select response…</option>
                            <option value="opt_0">Level 0: Absent / Non-existent</option>
                            <option value="opt_1">Level 1: Ad-hoc / Initial</option>
                            <option value="opt_2">Level 2: Emerging in parts</option>
                            <option value="opt_3">Level 3: Structured institutional system</option>
                            <option value="opt_4">Level 4: Integrated &amp; verified</option>
                            <option value="opt_5">Level 5: Adaptive benchmark</option>
                          </select>
                        </div>
                        <div>
                          <label className="block font-semibold text-slate-700 mb-1">Verified Numeric Figure (if applicable)</label>
                          <input type="number" step="any" value={numericVal} onChange={(e) => setNumericVal(e.target.value)} placeholder="e.g., 480" className="w-full rounded border border-slate-300 px-2.5 py-2" />
                        </div>
                        <div>
                          <label className="block font-semibold text-slate-700 mb-1">Reporting Period</label>
                          <input value={reportingPeriod} onChange={(e) => setReportingPeriod(e.target.value)} className="w-full rounded border border-slate-300 px-2.5 py-2" />
                        </div>
                      </div>
                      <textarea value={narrativeNotes} onChange={(e) => setNarrativeNotes(e.target.value)} placeholder="Departmental notes, denominator details, or N/A rationale…" rows={3} className="w-full rounded border border-slate-300 p-2.5" />
                      <input value={declarationText} onChange={(e) => setDeclarationText(e.target.value)} className="w-full rounded border border-slate-300 px-2.5 py-2 bg-slate-50" />

                      <div className="flex flex-wrap gap-2">
                        <button disabled={taskDetail.assignment.is_locked} onClick={() => submitContribution("SAVE_DRAFT")} className="rounded-lg border border-slate-300 bg-white px-3 py-2 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40">
                          Save Draft (Autosave)
                        </button>
                        <button disabled={taskDetail.assignment.is_locked} onClick={() => submitContribution("SUBMIT")} className="rounded-lg bg-[#0f4c5c] px-3.5 py-2 font-semibold text-white hover:bg-[#0b3a47] disabled:opacity-40">
                          Submit Contribution &amp; Declare
                        </button>
                        <button disabled={taskDetail.assignment.is_locked} onClick={() => submitContribution("DECLARE_NOT_AVAILABLE")} className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 font-semibold text-amber-900 disabled:opacity-40">
                          Declare Not Available (0 Evidence Weight)
                        </button>
                        <button disabled={taskDetail.assignment.is_locked} onClick={() => submitContribution("DECLARE_NO_FORMAL_DOCUMENT")} className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 font-semibold text-slate-700 disabled:opacity-40">
                          Declare No Formal Document
                        </button>
                        <button disabled={taskDetail.assignment.is_locked} onClick={() => submitContribution("REQUEST_NA")} className="rounded-lg border border-slate-300 bg-white px-3 py-2 font-semibold text-slate-600 disabled:opacity-40">
                          Request N/A
                        </button>
                      </div>
                    </div>
                  </section>

                  {/* Evidence Upload & Reuse Panel (SHR-08) */}
                  <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4 text-xs">
                    <h3 className="font-serif text-base font-semibold text-slate-900 flex items-center gap-2">
                      <FileUp className="size-4 text-[#0f4c5c]" /> Supporting Documentary Evidence ({taskDetail.evidenceLinks.length})
                    </h3>
                    <form onSubmit={(e) => handleEvidenceUpload(e)} className="grid gap-2.5 sm:grid-cols-2 bg-slate-50 p-3.5 rounded-lg border border-slate-200">
                      <input type="file" onChange={(e) => setEvFile(e.target.files?.[0] || null)} className="text-xs" />
                      <input placeholder="Document Title" value={evTitle} onChange={(e) => setEvTitle(e.target.value)} className="rounded border border-slate-300 px-2.5 py-1.5" />
                      <input placeholder="Source Origin / Office" value={evSourceOrigin} onChange={(e) => setEvSourceOrigin(e.target.value)} className="rounded border border-slate-300 px-2.5 py-1.5" />
                      <div className="flex gap-2">
                        <input placeholder="Period Covered" value={evPeriod} onChange={(e) => setEvPeriod(e.target.value)} className="flex-1 rounded border border-slate-300 px-2.5 py-1.5" />
                        <button type="submit" disabled={!evFile || taskDetail.assignment.is_locked} className="rounded bg-[#0f4c5c] px-3 py-1.5 font-semibold text-white disabled:opacity-40">
                          Upload &amp; Link
                        </button>
                      </div>
                    </form>

                    {taskDetail.evidenceLinks.map((ev: any) => (
                      <div key={ev.id} className="flex items-center justify-between border-b border-slate-100 pb-2">
                        <div>
                          <strong className="text-slate-900">{ev.title}</strong> ({ev.file_name})
                          <div className="text-[11px] text-slate-500">Uploaded by {ev.uploader_name} · Source: {ev.source_origin} · Period: {ev.period_covered}</div>
                        </div>
                        <span className="rounded bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">{ev.reuse_basis}</span>
                      </div>
                    ))}
                  </section>

                  {/* Clarifications Thread (SHR-09) */}
                  {taskDetail.clarifications?.length > 0 && (
                    <section className="rounded-xl border border-amber-200 bg-white p-6 space-y-3 text-xs">
                      <h3 className="font-serif text-base font-semibold text-slate-900 flex items-center gap-2"><MessageSquare className="size-4 text-amber-600" /> Clarification History</h3>
                      {taskDetail.clarifications.map((cl: any) => (
                        <div key={cl.id} className="rounded-lg border border-slate-200 p-3 space-y-2">
                          <div className="flex justify-between font-semibold">
                            <span>{cl.clarification_type} · {cl.status}</span>
                            <span className="text-[11px] text-slate-400">{new Date(cl.created_at).toLocaleString()}</span>
                          </div>
                          <p className="text-slate-800">{cl.query_text}</p>
                          {cl.response_text && <p className="bg-slate-50 p-2 rounded text-slate-700"><strong>Response:</strong> {cl.response_text}</p>}
                          {["OPEN", "RESPONDED"].includes(cl.status) && !taskDetail.assignment.is_locked && (
                            <button
                              onClick={async () => {
                                const ans = window.prompt("Enter clarification response:");
                                if (!ans) return;
                                await miraApi.workspaceRespondClarification(cl.id, ans, taskDetail.permissions.isOwnerOrConsolidator);
                                loadTask(selectedTaskId!);
                              }}
                              className="inline-flex items-center gap-1 rounded border border-slate-300 px-2.5 py-1 font-semibold hover:bg-slate-50"
                            >
                              <Send className="size-3" /> Respond to Clarification
                            </button>
                          )}
                        </div>
                      ))}
                    </section>
                  )}

                  {/* Primary Response Owner Consolidation Panel (SHR-05, SHR-09, SHR-10) */}
                  {(taskDetail.permissions.isOwnerOrConsolidator || taskDetail.permissions.isInstAdmin) && (
                    <section className="rounded-xl border-2 border-[#0f4c5c]/30 bg-white p-6 space-y-4 text-xs">
                      <h3 className="font-serif text-base font-semibold text-slate-900 flex items-center gap-2">
                        <CheckCircle2 className="size-4 text-[#0f4c5c]" /> Primary Response Owner Consolidation
                      </h3>

                      {taskDetail.allLatestContributions?.length > 0 && (
                        <div className="space-y-2">
                          <div className="font-semibold text-slate-700">Attributable Contributor Inputs Side-by-Side:</div>
                          {taskDetail.allLatestContributions.map((c: any) => (
                            <div key={c.id} className="rounded border border-slate-200 bg-slate-50 p-2.5 flex justify-between gap-2">
                              <div>
                                <strong>{c.contributor_name}</strong> ({c.response_part}) — v{c.version} · {c.response_state}
                                <div className="text-[11px] text-slate-600">{JSON.stringify(c.structured_values_json)} {c.notes ? `· "${c.notes}"` : ""}</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="grid gap-3 sm:grid-cols-2">
                        <select value={consChoice} onChange={(e) => setConsChoice(e.target.value)} className="rounded border border-slate-300 px-2.5 py-2">
                          <option value="">Consolidated Final Option…</option>
                          <option value="opt_0">Level 0: Absent</option>
                          <option value="opt_1">Level 1: Initial</option>
                          <option value="opt_2">Level 2: Emerging</option>
                          <option value="opt_3">Level 3: Structured</option>
                          <option value="opt_4">Level 4: Integrated</option>
                          <option value="opt_5">Level 5: Adaptive</option>
                        </select>
                        <input type="number" step="any" placeholder="Consolidated Final Number" value={consNumeric} onChange={(e) => setConsNumeric(e.target.value)} className="rounded border border-slate-300 px-2.5 py-2" />
                      </div>
                      <input placeholder="Coordination notes" value={consNotes} onChange={(e) => setConsNotes(e.target.value)} className="w-full rounded border border-slate-300 px-2.5 py-2" />
                      {taskDetail.assignment.conflict_flag && (
                        <input placeholder="Mandatory conflict reconciliation notes explaining resolution…" value={conflictResolutionNotes} onChange={(e) => setConflictResolutionNotes(e.target.value)} className="w-full rounded border border-rose-300 bg-rose-50 px-2.5 py-2" />
                      )}
                      <input value={consDecl} onChange={(e) => setConsDecl(e.target.value)} className="w-full rounded border border-slate-300 px-2.5 py-2 bg-slate-50" />
                      <button
                        disabled={taskDetail.assignment.is_locked}
                        onClick={handleConsolidate}
                        className="rounded-lg bg-slate-900 px-4 py-2 font-semibold text-white hover:bg-slate-800 disabled:opacity-40"
                      >
                        Submit Consolidated Institutional Response
                      </button>
                    </section>
                  )}
                </>
              ) : (
                <div className="rounded-xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
                  Select an assigned question on the left to begin contributing or consolidating.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      <div className="mt-8 border-t border-slate-200 pt-6">
        <WorkspaceThreeLevelHub />
      </div>
    </MiraShell>
  );
}
