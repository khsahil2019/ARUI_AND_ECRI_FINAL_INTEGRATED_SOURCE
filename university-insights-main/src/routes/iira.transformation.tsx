import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Compass,
  FileText,
  Flag,
  Layers,
  ListTodo,
  Milestone,
  Plus,
  Rocket,
  Route as RouteIcon,
  ShieldAlert,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { PageContainer, PagePending } from "@/components/ari/workspace-shell";
import { PageHeader } from "@/components/ari/page-header";
import { Panel, PanelHeader } from "@/components/ari/panel";
import { StatusBadge } from "@/components/ari/status-badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/iira/transformation")({
  pendingComponent: () => <PagePending />,
  head: () => ({
    meta: [
      { title: "IIRA Transformation & Priority Roadmaps — 90-Day & 12-Month" },
      {
        name: "description",
        content:
          "5-Factor Priority Portfolio (P1–P4), 90-day immediate sprint initiatives, and 12-month transformation roadmap.",
      },
    ],
  }),
  component: IiraTransformationPage,
});

const defaultPriorities = [
  { id: "P1-01", title: "Institutional WIL Mentorship & Supervision Policy", priority: "P1", factorScore: 92, dimension: "D5", timeframe: "90-Day Sprint", owner: "Dean of Academic Affairs", rationale: "Triggered by DR03: Required to clear audit hold on internship outcomes." },
  { id: "P1-02", title: "Employer Advisory Co-Design Board Charters", priority: "P1", factorScore: 89, dimension: "D4", timeframe: "90-Day Sprint", owner: "Curriculum Committee Lead", rationale: "Triggered by DR02: Mandatory employer verification for M3 curriculum claims." },
  { id: "P2-01", title: "Faculty Industry Immersion & Sabbatical Credit", priority: "P2", factorScore: 81, dimension: "D6", timeframe: "180 Days (Q2)", owner: "Provost & Faculty Senate", rationale: "Align annual promotion points with verified enterprise problem-solving." },
  { id: "P2-02", title: "Standard Tech Transfer & IP Licensing Master Agreement", priority: "P2", factorScore: 78, dimension: "D8", timeframe: "180 Days (Q2)", owner: "Director of Research & TTO", rationale: "Reduce corporate sponsored research contract turnaround to under 45 days." },
  { id: "P3-01", title: "Centralized Industry CRM & Partner Activity Tracker", priority: "P3", factorScore: 68, dimension: "D3", timeframe: "270 Days (Q3)", owner: "VP of Enterprise Engagement", rationale: "Eliminate vanity MoUs and synchronize multi-faculty employer outreach." },
  { id: "P4-01", title: "Global Reciprocal Lab Exchange Network", priority: "P4", factorScore: 54, dimension: "D11", timeframe: "360 Days (Q4)", owner: "International Affairs Lead", rationale: "Establish multi-lateral researcher and student mobility with European partner universities." },
];

const roadmapQuarters = [
  {
    quarter: "Quarter 1 (Days 1–90): Foundation & Evidence Remediation",
    focus: "Resolve Critical Diagnostics (DR02, DR03) & Deploy Institutional Governance",
    deliverables: [
      "Approve standard WIL supervisor handbook and digital logbook protocol.",
      "Convene formal Industry Advisory Boards across top 5 enrolling faculties.",
      "Audit active MoU register; archive expired or zero-activity agreements.",
    ],
  },
  {
    quarter: "Quarter 2 (Days 91–180): Curricular Co-Design & Faculty Incentive",
    focus: "Embed Industry Practice into Modular Syllabi & Recognize Faculty Consulting",
    deliverables: [
      "Update 12 degree program syllabi with co-designed problem sets (EP06).",
      "Amend Academic Senate promotion criteria to include industry sabbaticals.",
      "Launch corporate capstone sponsorship program with 15 lead employers.",
    ],
  },
  {
    quarter: "Quarter 3 (Days 181–270): Translational Research & IP Speed",
    focus: "Accelerate Sponsored R&D and Standardize IP Commercialization",
    deliverables: [
      "Publish pre-negotiated industry IP terms for sponsored research agreements.",
      "Seed fund 4 commercial validation pilots with enterprise co-funding.",
      "Establish venture mentoring clinic with alumni entrepreneurs and founders.",
    ],
  },
  {
    quarter: "Quarter 4 (Days 271–360): Ecosystem Scaling & International Horizons",
    focus: "Longitudinal Outcome Verification & Strategic Global Positioning",
    deliverables: [
      "Conduct 12-month verified employment outcome census across all graduates.",
      "Establish reciprocal innovation corridor with 2 global partner institutions.",
      "Run annual IIRA transformation delta review against baseline score run.",
    ],
  },
];

