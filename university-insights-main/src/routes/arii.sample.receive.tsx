import { createFileRoute } from "@tanstack/react-router";
export const Route = createFileRoute("/arii/sample/receive")({ component: Page });
function Page() {
  return (
    <div className="mx-auto max-w-5xl">
      <div className="text-xs font-bold uppercase tracking-wider text-teal">
        What your institution receives
      </div>
      <h1 className="mt-2 text-3xl font-bold">
        Not just a score. A complete institutional intelligence package.
      </h1>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {[
          "Executive Intelligence Report",
          "Detailed 143-Metric Diagnostic",
          "Board & Leadership Scorecard",
          "Evidence & Integrity Dossier",
          "Transformation Roadmap",
          "Interactive institutional workspace",
          "Public HTML institutional profile",
          "Continuous reassessment record",
        ].map((x) => (
          <div className="rounded-2xl border border-border bg-card p-6 font-bold" key={x}>
            {x}
          </div>
        ))}
      </div>
    </div>
  );
}
