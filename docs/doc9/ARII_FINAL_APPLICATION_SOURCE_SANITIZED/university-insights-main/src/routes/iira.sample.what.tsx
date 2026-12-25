import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/iira/sample/what")({ component: Page });

function Page() {
  return (
    <div className="mx-auto max-w-4xl px-6 py-10 space-y-6">
      <div className="text-xs font-bold uppercase tracking-wider text-teal">What is IIRA?</div>
      <h1 className="mt-2 text-3xl font-bold font-serif text-foreground">
        A structured view of institutional industry integration.
      </h1>
      <p className="mt-5 text-muted-foreground leading-8">
        IIRA asks whether industry-related capability is present, operating, evidenced and adaptable
        across the Institution. It combines a versioned 55-metric registry with evidence
        intelligence and deterministic scoring.
      </p>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {[
          ["Capability", "What exists?"],
          ["Implementation", "What is actually happening?"],
          ["Evidence", "What records support the claim?"],
        ].map(([a, b]) => (
          <div className="rounded-2xl border border-border bg-card p-6" key={a}>
            <b className="text-foreground">{a}</b>
            <p className="mt-2 text-sm text-muted-foreground">{b}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

