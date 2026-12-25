import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/iira/sample/methodology")({ component: Page });

function Page() {
  return (
    <div className="mx-auto max-w-5xl px-6 py-10 space-y-6">
      <div className="text-xs font-bold uppercase tracking-wider text-teal">Methodology</div>
      <h1 className="mt-2 text-3xl font-bold font-serif text-foreground">
        IIRA v3.0 · 11 dimensions · 55 metrics
      </h1>
      <p className="mt-4 text-muted-foreground leading-relaxed">
        The registry is the source of truth. Historical score runs remain pinned to their
        methodology version. Scoring is server-side and reproducible from frozen inputs.
      </p>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {[
          ["System", "Institutional capability, policy and partnership governance"],
          ["Implementation", "Operational practice, curriculum co-design and WIL placement adoption"],
          ["Outcome", "Observable effect, graduate career mobility and enterprise research yields"],
        ].map(([a, b]) => (
          <div className="rounded-2xl border border-border bg-card p-6" key={a}>
            <b className="text-teal">{a}</b>
            <p className="mt-2 text-sm text-muted-foreground">{b}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

