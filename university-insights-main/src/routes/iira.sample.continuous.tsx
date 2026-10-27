import React, { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  TrendingUp,
  History,
  Calendar,
  CheckCircle2,
  Clock,
  ArrowUpRight,
  ArrowRight,
  ShieldCheck,
  Award,
  Layers,
  Sparkles,
  BarChart3,
  Filter,
} from "lucide-react";

export const Route = createFileRoute("/iira/sample/continuous")({
  component: IiraSampleContinuousPage,
});

interface DimensionDelta {
  code: string;
  name: string;
  baseline: number;
  reassessment: number;
  delta: number;
  status: "surpassed" | "on-track" | "in-progress";
  keyAction: string;
}

const DIMENSION_DELTAS: DimensionDelta[] = [
  {
    code: "D01",
    name: "Industry Advisory & Strategy",
    baseline: 78.4,
    reassessment: 82.1,
    delta: +3.7,
    status: "surpassed",
    keyAction: "Institutionalized quarterly industry advisory review with 14 corporate partners.",
  },
  {
    code: "D02",
    name: "Curriculum Industry Alignment",
    baseline: 72.0,
    reassessment: 76.5,
    delta: +4.5,
    status: "surpassed",
    keyAction: "Upgraded 8 academic syllabi to meet emerging AI and automated systems standards.",
  },
  {
    code: "D03",
    name: "Joint R&D & Tech Transfer",
    baseline: 70.1,
    reassessment: 74.3,
    delta: +4.2,
    status: "on-track",
    keyAction: "Established two new sponsored industry laboratories in robotics and green materials.",
  },
  {
    code: "D04",
    name: "Faculty Immersion & Exchange",
    baseline: 65.4,
    reassessment: 71.2,
    delta: +5.8,
    status: "surpassed",
    keyAction: "Rolled out 6-month corporate sabbatical scheme with full faculty stipend protection.",
  },
  {
    code: "D05",
    name: "Co-Innovation Infrastructure",
    baseline: 74.2,
    reassessment: 78.0,
    delta: +3.8,
    status: "on-track",
    keyAction: "Opened Advanced Fabrication Sandbox co-funded by regional industrial consortium.",
  },
  {
    code: "D06",
    name: "Employability & Career Outcomes",
    baseline: 81.0,
    reassessment: 84.5,
    delta: +3.5,
    status: "surpassed",
    keyAction: "Placed 91.2% of cohort across top 50 accredited enterprise hiring partners.",
  },
  {
    code: "D07",
    name: "Entrepreneurship & Incubation",
    baseline: 68.5,
    reassessment: 73.1,
    delta: +4.6,
    status: "surpassed",
    keyAction: "Incubated 14 venture teams with $1.8M in aggregate seed capital raised.",
  },
  {
    code: "D08",
    name: "Governance, IP & Commercialization",
    baseline: 76.0,
    reassessment: 79.4,
    delta: +3.4,
    status: "on-track",
    keyAction: "Standardized fast-track IP licensing agreement reducing filing time by 45%.",
  },
  {
    code: "D09",
    name: "Digital Backbone & Analytics",
    baseline: 73.5,
    reassessment: 77.2,
    delta: +3.7,
    status: "on-track",
    keyAction: "Integrated student outcome tracking across SIS, LMS, and alumni placement APIs.",
  },
  {
    code: "D10",
    name: "Lifelong Learning & Executive Ed",
    baseline: 66.8,
    reassessment: 71.0,
    delta: +4.2,
    status: "on-track",
    keyAction: "Launched 4 micro-credential stacks with corporate upskilling partnerships.",
  },
  {
    code: "D11",
    name: "Global Benchmarking & Standards",
    baseline: 61.7,
    reassessment: 66.5,
    delta: +4.8,
    status: "surpassed",
    keyAction: "Obtained ABET and Washington Accord mutual recognition across engineering tracks.",
  },
];

