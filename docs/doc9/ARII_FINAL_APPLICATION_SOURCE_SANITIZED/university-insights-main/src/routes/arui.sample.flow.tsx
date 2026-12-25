import { createFileRoute } from "@tanstack/react-router";
export const Route = createFileRoute("/arui/sample/flow")({ component: Page });
function Page() {
  return (
    <div className="mx-auto max-w-5xl">
      <div className="text-xs font-bold uppercase tracking-wider text-teal">
        How assessment works
      </div>
      <h1 className="mt-2 text-3xl font-bold">A controlled evidence-to-intelligence workflow.</h1>
      <div className="mt-8 space-y-3">
        {[
          "Institution context",
          "Plain-language screening and diagnostic questions",
          "Evidence upload — 15 simple evidence categories",
          "Document extraction / OCR",
          "AI-assisted structured evidence findings",
          "Claim–evidence reconciliation",
          "Deterministic ARII scoring",
          "Five reports + public profile",
          "Baseline freeze and reassessment",
        ].map((x, i) => (
          <div
            className="flex items-center gap-4 rounded-xl border border-border bg-card p-5"
            key={x}
          >
            <span className="flex size-8 items-center justify-center rounded-full bg-teal/10 text-xs font-bold text-teal">
              {i + 1}
            </span>
            <b>{x}</b>
          </div>
        ))}
      </div>
    </div>
  );
}
