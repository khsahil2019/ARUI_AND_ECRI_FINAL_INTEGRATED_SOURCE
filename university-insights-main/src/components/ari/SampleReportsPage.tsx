import React from "react";
import { REPORTS, sampleHref } from "@/lib/report-registry";
import { Download, FileText, CheckCircle2 } from "lucide-react";
import "@/styles/sample-reports.css";

type Props = {
  engine: "arii" | "arui" | "ecri" | "iira";
};

export function SampleReportsPage({ engine }: Props) {
  const isEcri = engine === "ecri";
  const isIira = engine === "iira";
  const engineTitle = isIira ? "IIRA" : isEcri ? "ECRI" : "ARII";
  const metricsCount = isIira
    ? "55 IIRA Canonical Metrics · 25 Evidence Packs"
    : isEcri
      ? "132 ECRI Canonical Metrics"
      : "143 ARII Canonical Metrics";

  return (
    <section className="sample-reports">
      <header>
        <p className="eyebrow">{engineTitle} · CANONICAL REPORT LIBRARY</p>
        <h1>Explore the Reports</h1>
        <p>
          Illustrative examples only. Institutional reports are generated from a frozen assessment run and its canonical metric registry ({metricsCount}).
        </p>
      </header>
      <div className="report-grid">
        {REPORTS.map((r) => (
          <article className="report-card" key={r.id}>
            <div>
              <div className="flex items-center gap-1.5 mb-2">
                <span className="px-2 py-0.5 rounded bg-teal/10 text-teal text-[10px] font-bold uppercase tracking-wider">
                  Full Dossier
                </span>
                <span className="text-[11px] font-mono text-muted-foreground">{r.pages} Pages</span>
              </div>
              <h2>{r.title}</h2>
              <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                Comprehensive data-dense institutional audit report with complete metric taxonomy, evidence verification, and zero blank space.
              </p>
            </div>
            <nav aria-label={`${r.title} formats`} className="mt-4 pt-3 border-t border-slate-100 flex flex-col gap-2">
              <a
                href={sampleHref(engine, r.id, "pdf")}
                download
                className="btn-download-pdf w-full flex items-center justify-center gap-2"
              >
                <Download className="size-4" /> Download PDF ({r.pages} Pages)
              </a>
              <a
                href={sampleHref(engine, r.id, "html")}
                target="_blank"
                rel="noreferrer"
                className="w-full flex items-center justify-center gap-2 py-2 text-xs font-semibold text-teal hover:bg-teal/5 border border-teal/20 rounded-lg transition-colors"
              >
                <FileText className="size-3.5" /> View HTML Report
              </a>
            </nav>
          </article>
        ))}
      </div>
    </section>
  );
}
