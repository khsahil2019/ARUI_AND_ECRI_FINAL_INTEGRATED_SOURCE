import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/iira/sample/flow")({ component: Page });

function Page() {
  return (
    <div className="mx-auto max-w-5xl px-6 py-10 space-y-6">
      <div className="text-xs font-bold uppercase tracking-wider text-teal">
        How assessment works
      </div>
      <h1 className="mt-2 text-3xl font-bold font-serif text-foreground">
        A controlled evidence-to-intelligence workflow.
      </h1>
      <div className="mt-8 space-y-3">
        {[
          "Institutional context & mandate calibration",
          "Plain-language screening and diagnostic questions",
          "Evidence upload — 25 canonical evidence packs",
          "Document extraction / OCR & verification",
          "AI-assisted structured evidence findings",
          "Claim–evidence reconciliation & anti-gaming audit",
          "Deterministic IIRA scoring across 11 dimensions",
          "Nine canonical reports + public institutional profile",
          "Baseline freeze and longitudinal annual reassessment",
        ].map((x, i) => (
          <div
            className="flex items-center gap-4 rounded-xl border border-border bg-card p-5"
            key={x}
          >
            <span className="flex size-8 items-center justify-center rounded-full bg-teal/10 text-xs font-bold text-teal">
              {i + 1}
            </span>
            <b className="text-foreground">{x}</b>
          </div>
        ))}
      </div>
    </div>
  );
}

