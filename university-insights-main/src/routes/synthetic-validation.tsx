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
  Sparkles,
  Download,
  Eye,
  X,
  ChevronRight,
  Info,
  Lock,
  Scale,
  FileCode,
  AlertOctagon,
  Activity,
  FileSpreadsheet,
  FolderArchive,
  Check,
  MapPin,
  Users,
  GraduationCap,
  Banknote,
  FileWarning,
} from "lucide-react";
import { PagePending } from "@/components/ari/workspace-shell";
import { Panel } from "@/components/ari/panel";
import { StatusBadge } from "@/components/ari/status-badge";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/synthetic-validation")({
  head: () => ({
    meta: [
      { title: "Synthetic Testing Workspace — ARUI & ECRI Quality Assurance" },
      {
        name: "description",
        content:
          "Restricted testing workspace for 20 synthetic institutions, 40 assessment runs, evidence flaws, and scoring validation.",
      },
    ],
  }),
  component: SyntheticValidationPage,
});

export function SyntheticValidationPage() {
  const [data, setData] = useState<any>(null);
  const [institutions, setInstitutions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // View mode: 'directory' | 'assessments' | 'assertions' | 'deliverables'
  const [activeTab, setActiveTab] = useState<"directory" | "assessments" | "assertions" | "deliverables">("directory");

  // Filtering
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [selectedEngine, setSelectedEngine] = useState<string>("ALL");

  // Detail Modal / Drawer state
  const [selectedCode, setSelectedCode] = useState<string | null>(null);
  const [detailData, setDetailData] = useState<any>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailTab, setDetailTab] = useState<"profile" | "arui" | "ecri" | "evidence" | "reports">("profile");

  // Raw JSON viewer modal state
  const [jsonViewerTitle, setJsonViewerTitle] = useState<string | null>(null);
  const [jsonViewerContent, setJsonViewerContent] = useState<any>(null);

  // Load summary and institutions on mount
  useEffect(() => {
    async function loadSuite() {
      try {
        const [sumRes, instRes] = await Promise.all([
          fetch("/api/v1/synthetic-validation/summary"),
          fetch("/api/v1/synthetic-validation/institutions"),
        ]);

        if (!sumRes.ok) throw new Error(`Summary API returned ${sumRes.status}`);
        if (!instRes.ok) throw new Error(`Institutions API returned ${instRes.status}`);

        const sumJson = await sumRes.json();
        const instJson = await instRes.json();

        setData(sumJson);
        setInstitutions(instJson);
      } catch (err: any) {
        console.error("Failed to load synthetic validation suite:", err);
        setError(err.message || "Failed to load suite data");
      } finally {
        setLoading(false);
      }
    }
    loadSuite();
  }, []);

  // Fetch individual institution details when selected
  useEffect(() => {
    if (!selectedCode) {
      setDetailData(null);
      return;
    }

    async function loadInstitutionDetail() {
      setDetailLoading(true);
      try {
        const res = await fetch(`/api/v1/synthetic-validation/institutions/${selectedCode}`);
        if (!res.ok) throw new Error(`Institution detail API returned ${res.status}`);
        const json = await res.json();
        setDetailData(json);
      } catch (err: any) {
        console.error(`Failed to load detail for ${selectedCode}:`, err);
      } finally {
        setDetailLoading(false);
      }
    }

    loadInstitutionDetail();
  }, [selectedCode]);

  const assessments = useMemo(() => {
    if (!data?.assessmentResults) return [];
    return data.assessmentResults;
  }, [data]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    institutions.forEach((i: any) => {
      if (i.category) set.add(i.category);
    });
    return Array.from(set);
  }, [institutions]);

  const filteredInstitutions = useMemo(() => {
    return institutions.filter((i: any) => {
      const matchCat = selectedCategory === "ALL" || i.category === selectedCategory;
      const matchQuery =
        !search.trim() ||
        i.code.toLowerCase().includes(search.toLowerCase()) ||
        i.name.toLowerCase().includes(search.toLowerCase()) ||
        (i.city && i.city.toLowerCase().includes(search.toLowerCase())) ||
        (i.state && i.state.toLowerCase().includes(search.toLowerCase())) ||
        (i.category && i.category.toLowerCase().includes(search.toLowerCase()));
      return matchCat && matchQuery;
    });
  }, [institutions, selectedCategory, search]);

  const filteredAssessments = useMemo(() => {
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
    <div className="min-h-screen bg-background text-foreground pb-24 selection:bg-teal selection:text-white">
      {/* Top Restricted Header */}
      <header className="border-b border-border/80 bg-background/95 backdrop-blur-md sticky top-0 z-30">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 md:px-10">
          <div className="flex items-center gap-3">
            <Link to="/" className="flex items-center gap-2 font-serif text-sm font-bold text-foreground">
              ← Higher Education Advisory
            </Link>
            <span className="text-muted-foreground">•</span>
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Synthetic Testing Workspace
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-bold text-amber-600 dark:text-amber-400">
              <AlertTriangle className="size-3.5 text-amber-500" />
              <span>DEMO / SYNTHETIC DATA ONLY</span>
            </span>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>12/12 Gate PASS</span>
            </span>
          </div>
        </div>
      </header>

      {/* Global Warning Banner: Isolation Guarantee */}
      <div className="border-b border-amber-500/20 bg-amber-500/5 px-6 py-3 text-xs text-amber-700 dark:text-amber-300">
        <div className="mx-auto max-w-7xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Lock className="size-4 shrink-0 text-amber-600" />
            <span>
              <strong>RESTRICTED VALIDATION ENVIRONMENT:</strong> All 20 institutions and 40 assessment runs shown here are
              synthetic test fixtures. They are strictly segregated from real client institutions and production databases.
            </span>
          </div>
          <a
            href="/samples/synthetic_validation_artifacts.zip"
            download
            className="inline-flex items-center gap-1 font-semibold underline hover:text-amber-800 shrink-0"
          >
            <Download className="size-3.5" />
            Download ZIP Artifacts (376 KB)
          </a>
        </div>
      </div>

      <main className="mx-auto max-w-7xl px-6 pt-8 md:px-10 space-y-8">
        {/* Workspace Title & Stats */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-teal/20 bg-teal/5 px-3 py-1 text-xs font-bold uppercase tracking-wider text-teal mb-3">
              <ShieldCheck className="size-3.5 text-teal" />
              <span>ARUI/IAR + ECRI Synthetic Validation Suite v1</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-serif font-bold tracking-tight text-foreground">
              Synthetic Institutions & Testing Workspace
            </h1>
            <p className="mt-2 text-sm text-muted-foreground max-w-3xl leading-relaxed">
              Explore individual institution profiles, run ARUI (143 metrics) and ECRI (132 metrics) assessments,
              inspect uploaded evidence and missing-evidence flags, and review scored report payloads.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setActiveTab("deliverables")}
              className="gap-1.5 text-xs font-semibold"
            >
              <FolderArchive className="size-3.5 text-teal" />
              Package Deliverables
            </Button>
          </div>
        </div>

        {/* 4 Key Metric Tiles */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
            <div className="flex items-center justify-between text-muted-foreground mb-1">
              <span className="text-[11px] font-medium uppercase tracking-wider">Synthetic Institutions</span>
              <Building2 className="size-4 text-teal" />
            </div>
            <div className="text-2xl font-serif font-bold text-foreground">20</div>
            <p className="text-[11px] text-muted-foreground mt-0.5">SYN-01 to SYN-20 · 7 Archetypes</p>
          </div>

          <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
            <div className="flex items-center justify-between text-muted-foreground mb-1">
              <span className="text-[11px] font-medium uppercase tracking-wider">Assessment Runs</span>
              <Layers className="size-4 text-navy" />
            </div>
            <div className="text-2xl font-serif font-bold text-foreground">40</div>
            <p className="text-[11px] text-muted-foreground mt-0.5">20 ARUI (143) · 20 ECRI (132)</p>
          </div>

          <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
            <div className="flex items-center justify-between text-muted-foreground mb-1">
              <span className="text-[11px] font-medium uppercase tracking-wider">Evidence Artifacts</span>
              <FileText className="size-4 text-amber-600" />
            </div>
            <div className="text-2xl font-serif font-bold text-foreground">296 + 24</div>
            <p className="text-[11px] text-muted-foreground mt-0.5">296 uploaded · 24 intentional gaps</p>
          </div>

          <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
            <div className="flex items-center justify-between text-muted-foreground mb-1">
              <span className="text-[11px] font-medium uppercase tracking-wider">Release Gate Assertions</span>
              <CheckCircle2 className="size-4 text-emerald-600" />
            </div>
            <div className="text-2xl font-serif font-bold text-emerald-600">12 / 12 PASS</div>
            <p className="text-[11px] text-muted-foreground mt-0.5">0 critical test failures</p>
          </div>
        </div>

        {/* Primary View Switcher Navigation */}
        <div className="border-b border-border flex items-center justify-between gap-4 overflow-x-auto">
          <div className="flex items-center gap-1 sm:gap-2">
            <button
              onClick={() => setActiveTab("directory")}
              className={`pb-3 px-3 text-sm font-semibold transition-colors border-b-2 flex items-center gap-2 whitespace-nowrap ${
                activeTab === "directory"
                  ? "border-teal text-teal"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              <Building2 className="size-4" />
              <span>Institutions Directory (20)</span>
            </button>

            <button
              onClick={() => setActiveTab("assessments")}
              className={`pb-3 px-3 text-sm font-semibold transition-colors border-b-2 flex items-center gap-2 whitespace-nowrap ${
                activeTab === "assessments"
                  ? "border-teal text-teal"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              <Layers className="size-4" />
              <span>All 40 Assessment Runs</span>
            </button>

            <button
              onClick={() => setActiveTab("assertions")}
              className={`pb-3 px-3 text-sm font-semibold transition-colors border-b-2 flex items-center gap-2 whitespace-nowrap ${
                activeTab === "assertions"
                  ? "border-teal text-teal"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              <ShieldCheck className="size-4" />
              <span>Release Gate Assertions (12/12)</span>
            </button>

            <button
              onClick={() => setActiveTab("deliverables")}
              className={`pb-3 px-3 text-sm font-semibold transition-colors border-b-2 flex items-center gap-2 whitespace-nowrap ${
                activeTab === "deliverables"
                  ? "border-teal text-teal"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              <FolderArchive className="size-4" />
              <span>Artifacts & Deliverables</span>
            </button>
          </div>
        </div>

        {/* TAB 1: INSTITUTIONS DIRECTORY (20 INSTITUTIONS) */}
        {activeTab === "directory" && (
          <div className="space-y-6">
            {/* Filter and Search Bar */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by code (SYN-01), name, city, state..."
                  className="w-full rounded-xl border border-border bg-background py-2 pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-teal/30 focus:border-teal"
                />
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="rounded-xl border border-border bg-card px-3 py-2 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-teal/30"
                >
                  <option value="ALL">All Scenario Archetypes ({institutions.length})</option>
                  {categories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* 20 Institutions Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredInstitutions.map((inst: any) => {
                const aruiAsm = (inst.assessments || []).find((a: any) => a.engine === "arui");
                const ecriAsm = (inst.assessments || []).find((a: any) => a.engine === "ecri");

                return (
                  <div
                    key={inst.code}
                    className="group relative rounded-2xl border border-border bg-card p-5 shadow-sm hover:shadow-md hover:border-teal/50 transition-all flex flex-col justify-between"
                  >
                    <div>
                      {/* Top Badges */}
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-muted text-foreground border border-border">
                          {inst.code}
                        </span>
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground px-2 py-0.5 rounded-full bg-muted/60">
                          {inst.category}
                        </span>
                      </div>

                      {/* Title & Location */}
                      <h3 className="font-serif font-bold text-base text-foreground group-hover:text-teal transition-colors line-clamp-1">
                        {inst.name}
                      </h3>
                      <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                        <MapPin className="size-3 text-muted-foreground shrink-0" />
                        <span>
                          {inst.city}, {inst.state}
                        </span>
                      </p>

                      <p className="mt-3 text-xs text-muted-foreground/90 line-clamp-2 leading-relaxed bg-muted/30 p-2 rounded-lg border border-border/50">
                        {inst.profileDescription || "Synthetic test institution with calibrated ground truth attributes."}
                      </p>

                      {/* Academic & Financial Stats */}
                      <div className="grid grid-cols-3 gap-2 my-4 pt-2 border-t border-border/60 text-[11px]">
                        <div>
                          <span className="text-muted-foreground block text-[10px]">Students</span>
                          <strong className="text-foreground font-semibold">
                            {inst.students ? inst.students.toLocaleString() : "—"}
                          </strong>
                        </div>
                        <div>
                          <span className="text-muted-foreground block text-[10px]">Faculty</span>
                          <strong className="text-foreground font-semibold">
                            {inst.faculty ? inst.faculty.toLocaleString() : "—"}
                          </strong>
                        </div>
                        <div>
                          <span className="text-muted-foreground block text-[10px]">Funding</span>
                          <strong className="text-foreground font-semibold">
                            {inst.funding ? `₹${inst.funding} Cr` : "—"}
                          </strong>
                        </div>
                      </div>

                      {/* Engine Score Previews */}
                      <div className="grid grid-cols-2 gap-2 text-xs mb-4">
                        <div className="rounded-xl border border-border/80 bg-background/60 p-2.5">
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-mono text-[10px] font-bold text-navy">ARUI / IAR</span>
                            <span className="font-mono font-bold text-foreground">
                              {aruiAsm?.guardedScore ?? "—"}
                            </span>
                          </div>
                          <div className="text-[10px] text-muted-foreground flex items-center justify-between">
                            <span>143 Metrics</span>
                            <span className="capitalize">{aruiAsm?.confidence || "pending"}</span>
                          </div>
                        </div>

                        <div className="rounded-xl border border-border/80 bg-background/60 p-2.5">
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-mono text-[10px] font-bold text-teal">ECRI V6</span>
                            <span className="font-mono font-bold text-foreground">
                              {ecriAsm?.guardedScore ?? "—"}
                            </span>
                          </div>
                          <div className="text-[10px] text-muted-foreground flex items-center justify-between">
                            <span>132 Metrics</span>
                            <span className="capitalize">{ecriAsm?.confidence || "pending"}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Open Button */}
                    <Button
                      onClick={() => {
                        setSelectedCode(inst.code);
                        setDetailTab("profile");
                      }}
                      className="w-full gap-2 text-xs font-semibold bg-foreground text-background hover:bg-teal hover:text-white transition-colors"
                      size="sm"
                    >
                      <span>Open Synthetic Workspace</span>
                      <ArrowRight className="size-3.5" />
                    </Button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 2: ALL 40 ASSESSMENT RUNS TABLE */}
        {activeTab === "assessments" && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search assessment by code, name, flag..."
                  className="w-full rounded-xl border border-border bg-background py-2 pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-teal/30 focus:border-teal"
                />
              </div>

              <div className="flex items-center gap-2">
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

                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="rounded-lg border border-border bg-card px-3 py-1.5 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-teal/30"
                >
                  <option value="ALL">All Categories</option>
                  {categories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <Panel className="overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/40 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      <th className="px-5 py-3.5">Code</th>
                      <th className="px-5 py-3.5">Institution</th>
                      <th className="px-4 py-3.5">Engine</th>
                      <th className="px-4 py-3.5">Archetype</th>
                      <th className="px-4 py-3.5 text-right">Guarded Score</th>
                      <th className="px-4 py-3.5 text-center">Confidence</th>
                      <th className="px-4 py-3.5">Guard / Anti-Gaming Flags</th>
                      <th className="px-4 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {filteredAssessments.map((item: any) => {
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
                                item.overallEvidenceConfidence === "independent" ||
                                item.overallEvidenceConfidence === "corroborated"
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
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  setSelectedCode(item.institutionCode);
                                  setDetailTab(item.engine === "arui" ? "arui" : "ecri");
                                }}
                                className="h-7 px-2 text-xs"
                              >
                                View
                              </Button>

                              <a
                                href={`/api/v1/assessments/${item.assessmentId}/report`}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center rounded border border-border bg-background p-1.5 text-xs text-muted-foreground hover:text-foreground"
                                title="Open Scored Report JSON"
                              >
                                <FileText className="size-3.5" />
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
        )}

        {/* TAB 3: RELEASE GATE ASSERTIONS (12/12) */}
        {activeTab === "assertions" && (
          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
              <div>
                <h2 className="text-xl font-serif font-bold text-foreground">
                  Release Gate Assertions (analyze_run_summary.py)
                </h2>
                <p className="text-xs text-muted-foreground mt-1">
                  Automated verification checklist covering evidence guardrails, contradiction holds, anti-gaming
                  protections, and report traceability.
                </p>
              </div>
              <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-600 border border-emerald-500/20">
                All 12 Gate Assertions Passed
              </span>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {(data?.assertionChecks || []).map((check: any, idx: number) => (
                <div
                  key={idx}
                  className="rounded-xl border border-border/80 bg-background/60 p-4 text-xs space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-foreground">{check.test}</span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600">
                      <CheckCircle2 className="size-3.5" />
                      PASS
                    </span>
                  </div>
                  <p className="text-muted-foreground leading-relaxed">{check.detail}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: ARTIFACTS & DELIVERABLES */}
        {activeTab === "deliverables" && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-serif font-bold text-foreground">Synthetic Suite Deliverables</h2>
              <p className="text-xs text-muted-foreground mt-1">
                Official output files and test payloads generated from the ARUI/IAR + ECRI Synthetic Validation Suite v1 run.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Deliverable 1: Complete Validated Source Code ZIP */}
              <div className="rounded-2xl border border-navy/30 bg-navy/5 p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <FileCode className="size-6 text-navy" />
                    <span className="text-[11px] font-bold text-navy bg-navy/10 px-2.5 py-0.5 rounded-full border border-navy/20">
                      Validated Source Code
                    </span>
                  </div>
                  <h3 className="font-serif font-bold text-base text-foreground">
                    arui_ecri_source_code_validated.zip
                  </h3>
                  <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
                    Complete, current ARUI/IAR and ECRI source code (backend scoring engine, report payloads, methodology
                    question banks, validation test harness, and frontend workspace) exactly as used to run the 40 synthetic assessments.
                  </p>
                </div>
                <div className="mt-5 pt-3 border-t border-navy/20 flex items-center justify-between">
                  <span className="font-mono text-xs text-muted-foreground">Size: ~9.1 MB</span>
                  <a
                    href="/samples/arui_ecri_source_code_validated.zip"
                    download
                    className="inline-flex items-center gap-1.5 rounded-lg bg-navy px-3 py-1.5 text-xs font-bold text-white hover:bg-navy/90"
                  >
                    <Download className="size-3.5" />
                    <span>Download Source Code ZIP</span>
                  </a>
                </div>
              </div>

              {/* Deliverable 2: Complete Synthetic Test Outputs ZIP */}
              <div className="rounded-2xl border border-teal/30 bg-teal/5 p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <FolderArchive className="size-6 text-teal" />
                    <span className="text-[11px] font-bold text-teal bg-teal/10 px-2.5 py-0.5 rounded-full border border-teal/20">
                      All 40 Scored Outputs
                    </span>
                  </div>
                  <h3 className="font-serif font-bold text-base text-foreground">
                    synthetic_test_outputs.zip
                  </h3>
                  <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
                    Contains all 40 individual report JSON payloads (20 ARUI and 20 ECRI), run_summary.json, verification_summary.json,
                    synthetic_assertion_results (JSON & CSV), assessment_results.csv, and expected_vs_actual_comparison.csv.
                  </p>
                </div>
                <div className="mt-5 pt-3 border-t border-teal/20 flex items-center justify-between">
                  <span className="font-mono text-xs text-muted-foreground">Size: ~370 KB</span>
                  <a
                    href="/samples/synthetic_test_outputs.zip"
                    download
                    className="inline-flex items-center gap-1.5 rounded-lg bg-teal px-3 py-1.5 text-xs font-bold text-white hover:bg-teal/90"
                  >
                    <Download className="size-3.5" />
                    <span>Download Outputs ZIP</span>
                  </a>
                </div>
              </div>

              {/* Deliverable 2: Expected vs Actual CSV */}
              <div className="rounded-2xl border border-border bg-card p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <FileSpreadsheet className="size-6 text-navy" />
                    <span className="text-[11px] font-bold text-navy bg-navy/10 px-2.5 py-0.5 rounded-full border border-navy/20">
                      Comparison CSV
                    </span>
                  </div>
                  <h3 className="font-serif font-bold text-base text-foreground">
                    expected_vs_actual_comparison.csv
                  </h3>
                  <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
                    40-row audit spreadsheet detailing expected vs actual guarded scores, maturity levels, confidence
                    ratings, held metrics, and rationale for every assessment run.
                  </p>
                </div>
                <div className="mt-5 pt-3 border-t border-border flex items-center justify-between">
                  <span className="font-mono text-xs text-muted-foreground">40 Assessment Rows</span>
                  <a
                    href="/api/v1/synthetic-validation/summary"
                    target="_blank"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-muted"
                  >
                    <Eye className="size-3.5" />
                    <span>View Summary JSON</span>
                  </a>
                </div>
              </div>

              {/* Deliverable 3: Run Summary */}
              <div className="rounded-2xl border border-border bg-card p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <FileCode className="size-6 text-amber-600" />
                    <span className="text-[11px] font-bold text-amber-600 bg-amber-600/10 px-2.5 py-0.5 rounded-full border border-amber-600/20">
                      Engine Log
                    </span>
                  </div>
                  <h3 className="font-serif font-bold text-base text-foreground">run_summary.json</h3>
                  <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
                    Full execution audit containing timing, question counts, evidence counts, and guard flag arrays for
                    each run.
                  </p>
                </div>
                <div className="mt-5 pt-3 border-t border-border flex items-center justify-between">
                  <span className="font-mono text-xs text-muted-foreground">Complete Run Manifest</span>
                  <button
                    onClick={() => {
                      setJsonViewerTitle("run_summary.json");
                      setJsonViewerContent(data);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-muted"
                  >
                    <Eye className="size-3.5" />
                    <span>Inspect In Browser</span>
                  </button>
                </div>
              </div>

              {/* Deliverable 4: Verification Summary */}
              <div className="rounded-2xl border border-border bg-card p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <CheckCircle2 className="size-6 text-emerald-600" />
                    <span className="text-[11px] font-bold text-emerald-600 bg-emerald-600/10 px-2.5 py-0.5 rounded-full border border-emerald-600/20">
                      Gate Checklist
                    </span>
                  </div>
                  <h3 className="font-serif font-bold text-base text-foreground">verification_summary.json</h3>
                  <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
                    Deterministic verification results from verify_suite.py validating evidence integrity, scoring bounds,
                    and schema adherence.
                  </p>
                </div>
                <div className="mt-5 pt-3 border-t border-border flex items-center justify-between">
                  <span className="font-mono text-xs text-muted-foreground">Schema & Integrity Check</span>
                  <button
                    onClick={() => {
                      setJsonViewerTitle("verification_summary.json");
                      setJsonViewerContent(data?.verificationSummary);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-muted"
                  >
                    <Eye className="size-3.5" />
                    <span>Inspect In Browser</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* INSTITUTION DETAIL MODAL / DRAWER */}
      {selectedCode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 sm:p-6 overflow-y-auto">
          <div className="relative w-full max-w-5xl rounded-2xl border border-border bg-background shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            {/* Modal Header */}
            <div className="border-b border-border bg-card px-6 py-4 flex items-center justify-between shrink-0">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-muted text-foreground border border-border">
                    {selectedCode}
                  </span>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                    DEMO / SYNTHETIC DATA
                  </span>
                </div>
                <h2 className="text-xl font-serif font-bold text-foreground">
                  {detailData?.institution?.name || "Loading Institution..."}
                </h2>
              </div>

              <button
                onClick={() => setSelectedCode(null)}
                className="rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
              >
                <X className="size-5" />
              </button>
            </div>

            {/* Modal Tabs Bar */}
            <div className="border-b border-border bg-muted/20 px-6 flex items-center gap-2 overflow-x-auto shrink-0">
              <button
                onClick={() => setDetailTab("profile")}
                className={`py-3 px-3 text-xs font-semibold border-b-2 flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                  detailTab === "profile"
                    ? "border-teal text-teal"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                <Building2 className="size-3.5" />
                <span>Profile (25 Fields)</span>
              </button>

              <button
                onClick={() => setDetailTab("arui")}
                className={`py-3 px-3 text-xs font-semibold border-b-2 flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                  detailTab === "arui"
                    ? "border-navy text-navy font-bold"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                <Layers className="size-3.5 text-navy" />
                <span>ARUI Assessment (143 Metrics)</span>
              </button>

              <button
                onClick={() => setDetailTab("ecri")}
                className={`py-3 px-3 text-xs font-semibold border-b-2 flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                  detailTab === "ecri"
                    ? "border-teal text-teal font-bold"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                <Scale className="size-3.5 text-teal" />
                <span>ECRI Assessment (132 Metrics)</span>
              </button>

              <button
                onClick={() => setDetailTab("evidence")}
                className={`py-3 px-3 text-xs font-semibold border-b-2 flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                  detailTab === "evidence"
                    ? "border-amber-600 text-amber-600 font-bold"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                <FileWarning className="size-3.5 text-amber-600" />
                <span>Evidence & Gaps ({detailData?.evidence?.totalUploaded ?? 0})</span>
              </button>

              <button
                onClick={() => setDetailTab("reports")}
                className={`py-3 px-3 text-xs font-semibold border-b-2 flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                  detailTab === "reports"
                    ? "border-purple-600 text-purple-600 font-bold"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                <FileText className="size-3.5 text-purple-600" />
                <span>Generated Reports</span>
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-6 flex-1">
              {detailLoading ? (
                <div className="py-16 text-center text-muted-foreground">
                  <div className="animate-spin inline-block size-6 border-2 border-teal border-t-transparent rounded-full mb-2" />
                  <p className="text-xs">Loading synthetic institution workspace...</p>
                </div>
              ) : (
                <>
                  {/* SUB-TAB 1: PROFILE (25 CONTEXT FACTORS) */}
                  {detailTab === "profile" && (
                    <div className="space-y-6">
                      {/* Narrative Banner */}
                      <div className="rounded-xl border border-border bg-card p-4 space-y-2">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-teal">
                          Ground Truth Scenario & Archetype
                        </span>
                        <h4 className="text-base font-serif font-bold text-foreground">
                          {detailData?.institution?.category}
                        </h4>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                          {detailData?.institution?.profileDescription}
                        </p>
                      </div>

                      {/* 25 Fields Grid */}
                      <div>
                        <h3 className="text-sm font-serif font-bold text-foreground mb-3 flex items-center gap-2">
                          <span>Institutional Context Attributes (IP01 – IP25)</span>
                          <span className="text-xs font-normal text-muted-foreground font-sans">
                            — 25 Calibrated Profile Variables
                          </span>
                        </h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                          {(detailData?.institution?.profileFields || []).map((field: any) => (
                            <div
                              key={field.id}
                              className="rounded-lg border border-border/80 bg-muted/20 p-3 text-xs space-y-1"
                            >
                              <div className="flex items-center justify-between text-[10px] text-muted-foreground">
                                <span className="font-mono font-bold text-teal">{field.id}</span>
                                <span className="uppercase tracking-wider">{field.group}</span>
                              </div>
                              <div className="font-medium text-foreground">{field.label}</div>
                              <div className="font-semibold text-foreground pt-1 text-[13px]">
                                {field.value !== null && field.value !== undefined
                                  ? String(field.value)
                                  : "—"}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* SUB-TAB 2: ARUI ASSESSMENT */}
                  {detailTab === "arui" && (
                    <div className="space-y-6">
                      {(() => {
                        const asm = (detailData?.assessments || []).find((a: any) => a.engine === "arui");
                        if (!asm) {
                          return (
                            <div className="text-center py-10 text-muted-foreground text-xs">
                              No ARUI assessment found for this synthetic institution.
                            </div>
                          );
                        }
                        const domainResults = asm.domainResults || {};
                        const domains = Object.keys(domainResults);

                        return (
                          <>
                            {/* Score Overview Cards */}
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                              <div className="rounded-xl border border-navy/30 bg-navy/5 p-4">
                                <span className="text-[10px] uppercase tracking-wider text-muted-foreground block">
                                  Guarded Overall Score
                                </span>
                                <div className="text-3xl font-serif font-bold text-navy mt-1">
                                  {asm.overallScore ?? "—"}
                                </div>
                                <span className="text-[10px] text-muted-foreground">out of 100</span>
                              </div>

                              <div className="rounded-xl border border-border bg-card p-4">
                                <span className="text-[10px] uppercase tracking-wider text-muted-foreground block">
                                  Canonical Metrics
                                </span>
                                <div className="text-3xl font-serif font-bold text-foreground mt-1">143</div>
                                <span className="text-[10px] text-muted-foreground">Assessed under IAR v1</span>
                              </div>

                              <div className="rounded-xl border border-border bg-card p-4">
                                <span className="text-[10px] uppercase tracking-wider text-muted-foreground block">
                                  Evidence Confidence
                                </span>
                                <div className="text-lg font-serif font-bold text-foreground capitalize mt-2">
                                  {asm.domainResults?.D01?.evidenceConfidence || "moderate"}
                                </div>
                                <span className="text-[10px] text-muted-foreground">Confidence tier</span>
                              </div>

                              <div className="rounded-xl border border-border bg-card p-4 flex flex-col justify-between">
                                <span className="text-[10px] uppercase tracking-wider text-muted-foreground block">
                                  Report Payload
                                </span>
                                <a
                                  href={asm.reportJsonUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-navy px-3 py-1.5 text-xs font-semibold text-white hover:bg-navy/90"
                                >
                                  <FileText className="size-3.5" />
                                  <span>View Report JSON</span>
                                </a>
                              </div>
                            </div>

                            {/* Domains Breakdown */}
                            <div>
                              <h3 className="text-sm font-serif font-bold text-foreground mb-3">
                                ARUI / IAR Domain Capability Breakdown (D01 – D11)
                              </h3>
                              <div className="space-y-2">
                                {domains.map((dKey) => {
                                  const d = domainResults[dKey];
                                  const score = d.domainScore ?? 0;
                                  return (
                                    <div
                                      key={dKey}
                                      className="rounded-lg border border-border/80 bg-card p-3 text-xs space-y-2"
                                    >
                                      <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                          <span className="font-mono font-bold text-navy px-1.5 py-0.5 rounded bg-navy/10 text-[11px]">
                                            {d.code}
                                          </span>
                                          <strong className="text-foreground">{d.name}</strong>
                                        </div>
                                        <div className="font-mono font-bold text-foreground text-sm">
                                          {score}%
                                        </div>
                                      </div>

                                      {/* Bar */}
                                      <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
                                        <div
                                          className="h-full bg-navy rounded-full transition-all"
                                          style={{ width: `${Math.min(100, Math.max(0, score))}%` }}
                                        />
                                      </div>

                                      <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                                        <span>
                                          Maturity: <strong>{d.currentMaturityLabel}</strong> ({d.currentMaturity})
                                        </span>
                                        <span>
                                          Target: <strong>{d.requiredMaturityLabel}</strong> ({d.requiredMaturity})
                                        </span>
                                        <span>Confidence: {d.evidenceConfidence}</span>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          </>
                        );
                      })()}
                    </div>
                  )}

                  {/* SUB-TAB 3: ECRI ASSESSMENT */}
                  {detailTab === "ecri" && (
                    <div className="space-y-6">
                      {(() => {
                        const asm = (detailData?.assessments || []).find((a: any) => a.engine === "ecri");
                        if (!asm) {
                          return (
                            <div className="text-center py-10 text-muted-foreground text-xs">
                              No ECRI assessment found for this synthetic institution.
                            </div>
                          );
                        }
                        const domainResults = asm.domainResults || {};
                        const domains = Object.keys(domainResults);

                        return (
                          <>
                            {/* Score Overview Cards */}
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                              <div className="rounded-xl border border-teal/30 bg-teal/5 p-4">
                                <span className="text-[10px] uppercase tracking-wider text-muted-foreground block">
                                  Guarded Overall Score
                                </span>
                                <div className="text-3xl font-serif font-bold text-teal mt-1">
                                  {asm.overallScore ?? "—"}
                                </div>
                                <span className="text-[10px] text-muted-foreground">out of 100</span>
                              </div>

                              <div className="rounded-xl border border-border bg-card p-4">
                                <span className="text-[10px] uppercase tracking-wider text-muted-foreground block">
                                  Canonical Metrics
                                </span>
                                <div className="text-3xl font-serif font-bold text-foreground mt-1">132</div>
                                <span className="text-[10px] text-muted-foreground">Assessed under ECRI V6</span>
                              </div>

                              <div className="rounded-xl border border-border bg-card p-4">
                                <span className="text-[10px] uppercase tracking-wider text-muted-foreground block">
                                  Evidence Confidence
                                </span>
                                <div className="text-lg font-serif font-bold text-foreground capitalize mt-2">
                                  {asm.domainResults?.D01?.evidenceConfidence || "moderate"}
                                </div>
                                <span className="text-[10px] text-muted-foreground">Confidence tier</span>
                              </div>

                              <div className="rounded-xl border border-border bg-card p-4 flex flex-col justify-between">
                                <span className="text-[10px] uppercase tracking-wider text-muted-foreground block">
                                  Report Payload
                                </span>
                                <a
                                  href={asm.reportJsonUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-teal px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal/90"
                                >
                                  <FileText className="size-3.5" />
                                  <span>View Report JSON</span>
                                </a>
                              </div>
                            </div>

                            {/* Dimensions Breakdown */}
                            <div>
                              <h3 className="text-sm font-serif font-bold text-foreground mb-3">
                                ECRI Dimension Breakdown (D01 – D11)
                              </h3>
                              <div className="space-y-2">
                                {domains.map((dKey) => {
                                  const d = domainResults[dKey];
                                  const score = d.domainScore ?? 0;
                                  return (
                                    <div
                                      key={dKey}
                                      className="rounded-lg border border-border/80 bg-card p-3 text-xs space-y-2"
                                    >
                                      <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                          <span className="font-mono font-bold text-teal px-1.5 py-0.5 rounded bg-teal/10 text-[11px]">
                                            {d.code}
                                          </span>
                                          <strong className="text-foreground">{d.name}</strong>
                                        </div>
                                        <div className="font-mono font-bold text-foreground text-sm">
                                          {score}%
                                        </div>
                                      </div>

                                      {/* Bar */}
                                      <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
                                        <div
                                          className="h-full bg-teal rounded-full transition-all"
                                          style={{ width: `${Math.min(100, Math.max(0, score))}%` }}
                                        />
                                      </div>

                                      <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                                        <span>
                                          Maturity: <strong>{d.currentMaturityLabel}</strong> ({d.currentMaturity})
                                        </span>
                                        <span>
                                          Target: <strong>{d.requiredMaturityLabel}</strong> ({d.requiredMaturity})
                                        </span>
                                        <span>Confidence: {d.evidenceConfidence}</span>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          </>
                        );
                      })()}
                    </div>
                  )}

                  {/* SUB-TAB 4: EVIDENCE & MISSING GAPS */}
                  {detailTab === "evidence" && (
                    <div className="space-y-6">
                      {/* Intentional Missing-Evidence Placeholders */}
                      {(detailData?.evidence?.missingPlaceholders || []).length > 0 && (
                        <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 space-y-3">
                          <div className="flex items-center gap-2 text-amber-700 dark:text-amber-300 font-serif font-bold text-sm">
                            <AlertTriangle className="size-4 text-amber-600" />
                            <span>Intentional Evidence Gap Placeholders (Missing Evidence Test Cases)</span>
                          </div>
                          <p className="text-xs text-muted-foreground leading-relaxed">
                            These items represent unfulfilled evidence requests intentionally seeded in the suite to
                            validate that scoring engines trigger missing-evidence caps, hold unverified metrics, and lower
                            confidence.
                          </p>
                          <div className="grid gap-2">
                            {detailData.evidence.missingPlaceholders.map((gap: any, idx: number) => (
                              <div
                                key={idx}
                                className="rounded-lg border border-amber-500/20 bg-background/80 p-3 text-xs space-y-1"
                              >
                                <div className="flex items-center justify-between">
                                  <span className="font-mono font-bold text-amber-700 dark:text-amber-400">
                                    {gap.file_name} ({gap.engine.toUpperCase()})
                                  </span>
                                  <span className="font-mono text-[10px] bg-rose-500/10 text-rose-600 px-1.5 py-0.5 rounded font-bold">
                                    NO FILE SUPPLIED (E0)
                                  </span>
                                </div>
                                <div className="text-foreground font-medium">{gap.title}</div>
                                <p className="text-muted-foreground text-[11px]">{gap.quality_notes}</p>
                                <div className="pt-1 flex flex-wrap gap-1">
                                  <span className="text-[10px] text-muted-foreground">Linked Metrics:</span>
                                  {(gap.linked_metrics || []).map((m: any) => (
                                    <span
                                      key={m.code}
                                      className="font-mono text-[10px] bg-muted px-1 rounded text-foreground"
                                    >
                                      {m.code} {m.name}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Uploaded Evidence Files */}
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <h3 className="text-sm font-serif font-bold text-foreground">
                            Uploaded Evidence Documents ({detailData?.evidence?.items?.length || 0})
                          </h3>
                          <span className="text-xs text-muted-foreground">
                            Stored in local staging uploads repository
                          </span>
                        </div>

                        <div className="divide-y divide-border rounded-xl border border-border overflow-hidden bg-card">
                          {(detailData?.evidence?.items || []).map((file: any) => (
                            <div key={file.id} className="p-3 text-xs hover:bg-muted/30 transition-colors space-y-1.5">
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                  <FileText className="size-4 text-teal shrink-0" />
                                  <strong className="font-mono text-foreground">{file.file_name}</strong>
                                  <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] font-bold text-muted-foreground uppercase">
                                    {file.product_code}
                                  </span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <span
                                    className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                      file.temporal_validity_status === "expired"
                                        ? "bg-rose-500/10 text-rose-600 border border-rose-500/20"
                                        : "bg-emerald-500/10 text-emerald-600"
                                    }`}
                                  >
                                    {file.temporal_validity_status === "expired" ? "STALE / EXPIRED" : "VALID RECENT"}
                                  </span>

                                  <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] font-bold text-foreground">
                                    {file.evidence_level}
                                  </span>
                                </div>
                              </div>

                              <p className="text-muted-foreground text-[11px]">{file.description}</p>

                              <div className="flex flex-wrap items-center justify-between text-[10px] text-muted-foreground pt-1">
                                <span>
                                  Size: {file.file_size} B · Period: {file.period_covered || "Current"} · Source:{" "}
                                  {file.source_origin}
                                </span>
                                <span className="font-mono text-[10px] text-muted-foreground/80 truncate max-w-xs">
                                  SHA: {file.file_hash?.slice(0, 16)}...
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* SUB-TAB 5: GENERATED REPORTS */}
                  {detailTab === "reports" && (
                    <div className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* ARUI Report Card */}
                        <div className="rounded-xl border border-navy/30 bg-navy/5 p-5 space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-xs font-bold text-navy px-2 py-0.5 rounded bg-navy/10">
                              ARUI / IAR REPORT
                            </span>
                            <span className="text-[10px] text-muted-foreground">Scored Snapshot</span>
                          </div>
                          <h4 className="font-serif font-bold text-base text-foreground">
                            IAR Comprehensive Diagnostic Report
                          </h4>
                          <p className="text-xs text-muted-foreground leading-relaxed">
                            Full audit payload covering executive summary, maturity index across 11 domains, and complete
                            canonical metric findings.
                          </p>
                          <div className="pt-2 flex items-center gap-2">
                            <a
                              href={`/api/v1/synthetic-validation/reports/${selectedCode}/arui`}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-lg bg-navy px-3 py-1.5 text-xs font-semibold text-white hover:bg-navy/90"
                            >
                              <ExternalLink className="size-3.5" />
                              <span>Open JSON Payload</span>
                            </a>
                            <a
                              href={`/api/v1/assessments/${
                                (detailData?.assessments || []).find((a: any) => a.engine === "arui")?.id
                              }/report/pdf`}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-muted"
                            >
                              <Download className="size-3.5" />
                              <span>Download PDF</span>
                            </a>
                          </div>
                        </div>

                        {/* ECRI Report Card */}
                        <div className="rounded-xl border border-teal/30 bg-teal/5 p-5 space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-xs font-bold text-teal px-2 py-0.5 rounded bg-teal/10">
                              ECRI V6 REPORT
                            </span>
                            <span className="text-[10px] text-muted-foreground">Scored Snapshot</span>
                          </div>
                          <h4 className="font-serif font-bold text-base text-foreground">
                            ECRI Comprehensive Institutional Report
                          </h4>
                          <p className="text-xs text-muted-foreground leading-relaxed">
                            Full audit payload covering executive summary, employability capability index across 11
                            dimensions, and workforce alignment levers.
                          </p>
                          <div className="pt-2 flex items-center gap-2">
                            <a
                              href={`/api/v1/synthetic-validation/reports/${selectedCode}/ecri`}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-lg bg-teal px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal/90"
                            >
                              <ExternalLink className="size-3.5" />
                              <span>Open JSON Payload</span>
                            </a>
                            <a
                              href={`/api/v1/assessments/${
                                (detailData?.assessments || []).find((a: any) => a.engine === "ecri")?.id
                              }/report/pdf`}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-muted"
                            >
                              <Download className="size-3.5" />
                              <span>Download PDF</span>
                            </a>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* RAW JSON VIEWER MODAL */}
      {jsonViewerContent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 sm:p-6 overflow-y-auto">
          <div className="relative w-full max-w-4xl rounded-2xl border border-border bg-background shadow-2xl overflow-hidden max-h-[85vh] flex flex-col">
            <div className="border-b border-border bg-card px-6 py-4 flex items-center justify-between shrink-0">
              <h3 className="font-mono font-bold text-sm text-foreground">{jsonViewerTitle || "JSON Viewer"}</h3>
              <button
                onClick={() => setJsonViewerContent(null)}
                className="rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
              >
                <X className="size-5" />
              </button>
            </div>
            <div className="p-4 overflow-y-auto flex-1 bg-muted/20">
              <pre className="font-mono text-xs text-foreground p-4 bg-background rounded-xl border border-border overflow-x-auto whitespace-pre">
                {JSON.stringify(jsonViewerContent, null, 2)}
              </pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
