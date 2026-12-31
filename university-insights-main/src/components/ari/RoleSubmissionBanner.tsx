import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { AlertTriangle, ArrowLeft, CheckCircle2, Clock, Send } from "lucide-react";
import { getMiraSession, miraApi } from "@/api/mira";
import { useQueryClient } from "@tanstack/react-query";
import { invalidateAssessmentSlices } from "@/api/hooks";

interface RoleSubmissionBannerProps {
  engine: "ARII" | "ECRI" | "IIRA";
  moduleCode: string;
  assessmentId?: string | undefined;
}

/**
 * Unobtrusive governance banner rendered inside existing engine assessment runners ONLY
 * for Institute-created Role-Based Users (ROLE_OWNER / CONTRIBUTOR).
 * Renders nothing for INSTITUTION_ADMIN, SUPER_ADMIN, or ASSESSOR so existing engine UIs remain untouched.
 */
export function RoleSubmissionBanner({ engine, moduleCode, assessmentId }: RoleSubmissionBannerProps) {
  const qc = useQueryClient();
  const [role, setRole] = useState<string>("");
  const [modInfo, setModInfo] = useState<any>(null);
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const checkRole = () => {
    const ms = getMiraSession();
    if (ms?.user?.role) return String(ms.user.role).toLowerCase();
    try {
      const k = `${engine.toLowerCase()}.session`;
      const raw = window.localStorage.getItem(k) || window.localStorage.getItem("arii.session");
      if (raw) return String(JSON.parse(raw)?.user?.role || "").toLowerCase();
    } catch {}
    return "";
  };

  const loadModuleStatus = async () => {
    const r = checkRole();
    setRole(r);
    if (!["role_owner", "contributor"].includes(r)) return;
    try {
      const ov = await miraApi.workspaceThreeLevelOverview();
      const found = (ov.assignedModules || []).find(
        (m: any) =>
          String(m.engineCode).toUpperCase() === engine.toUpperCase() &&
          String(m.moduleCode).toUpperCase() === moduleCode.toUpperCase(),
      );
      setModInfo(found || { engineCode: engine, moduleCode, submissionStatus: "DRAFT" });
    } catch {
      // Keep quiet on non-role sessions
    }
  };

  useEffect(() => {
    loadModuleStatus();
  }, [engine, moduleCode]);

  if (!["role_owner", "contributor"].includes(role)) {
    return null;
  }

  const status = String(modInfo?.submissionStatus || "NOT_STARTED").toUpperCase();
  const isLockedPending = ["SUBMITTED", "UNDER_REVIEW", "RESUBMITTED"].includes(status);
  const needsCorrection = ["CHANGES_REQUESTED", "REJECTED"].includes(status);
  const isApproved = status === "APPROVED";

  const handleSubmitForApproval = async () => {
    setErr(null);
    setMsg(null);
    setSubmitting(true);
    try {
      const res = await miraApi.workspaceSubmitForApproval({
        ...(modInfo?.submissionId ? { submissionId: modInfo.submissionId } : {}),
        engineCode: engine,
        moduleCode,
      });
      setMsg(`Submitted ${engine} ${moduleCode} (v${res.submission.version}) to your Institute for approval.`);
      if (assessmentId) {
        await invalidateAssessmentSlices(qc, assessmentId).catch(() => {});
      }
      await loadModuleStatus();
    } catch (e: any) {
      setErr(e?.message || "Save at least one answer before submitting for approval.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mb-6 rounded-xl border border-[#0f4c5c]/25 bg-[#f8fbfc] px-5 py-3.5 text-xs shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/mira/workspace"
            className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="size-3.5" /> My Role Dashboard
          </Link>
          <span className="font-mono font-bold text-[#0f4c5c]">
            Assigned Module: {engine} · {moduleCode}
          </span>
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-semibold ${
              isApproved
                ? "bg-emerald-100 text-emerald-900"
                : needsCorrection
                  ? "bg-rose-100 text-rose-900"
                  : isLockedPending
                    ? "bg-amber-100 text-amber-900"
                    : "bg-slate-200 text-slate-800"
            }`}
          >
            {isApproved ? (
              <CheckCircle2 className="size-3" />
            ) : needsCorrection ? (
              <AlertTriangle className="size-3" />
            ) : (
              <Clock className="size-3" />
            )}
            {status}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {!isLockedPending && !isApproved && (
            <button
              type="button"
              disabled={submitting}
              onClick={handleSubmitForApproval}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0f4c5c] px-3.5 py-1.5 font-semibold text-white hover:bg-[#0b3a47] disabled:opacity-60"
            >
              <Send className="size-3.5" />
              {submitting
                ? "Submitting…"
                : needsCorrection
                  ? "Resubmit Corrected Information"
                  : "SUBMIT FOR APPROVAL"}
            </button>
          )}
        </div>
      </div>

      {needsCorrection && modInfo?.latestRemarks && (
        <div className="mt-2.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-rose-900">
          <strong>Institute Review Remarks:</strong> {modInfo.latestRemarks}
        </div>
      )}
      {isLockedPending && (
        <p className="mt-2 text-[11px] text-amber-800">
          This submission is currently awaiting Institute review and cannot be edited unless corrections are requested.
        </p>
      )}
      {msg && (
        <div className="mt-2.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 font-medium text-emerald-900">
          {msg}
        </div>
      )}
      {err && (
        <div className="mt-2.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 font-medium text-rose-900">
          {err}
        </div>
      )}
    </div>
  );
}
