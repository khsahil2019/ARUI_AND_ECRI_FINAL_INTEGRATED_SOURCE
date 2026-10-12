import { createFileRoute } from "@tanstack/react-router";
export const Route = createFileRoute("/arui/sample/methodology")({ component: Page });
function Page() {
  return (
    <div className="mx-auto max-w-5xl">
      <div className="text-xs font-bold uppercase tracking-wider text-teal">Methodology</div>
      <h1 className="mt-2 text-3xl font-bold">ARUI v4.0 · 11 domains · 143 metrics</h1>
      <p className="mt-4 text-muted-foreground">
        The registry is the source of truth. Historical score runs remain pinned to their
        methodology version. Scoring is server-side and reproducible from frozen inputs.
      </p>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {[
          ["System", "Institutional capability and governance"],
          ["Implementation", "Operational practice and adoption"],
          ["Outcome", "Observable effect and institutional resilience"],
        ].map(([a, b]) => (
          <div className="rounded-2xl border border-border p-6" key={a}>
            <b className="text-teal">{a}</b>
            <p className="mt-2 text-sm text-muted-foreground">{b}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
