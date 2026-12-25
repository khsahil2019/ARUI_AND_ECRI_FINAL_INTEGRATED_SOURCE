import { createFileRoute, Link } from "@tanstack/react-router";
import {
  FileText,
  BarChart3,
  Award,
  ShieldCheck,
  TrendingUp,
  Download,
  ExternalLink,
  Globe,
  Layers,
  Sparkles,
} from "lucide-react";
import { SampleReportsPage } from "@/components/ari/SampleReportsPage";

export const Route = createFileRoute("/iira/sample/reports")({
  component: IiraSampleReportsView,
});

const reportCards = [
  {
    id: "RPT-IIRA-EXEC-001",
    title: "1. Executive Assessment Report",
    filename: "IIRA_Sample_Executive_Report.pdf",
    pageCount: "20 Pages (Exact Physical Count)",
    purpose:
      "Comprehensive executive briefing detailing institutional industry integration positioning, strengths, priority gaps, cross-domain pathways, and 3-horizon action roadmap.",
    audience: "Vice-Chancellor, Executive Board & Corporate Advisory Council",
    url: "/samples/iira/iira-executive.pdf",
    htmlUrl: "/samples/iira/iira-executive.html",
    badge: "20-Page Full Dossier",
  },
  {
    id: "RPT-IIRA-DET-002",
    title: "2. Detailed 55-Metric Taxonomy Diagnostic",
    filename: "IIRA_Sample_Detailed_55_Metric_Diagnostic.pdf",
    pageCount: "8 Pages (Exact Physical Count)",
    purpose:
      "Exhaustive rubric-level audit documenting all 11 Dimensions × 5 Canonical Metrics (55 total metrics) with implementation scores and evidence levels.",
    audience: "Deans of Faculty, Heads of Department & Industry Partnership Committees",
    url: "/samples/iira/iira-diagnostic.pdf",
    htmlUrl: "/samples/iira/iira-diagnostic.html",
    badge: "8-Page Canonical Audit",
  },
  {
    id: "RPT-IIRA-BRD-003",
    title: "3. Boardroom Governance & Risk Scorecard",
    filename: "IIRA_Sample_Board_Scorecard.pdf",
    pageCount: "4 Pages (Exact Physical Count)",
    purpose:
      "High-level governance summary synthesizing capability radar balance, transformation distance matrix, and strategic board decisions.",
    audience: "Institution Council, Board of Governors & Trustees",
    url: "/samples/iira/iira-board.pdf",
    htmlUrl: "/samples/iira/iira-board.html",
    badge: "Board Briefing",
  },
  {
    id: "RPT-IIRA-EVI-004",
    title: "4. Evidence Integrity & Verification Dossier",
    filename: "IIRA_Sample_Evidence_Integrity_Dossier.pdf",
    pageCount: "4 Pages (Exact Physical Count)",
    purpose:
      "Audit trail report demonstrating multi-source artifact corroboration, cryptographic verification hashes, and anti-gaming safeguards.",
    audience: "Quality Assurance Units, Accreditation Teams & Institutional Leadership",
    url: "/samples/iira/iira-evidence.pdf",
    htmlUrl: "/samples/iira/iira-evidence.html",
    badge: "Audit & Traceability",
  },
  {
    id: "RPT-IIRA-RDM-005",
    title: "5. Strategic 3-Horizon Transformation Roadmap",
    filename: "IIRA_Sample_Transformation_Roadmap.pdf",
    pageCount: "4 Pages (Exact Physical Count)",
    purpose:
      "Phased execution blueprint with prioritized actions across 90-day, 12-month, and 24-month horizons with assigned ownership and dependencies.",
    audience: "Transformation Taskforces, Project Management Offices & Faculty Deans",
    url: "/samples/iira/iira-roadmap.pdf",
    htmlUrl: "/samples/iira/iira-roadmap.html",
    badge: "Action Blueprint",
  },
];

