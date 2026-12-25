import { createFileRoute } from "@tanstack/react-router";
export const Route = createFileRoute("/arii/sample/why")({ component: Page });
function Page() {
  return (
    <div className="mx-auto max-w-4xl">
      <div className="text-xs font-bold uppercase tracking-wider text-teal">Why ARII?</div>
      <h1 className="mt-2 text-3xl font-bold">
        Because AI resilience is bigger than an AI policy.
      </h1>
      <div className="mt-7 space-y-4">
        {[
          "Leadership needs a common institutional picture.",
          "Policies must connect to real implementation.",
          "Evidence must be traceable to the underlying source.",
          "AI change requires capability, not only technology.",
          "Improvement needs a frozen baseline and repeatable reassessment.",
        ].map((x) => (
          <div className="rounded-xl border border-border bg-card p-5 font-semibold" key={x}>
            ✓ {x}
          </div>
        ))}
      </div>
    </div>
  );
}
