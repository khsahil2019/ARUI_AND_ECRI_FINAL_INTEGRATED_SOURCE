import React from "react";
import { REPORTS, sampleHref } from "@/lib/report-registry";
import "@/styles/sample-reports.css";

type Props = {
  engine: "arui" | "ecri";
};

export function SampleReportsPage({ engine }: Props) {
  const engineTitle = engine === "ecri" ? "ECRI" : "ARUI";

  return (
    <section className="sample-reports">
      <header>
        <p className="eyebrow">{engineTitle} · CANONICAL REPORT LIBRARY V2</p>
        <h1>Explore the Reports</h1>
        <p>
          Illustrative examples only. Institutional reports are generated from a frozen assessment run and its canonical metric registry ({engine === "ecri" ? "132 ECRI Canonical Metrics" : "143 ARUI Canonical Metrics"}).
        </p>
      </header>
      <div className="report-grid">
        {REPORTS.map((r) => (
          <article className="report-card" key={r.id}>
            <div>
              <h2>{r.title}</h2>
              <p className="text-sm text-slate-500 mt-1">{r.pages} pages · PDF and HTML</p>
            </div>
            <nav aria-label={`${r.title} formats`}>
              <a
                href={sampleHref(engine, r.id, "html")}
                target="_blank"
                rel="noreferrer"
                className="btn-read-html"
              >
                Read HTML
              </a>
              <a
                href={sampleHref(engine, r.id, "pdf")}
                download
                className="btn-download-pdf"
              >
                Download PDF
              </a>
            </nav>
          </article>
        ))}
      </div>
    </section>
  );
}
