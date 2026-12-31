import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { AlertTriangle, CheckCircle2, FileText, Users } from "lucide-react";
import { MiraShell } from "@/components/mira/MiraShell";
import { miraApi } from "@/api/mira";

export const Route = createFileRoute("/mira/engines/$code")({
  component: MiraEngineDetailPage,
});

export function MiraEngineDetailPage() {
  const { code } = Route.useParams();
  const [detail, setDetail] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    miraApi
      .getEngineDetail(code)
      .then(setDetail)
      .catch((err) => setError(err?.message || "Failed to load engine details"))
      .finally(() => setLoading(false));
  }, [code]);

  const eng = detail?.engine;
  const spec = eng?.detailSpec || {};

  return (
    <MiraShell
      title={eng ? `${eng.code} — ${eng.name}` : `${code} Engine Specification`}
      subtitle={eng?.whatItAssesses || "Detailed MIRA engine architecture, scope, roles, and limitations."}
      breadcrumbs={[
        { label: "Home", to: "/" },
        { label: "11-Engine Catalogue", to: "/mira/engines" },
        { label: code.toUpperCase() },
      ]}
      actions={
        <Link
          to="/mira/engines"
          className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          Back to All 11 Engines
        </Link>
      }
    >
      {loading && <div className="py-16 text-center text-sm text-slate-500">Loading engine specification…</div>}
      {error && <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">{error}</div>}

      {!loading && eng && (
        <div className="space-y-8">
          {/* Readiness Gate Alert if Incomplete */}
          {!eng.isNormalActivationAllowed && (
            <div className="rounded-xl border border-amber-300 bg-amber-50 p-5 text-xs text-amber-950 flex items-start gap-3">
              <AlertTriangle className="size-5 text-amber-700 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <div className="font-bold text-sm">Readiness Gate: {eng.readinessStatus} (SHR-14)</div>
                <p>
                  {eng.sourceStatusLabel}. In compliance with MIRA developer rules, incomplete engines cannot be normally activated or assigned fabricated questions/scores unless a Super Admin records an explicit documented override.
                </p>
              </div>
            </div>
          )}

          {/* Core Section 9 Specification Grid */}
          <div className="grid gap-5 md:grid-cols-2">
            {[
              { label: "Purpose", text: spec.purpose },
              { label: "Institutional Value", text: spec.institutionalValue },
              { label: "What It Measures", text: spec.whatItMeasures },
              { label: "Score Interpretation & Confidence", text: spec.scoreInterpretation },
              { label: "Improvement Use", text: spec.improvementUse },
              { label: "Quarterly Reassessment Cadence", text: spec.quarterlyReassessment },
              { label: "Indicative NAAC / NIRF Crosswalk", text: `${eng.indicativeNaac || ""} ${eng.indicativeNirf || ""}`.trim() },
              { label: "Exclusions & Limitations", text: spec.exclusionsAndLimitations },
            ].map((block, i) => (
              <section key={i} className="rounded-xl border border-slate-200 bg-white p-5 space-y-2">
                <h2 className="text-xs font-bold uppercase tracking-wider text-[#0f4c5c]">{block.label}</h2>
                <p className="text-sm text-slate-700 leading-relaxed">{block.text || "Specified in MIRA master."}</p>
              </section>
            ))}
          </div>

          {/* Dimensions, Participants, Evidence Categories, Stages & Outputs */}
          <div className="grid gap-5 md:grid-cols-2">
            <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
              <h3 className="font-serif text-base font-semibold text-slate-900">Dimensions &amp; Broad Assessment Areas</h3>
              <ul className="space-y-1.5 text-xs text-slate-700 list-disc pl-5">
                {(spec.dimensions || []).map((d: string, idx: number) => (
                  <li key={idx}>{d}</li>
                ))}
              </ul>
            </section>

            <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
              <h3 className="font-serif text-base font-semibold text-slate-900">Assessment Stages, Evidence &amp; Outputs</h3>
              <div className="space-y-3 text-xs text-slate-700">
                <div>
                  <strong className="text-slate-900 block mb-1">Stages:</strong>
                  <p>{(spec.assessmentStages || []).join(" → ")}</p>
                </div>
                <div>
                  <strong className="text-slate-900 block mb-1">Evidence Categories:</strong>
                  <p>{(spec.evidenceCategories || []).join(" · ")}</p>
                </div>
                <div>
                  <strong className="text-slate-900 block mb-1">Expected Outputs:</strong>
                  <p>{(spec.outputs || []).join(" · ")}</p>
                </div>
              </div>
            </section>
          </div>

          {/* Roles from Excel Role Master */}
          <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="size-4 text-[#0f4c5c]" />
                <h3 className="font-serif text-lg font-semibold text-slate-900">
                  Institutional Roles Mapped ({detail.roles.length})
                </h3>
              </div>
              <span className="text-xs text-slate-500">From MIRA Role Master (email-deduplicated)</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2 pr-4 font-semibold">Scope</th>
                    <th className="py-2 pr-4 font-semibold">Role Designation</th>
                    <th className="py-2 pr-4 font-semibold">Likely Office / Dept</th>
                    <th className="py-2 pr-4 font-semibold">MIRA Workflow Role</th>
                    <th className="py-2 font-semibold">Responsibility Scope</th>
                  </tr>
                </thead>
                <tbody>
                  {detail.roles.map((r: any) => (
                    <tr key={r.id} className="border-b border-slate-100 align-top">
                      <td className="py-2.5 pr-4 font-mono font-semibold text-slate-700">{r.engine_code}</td>
                      <td className="py-2.5 pr-4 font-semibold text-slate-900">{r.role_title}</td>
                      <td className="py-2.5 pr-4 text-slate-600">{r.likely_department}</td>
                      <td className="py-2.5 pr-4 text-[#0f4c5c] font-medium">{r.workflow_role}</td>
                      <td className="py-2.5 text-slate-600">{r.responsibility_scope}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Responsibility Map Rows */}
          {detail.responsibilityMappings?.length > 0 && (
            <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
              <div className="flex items-center gap-2">
                <FileText className="size-4 text-[#0f4c5c]" />
                <h3 className="font-serif text-lg font-semibold text-slate-900">
                  Metric-Level Responsibility &amp; Evidence Map ({detail.responsibilityMappings.length})
                </h3>
              </div>
              <div className="overflow-x-auto max-h-[420px]">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="sticky top-0 bg-white">
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="py-2 pr-3 font-semibold">Metric</th>
                      <th className="py-2 pr-3 font-semibold">Assessment Area</th>
                      <th className="py-2 pr-3 font-semibold">Evidence / Information Request</th>
                      <th className="py-2 pr-3 font-semibold">Primary Role</th>
                      <th className="py-2 font-semibold">Default Collaboration</th>
                    </tr>
                  </thead>
                  <tbody>
                    {detail.responsibilityMappings.map((m: any) => (
                      <tr key={m.id} className="border-b border-slate-100 align-top">
                        <td className="py-2 pr-3 font-mono font-semibold text-slate-800">{m.metric_code}</td>
                        <td className="py-2 pr-3 font-medium text-slate-900">{m.metric_area}</td>
                        <td className="py-2 pr-3 text-slate-600">{m.evidence_request}</td>
                        <td className="py-2 pr-3 font-medium text-[#0f4c5c]">{m.primary_role_title}</td>
                        <td className="py-2 text-slate-600">{m.default_collaboration_mode}</td>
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
