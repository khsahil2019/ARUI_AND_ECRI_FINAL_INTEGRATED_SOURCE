import { useMemo, useState } from "react";
import catalog from "@/data/evidence_catalog_25.json";
import { Check, ChevronDown, ChevronUp, Search, FileText, Info, ShieldCheck, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export interface EvidencePack {
  id: string;
  title: string;
  what_to_provide: string;
  suggested_filename: string;
  where_to_find: string;
  why_it_matters: string;
  minimum_contents: string;
  metric_scope: string;
  guidance: string;
}

export interface EvidenceCollectionPanelProps {
  engine: "ARII" | "ARUI" | "IAR" | "ECRI";
  selectedIds?: string[];
  onSelectionChange?: (ids: string[]) => void;
  onProvidePack?: (pack: EvidencePack) => void;
  className?: string;
}

export function EvidenceCollectionPanel({
  engine,
  selectedIds,
  onSelectionChange,
  onProvidePack,
  className,
}: EvidenceCollectionPanelProps) {
  const packs = catalog as EvidencePack[];
  const [internalSelected, setInternalSelected] = useState<string[]>(selectedIds ?? []);
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState<string[]>([]);
  const selected = selectedIds ?? internalSelected;
  const isEcri = engine.toUpperCase() === "ECRI";

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return packs;
    return packs.filter((p) =>
      `${p.id} ${p.title} ${p.what_to_provide} ${p.where_to_find} ${p.metric_scope}`
        .toLowerCase()
        .includes(q),
    );
  }, [packs, query]);

  function toggle(id: string) {
    const next = selected.includes(id)
      ? selected.filter((x) => x !== id)
      : [...selected, id];
    if (selectedIds === undefined) {
      setInternalSelected(next);
    }
    onSelectionChange?.(next);
  }

  function toggleDetails(id: string) {
    setExpanded((old) =>
      old.includes(id) ? old.filter((x) => x !== id) : [...old, id],
    );
  }

  function selectAll() {
    const allIds = packs.map((p) => p.id);
    if (selectedIds === undefined) setInternalSelected(allIds);
    onSelectionChange?.(allIds);
  }

  function deselectAll() {
    if (selectedIds === undefined) setInternalSelected([]);
    onSelectionChange?.([]);
  }

  return (
    <section
      className={cn("rounded-2xl border border-border bg-card p-6 shadow-sm", className)}
      aria-label={`${engine} evidence collection`}
    >
      {/* Header */}
      <header className="space-y-4 border-b border-border pb-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span
              className={cn(
                "rounded px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider",
                isEcri
                  ? "bg-teal/10 text-teal"
                  : "bg-navy/10 text-navy",
              )}
            >
              {engine} · 25 CONSOLIDATED EVIDENCE PACKS
            </span>
            <span className="text-xs text-muted-foreground">
              Canonical Metric Coverage (All 11 Domains)
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <button
              type="button"
              onClick={selectAll}
              className="text-muted-foreground hover:text-foreground underline transition-colors"
            >
              Select All (25)
            </button>
            <span className="text-border">•</span>
            <button
              type="button"
              onClick={deselectAll}
              className="text-muted-foreground hover:text-foreground underline transition-colors"
            >
              Deselect All
            </button>
          </div>
        </div>

        <div>
          <h2 className="text-2xl font-serif font-bold text-foreground">
            Choose the evidence you are providing
          </h2>
          <p className="mt-1 text-sm text-muted-foreground leading-relaxed max-w-3xl">
            Select the evidence packs you can provide now. One consolidated pack supports multiple assessment metrics across your institution. You do not need to upload a separate document for every single metric.
          </p>
        </div>

        {/* Selected count banner & legal notice */}
        <div
          className={cn(
            "flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border p-4 text-xs",
            isEcri
              ? "border-teal/20 bg-teal/5 text-teal-900"
              : "border-navy/15 bg-navy/5 text-navy-900",
          )}
        >
          <div className="flex items-center gap-2.5">
            <div
              className={cn(
                "flex size-7 shrink-0 items-center justify-center rounded-lg font-bold text-white",
                isEcri ? "bg-teal" : "bg-navy",
              )}
            >
              {selected.length}
            </div>
            <div>
              <strong className="block text-sm font-semibold">
                {selected.length} of {packs.length} evidence packs selected
              </strong>
              <span className="text-muted-foreground text-[11px]">
                Target: 15–20 core packs for comprehensive multi-domain evaluation
              </span>
            </div>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground bg-background/80 px-3 py-1.5 rounded-lg border border-border shrink-0">
            <Info className="size-3.5 text-muted-foreground shrink-0" />
            <span>Selection records intention to provide; upload & audit occur separately.</span>
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search 25 packs by document, topic, administrative office or metric scope (e.g. D01, policy, LMS)..."
            className="w-full rounded-xl border border-border bg-background py-2.5 pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-teal/30 focus:border-teal transition-all"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground hover:text-foreground"
            >
              Clear
            </button>
          )}
        </div>
      </header>

      {/* Evidence Packs List */}
      <div className="mt-6 space-y-3">
        {visible.map((pack) => {
          const isSelected = selected.includes(pack.id);
          const isOpen = expanded.includes(pack.id);

          return (
            <article
              key={pack.id}
              className={cn(
                "rounded-xl border transition-all duration-200 overflow-hidden",
                isSelected
                  ? isEcri
                    ? "border-teal bg-teal/[0.03] shadow-[0_0_0_1px_rgba(22,125,120,0.2)]"
                    : "border-navy bg-navy/[0.03] shadow-[0_0_0_1px_rgba(16,42,67,0.2)]"
                  : "border-border bg-card hover:border-border/80 hover:bg-muted/10",
              )}
            >
              <div className="p-4 sm:p-5">
                <div className="flex items-start gap-3.5">
                  {/* Custom Checkbox */}
                  <label
                    className="relative flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md border mt-0.5 transition-colors"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggle(pack.id);
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => {}}
                      className="sr-only"
                      aria-label={`${isSelected ? "Deselect" : "Select"} ${pack.title}`}
                    />
                    <div
                      className={cn(
                        "size-full rounded-[5px] flex items-center justify-center transition-all",
                        isSelected
                          ? isEcri
                            ? "bg-teal border-teal text-white"
                            : "bg-navy border-navy text-white"
                          : "border-muted-foreground/40 bg-background hover:border-foreground/60",
                      )}
                    >
                      {isSelected && <Check className="size-3.5" strokeWidth={3} />}
                    </div>
                  </label>

                  {/* Title & Metadata */}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={cn(
                            "font-mono text-[11px] font-bold px-1.5 py-0.5 rounded",
                            isEcri
                              ? "bg-teal/10 text-teal"
                              : "bg-navy/10 text-navy",
                          )}
                        >
                          {pack.id}
                        </span>
                        <h3 className="text-base font-semibold text-foreground">
                          {pack.title}
                        </h3>
                      </div>

                      <div className="flex items-center gap-2">
                        <span
                          className={cn(
                            "text-[11px] font-medium px-2 py-0.5 rounded-full",
                            isSelected
                              ? isEcri
                                ? "bg-teal/15 text-teal"
                                : "bg-navy/15 text-navy"
                              : "text-muted-foreground bg-muted/60",
                          )}
                        >
                          {isSelected ? "Selected (Intended)" : "Not selected"}
                        </span>

                        {onProvidePack && (
                          <button
                            type="button"
                            onClick={() => onProvidePack(pack)}
                            className={cn(
                              "text-xs font-semibold px-2.5 py-1 rounded transition-colors",
                              isEcri
                                ? "bg-teal text-white hover:bg-teal/90"
                                : "bg-navy text-white hover:bg-navy/90",
                            )}
                          >
                            Upload Artifact
                          </button>
                        )}
                      </div>
                    </div>

                    <p className="mt-1.5 text-xs text-foreground/80 leading-relaxed">
                      {pack.what_to_provide}
                    </p>

                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
                      <div className="flex flex-wrap items-center gap-3 text-[11.5px]">
                        <span>
                          <strong className="text-foreground/90">Source:</strong> {pack.where_to_find}
                        </span>
                        <span>•</span>
                        <span>
                          <strong className="text-foreground/90">Scope:</strong>{" "}
                          <span className="font-mono text-[11px]">{pack.metric_scope}</span>
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleDetails(pack.id)}
                        className={cn(
                          "inline-flex items-center gap-1 font-semibold text-xs transition-colors",
                          isEcri ? "text-teal hover:underline" : "text-navy hover:underline",
                        )}
                        aria-expanded={isOpen}
                      >
                        {isOpen ? "Hide Guidance" : "What exactly should I provide?"}
                        {isOpen ? <ChevronUp className="size-3.5" /> : <ChevronDown className="size-3.5" />}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Collapsible Details */}
                {isOpen && (
                  <div
                    className={cn(
                      "mt-4 space-y-3 rounded-xl border p-4 text-xs transition-all",
                      isEcri
                        ? "border-teal/20 bg-teal/[0.04]"
                        : "border-navy/15 bg-navy/[0.04]",
                    )}
                  >
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      <div>
                        <span className="font-semibold text-foreground block">
                          Suggested Document Name:
                        </span>
                        <code className="mt-0.5 inline-block font-mono text-[11px] bg-background/80 px-2 py-0.5 rounded border border-border text-foreground">
                          {pack.suggested_filename}
                        </code>
                      </div>

                      <div>
                        <span className="font-semibold text-foreground block">
                          Where to find it:
                        </span>
                        <span className="text-muted-foreground">{pack.where_to_find}</span>
                      </div>

                      <div className="sm:col-span-2">
                        <span className="font-semibold text-foreground block">
                          Why this is needed / Purpose:
                        </span>
                        <span className="text-muted-foreground">{pack.why_it_matters}</span>
                      </div>

                      <div className="sm:col-span-2">
                        <span className="font-semibold text-foreground block">
                          Minimum contents required:
                        </span>
                        <span className="text-muted-foreground">{pack.minimum_contents}</span>
                      </div>

                      <div className="sm:col-span-2">
                        <span className="font-semibold text-foreground block">
                          Metrics & Domains it supports:
                        </span>
                        <span className="font-mono text-[11px] text-muted-foreground">
                          {pack.metric_scope}
                        </span>
                      </div>
                    </div>

                    <div className="border-t border-border/60 pt-3">
                      <div className="rounded-lg bg-amber-50/70 border border-amber-200/60 p-2.5 text-[11.5px] text-amber-900 leading-relaxed">
                        <strong>Practical & Privacy Guidance:</strong> {pack.guidance}
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <button
                        type="button"
                        onClick={() => toggle(pack.id)}
                        className={cn(
                          "px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors",
                          isSelected
                            ? "bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200"
                            : isEcri
                              ? "bg-teal text-white hover:bg-teal/90"
                              : "bg-navy text-white hover:bg-navy/90",
                        )}
                      >
                        {isSelected ? "Remove this evidence selection" : "I will provide this evidence pack"}
                      </button>

                      {onProvidePack && (
                        <button
                          type="button"
                          onClick={() => onProvidePack(pack)}
                          className="text-xs font-semibold text-muted-foreground hover:text-foreground underline"
                        >
                          Upload file now →
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </article>
          );
        })}

        {visible.length === 0 && (
          <div className="rounded-xl border border-dashed border-border py-12 text-center text-sm text-muted-foreground">
            No evidence packs match your search query "{query}".
          </div>
        )}
      </div>

      {/* Sticky Bottom Footer */}
      <footer className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-border bg-background p-4 text-xs shadow-sm">
        <div>
          <strong className="text-sm font-semibold text-foreground">
            {selected.length} of {packs.length} packs selected
          </strong>
          <p className="text-[11.5px] text-muted-foreground mt-0.5">
            Selection records institutional intent. Uploaded files must be reviewed for authenticity, date, provenance and consistency before influencing maturity scoring.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={selectAll}
            className="rounded-lg border border-border px-3 py-1.5 font-medium text-foreground hover:bg-muted transition-colors"
          >
            Select All
          </button>
        </div>
      </footer>
    </section>
  );
}
