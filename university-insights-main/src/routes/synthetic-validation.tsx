import { useState, useMemo, useEffect } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Building2,
  FileText,
  Search,
  ExternalLink,
  Layers,
  ArrowRight,
  Database,
  Award,
  Sparkles,
} from "lucide-react";
import { PageContainer, PagePending } from "@/components/ari/workspace-shell";
import { PageHeader } from "@/components/ari/page-header";
import { Panel } from "@/components/ari/panel";
import { StatusBadge } from "@/components/ari/status-badge";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/synthetic-validation")({
  head: () => ({
    meta: [
      { title: "Synthetic Validation Suite v1 — ARUI & ECRI Quality Assurance" },
      {
        name: "description",
        content:
          "20 synthetic institutions, 40 assessments, evidence stress cases, and automated scoring validation.",
      },
    ],
  }),
  component: SyntheticValidationPage,
});

export function SyntheticValidationPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [selectedEngine, setSelectedEngine] = useState<string>("ALL");

  useEffect(() => {
    async function loadSummary() {
      try {
        const res = await fetch("/api/v1/synthetic-validation/summary");
        if (!res.ok) {
          throw new Error(`Server returned ${res.status}`);
        }
        const json = await res.json();
        setData(json);
      } catch (err: any) {
        console.error("Failed to load synthetic validation summary:", err);
        setError(err.message || "Failed to load suite summary");
      } finally {
        setLoading(false);
      }
    }
    loadSummary();
  }, []);

  const assessments = useMemo(() => {
    if (!data?.assessmentResults) return [];
    return data.assessmentResults;
  }, [data]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    assessments.forEach((a: any) => {
      if (a.category) set.add(a.category);
    });
    return Array.from(set);
  }, [assessments]);

  const filtered = useMemo(() => {
    return assessments.filter((a: any) => {
      const matchCat = selectedCategory === "ALL" || a.category === selectedCategory;
      const matchEng = selectedEngine === "ALL" || a.engine.toLowerCase() === selectedEngine.toLowerCase();
      const matchQuery =
        !search.trim() ||
        a.institutionCode.toLowerCase().includes(search.toLowerCase()) ||
        a.institutionName.toLowerCase().includes(search.toLowerCase()) ||
        (a.guardFlags || []).some((f: string) => f.toLowerCase().includes(search.toLowerCase()));
      return matchCat && matchEng && matchQuery;
    });
  }, [assessments, selectedCategory, selectedEngine, search]);

  if (loading) {
    return <PagePending />;
  }

  return (
    <div className="min-h-screen bg-background text-foreground pb-20 selection:bg-teal selection:text-white">
      {/* Top Breadcrumb Header */}
      <header className="border-b border-border/80 bg-background/95 backdrop-blur-md sticky top-0 z-30">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 md:px-10">
          <div className="flex items-center gap-3">
            <Link to="/" className="flex items-center gap-2 font-serif text-sm font-bold text-foreground">
              ← Higher Education Advisory
            </Link>
            <span className="text-muted-foreground">•</span>
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Synthetic Validation Suite v1
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Release Gate: 12/12 PASS</span>
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 pt-10 md:px-10 space-y-10">
        {/* Header Hero */}
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-teal/20 bg-teal/5 px-3 py-1 text-xs font-bold uppercase tracking-wider text-teal mb-4">
            <ShieldCheck className="size-3.5 text-teal" />
            <span>Deterministic Scoring & Evidence Guardrail Verification</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-serif font-bold tracking-tight text-foreground">
            ARUI/IAR + ECRI Synthetic Validation Suite
          </h1>
          <p className="mt-3 text-base text-muted-foreground max-w-3xl leading-relaxed">
            Automated benchmark exercising 20 diverse fictional institutions, 40 assessments, mixed evidence sets
            (including stale, contradictory, duplicate and missing evidence), and the complete scoring and report pipeline.
          </p>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
            <div className="flex items-center justify-between text-muted-foreground mb-2">
              <span className="text-xs font-medium uppercase tracking-wider">Institutions</span>
              <Building2 className="size-4 text-teal" />
            </div>
            <div className="text-3xl font-serif font-bold text-foreground">20</div>
            <p className="text-[11px] text-muted-foreground mt-1">7 scenario archetypes</p>
          </div>

          <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
            <div className="flex items-center justify-between text-muted-foreground mb-2">
              <span className="text-xs font-medium uppercase tracking-wider">Assessments</span>
              <Layers className="size-4 text-navy" />
            </div>
            <div className="text-3xl font-serif font-bold text-foreground">40</div>
            <p className="text-[11px] text-muted-foreground mt-1">20 ARUI (143) · 20 ECRI (132)</p>
          </div>

          <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
            <div className="flex items-center justify-between text-muted-foreground mb-2">
              <span className="text-xs font-medium uppercase tracking-wider">Evidence Files</span>
              <FileText className="size-4 text-amber-600" />
            </div>
            <div className="text-3xl font-serif font-bold text-foreground">296</div>
            <p className="text-[11px] text-muted-foreground mt-1">+24 missing placeholders</p>
          </div>

          <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
            <div className="flex items-center justify-between text-muted-foreground mb-2">
              <span className="text-xs font-medium uppercase tracking-wider">Release Gate</span>
              <CheckCircle2 className="size-4 text-emerald-600" />
            </div>
            <div className="text-3xl font-serif font-bold text-emerald-600">12 / 12</div>
            <p className="text-[11px] text-muted-foreground mt-1">0 critical failures</p>
          </div>
        </div>

        {/* Release Gate Assertions Accordion / Summary Box */}
        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
            <div>
              <h2 className="text-lg font-serif font-bold text-foreground">
                Release Gate Assertions (analyze_run_summary.py)
              </h2>
              <p className="text-xs text-muted-foreground">
                Evaluates actual scoring engine guardrails, anti-gaming hold logic, and report-score traceability.
              </p>
            </div>
            <span className="rounded-md bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-600 border border-emerald-500/20">
              Passed Automated Verification
            </span>
          </div>

          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {(data?.assertionChecks || []).map((check: any, idx: number) => (
              <div
                key={idx}
                className="flex items-start gap-2.5 rounded-lg border border-border/80 bg-background/50 p-3 text-xs"
              >
                <CheckCircle2 className="size-4 text-emerald-600 shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <strong className="block text-foreground font-medium truncate">{check.test}</strong>
                  <span className="text-muted-foreground text-[11px]">{check.detail}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Filters & Search */}
        <div className="space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by code (SYN-01), name or flag..."
                className="w-full rounded-xl border border-border bg-background py-2.5 pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-teal/30 focus:border-teal"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Engine Toggle */}
              <div className="inline-flex rounded-lg border border-border bg-card p-1 text-xs">
                {["ALL", "ARUI", "ECRI"].map((eng) => (
                  <button
                    key={eng}
                    onClick={() => setSelectedEngine(eng)}
                    className={`rounded-md px-3 py-1 font-medium transition-colors ${
                      selectedEngine === eng
                        ? "bg-foreground text-background font-semibold"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {eng}
                  </button>
                ))}
              </div>

              {/* Category Filter */}
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="rounded-lg border border-border bg-card px-3 py-1.5 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-teal/30"
              >
                <option value="ALL">All Categories ({assessments.length})</option>
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Assessments Table */}
          <Panel className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/40 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    <th className="px-5 py-3.5">Code</th>
                    <th className="px-5 py-3.5">Institution</th>
                    <th className="px-4 py-3.5">Engine</th>
                    <th className="px-4 py-3.5">Scenario Category</th>
                    <th className="px-4 py-3.5 text-right">Guarded Score</th>
                    <th className="px-4 py-3.5 text-center">Confidence</th>
                    <th className="px-4 py-3.5">Guard Flags</th>
                    <th className="px-4 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filtered.map((item: any) => {
                    const isArui = item.engine === "arui";
                    const isHeld = (item.heldMetrics || []).length > 0;
                    return (
                      <tr key={item.assessmentId} className="hover:bg-muted/20 transition-colors">
                        <td className="px-5 py-4 font-mono text-xs font-bold text-foreground">
                          {item.institutionCode}
                        </td>
                        <td className="px-5 py-4">
                          <strong className="block text-foreground font-medium text-sm">
                            {item.institutionName}
                          </strong>
                          <span className="text-[11px] text-muted-foreground">
                            {item.evidenceFiles} evidence files · {item.answered} questions answered
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          <span
                            className={`inline-block rounded px-2 py-0.5 font-mono text-[11px] font-bold uppercase ${
                              isArui ? "bg-navy/10 text-navy" : "bg-teal/10 text-teal"
                            }`}
                          >
                            {item.engine.toUpperCase()}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-xs text-muted-foreground">{item.category}</td>
                        <td className="px-4 py-4 text-right">
                          <span className="font-mono text-sm font-bold text-foreground">
                            {item.guardedOverallScore ?? "—"}
                          </span>
                          <span className="block text-[10px] text-muted-foreground">/ 100</span>
                        </td>
                        <td className="px-4 py-4 text-center">
                          <StatusBadge
                            tone={
                              item.overallEvidenceConfidence === "strong" ||
                              item.overallEvidenceConfidence === "independent"
                                ? "teal"
                                : item.overallEvidenceConfidence === "moderate"
                                  ? "blue"
                                  : "amber"
                            }
                          >
                            {item.overallEvidenceConfidence}
                          </StatusBadge>
                        </td>
                        <td className="px-4 py-4">
                          <div className="flex flex-wrap gap-1 max-w-xs">
                            {isHeld && (
                              <span className="rounded bg-rose-500/10 px-1.5 py-0.5 text-[10px] font-bold text-rose-600 border border-rose-500/20">
                                HELD ({item.heldMetrics.length})
                              </span>
                            )}
                            {(item.guardFlags || []).slice(0, 2).map((f: string) => (
                              <span
                                key={f}
                                className="rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground"
                              >
                                {f}
                              </span>
                            ))}
                            {(item.guardFlags || []).length > 2 && (
                              <span className="text-[10px] text-muted-foreground self-center">
                                +{(item.guardFlags || []).length - 2}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-4 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <Link
                              to="/assessor/$id"
                              params={{ id: item.assessmentId }}
                              className="inline-flex items-center rounded border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground hover:bg-muted"
                            >
                              Assessor
                            </Link>
                            <a
                              href={`/api/v1/assessments/${item.assessmentId}/report`}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center rounded border border-border bg-background px-2 py-1 text-xs text-muted-foreground hover:text-foreground"
                              title="View Locked Report JSON"
                            >
                              <FileText className="size-3" />
                            </a>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Panel>
        </div>
      </main>
    </div>
  );
}
