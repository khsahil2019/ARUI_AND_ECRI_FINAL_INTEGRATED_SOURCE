import { createFileRoute } from "@tanstack/react-router";
export const Route = createFileRoute("/arui/sample/what")({ component: Page });
function Page() {
  return (
    <div className="mx-auto max-w-4xl">
      <div className="text-xs font-bold uppercase tracking-wider text-teal">What is ARII?</div>
      <h1 className="mt-2 text-3xl font-bold">A structured view of institutional AI resilience.</h1>
      <p className="mt-5 text-muted-foreground leading-8">
        ARII asks whether AI-related capability is present, operating, evidenced and adaptable
        across the Institution. It combines a versioned 143-metric registry with evidence
        intelligence and deterministic scoring.
      </p>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {[
          ["Capability", "What exists?"],
          ["Implementation", "What is actually happening?"],
          ["Evidence", "What records support the claim?"],
        ].map(([a, b]) => (
          <div className="rounded-2xl border border-border p-6" key={a}>
            <b>{a}</b>
            <p className="mt-2 text-sm text-muted-foreground">{b}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