function IiraSampleReportsView() {
  return (
    <div className="max-w-5xl mx-auto px-6 py-10 space-y-10">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded bg-teal/10 text-teal text-[11px] font-bold uppercase tracking-wider">
              IIRA Canonical Artefacts · Metropolitan Apex Institution
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-foreground mt-2">
            Official Report Library (All 9 Canonical Outputs)
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            Every sample report is generated deterministically from the canonical 55-metric assessment run (75.8% / 100) and 25 evidence dossiers.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/iira/sample/profile"
            className="px-3.5 py-1.5 rounded-lg bg-card border border-border hover:border-teal/50 text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <Globe className="size-3.5 text-teal" /> Public Profile
          </Link>
          <a
            href="/samples/IIRA_Website_Package.zip"
            download="IIRA_Website_Package.zip"
            className="px-3.5 py-1.5 rounded-lg bg-teal text-white text-xs font-semibold flex items-center gap-1.5 hover:bg-teal/90 transition-colors shadow-xs"
          >
            <Download className="size-3.5" /> Website Package (.zip)
          </a>
        </div>
      </div>

      {/* 5 Primary Canonical Output Cards */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-foreground uppercase tracking-wider">
            Primary Canonical Intelligence Outputs
          </h3>
          <span className="text-xs text-muted-foreground">PDF + High-Fidelity HTML</span>
        </div>

        <div className="grid gap-4">
          {reportCards.map((r) => (
            <div
              key={r.id}
              className="p-6 rounded-2xl bg-card border border-border hover:border-teal/50 transition-all space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-teal/10 text-teal font-mono text-[10px] font-bold">
                      {r.id}
                    </span>
                    <span className="text-xs font-mono text-muted-foreground">{r.pageCount}</span>
                  </div>
                  <h4 className="text-base font-bold text-foreground mt-1">{r.title}</h4>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={r.htmlUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-1.5 rounded-lg bg-card border border-border hover:border-teal/50 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                  >
                    <ExternalLink className="size-3.5 text-teal" /> View HTML
                  </a>
                  <a
                    href={r.url}
                    download={r.filename}
                    className="px-3 py-1.5 rounded-lg bg-teal text-white text-xs font-semibold flex items-center gap-1.5 hover:bg-teal/90 transition-colors shadow-xs"
                  >
                    <Download className="size-3.5" /> Download PDF
                  </a>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3 text-xs text-muted-foreground pt-2 border-t border-border/50">
                <div>
                  <span className="font-semibold text-foreground">Strategic Purpose: </span>
                  <span>{r.purpose}</span>
                </div>
                <div>
                  <span className="font-semibold text-foreground">Primary Audience: </span>
                  <span>{r.audience}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 9 Canonical Reports V2 Showcase */}
      <div className="pt-6 border-t border-border">
        <SampleReportsPage engine="iira" />
      </div>

      {/* Supplementary & Audience Packs */}
      <div className="space-y-4 pt-6 border-t border-border">
        <h3 className="text-xs font-bold text-foreground uppercase tracking-wider">
          Audience & Supplementary Deliverables
        </h3>
        <div className="grid sm:grid-cols-3 gap-3">
          {[
            {
              buttonLabel: "For Parents",
              title: "Parent Interpretation Brief",
              desc: "Explains curriculum industry co-design, internship safety, and career placement safeguards for families.",
              html: "/samples/iira/iira-parent.html",
              pdf: "/samples/iira/iira-parent.pdf",
            },
            {
              buttonLabel: "For Students",
              title: "Student Career Action Roadmap",
              desc: "Actionable roadmap guiding students through industry micro-credentials, work-integrated learning, and recruiter engagement.",
              html: "/samples/iira/iira-student.html",
              pdf: "/samples/iira/iira-student.pdf",
            },
            {
              buttonLabel: "For Employers",
              title: "Employer Partnership Brief",
              desc: "Demonstrates Institution co-op pipelines, curriculum co-design, and job-ready talent benchmarks to industry recruiters.",
              html: "/samples/iira/iira-employer.html",
              pdf: "/samples/iira/iira-employer.pdf",
            },
            {
              buttonLabel: "Transformation Roadmap",
              title: "Institutional Transformation Roadmap",
              desc: "Phased milestone execution blueprint (Horizon 1–3) with designated owners, dependencies, and measurable KPIs.",
              html: "/samples/iira/iira-roadmap.html",
              pdf: "/samples/iira/iira-roadmap.pdf",
            },
            {
              buttonLabel: "Transformation Report",
              title: "Institutional Transformation Report",
              desc: "Deep-dive diagnostic analysis with prioritisation rationale, risk management, and governance controls.",
              html: "/samples/iira/iira-transformation.html",
              pdf: "/samples/iira/iira-transformation.pdf",
            },
            {
              buttonLabel: "Metric Coverage",
              title: "Canonical Metric Coverage (55 Metrics)",
              desc: "Row-per-metric structured audit matrix verifying full 100% coverage across all 11 dimensions and 25 evidence packs.",
              html: "/samples/IIRA_Canonical_Metric_Coverage.json",
              isJson: true,
            },
          ].map((s, idx) => (
            <div
              key={idx}
              className="p-4 rounded-xl bg-muted/20 border border-border/60 flex flex-col justify-between"
            >
              <div>
                <span className="px-2 py-0.5 rounded bg-card border border-border text-[10px] font-bold text-teal">
                  {s.buttonLabel}
                </span>
                <h5 className="text-xs font-bold text-foreground mt-2">{s.title}</h5>
                <p className="text-[11px] text-muted-foreground mt-1 leading-relaxed">{s.desc}</p>
              </div>

              <div className="mt-4 pt-3 border-t border-border flex flex-col gap-2 text-xs">
                {s.isJson ? (
                  <a
                    href={s.html}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full inline-flex items-center justify-center rounded-lg bg-teal/10 text-teal hover:bg-teal/20 px-3 py-1.5 text-xs font-semibold transition-colors"
                  >
                    View 55-Metric JSON Matrix →
                  </a>
                ) : (
                  <a
                    href={s.pdf}
                    download
                    className="w-full inline-flex items-center justify-center rounded-lg bg-teal text-white hover:bg-teal/90 px-3 py-1.5 text-xs font-semibold transition-colors shadow-xs"
                  >
                    Download PDF
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Verification & Methodological Seal */}
      <div className="p-6 rounded-2xl border border-border bg-card/60 backdrop-blur-xs space-y-4">
        <div className="flex items-start gap-3">
          <ShieldCheck className="size-5 text-teal shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-foreground">
              Dual-Format Mathematical & Parity Guarantee
            </h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Every PDF report is authored with vector geometry, standardized running headers, dynamic section tracking, and official cryptographic verification seals. Corresponding A4 HTML counterparts preserve the exact semantic structure, styling tokens, and data fidelity for instant web viewing and executive presentation.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 text-center text-xs">
          <div className="p-3 rounded-lg bg-muted/40 border border-border/50">
            <span className="block font-bold text-foreground">20 Physical Pages</span>
            <span className="text-[11px] text-muted-foreground">Executive Assessment</span>
          </div>
          <div className="p-3 rounded-lg bg-muted/40 border border-border/50">
            <span className="block font-bold text-foreground">8 Physical Pages</span>
            <span className="text-[11px] text-muted-foreground">55-Metric Diagnostic</span>
          </div>
          <div className="p-3 rounded-lg bg-muted/40 border border-border/50">
            <span className="block font-bold text-foreground">4 Physical Pages</span>
            <span className="text-[11px] text-muted-foreground">Board Scorecard</span>
          </div>
          <div className="p-3 rounded-lg bg-muted/40 border border-border/50">
            <span className="block font-bold text-foreground">9 Physical Pages</span>
            <span className="text-[11px] text-muted-foreground">Transformation Report</span>
          </div>
        </div>
      </div>
    </div>
  );
}
