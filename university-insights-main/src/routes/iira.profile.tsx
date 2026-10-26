import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, Building, CheckCircle2, Info, Network, SlidersHorizontal, Sparkles } from "lucide-react";
import { PageContainer, PagePending } from "@/components/ari/workspace-shell";
import { PageHeader } from "@/components/ari/page-header";
import { Panel, PanelHeader } from "@/components/ari/panel";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ari/status-badge";
import { queries, useSaveProfile } from "@/api/hooks";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/iira/profile")({
  loader: async ({ context }) => {
    const assessmentId = (context as any)?.assessmentId;
    if (assessmentId) {
      await Promise.all([
        context.queryClient.ensureQueryData(queries.profile(assessmentId)).catch(() => undefined),
        context.queryClient.ensureQueryData(queries.status(assessmentId, "iira")).catch(() => undefined),
      ]);
    }
  },
  pendingComponent: () => <PagePending />,
  head: () => ({
    meta: [
      { title: "IIRA Context Calibration — 8 Institutional Contexts" },
      {
        name: "description",
        content:
          "Calibrate IIRA assessment weighting and diagnostic thresholds across teaching, STEM, research, and regional contexts.",
      },
    ],
  }),
  component: IiraProfilePage,
});

const contexts = [
  {
    code: "CTX-TEACH",
    name: "Teaching-Focused / High-Enrollment Institution",
    description: "Emphasis on graduate employability, workforce readiness, and credit-bearing WIL.",
    adjustments: "Elevates D4 (+2.0%) and D5 (+2.0%); relaxes D7 (-2.0%) and D8 (-2.0%).",
  },
  {
    code: "CTX-STEM",
    name: "STEM-Heavy / Technical University",
    description: "Deep enterprise engineering, prototyping labs, sponsored senior capstone projects.",
    adjustments: "Elevates D7 (+1.5%) and D8 (+2.5%); relaxes general education requirements.",
  },
  {
    code: "CTX-R1",
    name: "Comprehensive Research University (R1 / High Discovery)",
    description: "Translational research pipelines, tech transfer office, spin-outs, licensing.",
    adjustments: "Elevates D7 (+3.0%) and D8 (+3.0%); expects formal TTO royalty policies.",
  },
  {
    code: "CTX-SME",
    name: "Regional Ecosystem / High SME Concentration",
    description: "Heavy interaction with regional mid-market employers and small businesses.",
    adjustments: "Calibrates contract value thresholds; values SME advisory participation.",
  },
  {
    code: "CTX-TECH",
    name: "Technology / Innovation-Driven Institution",
    description: "Fast-moving tech partnerships, joint labs, AI/cloud co-development programmes.",
    adjustments: "High weighting on D1 (Foresight) and D8 (Venture Collaboration).",
  },
  {
    code: "CTX-COMM",
    name: "Community & Professional Practice College",
    description: "Vocational certificates, local public healthcare/service clinical placements.",
    adjustments: "D5 (Work-Integrated Learning) weighted up to 15%; D8 marked optional.",
  },
  {
    code: "CTX-DECENT",
    name: "Decentralised / Multi-Faculty Institution",
    description: "Autonomous departments managing distinct industry relationships independently.",
    adjustments: "Requires DR04 (Coordination Deficit) monitoring; central CRM tracking.",
  },
  {
    code: "CTX-RISK",
    name: "High Risk-Aversion / Constrained Mandate",
    description: "Strict public sector governance, liability conservatism, cautious IP licensing.",
    adjustments: "Evaluates DR07 (IP Friction) and standard institutional indemnity templates.",
  },
];

