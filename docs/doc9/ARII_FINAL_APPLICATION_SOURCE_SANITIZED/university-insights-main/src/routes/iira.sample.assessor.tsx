import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ShieldCheck,
  CheckCircle2,
  FileText,
  Layers,
  BarChart3,
  Sliders,
  Check,
  Search,
  Filter,
  Lock,
  ArrowRight,
  ExternalLink,
  Award,
} from "lucide-react";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/iira/sample/assessor")({
  component: IiraSampleAssessorView,
});

const dimensionsList = [
  { code: "D01", name: "Industry Intelligence & Foresight", score: 78.5, count: 5 },
  { code: "D02", name: "Strategic Partnerships & Governance", score: 74.2, count: 5 },
  { code: "D03", name: "Curriculum Co-Design & Alignment", score: 81.0, count: 5 },
  { code: "D04", name: "Industry-Integrated Education", score: 72.8, count: 5 },
  { code: "D05", name: "Work-Integrated Learning & Student Exposure", score: 75.4, count: 5 },
  { code: "D06", name: "Faculty–Industry Integration", score: 77.0, count: 5 },
  { code: "D07", name: "Research, Knowledge & Technology Exchange", score: 69.5, count: 5 },
  { code: "D08", name: "Industry-Funded Innovation & Venture Collaboration", score: 80.2, count: 5 },
  { code: "D09", name: "Industry Outcomes & Strategic Value", score: 73.6, count: 5 },
  { code: "D10", name: "Institutional Adaptation & Continuous Renewal", score: 76.1, count: 5 },
  { code: "D11", name: "International & Future Industry Positioning", score: 75.8, count: 5 },
];

const sampleEvidence = [
  {
    id: "EP-01",
    title: "Institutional Strategic Foresight & Labor Intelligence Feeds",
    dim: "D01",
    metric: "M01",
    level: "E3",
    status: "VERIFIED",
    hash: "sha256:7f83b165...9069",
  },
  {
    id: "EP-02",
    title: "Codified IP Commercialization & Bilateral Partnership Guidelines",
    dim: "D02",
    metric: "M02",
    level: "E4",
    status: "VERIFIED",
    hash: "sha256:4a5b28d0...7500",
  },
  {
    id: "EP-03",
    title: "Curriculum Co-Design Advisory Minutes across 14 Faculties",
    dim: "D03",
    metric: "M01",
    level: "E3",
    status: "CORROBORATED",
    hash: "sha256:1a82f9b8...7a8b",
  },
  {
    id: "EP-04",
    title: "3-Way WIL Placement Agreements & Institution Insurance Pacts",
    dim: "D05",
    metric: "M01",
    level: "E3",
    status: "VERIFIED",
    hash: "sha256:3c9d12a1...4412",
  },
  {
    id: "EP-05",
    title: "Professor-of-Practice Appointments & Faculty Sabbatical Registry",
    dim: "D06",
    metric: "M01",
    level: "E4",
    status: "VERIFIED",
    hash: "sha256:88bc45d2...1109",
  },
  {
    id: "EP-06",
    title: "Joint Industry Applied Research Cluster Agreements & Patents",
    dim: "D07",
    metric: "M01",
    level: "E3",
    status: "CORROBORATED",
    hash: "sha256:91ef44a8...2381",
  },
  {
    id: "EP-07",
    title: "Technology Incubator & Student Enterprise Prototyping Logs",
    dim: "D08",
    metric: "M01",
    level: "E3",
    status: "VERIFIED",
    hash: "sha256:55aa12cc...8890",
  },
  {
    id: "EP-08",
    title: "Corroborated 6-Month Graduate Employment & Tax Registries",
    dim: "D09",
    metric: "M01",
    level: "E4",
    status: "VERIFIED",
    hash: "sha256:66dd99fa...1203",
  },
];

