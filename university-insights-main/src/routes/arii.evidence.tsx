import { useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  AlertCircle,
  Check,
  Download,
  FileText,
  Link2,
  Plus,
  StickyNote,
  UploadCloud,
} from "lucide-react";
import { PageContainer, PagePending } from "@/components/ari/workspace-shell";
import { PageHeader } from "@/components/ari/page-header";
import { EvidenceCard } from "@/components/ari/evidence-card";
import { EvidenceCollectionPanel } from "@/components/ari/EvidenceCollectionPanel";
import { Panel, PanelHeader } from "@/components/ari/panel";
import { Field, SelectField, ShortText, TextInput } from "@/components/ari/form-field";
import { StatusBadge } from "@/components/ari/status-badge";
import { CoverageBar } from "@/components/ari/progress";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { getApi } from "@/api/client";
import type { EvidenceItem, EvidenceKind } from "@/api/types";
import {
  queries,
  useCreateEvidence,
  useSubmitEvidence,
  useSaveEvidenceSelections,
} from "@/api/hooks";

export const Route = createFileRoute("/arii/evidence")({
  loader: async ({ context }) => {
    const assessmentId = (context as any)?.assessmentId || (context as any)?.session?.assessmentId;
    if (assessmentId) {
      await context.queryClient
        .ensureQueryData(queries.evidence(assessmentId))
        .catch(() => undefined);
    }
  },
  pendingComponent: () => <PagePending />,
  head: () => ({
    meta: [
      { title: "Evidence Workspace — Institutional AI Resilience Index (ARII)" },
      {
        name: "description",
        content:
          "Upload documents, add links and records. One evidence item can support multiple domains of the institutional AI resilience assessment.",
      },
    ],
  }),
  component: AruiEvidencePage,
});

const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;
const ALLOWED_UPLOAD_EXTENSIONS = new Set([
  ".pdf",
  ".doc",
  ".docx",
  ".xls",
  ".xlsx",
  ".ppt",
  ".pptx",
  ".txt",
  ".csv",
  ".png",
  ".jpg",
  ".jpeg",
  ".json",
]);

function validateEvidenceFile(candidate: File): string | null {
  const dot = candidate.name.lastIndexOf(".");
  const ext = dot >= 0 ? candidate.name.slice(dot).toLowerCase() : "";
  if (!ext || !ALLOWED_UPLOAD_EXTENSIONS.has(ext)) {
    return `Unsupported file format "${ext || "(none)"}". Allowed: PDF, Word, Excel, PowerPoint, TXT, CSV, PNG, JPG, or JSON.`;
  }
  if (candidate.size <= 0) {
    return `Selected file "${candidate.name}" is empty (0 bytes).`;
  }
  if (candidate.size > MAX_UPLOAD_BYTES) {
    return `File "${candidate.name}" (${(candidate.size / (1024 * 1024)).toFixed(1)} MB) exceeds the 25 MB maximum upload limit.`;
  }
  return null;
}

const kinds: { value: EvidenceKind; label: string; icon: typeof FileText; hint: string }[] = [
  {
    value: "document",
    label: "Upload document",
    icon: FileText,
    hint: "PDF, Word, spreadsheets, presentations",
  },
  { value: "url", label: "Add link", icon: Link2, hint: "Public web page or intranet reference" },
  {
    value: "note",
    label: "Add description",
    icon: StickyNote,
    hint: "Where no document exists yet",
  },
];

