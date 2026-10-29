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

const canonicalPacks: EvidencePack[] = [
  { packId: "EP01", name: "Industry Intelligence & Foresight Pack", primaryPurpose: "Prove systematic monitoring of current and emerging industry change.", mandatoryProofPoints: "Dated intelligence report, sector scan, institutional implication.", preferredSourceTypes: "Intelligence reports, advisory input.", minimumValidationRule: "At least 4 proof points.", corroborationRule: "Identifiable source and action.", weakEvidenceNotSufficient: "Generic policy, undated narrative.", reconciliationTrigger: "Claimed sectors differ from evidence." },
  { packId: "EP02", name: "Industry Strategy & Future Pipeline Pack", primaryPurpose: "Prove deliberate prioritisation of industry targets.", mandatoryProofPoints: "Priority sectors, target organisations, rationale.", preferredSourceTypes: "Approved strategy, pipeline records.", minimumValidationRule: "Sector/organisation plus owner/action.", corroborationRule: "Link to relationship record.", weakEvidenceNotSufficient: "Names-only list, old MoU list.", reconciliationTrigger: "Target counts differ." },
  { packId: "EP03", name: "Industry Relationship & Engagement Pack", primaryPurpose: "Prove active relationships rather than MoU volume.", mandatoryProofPoints: "Partner identity, relationship type, activity, date.", preferredSourceTypes: "Relationship register, joint activity records.", minimumValidationRule: "Partner + substantive activity + status.", corroborationRule: "Link to project, funding, internship.", weakEvidenceNotSufficient: "MoU alone, photo.", reconciliationTrigger: "Declared partner count differs." },
  { packId: "EP04", name: "Industry Advisory & Committee Pack", primaryPurpose: "Prove meaningful external input into institutional decisions.", mandatoryProofPoints: "Committee body, external member, meeting date, minutes.", preferredSourceTypes: "Minutes, action tracker.", minimumValidationRule: "Dated record with identifiable external participation.", corroborationRule: "Link to academic/research action.", weakEvidenceNotSufficient: "Attendance sheet alone.", reconciliationTrigger: "Meeting frequency differs." },
  { packId: "EP05", name: "Curriculum & Academic Integration Pack", primaryPurpose: "Prove industry input translated into curriculum.", mandatoryProofPoints: "Programme/course, external input, approved change.", preferredSourceTypes: "Curriculum review record, syllabus history.", minimumValidationRule: "External input and traceable change.", corroborationRule: "Link to advisory evidence.", weakEvidenceNotSufficient: "Generic syllabus, MoU.", reconciliationTrigger: "Evidenced programmes differ." },
  { packId: "EP06", name: "Student Work-Based Learning Pack", primaryPurpose: "Prove structured student exposure to work.", mandatoryProofPoints: "Student cohort, host organisation, supervision, credit.", preferredSourceTypes: "Placement records, internship agreements.", minimumValidationRule: "Active student and host verification.", corroborationRule: "Link to host and credit award.", weakEvidenceNotSufficient: "Self-reported student blog.", reconciliationTrigger: "Internship numbers differ." },
  { packId: "EP07", name: "Faculty–Industry Immersion Pack", primaryPurpose: "Prove faculty connected to industry practice.", mandatoryProofPoints: "Faculty member, enterprise host, duration, output.", preferredSourceTypes: "Sabbatical approvals, exchange contracts.", minimumValidationRule: "Formal host approval and academic credit.", corroborationRule: "Verified by enterprise partner.", weakEvidenceNotSufficient: "Unofficial consulting.", reconciliationTrigger: "Immersion counts differ." },
  { packId: "EP08", name: "Research, Knowledge & Tech Exchange Pack", primaryPurpose: "Prove two-way research and knowledge movement.", mandatoryProofPoints: "Project title, industry partner, contract value, IP terms.", preferredSourceTypes: "Sponsored research agreement, grant contract.", minimumValidationRule: "Executed contract with budget.", corroborationRule: "Audited financial ledger entry.", weakEvidenceNotSufficient: "Non-binding intent letter.", reconciliationTrigger: "Research revenue differs." },
  { packId: "EP09", name: "Industry Innovation & Venture Collaboration Pack", primaryPurpose: "Prove industry funding, piloting and commercialisation.", mandatoryProofPoints: "Venture name, licensing deal, industry sponsor, capital.", preferredSourceTypes: "Licensing agreements, spin-out cap tables.", minimumValidationRule: "Executed license or equity record.", corroborationRule: "Verified legal filing.", weakEvidenceNotSufficient: "Pitch deck alone.", reconciliationTrigger: "Declared ventures differ." },
  { packId: "EP10", name: "Graduate Employability & Career Outcomes Pack", primaryPurpose: "Prove long-term employment in target industries.", mandatoryProofPoints: "Graduate cohort, employment rate, starting salary, sector.", preferredSourceTypes: "Audited graduate destination surveys, tax records.", minimumValidationRule: "Statistically valid cohort sample.", corroborationRule: "External data linkage.", weakEvidenceNotSufficient: "Unverified LinkedIn count.", reconciliationTrigger: "Placement rate differs." },
  { packId: "EP11", name: "Co-Innovation Infrastructure Pack", primaryPurpose: "Prove dedicated physical/digital co-working sandboxes.", mandatoryProofPoints: "Facility name, co-funding partner, equipment, usage logs.", preferredSourceTypes: "Joint lab agreements, asset registers.", minimumValidationRule: "Physical site validation with active corporate usage.", corroborationRule: "Shared operational expenditure record.", weakEvidenceNotSufficient: "Signboard only.", reconciliationTrigger: "Facility claims differ." },
  { packId: "EP12", name: "Institutional Policy & Commercialization Pack", primaryPurpose: "Prove transparent IP and spin-out governance.", mandatoryProofPoints: "Approved policy, approval date, royalty split rules.", preferredSourceTypes: "Senate approved IP policy, governance code.", minimumValidationRule: "Formal university gazette publication.", corroborationRule: "Applied consistently to active patents.", weakEvidenceNotSufficient: "Draft guideline.", reconciliationTrigger: "Policy versions differ." },
  { packId: "EP13", name: "Digital Infrastructure & Tech Stack Pack", primaryPurpose: "Prove shared simulation, CAD, and industry software tools.", mandatoryProofPoints: "Software licenses, enterprise lab suites, usage stats.", preferredSourceTypes: "Enterprise software invoices, SSO logs.", minimumValidationRule: "Active enterprise license agreement.", corroborationRule: "Student and faculty usage analytics.", weakEvidenceNotSufficient: "Free tier trial licenses.", reconciliationTrigger: "Seat counts differ." },
  { packId: "EP14", name: "Executive Education & Micro-Credential Pack", primaryPurpose: "Prove corporate lifelong learning revenue.", mandatoryProofPoints: "Course title, corporate client, enrolments, completion.", preferredSourceTypes: "Corporate training contracts, credential badges.", minimumValidationRule: "Corporate invoice and completion records.", corroborationRule: "Enterprise client testimonial/audit.", weakEvidenceNotSufficient: "Internal staff training.", reconciliationTrigger: "Enrolment revenue differs." },
  { packId: "EP15", name: "International & Cross-Border Partnership Pack", primaryPurpose: "Prove substantive overseas enterprise collaboration.", mandatoryProofPoints: "Foreign partner, bilateral agreement, student/research flow.", preferredSourceTypes: "International consortium treaties, visa records.", minimumValidationRule: "Multi-country legal execution.", corroborationRule: "Foreign funding transfer verification.", weakEvidenceNotSufficient: "Sister-city greeting.", reconciliationTrigger: "International cohort counts differ." },
  { packId: "EP16", name: "Industry Feedback & Curriculum Renewal Pack", primaryPurpose: "Prove closed-loop continuous improvement.", mandatoryProofPoints: "Survey date, employer feedback, curricular revision.", preferredSourceTypes: "Annual employer survey report, faculty minutes.", minimumValidationRule: "Traceable change from feedback.", corroborationRule: "Syllabus version delta.", weakEvidenceNotSufficient: "Informal chat notes.", reconciliationTrigger: "Renewal frequency differs." },
  { packId: "EP17", name: "Adjunct & Industry Faculty Appointments Pack", primaryPurpose: "Prove practitioners delivering credit courses.", mandatoryProofPoints: "Instructor name, enterprise employer, course code, CV.", preferredSourceTypes: "Adjunct contracts, HR appointment letters.", minimumValidationRule: "Formal appointment with credit course.", corroborationRule: "Student teaching evaluation.", weakEvidenceNotSufficient: "Guest speaker for 1 hour.", reconciliationTrigger: "Adjunct FTE differs." },
  { packId: "EP18", name: "Sponsored Capstones & Competitions Pack", primaryPurpose: "Prove industry-evaluated practical challenges.", mandatoryProofPoints: "Challenge brief, corporate sponsor, student teams, jury.", preferredSourceTypes: "Hackathon records, capstone sponsor letters.", minimumValidationRule: "Sponsor evaluation rubric and attendance.", corroborationRule: "Prize/scholarship disbursement.", weakEvidenceNotSufficient: "Standard course project.", reconciliationTrigger: "Competition scale differs." },
  { packId: "EP19", name: "Corporate Philanthropy & Endowment Pack", primaryPurpose: "Prove endowed chairs and industry scholarships.", mandatoryProofPoints: "Donor entity, endowment trust agreement, funds received.", preferredSourceTypes: "Donation deeds, bank audited statements.", minimumValidationRule: "Irrevocable endowment agreement.", corroborationRule: "Annual endowment report.", weakEvidenceNotSufficient: "Pledge letter without funds.", reconciliationTrigger: "Endowment total differs." },
  { packId: "EP20", name: "Technology Transfer Office Operating Metrics Pack", primaryPurpose: "Prove TTO staffing and disclosure flow.", mandatoryProofPoints: "Invention disclosures, patent filings, TTO headcount.", preferredSourceTypes: "TTO annual report, patent office certificates.", minimumValidationRule: "Official patent office filing receipts.", corroborationRule: "Audited IP budget.", weakEvidenceNotSufficient: "Provisional unexamined notes.", reconciliationTrigger: "Patent count differs." },
  { packId: "EP21", name: "Community & Regional SME Outreach Pack", primaryPurpose: "Prove technical assistance to regional businesses.", mandatoryProofPoints: "SME recipient, technical challenge, university solution.", preferredSourceTypes: "Technical consulting reports, SME vouchers.", minimumValidationRule: "SME sign-off letter on completed project.", corroborationRule: "Regional development agency audit.", weakEvidenceNotSufficient: "Flyer distribution.", reconciliationTrigger: "Assisted SME count differs." },
  { packId: "EP22", name: "Alumni In Industry & Founder Network Pack", primaryPurpose: "Prove alumni holding key enterprise positions.", mandatoryProofPoints: "Alumni directory, enterprise role, advisory engagement.", preferredSourceTypes: "Alumni tracking database, advisory rosters.", minimumValidationRule: "Verified executive or founder status.", corroborationRule: "Cross-checked with public SEC/company filings.", weakEvidenceNotSufficient: "Unverified survey claim.", reconciliationTrigger: "Alumni founder counts differ." },
  { packId: "EP23", name: "Shared Specialized Equipment Usage Pack", primaryPurpose: "Prove corporate testing on campus core facilities.", mandatoryProofPoints: "Equipment ID, booking logs, external client, billing.", preferredSourceTypes: "Core facility scheduler logs, client invoices.", minimumValidationRule: "Timestamped equipment usage ledger.", corroborationRule: "Revenue ledger reconciliation.", weakEvidenceNotSufficient: "Open house tour notes.", reconciliationTrigger: "Equipment hours differ." },
  { packId: "EP24", name: "Joint Publications & Co-Authored Research Pack", primaryPurpose: "Prove peer-reviewed publications with industry co-authors.", mandatoryProofPoints: "Article DOI, corporate author affiliation, journal impact.", preferredSourceTypes: "Scopus/Web of Science indexed extracts.", minimumValidationRule: "Verifiable DOI with corporate affiliation.", corroborationRule: "Cross-checked in bibliographic database.", weakEvidenceNotSufficient: "White paper blog post.", reconciliationTrigger: "Indexed paper count differs." },
  { packId: "EP25", name: "Institutional Risk, Safety & Compliance Pack", primaryPurpose: "Prove workplace safety, NDA and compliance auditing.", mandatoryProofPoints: "Safety audit report, lab insurance, compliance sign-offs.", preferredSourceTypes: "EHS compliance certificates, NDA registry.", minimumValidationRule: "Valid state regulatory clearance.", corroborationRule: "External safety audit report.", weakEvidenceNotSufficient: "Internal memo.", reconciliationTrigger: "Compliance status differs." },
];

function IiraEvidencePage() {
  const ctx = Route.useRouteContext();
  const assessmentId = (ctx as any)?.assessmentId;
  const { data: evidenceView, refetch } = useQuery({
    ...queries.evidence(assessmentId || ""),
    enabled: !!assessmentId,
  });
  const createEvidence = useCreateEvidence(assessmentId || "");

  const [packs, setPacks] = useState<EvidencePack[]>(canonicalPacks);
  const [loading, setLoading] = useState(false);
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
          if (data.evidencePacks && data.evidencePacks.length > 0) {
            setPacks(data.evidencePacks);
          }
        }
      } catch (err) {
        console.warn("Using canonical fallback evidence packs:", err);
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
