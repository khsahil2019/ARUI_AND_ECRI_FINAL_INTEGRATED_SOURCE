import { createFileRoute, Link } from "@tanstack/react-router";
import { SampleReportsPage } from "@/components/ari/SampleReportsPage";
import { FileText, ArrowRight, ShieldCheck, Download, ExternalLink, Globe } from "lucide-react";

export const Route = createFileRoute("/iira/sample/reports")({
  component: IiraSampleReportsPage,
});

function IiraSampleReportsPage() {
  return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto space-y-8">
      {/* Top Banner / Breadcrumb */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-teal">
            <span>IIRA Canonical Artefacts</span>
            <span>•</span>
            <span>Metropolitan Apex University</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground mt-1">
            Official Report Catalogue (9 Canonical Outputs)
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Every sample report is generated deterministically from the canonical 55-metric assessment run (75.8% / 100) and 25 evidence dossiers.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/iira/sample/profile"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-border text-xs font-medium bg-card hover:bg-muted text-foreground transition-colors shadow-sm"
          >
            <Globe className="size-4 text-teal" />
            Public Institutional Profile
          </Link>
          <a
            href="/samples/IIRA_Website_Package.zip"
            download
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-teal text-white text-xs font-medium hover:bg-teal/90 transition-colors shadow-sm"
          >
            <Download className="size-4" />
            Website Package (.zip)
          </a>
        </div>
      </div>

      {/* Main Canonical Report Grid Component */}
      <SampleReportsPage engine="iira" />

      {/* Verification & Methodological Seal */}
      <div className="p-6 rounded-xl border border-border bg-card/60 backdrop-blur-sm space-y-4">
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
