import { useEffect, useState } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check, FolderOpen, Save, ShieldAlert } from "lucide-react";
import { PageContainer, PagePending } from "@/components/ari/workspace-shell";
import { RoleSubmissionBanner } from "@/components/ari/RoleSubmissionBanner";
import { PageHeader } from "@/components/ari/page-header";
import { Panel } from "@/components/ari/panel";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ari/status-badge";
import { iiraDimensionNames, type IiraDimensionCode } from "@/lib/catalogue";
import { useSaveResponse } from "@/api/hooks";
import { cn } from "@/lib/utils";

function isIiraDomain(v: string): v is IiraDimensionCode {
  return v in iiraDimensionNames;
}

export const Route = createFileRoute("/iira/assessment/$domain")({
  beforeLoad: ({ params }) => {
    if (!isIiraDomain(params.domain)) throw notFound();
    return { domain: params.domain };
  },
  pendingComponent: () => <PagePending />,
  head: ({ params }) => {
    const name = isIiraDomain(params.domain) ? iiraDimensionNames[params.domain] : "Assessment";
    return {
      meta: [
        { title: `${params.domain} · ${name} — IIRA Assessment` },
        {
          name: "description",
          content: `Assessment questions and capability evaluation for ${name}.`,
        },
      ],
    };
  },
  component: IiraDomainRunner,
});

interface IiraQuestion {
  questionId: string;
  capabilityId: string;
  dimensionId: string;
  questionText: string;
  evidenceRequired: boolean;
  mappedPacks: string[];
  proofReconciliationFocus?: string;
  uploadRule?: string;
}

function getFallbackQuestions(dimensionId: string): IiraQuestion[] {
  return [
    {
      questionId: `Q-${dimensionId}-01`,
      capabilityId: `CAP-${dimensionId}-01`,
      dimensionId,
      questionText: `Does the institution maintain a formal institutional operating mechanism for ${iiraDimensionNames[dimensionId as IiraDimensionCode] || dimensionId}?`,
      evidenceRequired: true,
      mappedPacks: ["EP01", "EP02"],
      proofReconciliationFocus: "Governance charter, executive minutes, or policy documentation.",
    },
    {
      questionId: `Q-${dimensionId}-02`,
      capabilityId: `CAP-${dimensionId}-02`,
      dimensionId,
      questionText: `To what extent is the operational implementation deployed across all academic faculties, departments, and research centres?`,
      evidenceRequired: true,
      mappedPacks: ["EP03", "EP04"],
      proofReconciliationFocus: "Faculty-level implementation audits and operational reports.",
    },
    {
      questionId: `Q-${dimensionId}-03`,
      capabilityId: `CAP-${dimensionId}-03`,
      dimensionId,
      questionText: `Are verified outcome metrics and partner satisfaction evaluations formally measured and reviewed on an annual basis?`,
      evidenceRequired: true,
      mappedPacks: ["EP05", "EP06"],
      proofReconciliationFocus: "Audited performance indicators and annual outcome review records.",
    },
    {
      questionId: `Q-${dimensionId}-04`,
      capabilityId: `CAP-${dimensionId}-04`,
      dimensionId,
      questionText: `How are external advisory recommendations systematically incorporated into institutional resource allocation and curriculum renewal?`,
      evidenceRequired: false,
      mappedPacks: ["EP07"],
      proofReconciliationFocus: "Advisory committee minutes and resulting budgetary changes.",
    },
    {
      questionId: `Q-${dimensionId}-05`,
      capabilityId: `CAP-${dimensionId}-05`,
      dimensionId,
      questionText: `Does the institution benchmark its practices in this domain against leading global and national enterprise peer institutions?`,
      evidenceRequired: false,
      mappedPacks: ["EP08"],
      proofReconciliationFocus: "External benchmarking dossier and accreditation submissions.",
    },
  ];
}

