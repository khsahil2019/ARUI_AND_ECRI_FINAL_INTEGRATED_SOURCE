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
  ExternalLink,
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
    status: "ESTABLISHED",
    color: "bg-teal",
  },
  {
    code: "D02",
    name: "Strategic Partnerships & Governance",
    score: 74.2,
    cur: 4,
    req: 4,
    dist: "0",
    status: "ESTABLISHED",
    color: "bg-teal",
  },
  {
    code: "D03",
    name: "Curriculum Co-Design & Alignment",
    score: 81.0,
    cur: 4,
    req: 3,
    dist: "+1",
    status: "ESTABLISHED",
    color: "bg-teal",
  },
  {
    code: "D04",
    name: "Industry-Integrated Education & WIL",
    score: 72.8,
    cur: 3,
    req: 4,
    dist: "-1",
    status: "DEVELOPING",
    color: "bg-amber-500",
  },
  {
    code: "D05",
    name: "Faculty Capability & Industry Immersion",
    score: 75.4,
    cur: 4,
    req: 3,
    dist: "+1",
    status: "ESTABLISHED",
    color: "bg-teal",
  },
  {
    code: "D06",
    name: "Applied Research & Knowledge Exchange",
    score: 77.0,
    cur: 4,
    req: 3,
    dist: "+1",
    status: "ESTABLISHED",
    color: "bg-teal",
  },
  {
    code: "D07",
    name: "Commercialization & Entrepreneurship",
    score: 69.5,
    cur: 3,
    req: 4,
    dist: "-1",
    status: "DEVELOPING",
    color: "bg-amber-500",
  },
  {
    code: "D08",
    name: "Graduate Employability & Outcomes",
    score: 80.2,
    cur: 4,
    req: 3,
    dist: "+1",
    status: "ESTABLISHED",
    color: "bg-teal",
  },
  {
    code: "D09",
    name: "Partnership Ecosystem Governance",
    score: 73.6,
    cur: 4,
    req: 3,
    dist: "+1",
    status: "ESTABLISHED",
    color: "bg-teal",
  },
  {
    code: "D10",
    name: "Institutional Adaptability",
    score: 76.1,
    cur: 4,
    req: 4,
    dist: "0",
    status: "ESTABLISHED",
    color: "bg-teal",
  },
  {
    code: "D11",
    name: "International & Future Positioning",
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
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded bg-teal/10 text-teal text-[11px] font-bold uppercase tracking-wider">
            <Briefcase className="size-3.5" /> Institution Explorer
          </div>
          <h1 className="text-3xl font-serif font-bold text-foreground">
            Metropolitan Apex University
          </h1>
          <p className="text-xs text-muted-foreground">
            Canonical demonstration assessment record under <strong>IIRA v3.0 Framework</strong> · Comprehensive Academic Baseline.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/iira/sample/reports"
            className="px-3.5 py-1.5 rounded-lg bg-teal text-white text-xs font-semibold flex items-center gap-1.5 hover:bg-teal/90 transition-colors shadow-sm"
          >
            <FileText className="size-3.5" /> View Sample Reports
          </Link>
          <Link
            to="/iira/sample/continuous"
            className="px-3.5 py-1.5 rounded-lg bg-card border border-border hover:border-teal/50 text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <TrendingUp className="size-3.5 text-teal" /> Reassessment History
          </Link>
        </div>
      </div>

      {/* Hero Scorecard */}
      <div className="p-8 rounded-3xl bg-card border border-border shadow-sm space-y-8">
        <div className="grid sm:grid-cols-4 gap-6 pb-6 border-b border-border">
          <div>
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Certified Score</span>
            <div className="text-4xl font-serif font-bold text-teal mt-1">
              75.8 <span className="text-sm font-sans font-normal text-muted-foreground">/ 100</span>
            </div>
            <span className="text-xs font-semibold text-foreground">Level 3 · Established Practice</span>
          </div>
          <div>
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Evaluation Scope</span>
            <div className="text-xl font-bold text-foreground mt-2">11 Dimensions</div>
            <span className="text-xs text-muted-foreground">55 Canonical Metrics</span>
          </div>
          <div>
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Evidence Corroboration</span>
            <div className="text-xl font-bold text-emerald-600 dark:text-emerald-400 mt-2">90.5% (E3+)</div>
            <span className="text-xs text-muted-foreground">25 Evidence Packs</span>
          </div>
          <div>
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Release Decision</span>
            <div className="text-xl font-bold text-teal mt-2">GO (Ratified)</div>
            <span className="text-xs text-muted-foreground">9 of 9 Gates Passed</span>
          </div>
        </div>

        {/* 11 Dimensions Balance Grid */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-foreground uppercase tracking-wider">
              11-Dimension Capability Balance (Equal 9.09% Weights)
            </h2>
            <span className="text-xs text-muted-foreground">Threshold Target: 70.0%</span>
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
                    <span className="font-semibold text-foreground truncate max-w-[200px]">{d.name}</span>
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-foreground">{d.score.toFixed(1)}%</span>
                    <span className="block text-[10px] text-muted-foreground">Maturity M{d.cur}</span>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="h-1.5 w-full bg-border rounded-full overflow-hidden">
                  <div
                    className={cn("h-full rounded-full transition-all", d.score >= 75 ? "bg-teal" : "bg-amber-500")}
                    style={{ width: `${d.score}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-[10px] text-muted-foreground pt-0.5">
                  <span>Required: M{d.req}</span>
                  <span className={cn("font-semibold", d.dist.startsWith("+") ? "text-emerald-600 dark:text-emerald-400" : "text-amber-500")}>
                    Distance: {d.dist} Level
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Priority Gaps & Next Action */}
        <div className="p-5 rounded-2xl bg-amber-500/5 border border-amber-500/20 space-y-2 text-xs">
          <div className="flex items-center gap-1.5 font-bold text-amber-600 dark:text-amber-400">
            <AlertTriangle className="size-4" /> Targeted Capability Gaps Under Active Remediation:
          </div>
          <p className="text-muted-foreground leading-relaxed">
            Dimensions <strong>D04 (WIL Placements)</strong> and <strong>D07 (Commercialization & Innovation)</strong> are currently calibrated at Level 3 (-1 maturity gap against Level 4 target). The institutional 90-Day Action Roadmap allocates $350k in proof-of-concept grants and expands credit-bearing internships to non-STEM faculties.
          </p>
        </div>
      </div>
    </div>
  );
}