function AruiEvidencePage() {
  const ctx = Route.useRouteContext();
  const assessmentId = (ctx as any)?.assessmentId || (ctx as any)?.session?.assessmentId;
  const {
    data: view,
    isError,
    error,
    refetch,
  } = useQuery({
    ...queries.evidence(assessmentId || ""),
    enabled: !!assessmentId,
  });
  const create = useCreateEvidence(assessmentId || "");
  const submit = useSubmitEvidence(assessmentId || "");
  const saveSelections = useSaveEvidenceSelections(assessmentId || "");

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
  const [activePackIds, setActivePackIds] = useState<string[]>([]);
  const [fileError, setFileError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  if (isError) {
    return (
      <PageContainer width="wide">
        <div className="mx-auto max-w-lg py-16 text-center">
          <p className="text-sm font-semibold text-rose-600">Failed to load evidence vault</p>
          <p className="mt-2 text-xs text-muted-foreground">
            {(error as Error)?.message ||
              "An unexpected error occurred while loading the evidence repository."}
          </p>
          <Button onClick={() => refetch()} className="mt-4" size="sm" variant="outline">
            Retry
          </Button>
        </div>
      </PageContainer>
    );
  }

  if (!assessmentId) {
    return (
      <PageContainer width="wide">
        <div className="mx-auto max-w-lg py-16 text-center">
          <p className="text-sm font-semibold text-rose-600">No active assessment selected</p>
          <p className="mt-2 text-xs text-muted-foreground">
            Please select an active assessment from the overview to view or submit evidence items.
          </p>
          <Link
            to="/arii/overview"
            className="mt-4 inline-flex h-9 items-center justify-center rounded-md bg-blue-600 px-4 text-xs font-medium text-white hover:bg-blue-700"
          >
            Go to ARII Overview
          </Link>
        </div>
      </PageContainer>
    );
  }

  if (!view) {
    return <PagePending />;
  }

  const submitted = view.items.filter((i) => i.status !== "draft").length;
  const coverage = Math.min(1, submitted / view.coreTarget.min);
  const matchedRequests = view.requests.filter((r) => requestIds.includes(r.id));
  const proposed = [
    ...new Set(
      matchedRequests
        .flatMap((r) => [r.metricLink, r.domainCode])
        .filter((v): v is string => Boolean(v)),
    ),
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
    setActivePackIds([]);
    setFileError(null);
    setFormError(null);
    if (fileInput.current) {
      fileInput.current.value = "";
    }
  };

  const handleFileChange = (selectedFile: File | null) => {
    setFormError(null);
    if (!selectedFile) {
      setFile(null);
      setFileError(null);
      return;
    }
    const validationErr = validateEvidenceFile(selectedFile);
    if (validationErr) {
      setFile(null);
      setFileError(validationErr);
      if (fileInput.current) fileInput.current.value = "";
      return;
    }
    setFileError(null);
    setFile(selectedFile);
    if (!title.trim()) {
      setTitle(selectedFile.name.replace(/\.[^.]+$/, ""));
    }
  };

  const handleDownloadFile = async (item: EvidenceItem) => {
    if (!assessmentId) return;
    setDownloadError(null);
    setDownloadingId(item.id);
    try {
      const blob = await getApi().downloadEvidenceFile(assessmentId, item.id);
      const objectUrl = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = objectUrl;
      anchor.download = item.fileName || "evidence.pdf";
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(objectUrl);
    } catch (err) {
      setDownloadError((err as Error)?.message || "Failed to download evidence file.");
    } finally {
      setDownloadingId(null);
    }
  };

  const add = async () => {
    if (!title.trim() || !evidenceType) return;
    setFormError(null);

    if (kind === "document") {
      if (!file) {
        setFormError("Please choose a file to upload.");
        return;
      }
      const errMsg = validateEvidenceFile(file);
      if (errMsg) {
        setFileError(errMsg);
        setFormError(errMsg);
        return;
      }
    }

    if (kind === "url") {
      try {
        const parsed = new URL(url.trim());
        if (!["http:", "https:"].includes(parsed.protocol)) {
          setFormError("Link must start with http:// or https://.");
          return;
        }
      } catch {
        setFormError("Please enter a valid http:// or https:// link.");
        return;
      }
    }

    const selectedPackIds = [...new Set([...(view.evidenceSelections || []), ...activePackIds])];

    try {
      const item = await create.mutateAsync({
        assessmentId,
        title: title.trim(),
        kind,
        evidenceType,
        ...(kind === "document" && file ? { file, fileName: file.name, fileSize: file.size } : {}),
        ...(kind === "url" && url ? { url: url.trim() } : {}),
        ...(periodStart ? { periodStart } : {}),
        ...(periodEnd ? { periodEnd } : {}),
        description: description.trim() || (kind === "url" ? url.trim() : "Description to follow."),
        scope: scope ?? "Institution-wide",
        proposedSupports: proposed,
        fulfilsRequestIds: requestIds,
        selectedPackIds,
      });
      setSelected(item.id);
      reset();
    } catch (err) {
      setFormError((err as Error)?.message || "Failed to upload evidence item.");
    }
  };

  return (
    <PageContainer width="wide">
      <PageHeader
        eyebrow="ARII Evidence Intelligence"
        title="Institutional AI Evidence & Verification"
        lede="Verifiable evidence strengthens confidence in institutional maturity. Upload institutional strategies, governance policies, academic integrity frameworks, or compute infrastructure records. Redacted/anonymised documents are permitted."
        meta={
          <div className="w-56">
            <div className="mb-1.5 flex items-baseline justify-between text-xs">
              <span className="text-muted-foreground">Core items submitted</span>
              <span className="font-medium text-foreground">
                {submitted} of {view.coreTarget.min}–{view.coreTarget.max}
              </span>
            </div>
            <CoverageBar value={coverage} tone="teal" />
            <p className="mt-1.5 text-[11px] text-muted-foreground">Proportionality verification</p>
          </div>
        }
      />

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-background px-4 py-3">
        <p className="text-sm text-muted-foreground">
          Your assessment progress is tied to this assessment. You can return to the overview and
          continue the next stage at any time.
        </p>
        <Link
          to="/arii/overview"
          search={{ assessmentId: assessmentId || "" }}
          className="inline-flex h-9 items-center rounded-md border border-border px-3 text-sm font-medium text-foreground hover:bg-muted"
        >
          Return to assessment overview →
        </Link>
      </div>

      <div className="mt-10 grid gap-8 xl:grid-cols-[minmax(0,1fr)_24rem]">
        <section>
          <EvidenceCollectionPanel
            engine="ARII"
            selectedIds={view.evidenceSelections || []}
            onSelectionChange={(ids) => saveSelections.mutate(ids)}
            onProvidePack={(pack) => {
              setKind("document");
              setTitle(pack.suggested_filename.replace(/\.[^.]+$/, ""));
              setDescription(
                `Evidence pack ${pack.id}: ${pack.title}. Minimum contents: ${pack.minimum_contents}`,
              );
              setPeriodStart("2024-01");
              setPeriodEnd("2026-12");
              setActivePackIds((prev) => (prev.includes(pack.id) ? prev : [...prev, pack.id]));
              const existingSelections = view.evidenceSelections || [];
              if (!existingSelections.includes(pack.id)) {
                saveSelections.mutate([...existingSelections, pack.id]);
              }
            }}
            className="mb-8"
          />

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
          {downloadError && (
            <div
              role="alert"
              className="mb-4 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700"
            >
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
              <span>{downloadError}</span>
            </div>
          )}
          <div className="space-y-3">
            {view.items.map((item) => {
              const canSubmit = item.status === "draft";
              const canDownload = item.kind === "document" && Boolean(item.fileName);
              return (
                <EvidenceCard
                  key={item.id}
                  item={item}
                  selected={selected === item.id}
                  onSelect={setSelected}
                  actions={
                    (canSubmit || canDownload) && (
                      <>
                        {canSubmit && (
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
                        )}
                        {canDownload && (
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-8 gap-1.5"
                            disabled={downloadingId === item.id}
                            onClick={(e) => {
                              e.stopPropagation();
                              void handleDownloadFile(item);
                            }}
                          >
                            <Download className="size-3.5" />
                            {downloadingId === item.id ? "Downloading…" : "Download file"}
                          </Button>
                        )}
                      </>
                    )
                  }
                />
              );
            })}
            {view.items.length === 0 && (
              <p className="rounded-lg border border-dashed border-input px-6 py-10 text-center text-sm text-muted-foreground">
                No evidence yet. Start with what already exists — a strategic AI plan, an approved
                policy, or a committee record.
              </p>
            )}
          </div>

          <Panel tone="muted" className="mt-8 px-6 py-5">
            <p className="eyebrow">How evidence is used</p>
            <div className="mt-3 grid gap-5 text-[13.5px] leading-relaxed text-muted-foreground md:grid-cols-3">
              {view.guidance.map((g, i) => (
                <p key={i}>{g}</p>
              ))}
            </div>

            <div className="mt-6 pt-5 border-t border-border">
              <p className="eyebrow">Evidence Architecture</p>
              <h3 className="text-base font-semibold text-foreground mt-1">
                16 Shared Evidence Families
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                Organize your submissions across these standardized categories. A single
                comprehensive artifact can corroborate multiple families.
              </p>
              <div className="mt-4 grid gap-2.5 sm:grid-cols-2 text-[12.5px]">
                {[
                  {
                    n: 1,
                    title: "Strategy & Approved Plans",
                    desc: "Approved strategies, objectives, accountable roles, targets and review dates.",
                  },
                  {
                    n: 2,
                    title: "Policies & Governance",
                    desc: "Current policies, approval records, committee decisions, risk registers.",
                  },
                  {
                    n: 3,
                    title: "Operating Records",
                    desc: "Dated records showing completed workflows, case records, or logs in use.",
                  },
                  {
                    n: 4,
                    title: "Institutional Datasets",
                    desc: "Structured extracts with definitions, reporting periods, and owners.",
                  },
                  {
                    n: 5,
                    title: "Financial & Resource Records",
                    desc: "Approved allocations and utilisation records for budgets and tools.",
                  },
                  {
                    n: 6,
                    title: "Meeting & Decision Trails",
                    desc: "Minutes with action owners, due dates and follow-up evidence.",
                  },
                  {
                    n: 7,
                    title: "Implementation Samples",
                    desc: "Actual curricula, teaching artifacts, work products, or system outputs.",
                  },
                  {
                    n: 8,
                    title: "Participation & Coverage Records",
                    desc: "Eligible and covered populations, scope, dates and sampling.",
                  },
                  {
                    n: 9,
                    title: "Staffing & Capability Records",
                    desc: "Capability frameworks, training completion, and staffing rosters.",
                  },
                  {
                    n: 10,
                    title: "System & Infrastructure Records",
                    desc: "Architecture diagrams, access logs, integrations, and configs.",
                  },
                  {
                    n: 11,
                    title: "Quality, Evaluation & Review",
                    desc: "Internal/external reviews, audits, benchmarks, quality checks.",
                  },
                  {
                    n: 12,
                    title: "Stakeholder & External Feedback",
                    desc: "Employer, advisory board, student or community input logs.",
                  },
                  {
                    n: 13,
                    title: "Outcome & Destination Datasets",
                    desc: "Verified destination data, student employment, or impact metrics.",
                  },
                  {
                    n: 14,
                    title: "Independent Corroboration",
                    desc: "External reports, third-party audits, co-signed agreements.",
                  },
                  {
                    n: 15,
                    title: "Direct Public Sources",
                    desc: "Accredited directories, statutory filings, direct official URLs.",
                  },
                  {
                    n: 16,
                    title: "Exceptions, Limitations & Redactions",
                    desc: "Disclosed constraints, missing periods, or sensitive redactions.",
                  },
                ].map((f) => (
                  <div key={f.n} className="rounded-md border border-border/60 bg-card/60 p-2.5">
                    <div className="font-medium text-foreground flex items-center gap-1.5">
                      <span className="font-mono text-[10px] text-muted-foreground bg-muted px-1.5 py-0.5 rounded">
                        F{f.n < 10 ? `0${f.n}` : f.n}
                      </span>
                      <span>{f.title}</span>
                    </div>
                    <p className="text-muted-foreground mt-1 text-[11.5px] leading-relaxed">
                      {f.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </Panel>
        </section>

        <aside className="xl:sticky xl:top-24 xl:self-start">
          <Panel>
            <PanelHeader eyebrow="Add evidence" title="New evidence item" />
            <div className="space-y-6 px-6 py-6">
              <div className="grid gap-2">
                {kinds.map((k) => {
                  const active = kind === k.value;
                  return (
                    <button
                      key={k.value}
                      type="button"
                      onClick={() => {
                        setKind(k.value);
                        setFileError(null);
                        setFormError(null);
                      }}
                      className={cn(
                        "flex cursor-pointer items-center gap-3 rounded-md border px-3.5 py-2.5 text-left transition-colors",
                        active
                          ? "border-navy bg-navy/[0.035]"
                          : "border-border hover:border-navy/40",
                      )}
                    >
                      <k.icon
                        className={cn("size-4", active ? "text-navy" : "text-muted-foreground")}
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
                    accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.png,.jpg,.jpeg,.json"
                    onChange={(e) => {
                      handleFileChange(e.target.files?.[0] ?? null);
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => fileInput.current?.click()}
                    className={cn(
                      "flex w-full cursor-pointer flex-col items-center justify-center rounded-md border border-dashed bg-ivory-deep/40 px-4 py-8 text-center transition-colors",
                      fileError
                        ? "border-rose-400 bg-rose-50/40"
                        : "border-input hover:border-navy/50",
                    )}
                  >
                    <UploadCloud className="size-5 text-muted-foreground" />
                    <p className="mt-2 text-sm font-medium text-foreground">
                      {file ? file.name : "Choose a file"}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {file
                        ? `${Math.max(1, Math.round(file.size / 1000))} KB · ready for multipart upload`
                        : "PDF, Word, Excel, PowerPoint, CSV, TXT, JSON, PNG/JPG · up to 25 MB"}
                    </p>
                  </button>
                  {fileError && (
                    <div
                      role="alert"
                      className="flex items-start gap-2 rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700"
                    >
                      <AlertCircle className="mt-0.5 size-3.5 shrink-0" />
                      <span>{fileError}</span>
                    </div>
                  )}
                </>
              )}

              <Field label="Title">
                <TextInput
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Institutional Strategic AI Plan 2026"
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
                  placeholder="e.g. Council-approved strategy; section 4 sets AI direction"
                  ariaLabel="Short description"
                />
              </Field>
              <Field label="Evidence scope" hint="Where in the institution this evidence applies.">
                <SelectField options={view.scopes} value={scope} onChange={setScope} />
              </Field>

              <div className="rounded-md border border-border bg-card px-4 py-3.5">
                <p className="eyebrow">Responds to</p>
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
                          "flex w-full cursor-pointer items-start gap-2.5 rounded-md px-2 py-1.5 text-left text-[13px] transition-colors hover:bg-ivory-deep/60",
                          on && "bg-navy/[0.04]",
                        )}
                      >
                        <span
                          className={cn(
                            "mt-[3px] flex size-3.5 shrink-0 items-center justify-center rounded-[2px] border",
                            on ? "border-navy bg-navy" : "border-input",
                          )}
                        >
                          {on && (
                            <Check className="size-2.5 text-primary-foreground" strokeWidth={3} />
                          )}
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

              {formError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-md border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700"
                >
                  <AlertCircle className="mt-0.5 size-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <Button
                className="h-11 w-full text-[15px] bg-navy text-white hover:bg-navy-deep"
                onClick={add}
                disabled={!title.trim() || !evidenceType || create.isPending || Boolean(fileError)}
              >
                <Plus /> {create.isPending ? "Uploading…" : "Add to ARII evidence"}
              </Button>
            </div>
          </Panel>
        </aside>
      </div>
    </PageContainer>
  );
}
