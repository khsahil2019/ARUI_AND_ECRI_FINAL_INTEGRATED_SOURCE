import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/iira/sample/receive")({ component: Page });

function Page() {
  return (
    <div className="mx-auto max-w-5xl px-6 py-10 space-y-6">
      <div className="text-xs font-bold uppercase tracking-wider text-teal">
        What your institution receives
      </div>
      <h1 className="mt-2 text-3xl font-bold font-serif text-foreground">
        Not just a score. A complete institutional intelligence package.
      </h1>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {[
          "Executive Assessment Report (20 Pages)",
          "Detailed 55-Metric Diagnostic (8 Pages)",
          "Board & Leadership Scorecard (4 Pages)",
          "Evidence & Integrity Dossier (4 Pages)",
          "Transformation Roadmap (4 Pages)",
          "Interactive institutional workspace",
          "Public HTML institutional profile",
          "Continuous reassessment record",
        ].map((x) => (
          <div className="rounded-2xl border border-border bg-card p-6 font-bold text-foreground" key={x}>
            {x}
          </div>
        ))}
      </div>
    </div>
  );
}

