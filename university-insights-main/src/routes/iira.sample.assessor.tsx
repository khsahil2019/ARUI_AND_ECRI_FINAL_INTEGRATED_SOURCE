import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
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
  { code: "D04", name: "Industry-Integrated Education & WIL", score: 72.8, count: 5 },
  { code: "D05", name: "Faculty Capability & Industry Immersion", score: 75.4, count: 5 },
  { code: "D06", name: "Applied Research & Knowledge Exchange", score: 77.0, count: 5 },
  { code: "D07", name: "Commercialization & Entrepreneurship", score: 69.5, count: 5 },
  { code: "D08", name: "Graduate Employability & Outcomes", score: 80.2, count: 5 },
  { code: "D09", name: "Partnership Ecosystem Governance", score: 73.6, count: 5 },
  { code: "D10", name: "Institutional Adaptability", score: 76.1, count: 5 },
  { code: "D11", name: "International & Future Positioning", score: 75.8, count: 5 },
];

const sampleEvidencePacks = [
  {
    id: "EP01",
    title: "Institutional Strategic Foresight & Labor Intelligence Feeds",
    dim: "D01",
    metrics: "M01–M05",
    level: "E3",
    status: "VERIFIED",
    hash: "sha256:7f83b165...9069",
  },
  {
    id: "EP02",
    title: "Codified IP Commercialization & Bilateral Partnership Guidelines",
    dim: "D02",
    metrics: "M06–M10",
    level: "E4",
    status: "VERIFIED",
    hash: "sha256:4a5b28d0...7500",
  },
  {
    id: "EP03",
    title: "Curriculum Co-Design Advisory Minutes across 14 Faculties",
    dim: "D03",
    metrics: "M11–M15",
    level: "E3",
    status: "CORROBORATED",
    hash: "sha256:1a82f9b8...7a8b",
  },
  {
    id: "EP04",
    title: "3-Way WIL Placement Agreements & University Insurance Pacts",
    dim: "D04",
    metrics: "M16–M20",
    level: "E3",
    status: "VERIFIED",
    hash: "sha256:3c9d12a1...4412",
  },
  {
    id: "EP05",
    title: "Professor-of-Practice Appointments & Faculty Sabbatical Registry",
    dim: "D05",
    metrics: "M21–M25",
    level: "E4",
    status: "VERIFIED",
    hash: "sha256:88bc45d2...1109",
  },
  {
    id: "EP06",
    title: "Joint Industry Applied Research Cluster Agreements & Patents",
    dim: "D06",
    metrics: "M26–M30",
    level: "E3",
    status: "CORROBORATED",
    hash: "sha256:91ef44a8...2381",
  },
  {
    id: "EP07",
    title: "Technology Incubator & Student Enterprise Prototyping Logs",
    dim: "D07",
    metrics: "M31–M35",
    level: "E2",
    status: "UNDER_REVIEW",
    hash: "sha256:55aa12cc...8890",
  },
  {
    id: "EP08",
    title: "Corroborated 6-Month Graduate Employment & Tax Registries",
    dim: "D08",
    metrics: "M36–M40",
    level: "E4",
    status: "VERIFIED",
    hash: "sha256:66dd99fa...1203",
  },
];

const releaseGates = [
  { id: "G01", name: "Scope Completeness (11 Dimensions)", status: "PASS" },
  { id: "G02", name: "Minimum Evidence Density (25 Packs)", status: "PASS" },
  { id: "G03", name: "Context Applicability Check", status: "PASS" },
  { id: "G04", name: "Outcome Denominator Integrity", status: "PASS" },
  { id: "G05", name: "Material Discrepancy Gate (Zero Holds)", status: "PASS" },
  { id: "G06", name: "Anti-Gaming Pattern Scan", status: "PASS" },
  { id: "G07", name: "Assessor Override Audit", status: "PASS" },
  { id: "G08", name: "Score Reproducibility Gate (100%)", status: "PASS" },
  { id: "G09", name: "Executive Governance Ratification", status: "PASS" },
];

function IiraSampleAssessorView() {
  const [selectedDim, setSelectedDim] = useState<string>("D01");

  return (
    <div className="max-w-5xl mx-auto px-6 py-10 space-y-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded bg-teal/10 text-teal text-[11px] font-bold uppercase tracking-wider">
            <ShieldCheck className="size-3.5" /> Assessor Calibration Workspace
          </div>
          <h1 className="text-3xl font-serif font-bold text-foreground">
            Evidence Adjudication & Scoring Protocol
          </h1>
          <p className="text-xs text-muted-foreground">
            Auditing <strong>Metropolitan Apex University</strong> · Lead Assessor: Dr. Aris Thorne (Senior Fellow, IIRA).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-bold flex items-center gap-1">
            <CheckCircle2 className="size-3.5" /> Adjudication: COMPLETE
          </span>
        </div>
      </div>

      {/* Release Decision & Gate Summary */}
      <div className="p-6 rounded-2xl bg-card border border-border shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-foreground uppercase tracking-wider">
            Formal Release Gates (G01–G09 Protocol Audit)
          </h2>
          <span className="text-xs font-bold text-teal">Final Release Decision: GO</span>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-9 gap-2 pt-2">
          {releaseGates.map((g) => (
            <div
              key={g.id}
              className="p-2.5 rounded-xl bg-muted/40 border border-border/60 text-center space-y-1"
            >
              <span className="text-[10px] font-mono font-bold text-teal">{g.id}</span>
              <p className="text-[9px] font-semibold text-foreground truncate">{g.name}</p>
              <span className="inline-block px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[9px] font-bold">
                {g.status}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* 25 Evidence Packs Audit Log */}
      <div className="p-6 rounded-2xl bg-card border border-border shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-foreground uppercase tracking-wider">
              Logical Evidence Packs Corroboration Log (25 Packs)
            </h2>
            <p className="text-xs text-muted-foreground">
              Primary institutional artifacts reviewed under strict anti-gaming evidentiary standards.
            </p>
          </div>
          <span className="text-xs font-mono text-teal">Verified: 24/25 (96%)</span>
        </div>

        <div className="space-y-2 pt-2">
          {sampleEvidencePacks.map((ev) => (
            <div
              key={ev.id}
              className="p-3.5 rounded-xl bg-muted/30 border border-border/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
            >
              <div className="flex items-center gap-3">
                <span className="font-mono font-bold text-teal px-2 py-0.5 rounded bg-teal/10">
                  {ev.id}
                </span>
                <div>
                  <p className="font-semibold text-foreground">{ev.title}</p>
                  <p className="text-[10px] text-muted-foreground font-mono">
                    {ev.dim} · Metrics {ev.metrics} · Hash: {ev.hash}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <span className="px-2 py-0.5 rounded bg-card border border-border text-[10px] font-mono font-semibold">
                  Tier {ev.level}
                </span>
                <span
                  className={cn(
                    "px-2 py-0.5 rounded text-[10px] font-bold uppercase",
                    ev.status === "VERIFIED"
                      ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                      : ev.status === "CORROBORATED"
                        ? "bg-teal/10 text-teal"
                        : "bg-amber-500/10 text-amber-500"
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
  );
}
