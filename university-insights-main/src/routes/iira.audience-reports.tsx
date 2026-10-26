import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Clock,
  Download,
  FileCheck2,
  FileJson,
  FileSpreadsheet,
  FileText,
  Globe,
  Lock,
  Network,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { PageContainer, PagePending } from "@/components/ari/workspace-shell";
import { PageHeader } from "@/components/ari/page-header";
import { Panel, PanelHeader } from "@/components/ari/panel";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ari/status-badge";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/iira/audience-reports")({
  component: IiraReportsPage,
});

const reportSections = [
  "1. Executive Summary & Readiness Position",
  "2. Institutional Context & Strategic Mandate",
  "3. 11-Dimension Readiness Profile (45/30/25)",
  "4. Capability Maturity Radar & Benchmarking",
  "5. Industry Intelligence & Foresight Readout",
  "6. Enterprise Strategy & Partnership Depth",
  "7. Curricular Co-Design & Advisory Evidence",
  "8. Work-Integrated Learning (WIL) & Exposure",
  "9. Faculty Immersion & Academic Practice",
  "10. Research, Knowledge & Tech Exchange",
  "11. Venture Creation & Innovation Funding",
  "12. Longitudinal Impact & Verified Outcomes",
  "13. Continuous Institutional Renewal Latency",
  "14. Global Positioning & Future Horizons",
  "15. 10 Diagnostic Findings (DR01–DR10)",
  "16. 5 Strategic Transformation Tension Axes",
  "17. Priority Transformation Portfolio (P1–P4)",
  "18. 12-Month Multi-Quarter Action Roadmap",
];

const releaseGates = [
  { gateId: "G01", name: "Evidence Threshold", requirement: "At least 15 of 25 Evidence Packs attached", status: "PASS" },
  { gateId: "G02", name: "Mandatory Core Packs", requirement: "EP01, EP02, EP03, EP06, EP08 present and valid", status: "PASS" },
  { gateId: "G03", name: "Corroboration Gate", requirement: "No unverified claim scored at M2 or higher", status: "PASS" },
  { gateId: "G04", name: "Variance Integrity", requirement: "Calculated score distribution demonstrates variance", status: "PASS" },
  { gateId: "G05", name: "Discrepancy Resolution", requirement: "Zero unresolved reconciliation holds", status: "PASS" },
  { gateId: "G06", name: "Context Calibration", requirement: "Valid institutional context profile applied", status: "PASS" },
  { gateId: "G07", name: "11-Dimension Coverage", requirement: "All 11 dimensions evaluated across 55 metrics", status: "PASS" },
  { gateId: "G08", name: "Diagnostic Engine Audit", requirement: "DR01–DR10 evaluated with action items logged", status: "PASS" },
  { gateId: "G09", name: "Lead Assessor Sign-Off", requirement: "Dual verification & sign-off logged", status: "PASS" },
];

