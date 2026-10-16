import { useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Check, FileText, Link2, Plus, Search, StickyNote, UploadCloud } from "lucide-react";
import { PageContainer, PagePending } from "@/components/ari/workspace-shell";
import { PageHeader } from "@/components/ari/page-header";
import { EvidenceCard } from "@/components/ari/evidence-card";
import { Panel, PanelHeader } from "@/components/ari/panel";
import { Field, SelectField, ShortText, TextInput } from "@/components/ari/form-field";
import { StatusBadge } from "@/components/ari/status-badge";
import { CoverageBar } from "@/components/ari/progress";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { EvidenceKind } from "@/api/types";
import { queries, useCreateEvidence, useSubmitEvidence } from "@/api/hooks";

export const Route = createFileRoute("/ecri/evidence")({
  loader: async ({ context }) => {
    const assessmentId = (context as any)?.assessmentId;
    if (assessmentId) {
      await context.queryClient
        .ensureQueryData(queries.evidence(assessmentId))
        .catch(() => undefined);
    }
  },
  pendingComponent: () => <PagePending />,
  head: () => ({
    meta: [
      { title: "ECRI Evidence & WIL Vault — Employability & Career Readiness" },
      {
        name: "description",
        content:
          "Upload WIL agreements, employer co-design meeting minutes, and graduate career outcome audits.",
      },
    ],
  }),
  component: EcriEvidencePage,
});

const kinds: { value: EvidenceKind; label: string; icon: typeof FileText; hint: string }[] = [
  {
    value: "document",
    label: "Upload document",
    icon: FileText,
    hint: "Employer agreements, WIL data, MoUs, accreditation files",
  },
  {
    value: "url",
    label: "Add link",
    icon: Link2,
    hint: "Industry portal, alumni placement tracking site",
  },
  {
    value: "note",
    label: "Add description",
    icon: StickyNote,
    hint: "Program co-design notes, advisory board meeting summaries",
  },
];

