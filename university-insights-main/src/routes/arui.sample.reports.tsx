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
    badge: "20-Page Full Dossier",
  },
  {
    id: "RPT-ARUI-DET-002",
    title: "2. Detailed 143-Metric Taxonomy Diagnostic",
    filename: "ARUI_Sample_Detailed_143_Metric_Diagnostic.pdf",
    pageCount: "14 Pages (Exact Physical Count)",
    purpose:
      "Exhaustive rubric-level audit documenting all 11 Domains × Canonical Metrics (143 total metrics) with implementation scores and evidence levels.",
    audience: "Deans of Faculty, Heads of Department & Academic Integrity Committees",
    url: "/samples/ARUI_Sample_Detailed_143_Metric_Diagnostic.pdf",
    badge: "143 Canonical Metrics",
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
    badge: "Action Blueprint",
  },
];

function AruiSampleReportsView() {
  return (
    <div className="max-w-5xl mx-auto px-6 py-10 space-y-8">
      {/* Header */}
      <div className="space-y-2 pb-6 border-b border-border">
        <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded bg-teal/10 text-teal text-[11px] font-bold uppercase tracking-wider">
          <FileText className="size-3.5" /> IAR Index Report Centre
        </div>
        <h1 className="text-3xl font-serif font-bold text-foreground">
          Your IAR Index Assessment Package
        </h1>
        <p className="text-xs text-muted-foreground">
          Five institutional intelligence outputs plus audience-specific reports generated from the single canonical
          assessment for <strong>Metropolitan Apex University (IAR Index methodology · 78.4 / 100)</strong>.
        </p>
      </div>

      <div className="rounded-xl border border-teal/30 bg-teal/5 p-5 space-y-2">
        <h2 className="text-lg font-semibold text-foreground">Three audience-specific perspectives</h2>
        <p className="text-sm text-muted-foreground">Separate reports for parents, students and employers explain what this institution’s findings mean to each audience. Live reports are generated from the active assessment inside the institutional workspace.</p>
        <div className="flex flex-wrap gap-2">
          <Link to="/arui/audience-reports" className="inline-flex items-center rounded-lg bg-teal px-4 py-2 text-xs font-semibold text-white">Open Parent, Student & Employer Reports</Link>
          <Link to="/arui/transformation" className="inline-flex items-center rounded-lg border border-border px-4 py-2 text-xs font-semibold">Open Quarterly Transformation Tracker</Link>
        </div>
      </div>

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

              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={r.url}
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-2 rounded-lg bg-teal text-white text-xs font-semibold flex items-center gap-1.5 hover:bg-teal/90 transition-colors shadow-sm"
                >
                  <Download className="size-3.5" /> Download PDF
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
      </div>
    </div>
  );
}