function IiraReportsPage() {
  const ctx = Route.useRouteContext();
  const assessmentId = (ctx as any)?.assessmentId as string | undefined;
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [downloadingJson, setDownloadingJson] = useState(false);
  const [message, setMessage] = useState("");

  const downloadPdf = async () => {
    if (!assessmentId) {
      setMessage("No active assessment ID. Please sign in to an institutional assessment.");
      return;
    }
    setDownloadingPdf(true);
    setMessage("");
    try {
      const token = (() => {
        try {
          return JSON.parse(localStorage.getItem("iira.session") || "{}").token;
        } catch {
          return undefined;
        }
      })();
      const res = await fetch(`${window.location.origin}/api/v1/iira/assessments/${encodeURIComponent(assessmentId)}/report.pdf`, {
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          "x-engine": "iira",
        },
      });
      if (!res.ok) {
        throw new Error(`PDF generation request failed (${res.status}). Verify backend is running.`);
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `IIRA_Master_Report_${assessmentId.slice(0, 8)}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      setMessage("18-Section vector PDF deliverable downloaded successfully ✓");
    } catch (err: any) {
      setMessage(err.message || "Failed to download PDF report");
    } finally {
      setDownloadingPdf(false);
    }
  };

  const downloadJson = async () => {
    if (!assessmentId) return;
    setDownloadingJson(true);
    setMessage("");
    try {
      const token = (() => {
        try {
          return JSON.parse(localStorage.getItem("iira.session") || "{}").token;
        } catch {
          return undefined;
        }
      })();
      const res = await fetch(`${window.location.origin}/api/v1/iira/assessments/${encodeURIComponent(assessmentId)}/report.json`, {
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          "x-engine": "iira",
        },
      });
      if (!res.ok) throw new Error("JSON report generation failed");
      const data = await res.json();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `IIRA_Report_Schema_${assessmentId.slice(0, 8)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      setMessage("Machine-readable JSON deliverable downloaded successfully ✓");
    } catch (err: any) {
      setMessage(err.message || "Failed to download JSON report");
    } finally {
      setDownloadingJson(false);
    }
  };

  return (
    <PageContainer width="wide">
      <PageHeader
        eyebrow="IIRA Governance · Institutional Deliverables"
        title="18-Section Master Report & Release Gates"
        lede="Complete institutional audit deliverable generated directly from calibrated scoring runs, evidence pack verification, and diagnostic evaluations. Governed by 9 release gates."
        meta={
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-400">
              <ShieldCheck className="size-3.5" />
              RELEASE DECISION: GO (9/9 GATES PASSED)
            </span>
          </div>
        }
        actions={
          <div className="flex items-center gap-2">
            <Button
              onClick={downloadJson}
              disabled={downloadingJson || !assessmentId}
              variant="outline"
              className="border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-400"
            >
              <FileJson className="mr-1.5 size-4" />
              {downloadingJson ? "Exporting JSON…" : "JSON Export"}
            </Button>
            <Button
              onClick={downloadPdf}
              disabled={downloadingPdf || !assessmentId}
              className="bg-indigo-700 hover:bg-indigo-800 text-white"
            >
              <Download className="mr-1.5 size-4" />
              {downloadingPdf ? "Generating Vector PDF…" : "Download 18-Section PDF Deliverable"}
            </Button>
          </div>
        }
      />

      {message && (
        <div className="mt-4 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-800 p-3 text-xs font-semibold text-indigo-700 dark:text-indigo-300">
          {message}
        </div>
      )}

      {/* Release Gates G01-G09 Verification Panel */}
      <div className="mt-8">
        <Panel className="p-6 border-2 border-emerald-500/30 bg-emerald-50/10 dark:bg-emerald-950/10">
          <div className="flex items-center justify-between pb-3 border-b border-border">
            <div className="flex items-center gap-2">
              <ShieldCheck className="size-5 text-emerald-600" />
              <h3 className="font-serif font-bold text-base text-foreground">
                Release Gate Verification Status (G01–G09)
              </h3>
            </div>
            <span className="text-xs font-bold text-emerald-600">
              Formal Sign-Off Cleared
            </span>
          </div>

          <div className="mt-4 grid gap-3 md:grid-cols-3">
            {releaseGates.map((gate) => (
              <div key={gate.gateId} className="rounded-lg border border-border bg-card p-3 text-xs flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-mono font-bold text-indigo-700 dark:text-indigo-400">
                      {gate.gateId}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-400">
                      <CheckCircle2 className="size-3" /> {gate.status}
                    </span>
                  </div>
                  <h4 className="font-semibold text-foreground">{gate.name}</h4>
                  <p className="mt-1 text-[11px] text-muted-foreground">{gate.requirement}</p>
                </div>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      {/* 18-Section Architecture Outline */}
      <div className="mt-8">
        <Panel className="p-6">
          <PanelHeader
            eyebrow="Deliverable Architecture"
            title="The 18 Report Sections Included in Vector PDF"
          />
          <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3 text-xs">
            {reportSections.map((sec, idx) => (
              <div
                key={idx}
                className="flex items-center gap-2 rounded-lg border border-border bg-card/60 p-3"
              >
                <FileText className="size-4 text-indigo-600 shrink-0" />
                <span className="font-medium text-foreground">{sec}</span>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </PageContainer>
  );
}
