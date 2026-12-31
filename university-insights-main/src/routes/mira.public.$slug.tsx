import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2, Code2, Globe, Lock } from "lucide-react";
import { miraApi } from "@/api/mira";

export const Route = createFileRoute("/mira/public/$slug")({
  validateSearch: (search: Record<string, unknown>): { preview?: string; embed?: string } => ({
    ...(typeof search["preview"] === "string" ? { preview: search["preview"] } : {}),
    ...(typeof search["embed"] === "string" ? { embed: search["embed"] } : {}),
  }),
  component: MiraPublicProfilePage,
});

export function MiraPublicProfilePage() {
  const { slug } = Route.useParams();
  const search = Route.useSearch();
  const isPreview = search.preview === "1";

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copiedEmbed, setCopiedEmbed] = useState(false);

  useEffect(() => {
    setLoading(true);
    miraApi
      .getPublicProfile(slug, isPreview)
      .then(setData)
      .catch((err) => setError(err?.message || "Public profile unavailable."))
      .finally(() => setLoading(false));
  }, [slug, isPreview]);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-[#f8fafc] text-sm text-slate-500">Loading MIRA institutional profile…</div>;
  }

  if (error || !data?.profile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8fafc] px-4">
        <div className="max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center space-y-3 shadow-sm">
          <Lock className="size-8 text-amber-600 mx-auto" />
          <h1 className="font-serif text-xl font-semibold text-slate-900">Public Institutional Profile Locked</h1>
          <p className="text-xs text-slate-600 leading-relaxed">{error}</p>
        </div>
      </div>
    );
  }

  const p = data.profile;
  const shareUrl = typeof window !== "undefined" ? `${window.location.origin}/mira/public/${p.publicSlug}` : "";
  const embedSnippet = `<iframe src="${shareUrl}?embed=1" title="${p.institution.name} MIRA Profile" width="100%" height="900" style="border:0;border-radius:12px;"></iframe>`;

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900">
      <div className="mx-auto max-w-6xl px-5 py-10 space-y-8">
        {data.publicationStatus !== "PUBLISHED" && (
          <div className="rounded-xl border border-amber-300 bg-amber-50 px-5 py-3 text-xs font-semibold text-amber-950">
            DRAFT PREVIEW MODE — Status: {data.publicationStatus}. Not publicly accessible until approved by Institutional Authority.
          </div>
        )}

        <header className="rounded-2xl border border-slate-200 border-t-4 border-t-[#0f4c5c] bg-white p-8 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-[#0f4c5c]">
              <Globe className="size-3.5" /> MIRA Approved Institutional Profile
            </span>
            {!search.embed && (
              <button
                onClick={() => {
                  navigator.clipboard?.writeText(embedSnippet);
                  setCopiedEmbed(true);
                  setTimeout(() => setCopiedEmbed(false), 2500);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Code2 className="size-3.5" /> {copiedEmbed ? "Embed Code Copied!" : "Copy Website Embed Code"}
              </button>
            )}
          </div>

          <div>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-slate-900">{p.institution.name}</h1>
            <p className="mt-2 text-sm text-slate-600 max-w-3xl">
              {p.institution.institutionCode} · {p.institution.institutionType} · {p.institution.location}. Evaluated under MIRA methodology tracking capability maturity, implementation, and verified documentary evidence coverage.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-slate-100 text-xs">
            <div><span className="text-slate-500 block">Cycle</span><strong className="text-sm">{p.cycle.cycleCode}</strong></div>
            <div><span className="text-slate-500 block">Composite Readiness</span><strong className="text-sm text-[#0f4c5c]">{p.overallSummary.averageScore !== null ? `${p.overallSummary.averageScore}/100` : "Recorded"}</strong></div>
            <div><span className="text-slate-500 block">Response Completion</span><strong className="text-sm">{p.overallSummary.responseCompletionPct}%</strong></div>
            <div><span className="text-slate-500 block">Verified Evidence</span><strong className="text-sm">{p.overallSummary.evidenceCoveragePct}% ({p.overallSummary.confidenceLabel})</strong></div>
          </div>
        </header>

        <section className="space-y-3">
          <h2 className="font-serif text-xl font-semibold text-slate-900">Selected MIRA Engine Results</h2>
          <div className="grid gap-4 md:grid-cols-3">
            {p.engineCards.map((c: any) => (
              <article key={c.engineCode} className="rounded-xl border border-slate-200 bg-white p-5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="rounded bg-slate-900 px-2 py-0.5 text-[11px] font-bold text-white">{c.engineCode}</span>
                  <span className="text-[11px] font-semibold text-[#0f4c5c]">{c.maturityBand}</span>
                </div>
                <h3 className="font-semibold text-slate-900">{c.engineName}</h3>
                <div className="text-2xl font-bold text-slate-900">
                  {c.score !== null ? `${c.score.toFixed(1)} ` : "Baseline "}
                  {c.score !== null && <span className="text-xs font-normal text-slate-500">/ 100</span>}
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{c.meaning}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="font-serif text-xl font-semibold text-slate-900">Stakeholder Interpretations</h2>
          <div className="grid gap-4 md:grid-cols-3 text-xs">
            {[
              { title: "Students", body: p.stakeholderInterpretations.students },
              { title: "Parents & Families", body: p.stakeholderInterpretations.parents },
              { title: "Employers & Recruiters", body: p.stakeholderInterpretations.employers },
              { title: "Leadership", body: p.stakeholderInterpretations.leadership },
              { title: "Faculty & Staff", body: p.stakeholderInterpretations.facultyAndStaff },
              { title: "External Stakeholders", body: p.stakeholderInterpretations.otherStakeholders },
            ].map((s) => (
              <div key={s.title} className="rounded-xl border border-slate-200 bg-white p-4 space-y-1.5">
                <h4 className="font-bold text-[#0f4c5c]">{s.title}</h4>
                <p className="text-slate-600 leading-relaxed">{s.body}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-2 text-xs">
          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-2.5">
            <h3 className="font-serif text-base font-semibold text-slate-900">Evidence-Supported Strengths</h3>
            <ul className="space-y-1.5 list-disc pl-5 text-slate-700">
              {p.strengths.map((s: any, i: number) => (
                <li key={i}><strong>{s.engine}:</strong> {s.area} ({s.evidenceCount} evidence links)</li>
              ))}
              {p.strengths.length === 0 && <li>Baseline verified submissions established across provisioned engines.</li>}
            </ul>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-2.5">
            <h3 className="font-serif text-base font-semibold text-slate-900">Improvement Priorities</h3>
            <ul className="space-y-1.5 list-disc pl-5 text-slate-700">
              {p.improvementPriorities.map((ip: any, i: number) => (
                <li key={i}><strong>{ip.engine}:</strong> {ip.priority} · <span className="text-slate-500">{ip.statusNote}</span></li>
              ))}
            </ul>
          </div>
        </section>

        <footer className="rounded-xl border border-slate-200 bg-white p-5 text-[11px] text-slate-500 space-y-1">
          <div className="flex items-center gap-1.5 font-semibold text-slate-700">
            <CheckCircle2 className="size-3.5 text-emerald-700" /> Verified Institutional Governance &amp; Limitations
          </div>
          <p>{p.methodologyNote} {p.limitations.join(" ")}</p>
        </footer>
      </div>
    </div>
  );
}
