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

export const Route = createFileRoute("/arui/sample/reports")({
  component: AruiSampleReportsView,
});

const reportCards = [
  {
    id: "RPT-ARUI-EXEC-001",
    title: "1. Executive Assessment Report",
    filename: "ARUI_Sample_Executive_Intelligence_Report.pdf",
    pageCount: "20 Pages (Exact Physical Count)",
    purpose:
      "Comprehensive executive briefing detailing institutional AI resilience positioning, strengths, priority gaps, cross-domain pathways, and 3-horizon action roadmap.",
    audience: "Vice-Chancellor, Executive Board & Academic Council",
    url: "/samples/ARUI_Sample_Executive_Intelligence_Report.pdf",
    htmlUrl: "/samples/arui/arui-executive.html",
    badge: "20-Page Full Dossier",
  },
  {
    id: "RPT-ARUI-DET-002",
    title: "2. Detailed 143-Metric Taxonomy Diagnostic",
    filename: "ARUI_Sample_Detailed_143_Metric_Diagnostic.pdf",
    pageCount: "8 Pages (Exact Physical Count)",
    purpose:
      "Exhaustive rubric-level audit documenting all 11 Domains × Canonical Metrics (143 total metrics) with implementation scores and evidence levels.",
    audience: "Deans of Faculty, Heads of Department & Academic Integrity Committees",
    url: "/samples/ARUI_Sample_Detailed_143_Metric_Diagnostic.pdf",
    htmlUrl: "/samples/arui/arui-diagnostic.html",
    badge: "8-Page Canonical Audit",
  },
  {
    id: "RPT-ARUI-BRD-003",
    title: "3. Boardroom Governance & Risk Scorecard",
    filename: "ARUI_Sample_Board_Scorecard.pdf",
    pageCount: "4 Pages (Exact Physical Count)",
    purpose:
      "High-level governance summary synthesizing AI resilience radar balance, transformation distance matrix, and strategic board risk decisions.",
    audience: "University Council, Board of Governors & Trustees",
    url: "/samples/ARUI_Sample_Board_Scorecard.pdf",
    htmlUrl: "/samples/arui/arui-board.html",
    badge: "Board Briefing",
  },
  {
    id: "RPT-ARUI-EVI-004",
    title: "4. Evidence Integrity & Verification Dossier",
    filename: "ARUI_Sample_Evidence_Integrity_Dossier.pdf",
    pageCount: "4 Pages (Exact Physical Count)",
    purpose:
      "Audit trail report demonstrating multi-source artifact corroboration, cryptographic verification hashes, and anti-gaming safeguards.",
    audience: "Quality Assurance Units, Accreditation Teams & Institutional Leadership",
    url: "/samples/ARUI_Sample_Evidence_Integrity_Dossier.pdf",
    htmlUrl: "/samples/arui/arui-evidence.html",
    badge: "Audit & Traceability",
  },
  {
    id: "RPT-ARUI-RDM-005",
    title: "5. Strategic 3-Horizon Transformation Roadmap",
    filename: "ARUI_Sample_Transformation_Roadmap.pdf",
    pageCount: "4 Pages (Exact Physical Count)",
    purpose:
      "Actionable management blueprint phasing AI capability interventions across Now (90 days), Next (12 months), and Future (24 months) horizons.",
    audience: "Transformation Taskforces & Academic Leadership",
    url: "/samples/ARUI_Sample_Transformation_Roadmap.pdf",
    htmlUrl: "/samples/arui/arui-roadmap.html",
    badge: "Action Blueprint",
  },
];

