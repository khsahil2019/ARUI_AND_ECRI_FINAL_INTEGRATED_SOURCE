import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { AlertTriangle, ArrowRight, CheckCircle2, RefreshCw } from "lucide-react";
import { PageContainer, PagePending } from "@/components/ari/workspace-shell";
import { PageHeader } from "@/components/ari/page-header";
import { Panel, PanelHeader } from "@/components/ari/panel";
import { StatusBadge } from "@/components/ari/status-badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/iira/intelligence")({
  pendingComponent: () => <PagePending />,
  head: () => ({
    meta: [
      { title: "IIRA Strategic Intelligence — Diagnostics & 5-Axis Analysis" },
      {
        name: "description",
        content:
          "Diagnostic rules DR01–DR10, 5-axis institutional friction analysis, and tripartite readiness scores.",
      },
    ],
  }),
  component: IiraIntelligencePage,
});

const defaultDiagnostics = [
  {
    ruleId: "DR01",
    title: "Active Partnership Deficit (Vanity Ecosystem)",
    severity: "HIGH",
    triggered: false,
    description: "Total declared partnerships exceeds active engaged partners by more than 3x.",
  },
  {
    ruleId: "DR02",
    title: "Uncorroborated Co-Design Claims",
    severity: "CRITICAL",
    triggered: false,
    description:
      "Curriculum co-design claimed at M3+ without mapped employer advisory board minutes (EP06).",
  },
  {
    ruleId: "DR03",
    title: "WIL Governance & Supervision Deficit",
    severity: "HIGH",
    triggered: true,
    description:
      "Student internship volume is high, but workplace mentor evaluations (EP08) are missing.",
  },
  {
    ruleId: "DR04",
    title: "Academic Incentive Misalignment",
    severity: "MEDIUM",
    triggered: false,
    description:
      "Faculty industry immersion claimed without formal weighting in annual promotion metrics (EP11).",
  },
  {
    ruleId: "DR05",
    title: "Joint R&D Contract Ambiguity",
    severity: "CRITICAL",
    triggered: false,
    description: "Joint research projects active without pre-agreed IP allocation terms (EP14).",
  },
  {
    ruleId: "DR06",
    title: "Innovation Pipeline Without Commercialization",
    severity: "MEDIUM",
    triggered: true,
    description:
      "Spin-outs/patents declared, but royalty distribution or industry licensing revenue is unrecorded.",
  },
  {
    ruleId: "DR07",
    title: "IP Licensing Friction & Cycle Latency",
    severity: "HIGH",
    triggered: false,
    description:
      "Institutional TTO cycle time for corporate sponsored research agreements exceeds 120 days.",
  },
  {
    ruleId: "DR08",
    title: "Feedback Loop Latency (Slow Adaptation)",
    severity: "HIGH",
    triggered: false,
    description:
      "Curricular update frequency is slower than 36 months in fast-moving STEM disciplines.",
  },
  {
    ruleId: "DR09",
    title: "Single-Employer Placement Vulnerability",
    severity: "HIGH",
    triggered: false,
    description:
      "More than 40% of all student internship placements are concentrated in a single corporate partner.",
  },
  {
    ruleId: "DR10",
    title: "International Partnership Inactivity",
    severity: "LOW",
    triggered: false,
    description:
      "Global industry partnerships recorded on paper with zero reciprocal student or researcher mobility in 24 months.",
  },
];

