import { createFileRoute, Link } from "@tanstack/react-router";
import {
  BarChart3,
  Award,
  TrendingUp,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Sparkles,
  Layers,
  FileText,
  Activity,
  Briefcase,
  Check,
} from "lucide-react";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/iira/sample/institution")({
  component: IiraSampleInstitutionView,
});

const dimensions = [
  {
    code: "D01",
    name: "Industry Intelligence & Foresight",
    score: 78.5,
    cur: 4,
    req: 3,
    dist: "+1",
    status: "INTEGRATED",
    color: "bg-teal",
  },
  {
    code: "D02",
    name: "Strategic Partnerships & Governance",
    score: 74.2,
    cur: 4,
    req: 4,
    dist: "0",
    status: "INTEGRATED",
    color: "bg-teal",
  },
  {
    code: "D03",
    name: "Curriculum Co-Design & Alignment",
    score: 81.0,
    cur: 4,
    req: 3,
    dist: "+1",
    status: "TRANSFORMATIVE",
    color: "bg-teal",
  },
  {
    code: "D04",
    name: "Industry-Integrated Education",
    score: 72.8,
    cur: 3,
    req: 4,
    dist: "-1",
    status: "DEVELOPING",
    color: "bg-amber-500",
  },
  {
    code: "D05",
    name: "Work-Integrated Learning & Student Exposure",
    score: 75.4,
    cur: 4,
    req: 3,
    dist: "+1",
    status: "ESTABLISHED",
    color: "bg-teal",
  },
  {
    code: "D06",
    name: "Faculty–Industry Integration",
    score: 77.0,
    cur: 4,
    req: 3,
    dist: "+1",
    status: "ESTABLISHED",
    color: "bg-teal",
  },
  {
    code: "D07",
    name: "Research, Knowledge & Technology Exchange",
    score: 69.5,
    cur: 3,
    req: 4,
    dist: "-1",
    status: "DEVELOPING",
    color: "bg-amber-500",
  },
  {
    code: "D08",
    name: "Industry-Funded Innovation & Venture Collaboration",
    score: 80.2,
    cur: 4,
    req: 3,
    dist: "+1",
    status: "ESTABLISHED",
    color: "bg-teal",
  },
  {
    code: "D09",
    name: "Industry Outcomes & Strategic Value",
    score: 73.6,
    cur: 4,
    req: 3,
    dist: "+1",
    status: "ESTABLISHED",
    color: "bg-teal",
  },
  {
    code: "D10",
    name: "Institutional Adaptation & Continuous Renewal",
    score: 76.1,
    cur: 4,
    req: 4,
    dist: "0",
    status: "ESTABLISHED",
    color: "bg-teal",
  },
  {
    code: "D11",
    name: "International & Future Industry Positioning",
    score: 75.8,
    cur: 4,
    req: 3,
    dist: "+1",
    status: "ESTABLISHED",
    color: "bg-teal",
  },
];

