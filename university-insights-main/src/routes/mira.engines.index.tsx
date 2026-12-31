import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { AlertCircle, ArrowRight, CheckCircle2, Clock, Layers } from "lucide-react";
import { MiraShell } from "@/components/mira/MiraShell";
import { miraApi } from "@/api/mira";

export const Route = createFileRoute("/mira/engines/")({
  component: MiraEnginesCataloguePage,
});

function readinessBadge(status: string, allowed: boolean) {
  if (allowed) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800 border border-emerald-200">
        <CheckCircle2 className="size-3" /> Production Ready
      </span>
    );
  }
  if (status === "ROLE_EVIDENCE_MAPPED") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 border border-amber-200">
        <Clock className="size-3" /> Role &amp; Evidence Mapped
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700 border border-slate-300">
      <AlertCircle className="size-3" /> Mapping Incomplete
    </span>
  );
}

export function MiraEnginesCataloguePage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<"ALL" | "READY" | "INCOMPLETE">("ALL");

  useEffect(() => {
    miraApi
      .listEngines()
      .then(setData)
      .catch((err) => setError(err?.message || "Failed to load engine register"))
      .finally(() => setLoading(false));
  }, []);

  const engines = (data?.engines || []).filter((e: any) => {
    if (filter === "READY") return e.isNormalActivationAllowed;
    if (filter === "INCOMPLETE") return !e.isNormalActivationAllowed;
    return true;
  });

  return (
    <MiraShell
      title="MIRA 11-Engine Assessment Catalogue"
      subtitle="Transparent register of MIRA higher-education engines derived from the authoritative Engine & Role Responsibility Master. Only verified, complete methodology masters are enabled for normal institutional assessment activation."
      breadcrumbs={[{ label: "Home", to: "/" }, { label: "11-Engine Catalogue" }]}
      actions={
        <div className="flex items-center gap-1.5 bg-white p-1 rounded-lg border border-slate-200 text-xs">
          {(["ALL", "READY", "INCOMPLETE"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-md font-semibold transition-colors ${
                filter === f ? "bg-[#0f4c5c] text-white" : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              {f === "ALL" ? `All (${data?.totalEngines || 11})` : f === "READY" ? `Production Ready (${data?.productionReadyCount || 3})` : `Pending Masters (${data?.mappingIncompleteCount || 8})`}
            </button>
          ))}
        </div>
      }
    >
      {loading && <div className="py-16 text-center text-sm text-slate-500">Loading MIRA Engine Register…</div>}
      {error && <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">{error}</div>}

      {!loading && !error && (
        <div className="space-y-8">
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {engines.map((eng: any) => (
              <article
                key={eng.code}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 shadow-sm hover:border-[#0f4c5c]/50 transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-md bg-slate-900 px-2.5 py-1 text-xs font-bold tracking-wider text-white">
                      {eng.code}
                    </span>
                    {readinessBadge(eng.readinessStatus, eng.isNormalActivationAllowed)}
                  </div>

                  <div>
                    <h2 className="font-serif text-lg font-semibold text-slate-900">{eng.name}</h2>
                    <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">{eng.whatItAssesses}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-2 text-[11px] text-slate-600 border-t border-slate-100">
                    <div>
                      <span className="text-slate-400 block">Dimensions</span>
                      <strong className="text-slate-800">{eng.dimensionsCountLabel}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Mapped Roles</span>
                      <strong className="text-slate-800">{eng.specificRoleCount} engine + 4 common</strong>
                    </div>
                  </div>

                  <p className="text-[11px] text-slate-500">
                    <span className="font-semibold text-slate-700">Master Status:</span> {eng.sourceStatusLabel}
                  </p>
                </div>

                <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[11px] font-medium text-slate-500">
                    {eng.responsibilityMappingCount} responsibility rows
                  </span>
                  <Link
                    to="/mira/engines/$code"
                    params={{ code: eng.code }}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0f4c5c] hover:underline"
                  >
                    <span>Open Engine Details</span>
                    <ArrowRight className="size-3.5" />
                  </Link>
                </div>
              </article>
            ))}
          </div>

          {data?.openGaps?.length > 0 && (
            <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
              <div className="flex items-center gap-2">
                <Layers className="size-4 text-[#0f4c5c]" />
                <h3 className="font-serif text-lg font-semibold text-slate-900">
                  Engine Readiness &amp; Open Governance Register (GAP-01 – GAP-10)
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="py-2 pr-4 font-semibold">Gap ID</th>
                      <th className="py-2 pr-4 font-semibold">Issue</th>
                      <th className="py-2 pr-4 font-semibold">Affected Engines</th>
                      <th className="py-2 pr-4 font-semibold">Required Governance Action</th>
                      <th className="py-2 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.openGaps.map((g: any) => (
                      <tr key={g.gap_id} className="border-b border-slate-100 align-top">
                        <td className="py-2.5 pr-4 font-mono font-semibold text-slate-900">{g.gap_id}</td>
                        <td className="py-2.5 pr-4 font-medium text-slate-800">{g.issue}</td>
                        <td className="py-2.5 pr-4 text-slate-600">{g.affected_engines}</td>
                        <td className="py-2.5 pr-4 text-slate-600">{g.required_action}</td>
                        <td className="py-2.5 text-slate-700">{g.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </div>
      )}
    </MiraShell>
  );
}
