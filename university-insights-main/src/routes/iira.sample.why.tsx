import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/iira/sample/why")({ component: Page });

function Page() {
  return (
    <div className="mx-auto max-w-4xl px-6 py-10 space-y-6">
      <div className="text-xs font-bold uppercase tracking-wider text-teal">Why IIRA?</div>
      <h1 className="mt-2 text-3xl font-bold font-serif text-foreground">
        Because industry integration is bigger than an advisory board.
      </h1>
      <div className="mt-7 space-y-4">
        {[
          "Leadership needs a common institutional picture of industry collaboration.",
          "Corporate MOUs must connect to real classroom and lab implementation.",
          "Evidence must be traceable to underlying tripartite contracts and verified records.",
          "Workforce relevance requires authentic capability, not just internships.",
          "Improvement needs a frozen baseline and repeatable reassessment.",
        ].map((x) => (
          <div className="rounded-xl border border-border bg-card p-5 font-semibold text-foreground flex items-center gap-3" key={x}>
            <span className="text-teal font-bold">✓</span>
            <span>{x}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