function IiraSampleInstitutionView() {
  return (
    <div className="max-w-5xl mx-auto px-6 py-10 space-y-10">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded bg-teal/10 text-teal text-[11px] font-bold uppercase tracking-wider">
              IIRA v3.0 · Synthetic / Illustrative Assessment
            </span>
            <span className="px-2 py-0.5 rounded bg-muted text-muted-foreground text-[10px] font-semibold">
              SAMPLE ENVIRONMENT
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-foreground mt-2">
            Institutional Readiness & Performance Diagnostic
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            Metropolitan Apex Institution · Baseline Assessment Run · Certified 2026
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/iira/sample/assessor"
            className="px-4 py-2 rounded-lg bg-card border border-border hover:border-teal/50 text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <ShieldCheck className="size-3.5 text-teal" /> Assessor View
          </Link>
          <Link
            to="/iira/sample/reports"
            className="px-4 py-2 rounded-lg bg-teal text-white text-xs font-semibold flex items-center gap-1.5 hover:bg-teal/90 transition-colors shadow-xs"
          >
            <FileText className="size-3.5" /> Report Library
          </Link>
        </div>
      </div>

      {/* Hero Scorecard */}
      <div className="p-8 rounded-2xl bg-card border border-border shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-6 border-b border-border">
          <div>
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
              Certified Composite Score
            </span>
            <div className="text-4xl sm:text-5xl font-serif font-bold text-teal mt-1">
              75.8{" "}
              <span className="text-base font-sans font-normal text-muted-foreground">/ 100</span>
            </div>
            <p className="text-xs font-semibold text-foreground mt-1">
              Level 3 · Established Practice (Approaching Level 4 Integrated)
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
            <div className="p-3.5 rounded-xl bg-muted/40 border border-border/60">
              <span className="text-[10px] font-bold text-muted-foreground uppercase block">
                Evidence Integrity Index
              </span>
              <span className="text-lg font-bold text-emerald-600 dark:text-emerald-400 mt-0.5 block">
                90.5%
              </span>
              <span className="text-[10px] text-muted-foreground">E3+ Corroborated</span>
            </div>
            <div className="p-3.5 rounded-xl bg-muted/40 border border-border/60">
              <span className="text-[10px] font-bold text-muted-foreground uppercase block">
                Evaluation Scope
              </span>
              <span className="text-lg font-bold text-foreground mt-0.5 block">11 Dimensions</span>
              <span className="text-[10px] text-muted-foreground">55 Canonical Metrics</span>
            </div>
            <div className="p-3.5 rounded-xl bg-muted/40 border border-border/60 col-span-2 sm:col-span-1">
              <span className="text-[10px] font-bold text-muted-foreground uppercase block">
                Release Decision
              </span>
              <span className="text-lg font-bold text-teal mt-0.5 block">GO (Ratified)</span>
              <span className="text-[10px] text-muted-foreground">9 of 9 Gates Passed</span>
            </div>
          </div>
        </div>

        {/* 11 Dimensions Progress Grid */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-foreground uppercase tracking-wider">
              11-Dimension Capability Balance (Equal 9.09% Weights)
            </h3>
            <span className="text-xs text-muted-foreground font-mono">Benchmark Target: 70.0%</span>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            {dimensions.map((d) => (
              <div
                key={d.code}
                className="p-4 rounded-xl bg-muted/30 border border-border/60 space-y-2 hover:border-teal/50 transition-colors"
              >
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-teal">{d.code}</span>
                    <span className="font-semibold text-foreground truncate max-w-[200px]">
                      {d.name}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-foreground">{d.score.toFixed(1)}%</span>
                    <span className="block text-[10px] text-muted-foreground">
                      Maturity M{d.cur}
                    </span>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="h-1.5 w-full bg-border rounded-full overflow-hidden">
                  <div
                    className={cn(
                      "h-full rounded-full transition-all",
                      d.score >= 75 ? "bg-teal" : "bg-amber-500",
                    )}
                    style={{ width: `${d.score}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-[10px] text-muted-foreground pt-0.5">
                  <span
                    className={cn(
                      "font-bold uppercase px-1.5 py-0.2 rounded text-[9px]",
                      d.status === "TRANSFORMATIVE"
                        ? "bg-teal/10 text-teal"
                        : d.status === "INTEGRATED"
                          ? "bg-teal/10 text-teal"
                          : d.status === "ESTABLISHED"
                            ? "bg-muted text-foreground"
                            : "bg-amber-500/10 text-amber-500",
                    )}
                  >
                    {d.status}
                  </span>
                  <span
                    className={cn(
                      "font-semibold",
                      d.dist.startsWith("+")
                        ? "text-emerald-600 dark:text-emerald-400"
                        : d.dist === "0"
                          ? "text-teal"
                          : "text-amber-500",
                    )}
                  >
                    Required: M{d.req} · Dist: {d.dist}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Strategic Transformation Insights */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Top 5 Strengths */}
        <div className="p-6 rounded-2xl bg-card border border-border space-y-4">
          <div className="flex items-center gap-2 text-teal font-semibold text-xs uppercase tracking-wider">
            <CheckCircle2 className="size-4" /> Top 5 Institutional Strengths
          </div>
          <ul className="space-y-3">
            {[
              "Active Biannual Executive Corporate Advisory Council with formal governance charter.",
              "Comprehensive 84% Industry Co-Designed Curricula across all undergraduate faculties.",
              "Leading Graduate Outcome Quality: 89.2% full-time employment at 6 months (+14.8% salary premium).",
              "Institution-wide Industry Micro-Credentialing Integration with 38 active verified programmes.",
              "Tier-1 Corporate Partnership Ecosystem encompassing 450+ corporate & public-sector partners.",
            ].map((s, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 text-xs text-muted-foreground leading-relaxed"
              >
                <span className="size-1.5 rounded-full bg-teal shrink-0 mt-1.5" />
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Priority Interventions */}
        <div className="p-6 rounded-2xl bg-card border border-border space-y-4">
          <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-semibold text-xs uppercase tracking-wider">
            <AlertTriangle className="size-4" /> Top 5 Priority Growth Interventions
          </div>
          <ul className="space-y-3">
            {[
              "Institutionalize universal credit-bearing WIL internship agreements to non-STEM faculties (D04).",
              "Expand regional SME and startup participation in annual curriculum co-design feedback loops (D03).",
              "Establish cross-faculty student innovation grants with sponsored corporate prototyping labs (D07).",
              "Shorten syllabus revision lag from 12 months to 60 days via agile Senate fast-track protocols (D10).",
              "Deploy centralized institutional CRM to track corporate MOU health and automated sunsetting triggers (D02).",
            ].map((p, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 text-xs text-muted-foreground leading-relaxed"
              >
                <ArrowRight className="size-3.5 text-amber-500 shrink-0 mt-0.5" />
                <span>{p}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Cross-Domain Pathway & Coherence Intelligence */}
      <div className="p-6 rounded-2xl bg-card border border-border space-y-4">
        <div className="flex items-center gap-2 text-teal font-semibold text-xs uppercase tracking-wider">
          <Activity className="size-4" /> Cross-Domain Pathway & Coherence Intelligence
        </div>
        <p className="text-xs text-muted-foreground">
          Systemic transmission analysis mapping how strategic inputs translate into graduate career
          mobility:
        </p>

        {/* Pipeline steps */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-2 text-center">
          {[
            { step: "1. Demand Sensing", code: "D01", val: "78.5", state: "Strong" },
            { step: "2. Strategic Partnerships", code: "D02", val: "74.2", state: "Strong" },
            { step: "3. Curriculum Co-Design", code: "D03", val: "81.0", state: "High Yield" },
            { step: "4. Practice WIL", code: "D04", val: "72.8", state: "Friction" },
            { step: "5. Graduate Outcomes", code: "D09", val: "73.6", state: "High Yield" },
          ].map((item, idx) => (
            <div key={idx} className="p-3 rounded-lg bg-muted/40 border border-border/50">
              <p className="text-[10px] text-muted-foreground font-semibold uppercase">
                {item.step}
              </p>
              <p className="text-base font-bold text-foreground mt-1">{item.val}%</p>
              <span
                className={cn(
                  "inline-block mt-1 px-1.5 py-0.5 rounded text-[9px] font-bold uppercase",
                  item.state === "Strong"
                    ? "bg-teal/10 text-teal"
                    : item.state === "High Yield"
                      ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                      : "bg-amber-500/10 text-amber-500",
                )}
              >
                {item.state}
              </span>
            </div>
          ))}
        </div>

        <div className="p-4 rounded-xl bg-teal/5 border border-teal/15 text-xs text-muted-foreground space-y-1">
          <p className="font-semibold text-foreground">
            Coherence Diagnostic Finding (85.8% Systemic Coherence)
          </p>
          <p>
            Strong transmission exists from Industry Intelligence (D01) through Curriculum
            Co-Design (D03). The primary structural friction point is between Curriculum (D03) and
            Practice WIL (D04), where student placement capacity in non-STEM faculties lags behind
            accredited engineering clusters.
          </p>
        </div>
      </div>

      {/* Certified Release Decision & 9-Gate Checklist */}
      <div className="p-8 rounded-2xl bg-card border border-border space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
              Governance Ratification
            </span>
            <h3 className="text-lg font-bold text-foreground mt-0.5">Certified Release Decision</h3>
          </div>
          <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-bold flex items-center gap-1.5 self-start sm:self-auto">
            <CheckCircle2 className="size-4" /> DECISION: GO (RATIFIED)
          </span>
        </div>

        {/* 9-Gate Checklist */}
        <div className="space-y-2">
          <p className="text-xs font-bold text-foreground uppercase tracking-wider">
            9-Gate Integrity Checklist:
          </p>
          <div className="grid sm:grid-cols-3 gap-2 text-xs">
            {[
              "1. Full Scope Assessed (11 Dimensions)",
              "2. Minimum Evidence Density (25 Packs)",
              "3. Context Applicability Checked",
              "4. Outcome Denominators Verified",
              "5. Zero Material Discrepancies",
              "6. Anti-Gaming Scan Cleared",
              "7. Assessor Overrides Audited",
              "8. Reproducibility Verified (100%)",
              "9. Executive Governance Ratified",
            ].map((gate, idx) => (
              <div
                key={idx}
                className="flex items-center gap-2 p-2.5 rounded-lg bg-muted/30 border border-border/50 text-muted-foreground"
              >
                <Check className="size-3.5 text-teal shrink-0" />
                <span className="text-[11px] truncate">{gate}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-4 border-t border-border flex flex-col sm:flex-row items-center justify-end gap-3">
          <Link
            to="/iira/sample/reports"
            className="w-full sm:w-auto px-5 py-2.5 rounded-lg bg-teal text-white text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-teal/90 transition-colors shadow-xs"
          >
            <FileText className="size-3.5" /> View Executive Assessment Report
          </Link>
          <Link
            to="/iira/sample/assessor"
            className="w-full sm:w-auto px-5 py-2.5 rounded-lg bg-card border border-border hover:border-teal/50 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
          >
            <ShieldCheck className="size-3.5 text-teal" /> Explore Assessor Verification View
          </Link>
        </div>
      </div>
    </div>
  );
}
