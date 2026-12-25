import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Globe,
  Award,
  ShieldCheck,
  CheckCircle2,
  ExternalLink,
  Layers,
  FileText,
  Lock,
  Building,
  Calendar,
  Sparkles,
} from "lucide-react";
import { Wordmark } from "@/components/ari/wordmark";

export const Route = createFileRoute("/arui/sample/profile")({
  component: AruiSamplePublicProfileView,
});

function AruiSamplePublicProfileView() {
  return (
    <div className="max-w-5xl mx-auto px-6 py-10 space-y-8">
      {/* Header */}
      <div className="space-y-2 pb-6 border-b border-border">
        <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded bg-teal/10 text-teal text-[11px] font-bold uppercase tracking-wider">
          <Globe className="size-3.5" /> Public Institutional Profile
        </div>
        <h1 className="text-3xl font-serif font-bold text-foreground">
          Verified Institutional Benchmark Credential
        </h1>
        <p className="text-xs text-muted-foreground">
          Public verification portal demonstrating certified AI resilience credentials and
          transparency standards.
        </p>
      </div>

      {/* Verified Profile Card */}
      <div className="p-8 rounded-2xl bg-card border border-border shadow-sm space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-6 border-b border-border">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-bold flex items-center gap-1">
                <CheckCircle2 className="size-3.5" /> ARII Assessed · 2026
              </span>
              <span className="text-xs font-mono text-muted-foreground">
                ID: ARII-MAU-2026-CERT
              </span>
            </div>
            <h2 className="text-2xl font-serif font-bold text-foreground mt-2">
              Metropolitan Apex Institution
            </h2>
            <p className="text-xs text-muted-foreground mt-1">
              Public State Chartered Research & Teaching Institution · Victoria & New South Wales,
              Australia
            </p>
          </div>

          <div className="text-left sm:text-right p-4 rounded-xl bg-teal/5 border border-teal/15">
            <p className="text-[10px] font-bold text-muted-foreground uppercase">
              Certified Overall Score
            </p>
            <div className="text-3xl font-serif font-bold text-teal mt-0.5">
              78.4{" "}
              <span className="text-sm font-sans font-normal text-muted-foreground">/ 100</span>
            </div>
            <p className="text-[11px] font-semibold text-foreground">Level 4 · Transformative</p>
          </div>
        </div>

        {/* 11 Domains Verified Scores */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-foreground uppercase tracking-wider">
            Verified 11-Domain Capability Assessment (143 Metrics)
          </h3>
          <div className="grid sm:grid-cols-2 gap-3">
            {[
              {
                code: "D01",
                name: "Institutional Strategy, Foresight & AI Direction",
                score: "76.4 / 100",
                status: "Level 4 · Integrated",
              },
              {
                code: "D02",
                name: "Governance, Responsible AI & Institutional Risk",
                score: "73.8 / 100",
                status: "Level 4 · Integrated",
              },
              {
                code: "D03",
                name: "Human Capability, Cognitive Readiness & AI-Ready Education",
                score: "79.6 / 100",
                status: "Level 4 · Integrated",
              },
              {
                code: "D04",
                name: "Curriculum & Programme Future Resilience",
                score: "71.2 / 100",
                status: "Level 3 · Repeatable",
              },
              {
                code: "D05",
                name: "Faculty Capability & Academic Workforce Transformation",
                score: "75.4 / 100",
                status: "Level 4 · Integrated",
              },
              {
                code: "D06",
                name: "Student Capability, Agency & Future Readiness",
                score: "77.1 / 100",
                status: "Level 4 · Integrated",
              },
              {
                code: "D07",
                name: "Learning, Assessment & Evidence of Capability",
                score: "80.3 / 100",
                status: "Level 4 · Integrated",
              },
              {
                code: "D08",
                name: "Digital, Data & Institutional Intelligence",
                score: "68.9 / 100",
                status: "Level 3 · Repeatable",
              },
              {
                code: "D09",
                name: "Employability, Industry & Economic Relevance",
                score: "74.6 / 100",
                status: "Level 4 · Integrated",
              },
              {
                code: "D10",
                name: "Research, Innovation & Knowledge Creation",
                score: "72.5 / 100",
                status: "Level 3 · Repeatable",
              },
              {
                code: "D11",
                name: "Institutional Adaptability & AI Resilience",
                score: "78.2 / 100",
                status: "Level 4 · Integrated",
              },
            ].map((d) => (
              <div
                key={d.code}
                className="p-3 rounded-lg bg-muted/40 border border-border/50 flex items-center justify-between text-xs"
              >
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-teal">{d.code}</span>
                  <span className="font-semibold text-foreground truncate max-w-[200px]">
                    {d.name}
                  </span>
                </div>
                <div className="text-right shrink-0">
                  <span className="font-bold text-foreground">{d.score}</span>
                  <span className="block text-[10px] text-muted-foreground">{d.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Verification Statement & Export Actions */}
        <div className="p-5 rounded-xl bg-muted/30 border border-border/60 space-y-4 text-xs text-muted-foreground">
          <div className="space-y-2">
            <p className="font-semibold text-foreground flex items-center gap-1.5">
              <ShieldCheck className="size-4 text-teal" /> Evidence Integrity & Cryptographic
              Provenance
            </p>
            <p className="leading-relaxed">
              This institutional baseline was evaluated against the{" "}
              <strong>IAR Index methodology Methodology</strong> with AI-assisted evidence analysis and
              deterministic scoring. All capability claims above Level 2 have been corroborated with
              audited institutional artifacts under strict anti-gaming governance protocols.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2 text-[11px] text-muted-foreground font-mono">
              <span>Cycle: 2026 Academic Baseline</span>
              <span>•</span>
              <span>Audited Metrics: 143 of 143</span>
              <span>•</span>
              <span>Evidence Level: E3+ Corroborated</span>
            </div>
          </div>

          <div className="pt-3 border-t border-border/60 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-semibold text-foreground">
              Publish to Institution Website:
            </span>
            <div className="flex items-center gap-2">
              <a
                href="/samples/ARUI_Institutional_Profile.html"
                download="ARUI_Institutional_Profile.html"
                className="px-3.5 py-1.5 rounded-lg bg-teal text-white font-semibold text-xs flex items-center gap-1.5 hover:bg-teal/90 transition-colors shadow-sm"
              >
                <FileText className="size-3.5" /> Download HTML File
              </a>
              <a
                href="/samples/ARUI_Website_Package.zip"
                download="ARUI_Website_Package.zip"
                className="px-3.5 py-1.5 rounded-lg bg-card border border-border hover:border-teal/50 font-semibold text-xs flex items-center gap-1.5 transition-colors"
              >
                <Globe className="size-3.5 text-teal" /> Download Website Package (.zip)
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
