import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  FileCheck2,
  FileSpreadsheet,
  FileText,
  Filter,
  FolderOpen,
  Link2,
  Plus,
  ShieldAlert,
  ShieldCheck,
  UploadCloud,
} from "lucide-react";
import { PageContainer, PagePending } from "@/components/ari/workspace-shell";
import { PageHeader } from "@/components/ari/page-header";
import { Panel, PanelHeader } from "@/components/ari/panel";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ari/status-badge";
import { queries, useCreateEvidence } from "@/api/hooks";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/iira/evidence")({
  pendingComponent: () => <PagePending />,
  head: () => ({
    meta: [
      { title: "IIRA Evidence Vault — 25 Evidence Packs" },
      {
        name: "description",
        content: "Upload and audit institutional proof for the 25 IIRA Evidence Packs.",
      },
    ],
  }),
  component: IiraEvidencePage,
});

interface EvidencePack {
  packId: string;
  name: string;
  primaryPurpose: string;
  mandatoryProofPoints: string;
  preferredSourceTypes: string;
  minimumValidationRule: string;
  corroborationRule: string;
  weakEvidenceNotSufficient: string;
  reconciliationTrigger: string;
}

function IiraEvidencePage() {
  const ctx = Route.useRouteContext();
  const assessmentId = (ctx as any)?.assessmentId;
  const { data: evidenceView, refetch } = useQuery({
    ...queries.evidence(assessmentId || ""),
    enabled: !!assessmentId,
  });
  const createEvidence = useCreateEvidence(assessmentId || "");

  const [packs, setPacks] = useState<EvidencePack[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedPack, setSelectedPack] = useState<string | null>(null);

  // Upload modal / inline form state
  const [uploadTitle, setUploadTitle] = useState("");
  const [uploadUrl, setUploadUrl] = useState("");
  const [uploadNotes, setUploadNotes] = useState("");
  const [uploading, setUploading] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");

  useEffect(() => {
    async function fetchPacks() {
      try {
        const token = (() => {
          try {
            return JSON.parse(localStorage.getItem("iira.session") || "{}").token;
          } catch {
            return undefined;
          }
        })();
        const res = await fetch(`${window.location.origin}/api/v1/iira/framework/evidence-packs`, {
          headers: {
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            "x-engine": "iira",
          },
        });
        if (res.ok) {
          const data = await res.json();
          setPacks(data.evidencePacks || []);
        }
      } catch (err) {
        console.error("Failed to load evidence packs:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchPacks();
  }, []);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadTitle.trim() || !assessmentId) return;
    setUploading(true);
    setStatusMessage("");
    try {
      await createEvidence.mutateAsync({
        kind: uploadUrl ? "url" : "document",
        title: uploadTitle,
        url: uploadUrl || undefined,
        description: uploadNotes || undefined,
        evidenceType: selectedPack || "EP01",
        scope: "Institution-wide",
      });
      setStatusMessage(`Evidence attached to pack ${selectedPack || "EP01"} successfully ✓`);
      setUploadTitle("");
      setUploadUrl("");
      setUploadNotes("");
      setSelectedPack(null);
      void refetch();
      setTimeout(() => setStatusMessage(""), 4000);
    } catch (err: any) {
      setStatusMessage("Upload error: " + (err.message || "Failed to attach evidence"));
    } finally {
      setUploading(false);
    }
  };

  const filteredPacks = packs.filter(
    (p) =>
      p.packId.toLowerCase().includes(search.toLowerCase()) ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.primaryPurpose.toLowerCase().includes(search.toLowerCase()),
  );

  if (loading) {
    return <PagePending label="Loading 25 Evidence Packs..." />;
  }

  return (
    <PageContainer width="wide">
      <PageHeader
        eyebrow="IIRA Verification Engine · Evidence Vault"
        title="25 Canonical Evidence Packs"
        lede="Rule EVP-01 strictly enforced: A claim without corroborating evidence cannot achieve M2 (Established) or higher. Discrepancies between institutional claims and extracted documentation automatically trigger Gate G05 review."
        meta={
          <div className="flex items-center gap-2">
            <StatusBadge tone="indigo">
              {packs.length} Evidence Packs Registered
            </StatusBadge>
            <StatusBadge tone="teal" dot>
              AI Corroboration Active
            </StatusBadge>
          </div>
        }
      />

      {statusMessage && (
        <div className="mt-4 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-800 p-3 text-xs font-semibold text-indigo-700 dark:text-indigo-300">
          {statusMessage}
        </div>
      )}

      {/* Upload Panel if pack selected */}
      {selectedPack && (
        <Panel className="mt-6 p-6 border-2 border-indigo-600 bg-indigo-50/20 dark:bg-indigo-950/20">
          <div className="flex items-center justify-between pb-3 border-b border-border">
            <div className="flex items-center gap-2">
              <UploadCloud className="size-5 text-indigo-600" />
              <h3 className="font-serif font-bold text-base text-foreground">
                Attach Institutional Artifact to {selectedPack}
              </h3>
            </div>
            <button
              onClick={() => setSelectedPack(null)}
              className="text-xs text-muted-foreground hover:text-foreground cursor-pointer"
            >
              Cancel
            </button>
          </div>

          <form onSubmit={handleUpload} className="mt-4 grid gap-4 md:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1">
                Artifact Document Title *
              </label>
              <input
                required
                type="text"
                value={uploadTitle}
                onChange={(e) => setUploadTitle(e.target.value)}
                placeholder="e.g. 2026 Active Industry Partner Registry & Capstone Agreements"
                className="w-full rounded-md border border-input bg-background p-2 text-xs text-foreground"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1">
                Document URL or Cloud Storage Link
              </label>
              <input
                type="url"
                value={uploadUrl}
                onChange={(e) => setUploadUrl(e.target.value)}
                placeholder="https://institutional-vault.edu/docs/partnership-register-2026.pdf"
                className="w-full rounded-md border border-input bg-background p-2 text-xs text-foreground"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1">
                Citations, Page Numbers & Specific Proof Points
              </label>
              <textarea
                rows={2}
                value={uploadNotes}
                onChange={(e) => setUploadNotes(e.target.value)}
                placeholder="Indicate key table rows, dated minutes, MoU sign-off dates, or verified project IDs..."
                className="w-full rounded-md border border-input bg-background p-2 text-xs text-foreground"
              />
            </div>

            <div>
              <Button
                type="submit"
                disabled={uploading}
                className="bg-indigo-700 hover:bg-indigo-800 text-white"
              >
                {uploading ? "Submitting to Vault…" : "Submit Evidence for Verification"}
              </Button>
            </div>
          </form>
        </Panel>
      )}

      {/* Search and Filters */}
      <div className="mt-8 flex items-center justify-between gap-4 flex-wrap">
        <div className="relative w-full max-w-sm">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search packs by ID or keyword (e.g. EP03, MoU, WIL, IP)..."
            className="w-full rounded-lg border border-input bg-background px-3.5 py-2 text-xs text-foreground placeholder:text-muted-foreground/60 focus:border-indigo-600 focus:outline-none"
          />
        </div>
        <div className="text-xs text-muted-foreground">
          Showing {filteredPacks.length} of {packs.length} packs
        </div>
      </div>

      {/* Packs Grid */}
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {filteredPacks.map((pack) => (
          <Panel key={pack.packId} className="p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-border">
                <span className="font-mono text-xs font-bold text-indigo-700 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950 px-2 py-0.5 rounded">
                  {pack.packId}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedPack(pack.packId)}
                  className="inline-flex items-center gap-1 rounded bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950 dark:hover:bg-indigo-900 border border-indigo-200 dark:border-indigo-800 px-2.5 py-1 text-xs font-semibold text-indigo-700 dark:text-indigo-300 transition-colors"
                >
                  <Plus className="size-3" />
                  <span>Attach Proof</span>
                </button>
              </div>

              <div className="mt-3">
                <h3 className="font-serif font-bold text-base text-foreground">{pack.name}</h3>
                <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                  {pack.primaryPurpose}
                </p>
              </div>

              <div className="mt-4 space-y-2 text-xs">
                <div className="rounded bg-muted/40 p-2.5">
                  <span className="font-bold text-foreground block text-[11px] uppercase">
                    Mandatory Proof Points
                  </span>
                  <span className="text-muted-foreground block mt-0.5 leading-snug">
                    {pack.mandatoryProofPoints}
                  </span>
                </div>

                <div className="rounded bg-muted/20 p-2">
                  <span className="font-semibold text-foreground block text-[11px]">
                    Preferred Sources
                  </span>
                  <span className="text-muted-foreground block text-[11px] mt-0.5">
                    {pack.preferredSourceTypes}
                  </span>
                </div>

                <div className="rounded bg-amber-500/10 border border-amber-500/20 p-2 text-amber-900 dark:text-amber-300 text-[11px]">
                  <strong>Weak Evidence Warning:</strong> {pack.weakEvidenceNotSufficient}
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-border/60 flex items-center justify-between text-[11px] text-muted-foreground">
              <span>{pack.minimumValidationRule}</span>
            </div>
          </Panel>
        ))}
      </div>
    </PageContainer>
  );
}