function IiraProfilePage() {
  const ctx = Route.useRouteContext();
  const assessmentId = (ctx as any)?.assessmentId;
  const { data: profile } = useQuery({
    ...queries.profile(assessmentId || ""),
    enabled: !!assessmentId,
  });
  const save = useSaveProfile(assessmentId || "");

  const [selectedContext, setSelectedContext] = useState<string>("CTX-R1");
  const [institutionName, setInstitutionName] = useState<string>("");
  const [fteStudents, setFteStudents] = useState<string>("24,500");
  const [facultyCount, setFacultyCount] = useState<string>("1,250");
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    if (profile?.values) {
      if (profile.values["contextCode"]) {
        setSelectedContext(String(profile.values["contextCode"]));
      }
      if (profile.values["institutionName"]) {
        setInstitutionName(String(profile.values["institutionName"]));
      } else {
        setInstitutionName("Metropolitan Apex University");
      }
    }
  }, [profile?.values]);

  const handleSave = async () => {
    try {
      await save.mutateAsync({
        contextCode: selectedContext,
        institutionName,
        fteStudents,
        facultyCount,
      });
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch {}
  };

  return (
    <PageContainer>
      <PageHeader
        eyebrow="IIRA Calibration · Institutional Profile"
        title="Institutional Context & Calibration"
        lede="The IIRA engine dynamically adapts dimension weights and diagnostic sensitivity according to your institution's strategic mission, regional ecosystem, and research intensity."
        meta={
          <StatusBadge tone="indigo">
            Active Context · {selectedContext}
          </StatusBadge>
        }
        actions={
          <Button
            onClick={handleSave}
            disabled={save.isPending}
            className="bg-indigo-700 hover:bg-indigo-800 text-white"
          >
            {save.isPending ? "Saving Calibration…" : savedSuccess ? "Calibration Saved ✓" : "Save Profile"}
          </Button>
        }
      />

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-6">
          <Panel>
            <PanelHeader
              eyebrow="Mission Archetype"
              title="Select Institutional Context Profile"
            />
            <div className="p-6 grid gap-4 md:grid-cols-2">
              {contexts.map((c) => {
                const isSelected = selectedContext === c.code;
                return (
                  <div
                    key={c.code}
                    onClick={() => setSelectedContext(c.code)}
                    className={cn(
                      "cursor-pointer rounded-xl border p-4 transition-all flex flex-col justify-between",
                      isSelected
                        ? "border-indigo-600 bg-indigo-50/60 dark:bg-indigo-950/40 ring-1 ring-indigo-600"
                        : "border-border hover:border-border/80 hover:bg-accent/30",
                    )}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-mono text-xs font-bold text-indigo-700 dark:text-indigo-400">
                          {c.code}
                        </span>
                        {isSelected && (
                          <CheckCircle2 className="size-4 text-indigo-600 dark:text-indigo-400" />
                        )}
                      </div>
                      <h4 className="font-serif font-bold text-sm text-foreground">{c.name}</h4>
                      <p className="mt-1.5 text-xs text-muted-foreground leading-relaxed">
                        {c.description}
                      </p>
                    </div>
                    <div className="mt-3 pt-3 border-t border-border/60">
                      <p className="text-[11px] font-medium text-indigo-700/80 dark:text-indigo-300">
                        {c.adjustments}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </Panel>

          <Panel>
            <PanelHeader eyebrow="Institutional Metrics" title="Baseline Capacity Parameters" />
            <div className="p-6 grid gap-4 md:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1.5">
                  Institution Name
                </label>
                <input
                  type="text"
                  value={institutionName}
                  onChange={(e) => setInstitutionName(e.target.value)}
                  className="w-full rounded-md border border-input bg-background p-2 text-sm text-foreground"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1.5">
                  FTE Student Enrollment
                </label>
                <input
                  type="text"
                  value={fteStudents}
                  onChange={(e) => setFteStudents(e.target.value)}
                  className="w-full rounded-md border border-input bg-background p-2 text-sm text-foreground"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1.5">
                  Full-Time Faculty Count
                </label>
                <input
                  type="text"
                  value={facultyCount}
                  onChange={(e) => setFacultyCount(e.target.value)}
                  className="w-full rounded-md border border-input bg-background p-2 text-sm text-foreground"
                />
              </div>
            </div>
          </Panel>
        </div>

        {/* Sidebar Context Explanation */}
        <div className="space-y-6">
          <Panel>
            <PanelHeader eyebrow="Calibration Engine" title="How Context Tuning Works" />
            <div className="p-5 text-xs text-muted-foreground space-y-3 leading-relaxed">
              <p>
                <strong>No Penalty for Specialisation:</strong> A teaching university is not penalised for lower venture spin-outs, and a research institute is evaluated more rigorously on commercial licensing.
              </p>
              <p>
                <strong>Diagnostic Alignment:</strong> Rules such as DR07 (IP Friction) only trigger when research and commercialisation are in scope.
              </p>
              <p>
                <strong>Audit Reconciled:</strong> Context changes do not overwrite saved assessments but dynamically recalculate normalized percentile rankings.
              </p>
            </div>
          </Panel>

          <div className="flex justify-end">
            <Link
              to="/iira/assessment"
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-700 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-indigo-800 transition-colors"
            >
              <span>Proceed to Assessment</span>
              <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </PageContainer>
  );
}
