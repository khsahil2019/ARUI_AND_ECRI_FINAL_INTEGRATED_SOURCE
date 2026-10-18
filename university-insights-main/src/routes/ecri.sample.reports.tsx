import { createFileRoute, Link } from "@tanstack/react-router";
import {
  FileText,
  Download,
  Eye,
  CheckCircle2,
  Layers,
  ArrowRight,
  ShieldCheck,
  Award,
  Sparkles,
  BarChart3,
  Globe,
} from "lucide-react";
import { SampleReportsPage } from "@/components/ari/SampleReportsPage";

export const Route = createFileRoute("/ecri/sample/reports")({
  component: EcriSampleReportsView,
});

const reportCards = [
  {
    id: "RPT-ECRI-EXEC-001",
    title: "1. Executive Assessment Report",
    filename: "ECRI_Sample_Executive_Report.pdf",
    pageCount: "20 Pages (Exact Physical Count)",
    purpose:
      "Comprehensive executive briefing detailing institutional employability positioning, strengths, priority gaps, cross-domain pathways, and 3-horizon action roadmap.",
    audience: "Vice-Chancellor, Executive Board & Academic Council",
    url: "/samples/ECRI_Sample_Executive_Report.pdf",
    htmlUrl: "/samples/ecri/ecri-executive.html",
    badge: "20-Page Full Dossier",
  },
  {
    id: "RPT-ECRI-DET-002",
    title: "2. Detailed 132-Metric Taxonomy Diagnostic",
    filename: "ECRI_Sample_Detailed_132_Metric_Report.pdf",
    pageCount: "8 Pages (Exact Physical Count)",
    purpose:
      "Exhaustive rubric-level audit documenting all 11 Dimensions × 12 Canonical Metrics (132 total metrics) with implementation scores and evidence levels.",
    audience: "Deans of Faculty, Heads of Department & Curriculum Committees",
    url: "/samples/ECRI_Sample_Detailed_132_Metric_Report.pdf",
    htmlUrl: "/samples/ecri/ecri-diagnostic.html",
    badge: "8-Page Canonical Audit",
  },
  {
    id: "RPT-ECRI-BRD-003",
    title: "3. Boardroom Governance & Risk Scorecard",
    filename: "ECRI_Sample_Board_Scorecard.pdf",
    pageCount: "4 Pages (Exact Physical Count)",
    purpose:
      "High-level governance summary synthesizing capability radar balance, transformation distance matrix, and strategic board decisions.",
    audience: "University Council, Board of Governors & Trustees",
    url: "/samples/ECRI_Sample_Board_Scorecard.pdf",
    htmlUrl: "/samples/ecri/ecri-board.html",
    badge: "Board Briefing",
  },
  {
    id: "RPT-ECRI-EVI-004",
    title: "4. Evidence Integrity & Verification Dossier",
    filename: "ECRI_Sample_Evidence_Integrity_Dossier.pdf",
    pageCount: "4 Pages (Exact Physical Count)",
    purpose:
      "Audit trail report demonstrating multi-source artifact corroboration, cryptographic verification hashes, and anti-gaming safeguards.",
    audience: "Quality Assurance Units, Accreditation Teams & Institutional Leadership",
    url: "/samples/ECRI_Sample_Evidence_Integrity_Dossier.pdf",
    htmlUrl: "/samples/ecri/ecri-evidence.html",
    badge: "Audit & Traceability",
  },
  {
    id: "RPT-ECRI-RDM-005",
    title: "5. Strategic 3-Horizon Transformation Roadmap",
    filename: "ECRI_Sample_Transformation_Roadmap.pdf",
    pageCount: "4 Pages (Exact Physical Count)",
    purpose:
      "Actionable management blueprint phasing capability interventions across Now (90 days), Next (12 months), and Future (24 months) horizons.",
    audience: "Transformation Taskforces & Academic Leadership",
    url: "/samples/ECRI_Sample_Transformation_Roadmap.pdf",
    htmlUrl: "/samples/ecri/ecri-roadmap.html",
    badge: "Action Blueprint",
  },
];