function IiraDomainRunner() {
  const ctx = Route.useRouteContext();
  const assessmentId = (ctx as any)?.assessmentId;
  const domain = (ctx as any)?.domain as IiraDimensionCode;

  const domainName = iiraDimensionNames[domain] || domain;
  const save = useSaveResponse(assessmentId || "");

  const [questions, setQuestions] = useState<IiraQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [answers, setAnswers] = useState<
    Record<string, { value: string; note: string; na: boolean }>
  >({});
  const [saveStatus, setSaveStatus] = useState<string>("");

  useEffect(() => {
    async function fetchQuestions() {
      try {
        let token: string | undefined;
        let userRole = "";
        try {
          const iiraS = window.localStorage.getItem("iira.session");
          const miraS = window.localStorage.getItem("mira.session");
          const parsed = JSON.parse(iiraS || miraS || "{}");
          token = parsed?.token;
          userRole = String(parsed?.user?.role || "").toLowerCase();
        } catch {}

        // If logged in as Role-Based User, scope strictly to assigned questions & hydrate saved drafts
        if (token && (userRole === "role_owner" || userRole === "contributor")) {
          const ovRes = await fetch(`${window.location.origin}/api/v1/mira/workspace/three-level/overview`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (ovRes.ok) {
            const ovData = await ovRes.json();
            const scoped = (ovData.assignedQuestions || []).filter(
              (q: any) =>
                String(q.engineCode).toUpperCase() === "IIRA" &&
                String(q.moduleCode).toUpperCase() === domain.toUpperCase(),
            );
            const prefill: Record<string, { value: string; note: string; na: boolean }> = {};
            const mapped: IiraQuestion[] = scoped.map((q: any) => {
              const savedVal =
                typeof q.savedValue === "string"
                  ? q.savedValue
                  : q.savedValue && typeof q.savedValue === "object"
                    ? String((q.savedValue as any).choice || "")
                    : "";
              const isNa = q.savedState === "na" || q.savedState === "not_applicable_requested";
              if (savedVal || isNa || q.savedNotes) {
                prefill[q.promptId] = {
                  value: savedVal,
                  note: q.savedNotes || "",
                  na: isNa,
                };
              }
              return {
                questionId: q.promptId || q.questionCode,
                capabilityId: q.moduleCode,
                dimensionId: q.moduleCode,
                questionText: q.prompt,
                evidenceRequired: true,
                mappedPacks: [],
              };
            });
            setQuestions(mapped);
            setAnswers(prefill);
            return;
          }
        }

        const res = await fetch(`${window.location.origin}/api/v1/iira/framework/questions`, {
          headers: {
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            "x-engine": "iira",
          },
        });
        if (res.ok) {
          const data = await res.json();
          const filtered = (data.questions || []).filter(
            (q: IiraQuestion) => q.dimensionId === domain,
          );
          if (filtered.length > 0) {
            setQuestions(filtered);
            return;
          }
        }
        setQuestions(getFallbackQuestions(domain));
      } catch (err) {
        console.warn("Using fallback questions for domain", domain, err);
        setQuestions(getFallbackQuestions(domain));
      } finally {
        setLoading(false);
      }
    }
    fetchQuestions();
  }, [domain]);

  const handleAnswerChange = (qId: string, val: string) => {
    setAnswers((prev) => ({
      ...prev,
      [qId]: { ...(prev[qId] || { note: "", na: false }), value: val, na: false },
    }));
  };

  const handleNoteChange = (qId: string, noteVal: string) => {
    setAnswers((prev) => ({
      ...prev,
      [qId]: { ...(prev[qId] || { value: "", na: false }), note: noteVal },
    }));
  };

  const toggleNA = (qId: string) => {
    setAnswers((prev) => {
      const cur = prev[qId] || { value: "", note: "", na: false };
      return {
        ...prev,
        [qId]: { ...cur, na: !cur.na, value: !cur.na ? "NOT_APPLICABLE" : "" },
      };
    });
  };

  const handleSaveAll = async () => {
    setSaveStatus("Saving responses…");
    try {
      for (const [qId, ans] of Object.entries(answers)) {
        if (ans.value || ans.na || ans.note) {
          await save.mutateAsync({
            promptId: qId,
            state: ans.na ? "not_applicable_requested" : "answered",
            value: ans.value,
            note: ans.note,
            ...(ans.na
              ? {
                  notApplicableRationale: ans.note || "Approved N/A per institutional context",
                }
              : {}),
          });
        }
      }
      setSaveStatus("All responses saved successfully ✓");
      setTimeout(() => setSaveStatus(""), 3500);
    } catch (err: any) {
      setSaveStatus("Error saving responses: " + (err.message || "Request failed"));
    }
  };

  if (loading) {
    return <PagePending label="Loading dimension questions…" />;
  }

  // Calculate next domain in sequence D1 -> D2 -> ... -> D11
  const canonicalCodes: IiraDimensionCode[] = [
    "D1",
    "D2",
    "D3",
    "D4",
    "D5",
    "D6",
    "D7",
    "D8",
    "D9",
    "D10",
    "D11",
  ];
  const curIdx = canonicalCodes.indexOf(domain);
  const nextDomain = curIdx < canonicalCodes.length - 1 ? canonicalCodes[curIdx + 1] : null;
  const prevDomain = curIdx > 0 ? canonicalCodes[curIdx - 1] : null;

  return (
    <PageContainer width="wide">
      <RoleSubmissionBanner engine="IIRA" moduleCode={domain} assessmentId={assessmentId} />
      <div className="mb-4">
        <Link
          to="/iira/assessment"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-orange transition-colors"
        >
          <ArrowLeft className="size-3.5" />
          <span>Back to Assessment Matrix</span>
        </Link>
      </div>

      <PageHeader
        eyebrow={`Dimension ${domain} · 5 Canonical Metrics`}
        title={domainName}
        lede="Complete the institutional diagnostic questions. Mechanism constitutes 45%, Implementation 30%, and Outcome 25%. Missing entries do not default to zero; approved N/As reallocate proportionally to 60/40."
        meta={
          <div className="flex items-center gap-2">
            <StatusBadge tone="indigo">{questions.length} Diagnostic Prompts</StatusBadge>
            {saveStatus && (
              <span className="text-xs font-semibold text-navy dark:text-[#f39a4b] animate-pulse">
                {saveStatus}
              </span>
            )}
          </div>
        }
        actions={
          <div className="flex items-center gap-2">
            <Button
              onClick={handleSaveAll}
              disabled={save.isPending}
              className="bg-navy hover:bg-navy-2 text-white"
            >
              <Save className="mr-1.5 size-4" />
              {save.isPending ? "Saving…" : "Save Responses"}
            </Button>
          </div>
        }
      />

      <div className="mt-8 space-y-6">
        {questions.map((q, idx) => {
          const ans = answers[q.questionId] || { value: "", note: "", na: false };
          return (
            <Panel key={q.questionId} className="p-6">
              <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-orange dark:text-[#f39a4b] bg-orange-soft dark:bg-navy-2 px-2 py-0.5 rounded">
                    {q.questionId}
                  </span>
                  <span className="text-xs font-semibold text-muted-foreground">
                    Capability: {q.capabilityId}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {q.evidenceRequired ? (
                    <span className="inline-flex items-center gap-1 rounded bg-amber-500/10 border border-amber-500/30 px-2 py-0.5 text-[11px] font-bold text-amber-700 dark:text-amber-400">
                      <ShieldAlert className="size-3" />
                      Evidence Mandatory
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded bg-muted/60 px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                      Context Diagnostic
                    </span>
                  )}
                  {q.mappedPacks.length > 0 && (
                    <Link
                      to="/iira/evidence"
                      className="inline-flex items-center gap-1 rounded bg-orange-soft dark:bg-navy-2 border border-line dark:border-white/15 px-2 py-0.5 text-[11px] font-bold text-navy dark:text-[#f39a4b] hover:bg-orange-soft"
                    >
                      <FolderOpen className="size-3" />
                      {q.mappedPacks.join(", ")}
                    </Link>
                  )}
                </div>
              </div>

              <div className="mt-4">
                <h3 className="font-serif font-bold text-lg text-foreground">{q.questionText}</h3>
                {q.proofReconciliationFocus && (
                  <p className="mt-1.5 text-xs text-muted-foreground italic">
                    Proof focus: {q.proofReconciliationFocus}
                  </p>
                )}
              </div>

              {/* Response Options */}
              <div className="mt-5 space-y-3">
                <div className="grid gap-2 sm:grid-cols-5 text-xs font-medium">
                  {[
                    { label: "M0 · Ad Hoc", desc: "Informal, opportunistic, unrecorded" },
                    { label: "M1 · Emerging", desc: "Documented pilot or initial process" },
                    { label: "M2 · Established", desc: "Structured, resourced, institution-wide" },
                    {
                      label: "M3 · Scaled",
                      desc: "Benchmarked, verified with enterprise partners",
                    },
                    {
                      label: "M4 · Transformational",
                      desc: "Global benchmark, self-sustaining ecosystem",
                    },
                  ].map((level, lIdx) => (
                    <button
                      key={lIdx}
                      type="button"
                      disabled={ans.na}
                      onClick={() => handleAnswerChange(q.questionId, `M${lIdx}`)}
                      className={cn(
                        "rounded-lg border p-3 text-left transition-all",
                        ans.value === `M${lIdx}`
                          ? "border-orange bg-orange-soft dark:bg-navy-2 ring-1 ring-teal"
                          : "border-border hover:border-border/80 hover:bg-accent/40",
                        ans.na && "opacity-40 cursor-not-allowed",
                      )}
                    >
                      <span className="font-bold block text-foreground">{level.label}</span>
                      <span className="text-[11px] text-muted-foreground block mt-1">
                        {level.desc}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="pt-2 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => toggleNA(q.questionId)}
                    className={cn(
                      "text-xs font-medium px-2.5 py-1 rounded border transition-colors",
                      ans.na
                        ? "border-amber-500 bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 font-bold"
                        : "border-border text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {ans.na
                      ? "✓ Marked as Approved N/A (60/40 Rule)"
                      : "Mark Not Applicable (Approved Context)"}
                  </button>
                </div>

                {/* Evidence & Note explanation */}
                <div className="mt-3">
                  <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">
                    Institutional Note & Evidence Citation
                  </label>
                  <textarea
                    rows={2}
                    value={ans.note}
                    onChange={(e) => handleNoteChange(q.questionId, e.target.value)}
                    placeholder={
                      ans.na
                        ? "Provide rationale why this metric is not applicable under the active institutional context..."
                        : "Provide evidence references, policy links, committee minutes, or partner contract IDs..."
                    }
                    className="w-full rounded-md border border-input bg-background p-2.5 text-xs text-foreground placeholder:text-muted-foreground/60 focus:border-orange focus:outline-none"
                  />
                </div>
              </div>
            </Panel>
          );
        })}
      </div>

      {/* Navigation Footer */}
      <div className="mt-10 flex items-center justify-between border-t border-border pt-6">
        {prevDomain ? (
          <Link
            to="/iira/assessment/$domain"
            params={{ domain: prevDomain }}
            className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-xs font-bold text-foreground hover:bg-accent transition-colors"
          >
            <ArrowLeft className="size-4" />
            <span>Previous: {prevDomain}</span>
          </Link>
        ) : (
          <div />
        )}

        <Button onClick={handleSaveAll} className="bg-navy hover:bg-navy-2 text-white">
          <Save className="mr-1.5 size-4" /> Save All Responses
        </Button>

        {nextDomain ? (
          <Link
            to="/iira/assessment/$domain"
            params={{ domain: nextDomain }}
            className="inline-flex items-center gap-2 rounded-lg bg-navy px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-navy-2 transition-colors"
          >
            <span>Next: {nextDomain}</span>
            <ArrowRight className="size-4" />
          </Link>
        ) : (
          <Link
            to="/iira/evidence"
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-emerald-700 transition-colors"
          >
            <span>Proceed to Evidence Vault</span>
            <ArrowRight className="size-4" />
          </Link>
        )}
      </div>
    </PageContainer>
  );
}