function EcriEvidencePage() {
  const ctx = Route.useRouteContext();
  const assessmentId = (ctx as any)?.assessmentId;
  const { data: view, isError, error, refetch } = useQuery({
    ...queries.evidence(assessmentId || ""),
    enabled: !!assessmentId,
  });
  const create = useCreateEvidence(assessmentId || "");
  const submit = useSubmitEvidence(assessmentId || "");

  const [kind, setKind] = useState<EvidenceKind>("document");
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [description, setDescription] = useState("");
  const [evidenceType, setEvidenceType] = useState<string | null>(null);
  const [scope, setScope] = useState<string | null>("Institution-wide");
  const [periodStart, setPeriodStart] = useState("");
  const [periodEnd, setPeriodEnd] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [requestIds, setRequestIds] = useState<string[]>([]);
  const [requestSearch, setRequestSearch] = useState("");
  const [requestDomain, setRequestDomain] = useState("all");
  const [expandedReqId, setExpandedReqId] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  if (isError) {
    return (
      <PageContainer>
        <div className="mx-auto max-w-lg py-16 text-center">
          <p className="text-sm font-semibold text-rose-600">Failed to load evidence vault</p>
          <p className="mt-2 text-xs text-muted-foreground">
            {(error as Error)?.message || "An unexpected error occurred while loading the evidence repository."}
          </p>
          <Button onClick={() => refetch()} className="mt-4" size="sm" variant="outline">
            Retry
          </Button>
        </div>
      </PageContainer>
    );
  }

  if (!view) {
    return <PagePending />;
  }

  const submitted = view.items.filter((i) => i.status !== "draft").length;
  const coverage = Math.min(1, submitted / view.coreTarget.min);
  const outstanding = view.requests.filter((r) => r.fulfilledByIds.length === 0);
  const requestDomains = [...new Set(view.requests.map((r) => r.domainCode))].sort();
  const filteredRequests = view.requests.filter((r) => {
    const q = requestSearch.trim().toLowerCase();
    const matchesText = !q || [r.label, r.requirement, r.instruction, r.whyNeeded, r.metricLink, r.domainName]
      .some((value) => (value || "").toLowerCase().includes(q));
    return matchesText && (requestDomain === "all" || r.domainCode === requestDomain);
  });
  // Persist canonical metric codes, not display-domain names, so uploaded evidence maps to the exact requests selected.
  const proposed = [
    ...new Set(view.requests.filter((r) => requestIds.includes(r.id)).map((r) => r.metricLink).filter((code): code is string => Boolean(code))),
  ];

  const reset = () => {
    setTitle("");
    setUrl("");
    setDescription("");
    setEvidenceType(null);
    setPeriodStart("");
    setPeriodEnd("");
    setFile(null);
    setRequestIds([]);
  };
  const add = async () => {
    if (!title.trim() || !evidenceType) return;
    const item = await create.mutateAsync({
      title: title.trim(),
      kind,
      evidenceType,
      ...(file ? { fileName: file.name, fileSize: file.size } : {}),
      ...(kind === "url" && url ? { url } : {}),
      ...(periodStart ? { periodStart } : {}),
      ...(periodEnd ? { periodEnd } : {}),
      description: description.trim() || (kind === "url" ? url : "Description to follow."),
      scope: scope ?? "Institution-wide",
      proposedSupports: proposed,
      fulfilsRequestIds: requestIds,
    });
    setSelected(item.id);
    reset();
  };

  return (
    <PageContainer width="wide">
      <PageHeader
        eyebrow="ECRI Evidence & WIL Vault"
        title="Employer Partnerships & Career Evidence"
        lede="Upload Industry Advisory Board minutes, verified WIL internship logs, co-designed syllabi, and verified graduate career outcome audits."
        meta={
          <div className="w-56">
            <div className="mb-1.5 flex items-baseline justify-between text-xs">
              <span className="text-muted-foreground">Core items submitted</span>
              <span className="font-medium text-foreground">
                {submitted} of {view.coreTarget.min}–{view.coreTarget.max}
              </span>
            </div>
            <CoverageBar value={coverage} tone="teal" />
            <p className="mt-1.5 text-[11px] text-muted-foreground">Accreditation audit target</p>
          </div>
        }
      />

      <div className="mt-10 grid gap-8 xl:grid-cols-[minmax(0,1fr)_24rem]">
        <section>
          <Panel className="mb-8 border-emerald-100 shadow-sm">
            <PanelHeader
              eyebrow="What the assessment is asking for"
              title={`${outstanding.length} of ${view.requests.length} evidence requests still open`}
            />
            <p className="px-4 pb-3 text-sm text-muted-foreground">
              This is the complete evidence-request list for this assessment version. Review and prepare the applicable items here; the system should not defer an original evidence requirement to a later stage. One suitable artifact may support multiple metrics when the mapping is relevant.
            </p>
            {view.coverageAudit && (
              <div className="mx-4 mb-4 grid gap-2 rounded-lg border border-border bg-muted/20 p-3 text-xs sm:grid-cols-3">
                <div><span className="block text-muted-foreground">Canonical metrics</span><strong>{view.coverageAudit.canonicalMetrics}</strong></div>
                <div><span className="block text-muted-foreground">Metrics linked to questions</span><strong>{view.coverageAudit.metricsWithQuestionMapping} / {view.coverageAudit.canonicalMetrics}</strong></div>
                <div><span className="block text-muted-foreground">Explicit evidence mappings</span><strong>{view.coverageAudit.metricsWithExplicitEvidenceRequirement} / {view.coverageAudit.canonicalMetrics}</strong></div>
                {view.coverageAudit.generatedFallbackRequests > 0 && (
                  <p className="sm:col-span-3 text-amber-800" role="status">
                    {view.coverageAudit.generatedFallbackRequests} metric-specific fallback request(s) were added because the evidence library has no explicit request for those metrics. Review these during methodology QA; fallback wording is a safety net, not a substitute for expert-approved evidence guidance.
                  </p>
                )}
                {view.coverageAudit.metricsMissingQuestionMapping.length > 0 && (
                  <p className="sm:col-span-3 text-amber-800" role="status">
                    Questionnaire mapping review required for: {view.coverageAudit.metricsMissingQuestionMapping.join(", ")}.
                  </p>
                )}
              </div>
            )}
            <div className="grid gap-3 px-4 pb-4 md:grid-cols-[minmax(0,1fr)_12rem]">
              <label className="flex items-center gap-2 rounded-md border border-input bg-background px-3">
                <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                <input
                  type="search"
                  value={requestSearch}
                  onChange={(event) => setRequestSearch(event.target.value)}
                  placeholder="Search evidence, requirement or metric…"
                  aria-label="Search all evidence requests"
                  className="h-10 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                />
              </label>
              <select
                value={requestDomain}
                onChange={(event) => setRequestDomain(event.target.value)}
                aria-label="Filter evidence requests by domain"
                className="h-10 rounded-md border border-input bg-background px-3 text-sm"
              >
                <option value="all">All domains</option>
                {requestDomains.map((domain) => <option key={domain} value={domain}>{domain}</option>)}
              </select>
            </div>
            <div className="px-4 pb-3 text-xs text-muted-foreground" aria-live="polite">
              Showing {filteredRequests.length} of {view.requests.length} requests · {view.requests.length - outstanding.length} already linked to evidence
            </div>
            <ul className="divide-y divide-border">
              {filteredRequests.map((r) => {
                const done = r.fulfilledByIds.length > 0;
                const selectedForEvidence = requestIds.includes(r.id);
                const marked = done || selectedForEvidence;
                const isExpanded = expandedReqId === r.id;

                return (
                  <li key={r.id} role="button" tabIndex={0} aria-expanded={isExpanded} onClick={() => setExpandedReqId(isExpanded ? null : r.id)} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); setExpandedReqId(isExpanded ? null : r.id); } }} className="cursor-pointer p-4 transition-colors hover:bg-muted/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600/40">
                    <div className="flex items-start gap-3">
                      <button
                        type="button"
                        disabled={done}
                        aria-label={done ? `${r.label} already fulfilled` : `Select ${r.label} for evidence`}
                        onClick={(event) => {
                          event.stopPropagation();
                          if (!done) {
                            setRequestIds((s) => (s.includes(r.id) ? s.filter((id) => id !== r.id) : [...s, r.id]));
                          }
                        }}
                        className={cn(
                          "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border transition-colors",
                          done
                            ? "cursor-default border-emerald-600 bg-emerald-600 text-white"
                            : selectedForEvidence
                              ? "cursor-pointer border-emerald-600 bg-emerald-600 text-white hover:opacity-90"
                              : "cursor-pointer border-border bg-background hover:border-emerald-600",
                        )}
                      >
                        {marked && <Check className="size-3" strokeWidth={3} />}
                      </button>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              className="block text-left text-sm font-semibold text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy/40"
                              aria-expanded={isExpanded}
                              onClick={() => setExpandedReqId(isExpanded ? null : r.id)}
                            >
                              {r.label}
                            </button>
                            {r.generatedForCoverage && <span className="rounded bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-900">Coverage fallback — review</span>}
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={(event) => { event.stopPropagation(); setExpandedReqId(isExpanded ? null : r.id); }}
                              className="text-xs text-muted-foreground hover:text-foreground underline"
                            >
                              {isExpanded ? "Hide Guidance" : "Document Guidance"}
                            </button>
                            {!done && (
                              <button
                                type="button"
                                onClick={(event) => { event.stopPropagation(); setRequestIds((s) => (s.includes(r.id) ? s.filter((id) => id !== r.id) : [...s, r.id])); }}
                                aria-pressed={selectedForEvidence}
                                className={cn("cursor-pointer rounded px-2 py-0.5 text-xs font-semibold transition-colors", selectedForEvidence ? "bg-emerald-700 text-white hover:bg-emerald-800" : "bg-emerald-50 text-emerald-800 hover:bg-emerald-100")}
                              >
                                {selectedForEvidence ? "✓ Selected" : "Provide Artifact"}
                              </button>
                            )}
                          </div>
                        </div>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {r.domainCode} · {r.quantity} · {r.requirement}
                        </p>
                        {selectedForEvidence && !done && (
                          <p className="mt-1 text-xs font-medium text-emerald-700" role="status">
                            Selected for the evidence item you are preparing — not yet marked fulfilled.
                          </p>
                        )}

                        {isExpanded && (
                          <div className="mt-3 space-y-2.5 rounded-lg border border-emerald-100 bg-emerald-50/40 p-3.5 text-xs text-foreground/90">
                            <div><span className="font-semibold text-emerald-900 block">What to provide:</span><span className="text-muted-foreground">{r.instruction || r.requirement}. Use the most recent record that matches the request; include its approval or reporting date and the unit/programme/people covered where relevant.</span></div>
                            <div><span className="font-semibold text-emerald-900 block">What it must demonstrate:</span><span className="text-muted-foreground">{r.whyNeeded || `Evidence that directly supports the capability described by “${r.label}”. The reviewer will check relevance, period, scope and whether the record demonstrates actual practice rather than intention alone.`}</span></div>
                            {r.whyNeeded && (
                              <div>
                                <span className="font-semibold text-emerald-900 block">
                                  Why it is needed:
                                </span>
                                <span className="text-muted-foreground">{r.whyNeeded}</span>
                              </div>
                            )}
                            {r.examples && r.examples.length > 0 && (
                              <div>
                                <span className="font-semibold text-emerald-900 block">
                                  Acceptable document examples:
                                </span>
                                <ul className="list-disc pl-4 text-muted-foreground space-y-0.5">
                                  {r.examples.map((ex, i) => (
                                    <li key={i}>{ex}</li>
                                  ))}
                                </ul>
                              </div>
                            )}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pt-1 border-t border-emerald-200/50">
                              {r.periodRequirement && (
                                <div>
                                  <span className="font-semibold text-emerald-900">Period:</span>{" "}
                                  <span className="text-muted-foreground">
                                    {r.periodRequirement}
                                  </span>
                                </div>
                              )}
                              {r.authorityOwner && (
                                <div>
                                  <span className="font-semibold text-emerald-900">
                                    Responsible Owner:
                                  </span>{" "}
                                  <span className="text-muted-foreground">{r.authorityOwner}</span>
                                </div>
                              )}
                            </div>
                            <div className="text-[11px] text-muted-foreground pt-1 border-t border-emerald-200/50">
                              <strong>Confidentiality:</strong>{" "}
                              {r.confidentiality ||
                                "Redact personally identifiable student/staff details or commercially sensitive fee rates prior to submission."}
                            </div>
                            <div className="text-[11px] text-muted-foreground">
                              <strong>If unavailable:</strong> Do not upload an unrelated document as a substitute. Explain why this record is unavailable. If another record may demonstrate the same capability, identify the relationship for review; it will not automatically be treated as equivalent evidence.
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
              {filteredRequests.length === 0 && (
                <li className="px-4 py-8 text-center text-sm text-muted-foreground">
                  No evidence requests match these filters. Clear the search or choose All domains.
                </li>
              )}
            </ul>
          </Panel>

          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="font-sans text-[15px] font-semibold tracking-normal text-foreground">
                Evidence items
              </h2>
              <span className="text-xs text-muted-foreground">{view.items.length} items</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <StatusBadge tone="teal" dot>
                Supporting assessment
              </StatusBadge>
              <StatusBadge tone="blue" dot>
                Submitted
              </StatusBadge>
              <StatusBadge tone="neutral" dot>
                Draft
              </StatusBadge>
            </div>
          </div>
          <div className="space-y-3">
            {view.items.map((item) => (
              <EvidenceCard
                key={item.id}
                item={item}
                selected={selected === item.id}
                onSelect={setSelected}
                actions={
                  item.status === "draft" && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-8"
                      disabled={submit.isPending}
                      onClick={(e) => {
                        e.stopPropagation();
                        submit.mutate(item.id);
                      }}
                    >
                      Submit for review
                    </Button>
                  )
                }
              />
            ))}
            {view.items.length === 0 && (
              <p className="rounded-lg border border-dashed border-emerald-200 px-6 py-10 text-center text-sm text-muted-foreground">
                No evidence yet. Start with what already exists — an Employer MoU, Advisory Board
                minutes, or internship completion audit.
              </p>
            )}
          </div>

          <Panel tone="muted" className="mt-8 px-6 py-5 border-emerald-100">
            <p className="eyebrow text-emerald-800">How evidence is used</p>
            <div className="mt-3 grid gap-5 text-[13.5px] leading-relaxed text-muted-foreground md:grid-cols-3">
              {view.guidance.map((g, i) => (
                <p key={i}>{g}</p>
              ))}
            </div>

            <div className="mt-6 pt-5 border-t border-emerald-100/80">
              <p className="eyebrow text-emerald-800">Evidence Architecture</p>
              <h3 className="text-base font-semibold text-foreground mt-1">16 Shared Evidence Families</h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                Organize career readiness & WIL submissions across these standardized categories. A single comprehensive artifact can corroborate multiple families.
              </p>
              <div className="mt-4 grid gap-2.5 sm:grid-cols-2 text-[12.5px]">
                {[
                  { n: 1, title: "Strategy & Approved Plans", desc: "Approved strategies, objectives, accountable roles, targets and review dates." },
                  { n: 2, title: "Policies & Governance", desc: "Current policies, approval records, committee decisions, risk registers." },
                  { n: 3, title: "Operating Records", desc: "Dated records showing completed workflows, case records, or logs in use." },
                  { n: 4, title: "Institutional Datasets", desc: "Structured extracts with definitions, reporting periods, and owners." },
                  { n: 5, title: "Financial & Resource Records", desc: "Approved allocations and utilisation records for budgets and tools." },
                  { n: 6, title: "Meeting & Decision Trails", desc: "Minutes with action owners, due dates and follow-up evidence." },
                  { n: 7, title: "Implementation Samples", desc: "Actual curricula, teaching artifacts, work products, or system outputs." },
                  { n: 8, title: "Participation & Coverage Records", desc: "Eligible and covered populations, scope, dates and sampling." },
                  { n: 9, title: "Staffing & Capability Records", desc: "Capability frameworks, training completion, and staffing rosters." },
                  { n: 10, title: "System & Infrastructure Records", desc: "Architecture diagrams, access logs, integrations, and configs." },
                  { n: 11, title: "Quality, Evaluation & Review", desc: "Internal/external reviews, audits, benchmarks, quality checks." },
                  { n: 12, title: "Stakeholder & External Feedback", desc: "Employer, advisory board, student or community input logs." },
                  { n: 13, title: "Outcome & Destination Datasets", desc: "Verified destination data, student employment, or impact metrics." },
                  { n: 14, title: "Independent Corroboration", desc: "External reports, third-party audits, co-signed agreements." },
                  { n: 15, title: "Direct Public Sources", desc: "Accredited directories, statutory filings, direct official URLs." },
                  { n: 16, title: "Exceptions, Limitations & Redactions", desc: "Disclosed constraints, missing periods, or sensitive redactions." },
                ].map((f) => (
                  <div key={f.n} className="rounded-md border border-emerald-100/70 bg-card/60 p-2.5">
                    <div className="font-medium text-foreground flex items-center gap-1.5">
                      <span className="font-mono text-[10px] text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded">F{f.n < 10 ? `0${f.n}` : f.n}</span>
                      <span>{f.title}</span>
                    </div>
                    <p className="text-muted-foreground mt-1 text-[11.5px] leading-relaxed">{f.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </Panel>
        </section>

        <aside className="xl:sticky xl:top-24 xl:self-start">
          <Panel className="border-emerald-200 shadow-sm">
            <PanelHeader eyebrow="ECRI Verification" title="New WIL evidence item" />
            <div className="space-y-6 px-6 py-6">
              <div className="grid gap-2">
                {kinds.map((k) => {
                  const active = kind === k.value;
                  return (
                    <button
                      key={k.value}
                      type="button"
                      onClick={() => setKind(k.value)}
                      className={cn(
                        "flex cursor-pointer items-center gap-3 rounded-md border px-3.5 py-2.5 text-left transition-colors",
                        active
                          ? "border-emerald-700 bg-emerald-50"
                          : "border-border hover:border-emerald-600/40",
                      )}
                    >
                      <k.icon
                        className={cn(
                          "size-4",
                          active ? "text-emerald-700" : "text-muted-foreground",
                        )}
                      />
                      <span className="flex-1">
                        <span className="block text-sm font-medium text-foreground">{k.label}</span>
                        <span className="block text-xs text-muted-foreground">{k.hint}</span>
                      </span>
                    </button>
                  );
                })}
              </div>

              {kind === "document" && (
                <>
                  <input
                    ref={fileInput}
                    type="file"
                    className="sr-only"
                    accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.csv"
                    onChange={(e) => {
                      const f = e.target.files?.[0] ?? null;
                      setFile(f);
                      if (f && !title) setTitle(f.name.replace(/\.[^.]+$/, ""));
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => fileInput.current?.click()}
                    className="flex w-full cursor-pointer flex-col items-center justify-center rounded-md border border-dashed border-emerald-300 bg-emerald-50/30 px-4 py-8 text-center transition-colors hover:border-emerald-600"
                  >
                    <UploadCloud className="size-5 text-emerald-600" />
                    <p className="mt-2 text-sm font-medium text-foreground">
                      {file ? file.name : "Choose a file"}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {file
                        ? `${Math.round(file.size / 1000)} KB · file details are recorded; upload is completed by the production service`
                        : "Up to 25 MB"}
                    </p>
                  </button>
                </>
              )}

              <Field label="Title">
                <TextInput
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Industry Advisory Board Review 2026"
                />
              </Field>
              {kind === "url" && (
                <Field label="Link">
                  <TextInput
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://"
                    inputMode="url"
                  />
                </Field>
              )}
              <Field label="Evidence type">
                <SelectField
                  options={view.evidenceTypes}
                  value={evidenceType}
                  onChange={setEvidenceType}
                  placeholder="Select a type"
                />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Period from" optional>
                  <TextInput
                    type="month"
                    value={periodStart}
                    onChange={(e) => setPeriodStart(e.target.value)}
                  />
                </Field>
                <Field label="To" optional>
                  <TextInput
                    type="month"
                    value={periodEnd}
                    onChange={(e) => setPeriodEnd(e.target.value)}
                  />
                </Field>
              </div>
              <Field
                label="Short description"
                optional
                hint="What it is, who approved it, and what it shows — one or two lines."
              >
                <ShortText
                  value={description}
                  onChange={setDescription}
                  maxLength={240}
                  lines={2}
                  placeholder="e.g. Industry Advisory Board approval of 2026 data science curriculum"
                  ariaLabel="Short description"
                />
              </Field>
              <Field label="Evidence scope" hint="Where in the institution this evidence applies.">
                <SelectField options={view.scopes} value={scope} onChange={setScope} />
              </Field>

              <div className="rounded-md border border-emerald-200 bg-card px-4 py-3.5">
                <p className="eyebrow text-emerald-800">Responds to</p>
                <div className="mt-2.5 space-y-1.5">
                  {view.requests.map((r) => {
                    const on = requestIds.includes(r.id);
                    return (
                      <button
                        key={r.id}
                        type="button"
                        role="checkbox"
                        aria-checked={on}
                        onClick={() =>
                          setRequestIds((s) => (on ? s.filter((x) => x !== r.id) : [...s, r.id]))
                        }
                        className={cn(
                          "flex w-full cursor-pointer items-start gap-2.5 rounded-md px-2 py-1.5 text-left text-[13px] transition-colors hover:bg-emerald-50",
                          on && "bg-emerald-50",
                        )}
                      >
                        <span
                          className={cn(
                            "mt-[3px] flex size-3.5 shrink-0 items-center justify-center rounded-[2px] border",
                            on ? "border-emerald-700 bg-emerald-700" : "border-input",
                          )}
                        >
                          {on && <Check className="size-2.5 text-white" strokeWidth={3} />}
                        </span>
                        <span className="text-foreground">
                          {r.label} <span className="text-muted-foreground">· {r.domainCode}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
                <p className="mt-3 text-[11.5px] leading-relaxed text-muted-foreground">
                  Indicative. The assessment confirms linkage as it reviews your responses; one item
                  may end up supporting several areas.
                </p>
              </div>

              <Button
                className="h-11 w-full text-[15px] bg-emerald-600 text-white hover:bg-emerald-700"
                onClick={add}
                disabled={!title.trim() || !evidenceType || create.isPending}
              >
                <Plus /> {create.isPending ? "Adding…" : "Add to ECRI evidence"}
              </Button>
            </div>
          </Panel>
        </aside>
      </div>
    </PageContainer>
  );
}