const COMPLETED_ROADMAP = [
  {
    horizon: "Horizon 1 (0-6 Months)",
    milestones: [
      { id: "M01", title: "Charter Enterprise Advisory Council", status: "Completed", date: "May 2026", impact: "+2.4 D01" },
      { id: "M02", title: "Automate Co-Op Evaluation Submissions", status: "Completed", date: "June 2026", impact: "+1.9 D06" },
      { id: "M03", title: "Audit 25 Evidence Packs with Hash Attestation", status: "Completed", date: "August 2026", impact: "Zero Gaps" },
    ],
  },
  {
    horizon: "Horizon 2 (6-18 Months)",
    milestones: [
      { id: "M04", title: "Scale Corporate Sabbatical Program to 20 Faculty", status: "In Progress", date: "Target Q1 2027", impact: "+3.5 D04" },
      { id: "M05", title: "Launch Multi-Tenant Cloud Co-Lab Sandbox", status: "In Progress", date: "Target Q2 2027", impact: "+2.8 D05" },
      { id: "M06", title: "Establish Joint International Dual-Degree Program", status: "Planned", date: "Target Q4 2027", impact: "+4.0 D11" },
    ],
  },
];

function IiraSampleContinuousPage() {
  const [selectedFilter, setSelectedFilter] = useState<"all" | "surpassed" | "on-track">("all");

  const filteredDeltas = DIMENSION_DELTAS.filter(
    (d) => selectedFilter === "all" || d.status === selectedFilter
  );

  return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-teal">
            <span>Longitudinal Continuity Engine</span>
            <span>•</span>
            <span>Metropolitan Apex University</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground mt-1">
            Reassessment Trajectory & Progress Delta
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Comparative analysis between Baseline Assessment (March 2026) and Reassessment Cycle (September 2026).
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/iira/sample/reports"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-border text-xs font-medium bg-card hover:bg-muted text-foreground transition-colors shadow-sm"
          >
            <History className="size-4 text-teal" />
            View Historical Reports
          </Link>
          <Link
            to="/iira"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-teal text-white text-xs font-medium hover:bg-teal/90 transition-colors shadow-sm"
          >
            Launch Live Assessment
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>

      {/* Continuity KPI Hero Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-xl border border-border bg-card shadow-sm space-y-2">
          <div className="flex items-center justify-between text-xs text-muted-foreground font-medium">
            <span>Baseline Assessment</span>
            <Calendar className="size-4 text-muted-foreground" />
          </div>
          <div className="text-2xl font-bold text-foreground">71.6%</div>
          <p className="text-xs text-muted-foreground">Certified March 31, 2026 · Level 3 Established</p>
        </div>

        <div className="p-5 rounded-xl border border-teal/30 bg-teal/5 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-xs text-teal font-medium">
            <span>Current Reassessment</span>
            <Sparkles className="size-4 text-teal" />
          </div>
          <div className="text-2xl font-bold text-teal">75.8%</div>
          <p className="text-xs text-muted-foreground">Certified Sept 30, 2026 · Level 3 Established (Advancing)</p>
        </div>

        <div className="p-5 rounded-xl border border-emerald-500/30 bg-emerald-500/5 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-xs text-emerald-600 font-medium">
            <span>Net Composite Gain</span>
            <TrendingUp className="size-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold text-emerald-600">+4.2 pts</div>
          <p className="text-xs text-muted-foreground">+5.87% relative improvement across 11 dimensions</p>
        </div>

        <div className="p-5 rounded-xl border border-border bg-card shadow-sm space-y-2">
          <div className="flex items-center justify-between text-xs text-muted-foreground font-medium">
            <span>Release Gate Parity</span>
            <ShieldCheck className="size-4 text-teal" />
          </div>
          <div className="text-2xl font-bold text-foreground">9 of 9 Clear</div>
          <p className="text-xs text-muted-foreground">G01 through G09 fully unlocked with cryptographic proof</p>
        </div>
      </div>

      {/* 11 Dimensions Longitudinal Trajectory */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-foreground">Dimension-by-Dimension Trajectory</h2>
            <p className="text-xs text-muted-foreground">
              Direct mathematical comparison across each canonical 9.09% weighted evaluation domain.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setSelectedFilter("all")}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                selectedFilter === "all"
                  ? "bg-teal text-white"
                  : "bg-muted text-muted-foreground hover:text-foreground"
              }`}
            >
              All Dimensions (11)
            </button>
            <button
              onClick={() => setSelectedFilter("surpassed")}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                selectedFilter === "surpassed"
                  ? "bg-teal text-white"
                  : "bg-muted text-muted-foreground hover:text-foreground"
              }`}
            >
              Accelerated (+4.0%+)
            </button>
            <button
              onClick={() => setSelectedFilter("on-track")}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                selectedFilter === "on-track"
                  ? "bg-teal text-white"
                  : "bg-muted text-muted-foreground hover:text-foreground"
              }`}
            >
              Steady Pace
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-muted/50 border-b border-border text-muted-foreground uppercase font-semibold text-[11px]">
                <tr>
                  <th className="py-3 px-4">Dimension</th>
                  <th className="py-3 px-4">Baseline (Mar 2026)</th>
                  <th className="py-3 px-4">Reassessment (Sep 2026)</th>
                  <th className="py-3 px-4">Variance / Delta</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Primary Transformative Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredDeltas.map((d) => (
                  <tr key={d.code} className="hover:bg-muted/30 transition-colors">
                    <td className="py-3 px-4 font-semibold text-foreground">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-teal text-[11px]">{d.code}</span>
                        <span>{d.name}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-muted-foreground font-mono">{d.baseline.toFixed(1)}%</td>
                    <td className="py-3 px-4 font-bold text-foreground font-mono">{d.reassessment.toFixed(1)}%</td>
                    <td className="py-3 px-4">
                      <span className="inline-flex items-center gap-1 font-bold text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded text-[11px] font-mono">
                        <ArrowUpRight className="size-3" />
                        +{d.delta.toFixed(1)}%
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="capitalize px-2 py-0.5 rounded text-[10px] font-semibold bg-teal/10 text-teal">
                        {d.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-muted-foreground max-w-md">{d.keyAction}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Action Roadmap Progress */}
      <div className="space-y-4">
        <div>
          <h2 className="text-lg font-bold text-foreground">3-Horizon Action Roadmap Execution</h2>
          <p className="text-xs text-muted-foreground">
            Audit of operational milestones executed to date and targets for institutional Level 4 transition.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {COMPLETED_ROADMAP.map((horizon) => (
            <div key={horizon.horizon} className="p-5 rounded-xl border border-border bg-card shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-border">
                <h3 className="font-bold text-foreground text-sm flex items-center gap-2">
                  <Layers className="size-4 text-teal" />
                  {horizon.horizon}
                </h3>
              </div>

              <div className="space-y-3">
                {horizon.milestones.map((m) => (
                  <div key={m.id} className="p-3 rounded-lg bg-muted/40 border border-border/50 flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono font-bold text-teal">{m.id}</span>
                        <span className="text-xs font-semibold text-foreground">{m.title}</span>
                      </div>
                      <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Clock className="size-3" />
                          {m.date}
                        </span>
                        <span>•</span>
                        <span className="text-emerald-600 font-medium">Impact: {m.impact}</span>
                      </div>
                    </div>

                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded shrink-0 ${
                        m.status === "Completed"
                          ? "bg-emerald-500/10 text-emerald-600"
                          : m.status === "In Progress"
                            ? "bg-teal/10 text-teal"
                            : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {m.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Continuity Attestation Callout */}
      <div className="p-6 rounded-xl border border-teal/20 bg-teal/5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
            <Award className="size-4 text-teal" />
            Automated Reassessment Readiness
          </h3>
          <p className="text-xs text-muted-foreground leading-relaxed max-w-2xl">
            IIRA continuous mode supports scheduled multi-cycle assessments. Historical runs are preserved immutably with cryptographic hash provenance, enabling longitudinal benchmarking across semesters and academic accreditation cycles.
          </p>
        </div>

        <Link
          to="/iira/sample/assessor"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-teal text-white text-xs font-semibold hover:bg-teal/90 transition-colors shadow-sm shrink-0"
        >
          Inspect Assessor Calibration
          <ArrowRight className="size-4" />
        </Link>
      </div>
    </div>
  );
}