function IiraTransformationPage() {
  const ctx = Route.useRouteContext();
  const assessmentId = (ctx as any)?.assessmentId;
  const [priorities, setPriorities] = useState(defaultPriorities);

  return (
    <PageContainer width="wide">
      <PageHeader
        eyebrow="IIRA Roadmap · Priority Portfolio"
        title="Institutional Transformation & Roadmaps"
        lede="Algorithmic 5-Factor prioritization (Gap Size, Strategic Weight, Evidence Feasibility, Governance Risk, Time to Impact). Roadmaps are frozen as intentional targets rather than uncorroborated progress claims."
        meta={
          <div className="flex items-center gap-2">
            <StatusBadge tone="indigo">5-Factor Algorithm Active</StatusBadge>
            <StatusBadge tone="teal">12-Month Multi-Quarter Roadmap</StatusBadge>
          </div>
        }
        actions={
          <Link
            to="/iira/audience-reports"
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-700 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-indigo-800 transition-colors"
          >
            <FileText className="size-3.5" />
            <span>Generate 18-Section PDF Report</span>
          </Link>
        }
      />

      {/* 5-Factor Priority Matrix */}
      <div className="mt-8">
        <Panel className="p-6">
          <PanelHeader
            eyebrow="Portfolio Ranking"
            title="Prioritized Transformation Portfolio (P1–P4)"
          />
          <div className="mt-4 space-y-3">
            {priorities.map((item) => (
              <div
                key={item.id}
                className={cn(
                  "rounded-xl border p-4 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4",
                  item.priority === "P1"
                    ? "border-rose-500/40 bg-rose-50/20 dark:bg-rose-950/20"
                    : item.priority === "P2"
                      ? "border-amber-500/40 bg-amber-50/20 dark:bg-amber-950/20"
                      : "border-border bg-card",
                )}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={cn(
                        "rounded px-2 py-0.5 font-mono text-xs font-bold",
                        item.priority === "P1"
                          ? "bg-rose-600 text-white"
                          : item.priority === "P2"
                            ? "bg-amber-600 text-white"
                            : "bg-indigo-600 text-white",
                      )}
                    >
                      {item.priority} · Priority
                    </span>
                    <span className="font-mono text-xs text-muted-foreground font-semibold">
                      Dimension {item.dimension}
                    </span>
                    <span className="text-xs text-muted-foreground">· Score: {item.factorScore}/100</span>
                  </div>
                  <h4 className="font-serif font-bold text-base text-foreground pt-1">{item.title}</h4>
                  <p className="text-xs text-muted-foreground">{item.rationale}</p>
                </div>

                <div className="flex items-center gap-4 text-xs shrink-0">
                  <div className="text-right">
                    <span className="block font-semibold text-foreground">{item.timeframe}</span>
                    <span className="text-[11px] text-muted-foreground">{item.owner}</span>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 dark:bg-indigo-950 border border-indigo-200 dark:border-indigo-800 px-3 py-1 text-xs font-bold text-indigo-700 dark:text-indigo-400">
                    <Clock className="size-3" /> Scheduled
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      {/* 12-Month Multi-Quarter Roadmap */}
      <div className="mt-8">
        <Panel className="p-6">
          <PanelHeader
            eyebrow="Continuous Execution"
            title="12-Month Institutional Transformation Roadmap"
          />
          <div className="mt-6 space-y-6">
            {roadmapQuarters.map((q, idx) => (
              <div key={idx} className="border-l-2 border-indigo-600 pl-5 space-y-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-indigo-700 dark:text-indigo-400 uppercase tracking-wider">
                    Phase {idx + 1}
                  </span>
                  <span className="text-muted-foreground text-xs">/ 3-Month Cycle</span>
                </div>
                <h4 className="font-serif font-bold text-lg text-foreground">{q.quarter}</h4>
                <p className="text-xs font-medium text-indigo-700/90 dark:text-indigo-300">
                  Strategic Focus: {q.focus}
                </p>
                <ul className="mt-3 space-y-1.5 text-xs text-muted-foreground">
                  {q.deliverables.map((del, dIdx) => (
                    <li key={dIdx} className="flex items-start gap-2">
                      <CheckCircle2 className="size-3.5 text-indigo-600 mt-0.5 shrink-0" />
                      <span>{del}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      {/* Navigation CTA */}
      <div className="mt-8 flex justify-end">
        <Link
          to="/iira/audience-reports"
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-700 px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-indigo-800 transition-colors"
        >
          <span>Proceed to 18-Section Master Report</span>
          <ArrowRight className="size-4" />
        </Link>
      </div>
    </PageContainer>
  );
}