function EcriSampleReportsView() {
  return (
    <div className="max-w-5xl mx-auto px-6 py-10 space-y-8">
      {/* Header */}
      <div className="space-y-2 pb-6 border-b border-border">
        <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded bg-teal/10 text-teal text-[11px] font-bold uppercase tracking-wider">
          <FileText className="size-3.5" /> ECRI Report Centre
        </div>
        <h1 className="text-3xl font-serif font-bold text-foreground">
          Your ECRI Assessment Package
        </h1>
        <p className="text-xs text-muted-foreground">
          Canonical institutional intelligence outputs generated from the assessment for <strong>Metropolitan Apex University (ECRI v6.0 · 74.8 / 100)</strong>.
        </p>
      </div>

      {/* Canonical Report Library v2 (9 Reports: Executive, Diagnostic, Board, Evidence, Transformation, Roadmap, Parent, Student, Employer) */}
      <SampleReportsPage engine="ecri" />

      {/* Reports Grid */}
      <div className="space-y-4">
        {reportCards.map((r, idx) => (
          <div
            key={r.id}
            className="p-6 rounded-2xl bg-card border border-border hover:border-teal/50 transition-all space-y-4 shadow-sm"
          >
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-teal/10 text-teal text-[10px] font-bold uppercase tracking-wider">
                    {r.badge}
                  </span>
                  <span className="text-[11px] font-mono text-muted-foreground">{r.id}</span>
                </div>
                <h3 className="text-lg font-bold text-foreground mt-1.5">{r.title}</h3>
                <p className="text-xs text-muted-foreground mt-1 leading-relaxed max-w-2xl">
                  {r.purpose}
                </p>
                <div className="flex flex-wrap items-center gap-4 mt-3 text-[11px] text-muted-foreground">
                  <span>
                    <strong>Audience:</strong> {r.audience}
                  </span>
                  <span>•</span>
                  <span>
                    <strong>Scope:</strong> {r.pageCount}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
                <a
                  href={r.url}
                  target="_blank"
                  rel="noreferrer"
                  download
                  className="px-4 py-2 rounded-lg bg-teal text-white text-xs font-semibold flex items-center gap-1.5 hover:bg-teal/90 transition-colors shadow-sm"
                >
                  <Download className="size-3.5" /> Download PDF
                </a>
                <a
                  href={r.htmlUrl}
                  download
                  className="px-4 py-2 rounded-lg bg-card border border-border hover:border-teal/50 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <Download className="size-3.5 text-teal" /> Download HTML File
                </a>
              </div>
            </div>
          </div>
        ))}

        {/* 6. First-Class Public HTML Institutional Profile Deliverable (Instruction #33-#37) */}
        <div className="p-6 rounded-2xl bg-gradient-to-br from-card to-teal/5 border-2 border-teal/40 space-y-4 shadow-md">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-teal text-white text-[10px] font-bold uppercase tracking-wider">
                  Digital Web Deliverable
                </span>
                <span className="text-[11px] font-mono text-muted-foreground">
                  RPT-ECRI-HTML-006
                </span>
              </div>
              <h3 className="text-xl font-serif font-bold text-foreground mt-1.5 flex items-center gap-2">
                <Globe className="size-5 text-teal" /> Public ECRI Institutional Profile
              </h3>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed max-w-2xl">
                Receive a ready-to-publish, certified institutional HTML profile that can be placed
                directly on your university website or student admission portal to showcase verified
                employability leadership.
              </p>
              <div className="flex flex-wrap items-center gap-4 mt-3 text-[11px] text-muted-foreground">
                <span>
                  <strong>Format:</strong> Standalone Responsive HTML5 + Full Web Package (.zip)
                </span>
                <span>•</span>
                <span>
                  <strong>Audience:</strong> Prospective Students, Corporate Recruiters, Regulators
                  & Public
                </span>
              </div>
            </div>

            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
              <Link
                to="/ecri/sample/profile"
                className="px-4 py-2 rounded-lg bg-teal text-white text-xs font-semibold flex items-center gap-1.5 hover:bg-teal/90 transition-colors shadow-sm"
              >
                <Eye className="size-3.5" /> Preview Profile
              </Link>
              <a
                href="/samples/ECRI_Institutional_Profile.html"
                download="ECRI_Institutional_Profile.html"
                className="px-4 py-2 rounded-lg bg-card border border-border hover:border-teal/50 text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                <Download className="size-3.5 text-teal" /> Download HTML
              </a>
              <a
                href="/samples/ECRI_Website_Package.zip"
                download="ECRI_Website_Package.zip"
                className="px-4 py-2 rounded-lg bg-card border border-border hover:border-teal/50 text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                <Download className="size-3.5 text-teal" /> Website Package (.zip)
              </a>
            </div>
          </div>
        </div>

        {/* Stakeholder Reports & Transformation Deliverables */}
        <div className="pt-6 border-t border-border">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-xl font-serif font-bold text-foreground">Stakeholder Intelligence & Transformation Packs</h2>
              <p className="text-xs text-muted-foreground mt-0.5">Illustrative multi-audience briefs and action blueprints (available in interactive HTML and PDF).</p>
            </div>
            <a
              href="/samples/index.html"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal hover:underline"
            >
              <Globe className="size-3.5" /> Full Samples Library Index →
            </a>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                buttonLabel: "For Parents",
                title: "Parent Employability Guide",
                desc: "Explains graduate career trajectories, industry credentials, and placement outcomes for families and supporters.",
                html: "/samples/ecri-parent.html",
                pdf: "/samples/ecri-parent.pdf",
              },
              {
                buttonLabel: "For Students",
                title: "Student Career Action Roadmap",
                desc: "Actionable roadmap guiding students through industry micro-credentials, portfolios, and accredited WIL internships.",
                html: "/samples/ecri-student.html",
                pdf: "/samples/ecri-student.pdf",
              },
              {
                buttonLabel: "For Employers",
                title: "Employer Partnership Brief",
                desc: "Demonstrates university co-op pipelines, curriculum co-design, and job-ready talent benchmarks to industry recruiters.",
                html: "/samples/ecri-employer.html",
                pdf: "/samples/ecri-employer.pdf",
              },
              {
                buttonLabel: "Transformation Roadmap",
                title: "Institutional Transformation Roadmap",
                desc: "Phased milestone execution blueprint (Horizon 1–3) for institutional career services and accredited WIL scale.",
                html: "/samples/ecri-roadmap.html",
                pdf: "/samples/ecri-roadmap.pdf",
              },
              {
                buttonLabel: "Transformation Report",
                title: "Institutional Transformation Report",
                desc: "Deep-dive diagnostic analysis with employer engagement rationale, governance, and career outcomes audit.",
                html: "/samples/ecri-transformation.html",
                pdf: "/samples/ecri-transformation.pdf",
              },
              {
                buttonLabel: "Metric Coverage",
                title: "Canonical Metric Coverage (132 Metrics)",
                desc: "Row-per-metric structured audit matrix verifying full 100% coverage across all 11 dimensions and 25 evidence packs.",
                html: "/samples/ECRI_Canonical_Metric_Coverage.json",
                isJson: true,
              },
            ].map((s, idx) => (
              <div key={idx} className="p-4 rounded-xl border border-border bg-card/60 flex flex-col justify-between hover:border-teal/50 transition-colors shadow-sm">
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="px-2 py-0.5 rounded bg-teal/10 text-teal font-bold text-[10px] uppercase tracking-wider">
                      {s.buttonLabel}
                    </span>
                  </div>
                  <h4 className="font-semibold text-sm text-foreground">{s.title}</h4>
                  <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{s.desc}</p>
                </div>
                <div className="mt-4 pt-3 border-t border-border flex flex-col gap-2 text-xs">
                  {s.isJson ? (
                    <a href={s.html} target="_blank" rel="noreferrer" className="w-full inline-flex items-center justify-center rounded-lg bg-teal/10 text-teal hover:bg-teal/20 px-3 py-1.5 text-xs font-semibold transition-colors">
                      View 132-Metric JSON Matrix →
                    </a>
                  ) : (
                    <>
                      <a
                        href={s.pdf}
                        target="_blank"
                        rel="noreferrer"
                        download
                        className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-teal text-white hover:bg-teal/90 px-3 py-2 text-xs font-semibold transition-colors shadow-sm"
                      >
                        <Download className="size-3.5" /> Download PDF
                      </a>
                      <a
                        href={s.html}
                        download
                        className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-card border border-border hover:border-teal/50 px-3 py-1.5 text-xs font-semibold transition-colors"
                      >
                        <Download className="size-3.5 text-teal" /> Download HTML File
                      </a>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