function AruiSampleReportsView() {
  return (
    <div className="max-w-5xl mx-auto px-6 py-10 space-y-8">
      {/* Header */}
      <div className="space-y-2 pb-6 border-b border-border">
        <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded bg-teal/10 text-teal text-[11px] font-bold uppercase tracking-wider">
          <FileText className="size-3.5" /> ARUI Report Centre
        </div>
        <h1 className="text-3xl font-serif font-bold text-foreground">
          Your ARUI Assessment Package
        </h1>
        <p className="text-xs text-muted-foreground">
          Canonical institutional intelligence outputs generated from the assessment for <strong>Metropolitan Apex University (ARUI v4.0 · 78.4 / 100)</strong>.
        </p>
      </div>

      {/* Canonical Report Library v2 (9 Reports: Executive, Diagnostic, Board, Evidence, Transformation, Roadmap, Parent, Student, Employer) */}
      <SampleReportsPage engine="arui" />

      {/* Reports Grid */}
      <div className="space-y-4">
        {reportCards.map((r) => (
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

        {/* First-Class Public HTML Institutional Profile Deliverable */}
        <div className="p-6 rounded-2xl bg-gradient-to-br from-card to-teal/5 border-2 border-teal/40 space-y-4 shadow-md">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-teal text-white text-[10px] font-bold uppercase tracking-wider">
                  Digital Web Deliverable
                </span>
                <span className="text-[11px] font-mono text-muted-foreground">
                  RPT-ARUI-HTML-006
                </span>
              </div>
              <h3 className="text-xl font-serif font-bold text-foreground mt-1.5 flex items-center gap-2">
                <Globe className="size-5 text-teal" /> Public ARUI Institutional Profile
              </h3>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed max-w-2xl">
                Receive a ready-to-publish, certified institutional HTML profile that can be placed
                directly on your university website or public disclosures portal to showcase
                verified AI resilience leadership.
              </p>
              <div className="flex flex-wrap items-center gap-4 mt-3 text-[11px] text-muted-foreground">
                <span>
                  <strong>Format:</strong> Standalone Responsive HTML5 + Full Web Package (.zip)
                </span>
                <span>•</span>
                <span>
                  <strong>Audience:</strong> Prospective Students, Research Sponsors, Accreditors &
                  Public
                </span>
              </div>
            </div>

            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
              <Link
                to="/arui/sample/profile"
                className="px-4 py-2 rounded-lg bg-teal text-white text-xs font-semibold flex items-center gap-1.5 hover:bg-teal/90 transition-colors shadow-sm"
              >
                <Eye className="size-3.5" /> Preview Profile
              </Link>
              <a
                href="/samples/ARUI_Institutional_Profile.html"
                download="ARUI_Institutional_Profile.html"
                className="px-4 py-2 rounded-lg bg-card border border-border hover:border-teal/50 text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                <Download className="size-3.5 text-teal" /> Download HTML
              </a>
              <a
                href="/samples/ARUI_Website_Package.zip"
                download="ARUI_Website_Package.zip"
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
                title: "Parent Interpretation Brief",
                desc: "Explains curriculum safety, AI literacy, tuition value, and career safeguards for prospective parents and families.",
                html: "/samples/arui-iar-parent.html",
                pdf: "/samples/arui-iar-parent.pdf",
              },
              {
                buttonLabel: "For Students",
                title: "Student Capability & Action Guide",
                desc: "Actionable roadmap helping students build verifiable AI fluency, critical agency, and workplace edge.",
                html: "/samples/arui-iar-student.html",
                pdf: "/samples/arui-iar-student.pdf",
              },
              {
                buttonLabel: "For Employers",
                title: "Employer Capability Brief",
                desc: "Demonstrates graduate cognitive readiness, ethical governance, and tech adaptability to industry recruiters.",
                html: "/samples/arui-iar-employer.html",
                pdf: "/samples/arui-iar-employer.pdf",
              },
              {
                buttonLabel: "Transformation Roadmap",
                title: "Institutional Transformation Roadmap",
                desc: "Phased milestone execution blueprint (Horizon 1–3) with designated owners, dependencies, and measurable KPIs.",
                html: "/samples/arui-iar-roadmap.html",
                pdf: "/samples/arui-iar-roadmap.pdf",
              },
              {
                buttonLabel: "Transformation Report",
                title: "Institutional Transformation Report",
                desc: "Deep-dive diagnostic analysis with prioritisation rationale, risk management, and governance controls.",
                html: "/samples/arui-iar-transformation.html",
                pdf: "/samples/arui-iar-transformation.pdf",
              },
              {
                buttonLabel: "Metric Coverage",
                title: "Canonical Metric Coverage (143 Metrics)",
                desc: "Row-per-metric structured audit matrix verifying full 100% coverage across all 11 domains and 25 evidence packs.",
                html: "/samples/ARUI_Canonical_Metric_Coverage.json",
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
                      View 143-Metric JSON Matrix →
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
