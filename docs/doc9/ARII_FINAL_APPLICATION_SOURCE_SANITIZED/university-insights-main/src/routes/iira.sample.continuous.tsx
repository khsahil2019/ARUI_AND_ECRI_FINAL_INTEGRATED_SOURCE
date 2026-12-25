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
  component: IiraSampleContinuousView,
});

function IiraSampleContinuousView() {
  return (
    <div className="max-w-5xl mx-auto px-6 py-10 space-y-10">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-0.5 rounded bg-teal/10 text-teal text-[11px] font-bold uppercase tracking-wider">
            IIRA Longitudinal Assurance
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-foreground mt-2">
          Continuous Assessment & Transformation Delta
        </h1>
        <p className="text-xs text-muted-foreground">
          IIRA is designed as a continuous institutional operating system, not a one-time static PDF generator.
        </p>
      </div>

      {/* Lifecycle Flow Architecture */}
      <div className="p-8 rounded-2xl bg-card border border-border space-y-6">
        <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">
          The Continuous Evaluation Lifecycle
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 text-center">
          {[
            { step: "1. Baseline", desc: "Initial D01–D11 diagnostic score (71.6)" },
            { step: "2. Action", desc: "90-Day & 12-Month roadmap rollout" },
            { step: "3. Evidence", desc: "Ongoing policy & WIL artifact logging" },
            { step: "4. Reassessment", desc: "Annual calibration & score rerun" },
            { step: "5. Transformation Delta", desc: "Year-over-year capability gains" },
            { step: "6. Next Cycle", desc: "Institutional recalibration" },
          ].map((item, idx) => (
            <div key={idx} className="p-3 rounded-xl bg-muted/40 border border-border/60">
              <span className="text-xs font-bold text-teal">{item.step}</span>
              <p className="text-[10px] text-muted-foreground mt-1 leading-tight">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Longitudinal Trajectory Simulator & Reassessment Delta */}
      <div className="p-8 rounded-2xl bg-card border border-border space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <span className="px-2.5 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold uppercase tracking-wider">
              LONGITUDINAL PROGRESSION
            </span>
            <h3 className="text-lg font-bold text-foreground mt-1">
              Metropolitan Apex Institution · Annual Reassessment
            </h3>
          </div>
          <div className="text-right">
            <span className="text-[10px] font-bold text-muted-foreground uppercase block">
              Transformation Delta
            </span>
            <span className="text-2xl font-serif font-bold text-emerald-600 dark:text-emerald-400">
              +4.2 Points
            </span>
          </div>
        </div>

        {/* 2-Column Comparison Cards */}
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-muted/30 border border-border/60">
            <p className="text-[10px] font-bold text-muted-foreground uppercase">
              2026 Frozen Baseline
            </p>
            <p className="text-3xl font-serif font-bold text-foreground mt-1">
              71.6{" "}
              <span className="text-sm font-sans font-normal text-muted-foreground">/ 100</span>
            </p>
            <p className="text-[11px] text-teal font-semibold mt-1">Level 3 · Developing / Established</p>
            <p className="text-[10px] text-muted-foreground mt-0.5">Executed: 2026-03-31 · Baseline Frozen</p>
          </div>

          <div className="p-4 rounded-xl bg-teal/5 border border-teal/20">
            <p className="text-[10px] font-bold text-teal uppercase">2026 Annual Reassessment</p>
            <p className="text-3xl font-serif font-bold text-teal mt-1">
              75.8{" "}
              <span className="text-sm font-sans font-normal text-muted-foreground">/ 100</span>
            </p>
            <p className="text-[11px] text-teal font-semibold mt-1">Level 3 · Established Practice (Approaching Level 4)</p>
            <p className="text-[10px] text-muted-foreground mt-0.5">Executed: 2026-09-30 · Ratified Baseline</p>
          </div>
        </div>

        <div className="space-y-3 pt-4">
          <h4 className="text-xs font-bold text-foreground uppercase tracking-wider">
            Dimension-by-Dimension Movement (All 11 Dimensions):
          </h4>
          <div className="grid sm:grid-cols-2 gap-2.5">
            {[
              {
                code: "D01",
                name: "Industry Intelligence & Foresight",
                base: 74.5,
                reassess: 78.5,
                delta: "+4.0",
              },
              {
                code: "D02",
                name: "Strategic Partnerships & Governance",
                base: 70.0,
                reassess: 74.2,
                delta: "+4.2",
              },
              {
                code: "D03",
                name: "Curriculum Co-Design & Alignment",
                base: 76.0,
                reassess: 81.0,
                delta: "+5.0",
              },
              {
                code: "D04",
                name: "Industry-Integrated Education",
                base: 65.0,
                reassess: 72.8,
                delta: "+7.8",
              },
              {
                code: "D05",
                name: "Work-Integrated Learning & Student Exposure",
                base: 71.0,
                reassess: 75.4,
                delta: "+4.4",
              },
              {
                code: "D06",
                name: "Faculty–Industry Integration",
                base: 72.5,
                reassess: 77.0,
                delta: "+4.5",
              },
              {
                code: "D07",
                name: "Research, Knowledge & Technology Exchange",
                base: 64.0,
                reassess: 69.5,
                delta: "+5.5",
              },
              {
                code: "D08",
                name: "Industry-Funded Innovation & Venture Collaboration",
                base: 75.0,
                reassess: 80.2,
                delta: "+5.2",
              },
              {
                code: "D09",
                name: "Industry Outcomes & Strategic Value",
                base: 69.0,
                reassess: 73.6,
                delta: "+4.6",
              },
              {
                code: "D10",
                name: "Institutional Adaptation & Continuous Renewal",
                base: 72.0,
                reassess: 76.1,
                delta: "+4.1",
              },
              {
                code: "D11",
                name: "International & Future Industry Positioning",
                base: 71.0,
                reassess: 75.8,
                delta: "+4.8",
              },
            ].map((d) => (
              <div
                key={d.code}
                className="p-3 rounded-lg bg-muted/20 border border-border/50 flex items-center justify-between text-xs"
              >
                <div>
                  <span className="font-mono font-bold text-teal">{d.code}</span>
                  <span className="font-medium text-foreground ml-2">{d.name}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-muted-foreground">{d.base}%</span>
                  <span className="text-teal font-bold">→</span>
                  <span className="font-bold text-foreground">{d.reassess}%</span>
                  <span className="px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-600 font-bold text-[10px]">
                    {d.delta}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Priority Transformation Actions Tracking */}
      <div className="p-8 rounded-2xl bg-card border border-border space-y-4">
        <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">
          Roadmap Intervention Progress (15 Completed · 7 In Progress · 2 Pending)
        </h3>

        <div className="space-y-2 pt-2">
          {[
            {
              id: "ACT-90-01",
              title: "Extend credit-bearing WIL internship agreements to non-STEM faculties.",
              dim: "D04",
              target: "2026-Q4",
              owner: "Director of Work-Integrated Learning",
              status: "IN_PROGRESS",
            },
            {
              id: "ACT-90-02",
              title: "Implement centralized institutional CRM to track corporate MOU health.",
              dim: "D02",
              target: "2026-Q4",
              owner: "Head of Industry Partnerships",
              status: "COMPLETED",
            },
            {
              id: "ACT-90-03",
              title: "Establish cross-faculty student innovation grants with sponsored corporate prototyping.",
              dim: "D08",
              target: "2026-Q4",
              owner: "Dean of Innovation & Entrepreneurship",
              status: "IN_PROGRESS",
            },
            {
              id: "ACT-12M-01",
              title: "Shorten curriculum revision lag from 12 months to 60 days via agile Senate protocols.",
              dim: "D10",
              target: "2027-Q2",
              owner: "Academic Registrar & Senate",
              status: "PLANNED",
            },
          ].map((action) => (
            <div
              key={action.id}
              className="p-3.5 rounded-xl bg-muted/20 border border-border/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
            >
              <div>
                <span className="font-mono font-bold text-teal">{action.id}</span>
                <span className="font-semibold text-foreground ml-2">{action.title}</span>
                <p className="text-[10px] text-muted-foreground mt-0.5">
                  Linked: {action.dim} · Owner: {action.owner} · Target: {action.target}
                </p>
              </div>

              <span
                className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase self-start sm:self-auto ${
                  action.status === "COMPLETED"
                    ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                    : action.status === "IN_PROGRESS"
                      ? "bg-teal/10 text-teal"
                      : "bg-muted text-muted-foreground"
                }`}
              >
                {action.status.replace("_", " ")}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