const fiveAxes = [
  {
    axis: "Axis 1",
    name: "Strategic Intent vs. Operational Reality",
    score: 76,
    status: "Healthy Alignment",
    note: "Strategic industry priorities are largely reflected in budget allocations and leadership focus.",
  },
  {
    axis: "Axis 2",
    name: "Ecosystem Breadth vs. Relationship Depth",
    score: 58,
    status: "Moderate Vulnerability",
    note: "Breadth of partnerships is broad; deeper recurring research and talent contracts are concentrated.",
  },
  {
    axis: "Axis 3",
    name: "Faculty Incentive & Practice Renewal",
    score: 62,
    status: "Action Required",
    note: "Faculty engagement is voluntary; promotion guidelines need formal industry achievement weighting.",
  },
  {
    axis: "Axis 4",
    name: "Research Translation & Commercialisation",
    score: 71,
    status: "Established",
    note: "Active patenting and translational grants; spin-out capital access requires enhancement.",
  },
  {
    axis: "Axis 5",
    name: "Continuous Adaptation Latency",
    score: 80,
    status: "Exemplary",
    note: "Rapid feedback from industry advisory panels into module specifications and micro-credentials.",
  },
];

function IiraIntelligencePage() {
  const ctx = Route.useRouteContext();
  const assessmentId = (ctx as any)?.assessmentId;
  const [diagnostics, setDiagnostics] = useState(defaultDiagnostics);
  const [evaluating, setEvaluating] = useState(false);

  const runEvaluation = async () => {
    setEvaluating(true);
    try {
      const token = (() => {
        try {
          return JSON.parse(localStorage.getItem("iira.session") || "{}").token;
        } catch {
          return undefined;
        }
      })();
      if (assessmentId) {
        const res = await fetch(
          `${window.location.origin}/api/v1/iira/assessments/${encodeURIComponent(assessmentId)}/diagnostics`,
          {
            headers: {
              ...(token ? { Authorization: `Bearer ${token}` } : {}),
              "x-engine": "iira",
            },
          },
        );
        if (res.ok) {
          const data = await res.json();
          if (data.diagnosticResults && data.diagnosticResults.length > 0) {
            setDiagnostics(data.diagnosticResults);
          }
        }
      }
    } catch (err) {
      console.error("Diagnostic error:", err);
    } finally {
      setEvaluating(false);
    }
  };

  return (
    <PageContainer width="wide">
      <PageHeader
        eyebrow="IIRA Intelligence · Diagnostic Engine"
        title="Institutional Diagnostic Readout & 5-Axis Analysis"
        lede="Automated institutional risk sensing across the 10 Diagnostic Rules (DR01–DR10) and the 5 Institutional Transformation Axes. Flags identify structural bottlenecks before final release."
        meta={
          <div className="flex items-center gap-2">
            <StatusBadge tone="indigo">10 Diagnostic Rules</StatusBadge>
            <StatusBadge tone="teal">5 Strategic Axes</StatusBadge>
          </div>
        }
        actions={
          <Button
            onClick={runEvaluation}
            disabled={evaluating}
            className="bg-indigo-700 hover:bg-indigo-800 text-white"
          >
            <RefreshCw className={cn("mr-1.5 size-4", evaluating && "animate-spin")} />
            {evaluating ? "Evaluating Rules…" : "Re-evaluate Diagnostics"}
          </Button>
        }
      />

      {/* Tripartite Score Summary Cards */}
      <div className="mt-8 grid gap-4 md:grid-cols-4">
        <Panel className="p-5">
          <span className="text-xs font-semibold text-muted-foreground uppercase">
            Overall Readiness Index
          </span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-serif font-bold text-foreground">73.8</span>
            <span className="text-xs text-muted-foreground">/ 100</span>
          </div>
          <span className="mt-1 block text-xs font-semibold text-indigo-600 dark:text-indigo-400">
            M2+ · Established Maturity
          </span>
        </Panel>

        <Panel className="p-5">
          <span className="text-xs font-semibold text-muted-foreground uppercase">
            Mechanism (45% Weight)
          </span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-serif font-bold text-foreground">78.0</span>
            <span className="text-xs text-muted-foreground">/ 100</span>
          </div>
          <span className="mt-1 block text-xs text-muted-foreground">
            Policies, structures, councils
          </span>
        </Panel>

        <Panel className="p-5">
          <span className="text-xs font-semibold text-muted-foreground uppercase">
            Implementation (30% Weight)
          </span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-serif font-bold text-foreground">72.5</span>
            <span className="text-xs text-muted-foreground">/ 100</span>
          </div>
          <span className="mt-1 block text-xs text-muted-foreground">
            Operations, coverage, delivery
          </span>
        </Panel>

        <Panel className="p-5">
          <span className="text-xs font-semibold text-muted-foreground uppercase">
            Outcome (25% Weight)
          </span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-serif font-bold text-foreground">67.9</span>
            <span className="text-xs text-muted-foreground">/ 100</span>
          </div>
          <span className="mt-1 block text-xs text-muted-foreground">Verified impact & ROI</span>
        </Panel>
      </div>

      {/* 5 Strategic Transformation Axes */}
      <div className="mt-8">
        <Panel className="p-6">
          <PanelHeader
            eyebrow="5 Strategic Axes"
            title="Institutional Tension & Balance Analysis"
          />
          <div className="mt-4 space-y-4">
            {fiveAxes.map((axis) => (
              <div key={axis.axis} className="rounded-xl border border-border p-4 bg-card/60">
                <div className="flex items-center justify-between gap-4 flex-wrap mb-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-indigo-700 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950 px-2 py-0.5 rounded">
                      {axis.axis}
                    </span>
                    <h4 className="font-serif font-bold text-base text-foreground">{axis.name}</h4>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-sm font-bold text-foreground">
                      {axis.score}%
                    </span>
                    <StatusBadge
                      tone={axis.score >= 75 ? "teal" : axis.score >= 65 ? "indigo" : "amber"}
                    >
                      {axis.status}
                    </StatusBadge>
                  </div>
                </div>
                <div className="w-full bg-muted/60 h-2 rounded-full overflow-hidden mb-2">
                  <div
                    className={cn(
                      "h-full rounded-full transition-all",
                      axis.score >= 75
                        ? "bg-teal"
                        : axis.score >= 65
                          ? "bg-indigo-600"
                          : "bg-amber-500",
                    )}
                    style={{ width: `${axis.score}%` }}
                  />
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">{axis.note}</p>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      {/* 10 Diagnostic Rules Evaluation */}
      <div className="mt-8">
        <Panel className="p-6">
          <PanelHeader eyebrow="Diagnostic Audit" title="Automated Rule Evaluations (DR01–DR10)" />
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {diagnostics.map((d) => (
              <div
                key={d.ruleId}
                className={cn(
                  "rounded-xl border p-4 transition-all flex flex-col justify-between",
                  d.triggered
                    ? "border-amber-500/60 bg-amber-50/20 dark:bg-amber-950/20"
                    : "border-border bg-card",
                )}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">
                      {d.ruleId}
                    </span>
                    {d.triggered ? (
                      <span className="inline-flex items-center gap-1 rounded bg-amber-500/10 border border-amber-500/30 px-2 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-400">
                        <AlertTriangle className="size-3" /> FLAGGED
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-400">
                        <CheckCircle2 className="size-3" /> CLEARED
                      </span>
                    )}
                  </div>
                  <h4 className="font-serif font-bold text-sm text-foreground">{d.title}</h4>
                  <p className="mt-1.5 text-xs text-muted-foreground leading-relaxed">
                    {d.description}
                  </p>
                </div>
                <div className="mt-3 pt-2.5 border-t border-border/50 text-[11px] text-muted-foreground flex items-center justify-between">
                  <span>
                    Severity: <strong>{d.severity}</strong>
                  </span>
                  {d.triggered && (
                    <span className="text-amber-700 dark:text-amber-400 font-semibold">
                      Requires 90-Day Remediation
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      {/* Navigation CTA */}
      <div className="mt-8 flex justify-end">
        <Link
          to="/iira/transformation"
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-700 px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-indigo-800 transition-colors"
        >
          <span>View Transformation & Priority Roadmaps</span>
          <ArrowRight className="size-4" />
        </Link>
      </div>
    </PageContainer>
  );
}