function IiraSampleAssessorView() {
  const [activeTab, setActiveTab] = useState<
    "overview" | "scoring" | "evidence" | "runs" | "context"
  >("overview");
  const [selectedDim, setSelectedDim] = useState<string>("D01");

  return (
    <div className="max-w-5xl mx-auto px-6 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded bg-teal/10 text-teal text-[11px] font-bold uppercase tracking-wider">
              IIRA Assessor Workspace
            </span>
            <span className="px-2 py-0.5 rounded bg-blue-500/10 text-blue-500 text-[10px] font-semibold">
              Adjudicator Role · Dr. Aris Thorne (Lead Senior Assessor)
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-foreground mt-2">
            Evaluator Adjudication & Scoring Protocol
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            Auditing <strong>Metropolitan Apex Institution</strong> · Baseline Assessment Run · Certified 2026
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-bold flex items-center gap-1.5">
            <CheckCircle2 className="size-3.5" /> Adjudication: COMPLETE
          </span>
        </div>
      </div>

      {/* Workspace Tabs */}
      <div className="flex border-b border-border overflow-x-auto gap-2">
        {[
          { id: "overview", label: "Executive Summary & Gates" },
          { id: "scoring", label: "Dimension Scoring Breakdown" },
          { id: "evidence", label: "Evidence Corroboration (25 Packs)" },
          { id: "context", label: "Context Calibration" },
          { id: "runs", label: "Historical Score Runs" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={cn(
              "px-4 py-2 text-xs font-semibold whitespace-nowrap transition-colors border-b-2 -mb-px",
              activeTab === tab.id
                ? "border-teal text-teal font-bold"
                : "border-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab 1: Overview */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-card border border-border space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">
                Certified Adjudication Summary
              </h3>
              <span className="text-xs font-mono text-teal">Score: 75.80 / 100</span>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Institutional governance is mature with approved bilateral partnership frameworks and
              codified IP commercialization guidelines. Strengths are concentrated in Curriculum
              Co-Design (D03: 81.0%) and Industry Intelligence (D01: 78.5%). Priority remedial actions
              are focused on Work-Integrated Learning (D04: 72.8%) and Research Commercialization
              (D07: 69.5%).
            </p>
          </div>

          {/* 9 Release Gates */}
          <div className="p-6 rounded-2xl bg-card border border-border space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">
                Release Decision Gates (G01–G09)
              </h3>
              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                ALL 9 GATES PASSED
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
              {[
                { code: "G01", name: "Scope Completeness", desc: "11 Dimensions assessed" },
                { code: "G02", name: "Evidence Density", desc: "25 packs corroborated" },
                { code: "G03", name: "Context Applicability", desc: "Calibrated to scale" },
                { code: "G04", name: "Outcome Denominators", desc: "Census verified" },
                { code: "G05", name: "Material Discrepancies", desc: "Zero holds active" },
                { code: "G06", name: "Anti-Gaming Pattern Scan", desc: "No gaming flags" },
                { code: "G07", name: "Assessor Overrides Audit", desc: "All overrides justified" },
                { code: "G08", name: "Score Reproducibility", desc: "100% bit-for-bit matched" },
                { code: "G09", name: "Governance Ratification", desc: "Advisory Council ratified" },
              ].map((g) => (
                <div key={g.code} className="p-3 rounded-xl bg-muted/30 border border-border/50 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-teal">{g.code}</span>
                    <span className="px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-600 font-bold text-[9px]">
                      PASS
                    </span>
                  </div>
                  <p className="font-semibold text-foreground mt-1 truncate">{g.name}</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">{g.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Scoring */}
      {activeTab === "scoring" && (
        <div className="space-y-6">
          {/* Dimension selector pills */}
          <div className="flex flex-wrap gap-1.5">
            {dimensionsList.map((d) => (
              <button
                key={d.code}
                onClick={() => setSelectedDim(d.code)}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-xs font-medium transition-colors",
                  selectedDim === d.code
                    ? "bg-teal text-white font-bold"
                    : "bg-muted/40 text-muted-foreground hover:text-foreground",
                )}
              >
                {d.code} · {d.score.toFixed(1)}%
              </button>
            ))}
          </div>

          {/* Selected dimension metrics table */}
          <div className="p-6 rounded-2xl bg-card border border-border space-y-4">
            <div>
              <span className="text-xs font-mono font-bold text-teal">{selectedDim}</span>
              <h3 className="text-sm font-bold text-foreground">
                {dimensionsList.find((d) => d.code === selectedDim)?.name}
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                Composite Score: {dimensionsList.find((d) => d.code === selectedDim)?.score}% · 5
                Evaluated Metrics
              </p>
            </div>

            <div className="space-y-2 pt-2">
              {[
                { code: "M01", name: "Landscape Awareness & Demand Intelligence", score: 82, mat: 4, impl: 84, e: "E3" },
                { code: "M02", name: "Sector & Technology Horizon Tracking", score: 79, mat: 4, impl: 80, e: "E3" },
                { code: "M03", name: "Executive Corporate Advisory Cadence", score: 85, mat: 4, impl: 88, e: "E4" },
                { code: "M04", name: "Curriculum Alignment & Fast-Track Response", score: 71, mat: 3, impl: 73, e: "E3" },
                { code: "M05", name: "Longitudinal Employer Feedback Integration", score: 76, mat: 4, impl: 78, e: "E3" },
              ].map((m) => (
                <div
                  key={m.code}
                  className="p-3.5 rounded-xl bg-muted/20 border border-border/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <span className="font-mono font-bold text-teal">
                      {selectedDim}-{m.code}
                    </span>
                    <span className="font-semibold text-foreground ml-2">{m.name}</span>
                  </div>

                  <div className="flex items-center gap-4 text-right">
                    <div>
                      <span className="font-bold text-foreground">{m.score}%</span>
                      <span className="text-[10px] text-muted-foreground block">
                        Impl: {m.impl}%
                      </span>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-card border border-border text-[10px] font-mono">
                      Level {m.mat}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-teal/10 text-teal text-[10px] font-bold">
                      {m.e}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Evidence */}
      {activeTab === "evidence" && (
        <div className="space-y-4">
          <div className="p-6 rounded-2xl bg-card border border-border space-y-4">
            <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">
              25 Canonical Evidence Packs Corroboration Log
            </h3>
            <p className="text-xs text-muted-foreground">
              Cryptographically verified institutional policies, corporate partnership charters, and
              placement records:
            </p>

            <div className="space-y-3 pt-2">
              {sampleEvidence.map((ev) => (
                <div
                  key={ev.id}
                  className="p-4 rounded-xl bg-muted/20 border border-border/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-teal">{ev.id}</span>
                      <span className="font-semibold text-foreground">{ev.title}</span>
                    </div>
                    <p className="text-[10px] font-mono text-muted-foreground">
                      Linked: {ev.dim}-{ev.metric} · Cryptographic Hash: {ev.hash}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="px-2 py-0.5 rounded bg-card border border-border text-[10px] font-mono">
                      {ev.level}
                    </span>
                    <span
                      className={cn(
                        "px-2 py-0.5 rounded text-[10px] font-bold uppercase",
                        ev.status === "VERIFIED"
                          ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                          : "bg-teal/10 text-teal",
                      )}
                    >
                      {ev.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Context */}
      {activeTab === "context" && (
        <div className="p-6 rounded-2xl bg-card border border-border space-y-4">
          <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">
            Context Calibration & Required Maturity Architecture
          </h3>
          <p className="text-xs text-muted-foreground">
            Required maturity is context-derived based on institutional mandate, student body scale,
            and professional licensing exposure. It does not alter raw capability scores.
          </p>

          <div className="grid sm:grid-cols-3 gap-4 pt-2">
            <div className="p-4 rounded-xl bg-muted/40 border border-border/60">
              <p className="text-[10px] font-bold text-muted-foreground uppercase">Mandate Weight</p>
              <p className="text-sm font-bold text-foreground mt-0.5">High Corporate Engagement</p>
              <p className="text-xs text-muted-foreground mt-1">
                14 accredited faculties requiring industry licensing.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-muted/40 border border-border/60">
              <p className="text-[10px] font-bold text-muted-foreground uppercase">Disciplinary Exposure</p>
              <p className="text-sm font-bold text-foreground mt-0.5">Advanced STEM & Health</p>
              <p className="text-xs text-muted-foreground mt-1">
                Demands Level 4 required maturity in WIL & Outcomes.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-muted/40 border border-border/60">
              <p className="text-[10px] font-bold text-muted-foreground uppercase">Anti-Gaming Threshold</p>
              <p className="text-sm font-bold text-teal mt-0.5">Strict E3/E4 Gating</p>
              <p className="text-xs text-muted-foreground mt-1">
                All Level 4+ claims corroborated with audit hashes.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Tab 5: Runs */}
      {activeTab === "runs" && (
        <div className="p-6 rounded-2xl bg-card border border-border space-y-4">
          <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">
            Deterministic Reproducibility History
          </h3>
          <div className="p-4 rounded-xl bg-muted/20 border border-border/50 flex items-center justify-between text-xs">
            <div>
              <span className="font-bold text-foreground">Score Run #1 (Certified Baseline)</span>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                Executed: 2026-09-18 · Methodology: IIRA v3.0
              </p>
            </div>
            <div className="text-right">
              <span className="text-sm font-bold text-teal">75.80 / 100</span>
              <span className="block text-[10px] text-emerald-600 font-semibold">
                100% REPRODUCIBLE
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
