import React, { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Globe,
  ExternalLink,
  Download,
  ShieldCheck,
  CheckCircle2,
  Copy,
  Check,
  Maximize2,
  Layers,
  Sparkles,
  FileCode,
  ArrowRight,
} from "lucide-react";

export const Route = createFileRoute("/iira/sample/profile")({
  component: IiraSampleProfilePage,
});

const PROFILE_SECTIONS = [
  { num: 1, title: "Top Universal Toolbar", desc: "Global branding, verified registry indicator, print/download controls" },
  { num: 2, title: "Institutional Header", desc: "Metropolitan Apex University identity, accreditation credentials, seal" },
  { num: 3, title: "Hero Scorecard", desc: "75.8% SVG radial gauge, Level 3 Established tier, 4 strategic KPIs" },
  { num: 4, title: "11 Dimensions Balance Grid", desc: "Complete 11-dimension parity grid with interactive radar balance" },
  { num: 5, title: "Institutional Highlights", desc: "Top commendable strengths, key strategic differentiators, core priorities" },
  { num: 6, title: "Governance Sign-off", desc: "Accreditation board attestation, lead assessor credentials, seal" },
  { num: 7, title: "Canonical Report Library", desc: "Direct access to all 9 official PDF & HTML canonical dossiers" },
  { num: 8, title: "Audience Interpretations", desc: "Tailored executive briefings for Students, Parents, and Enterprise Partners" },
  { num: 9, title: "3-Horizon Roadmap", desc: "Structured progression plan from Level 3 Established to Level 4 Integrated" },
  { num: 10, title: "Cryptographic Provenance", desc: "SHA-256 Merkle root, assessment timestamp, and copyable hash signature" },
  { num: 11, title: "Verification Footer", desc: "Regulatory disclaimers, frozen methodology version, and contact registry" },
];

function IiraSampleProfilePage() {
  const [copiedHash, setCopiedHash] = useState(false);
  const sampleHash = "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855";

  const handleCopyHash = () => {
    navigator.clipboard.writeText(sampleHash);
    setCopiedHash(true);
    setTimeout(() => setCopiedHash(false), 2000);
  };

  return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-teal">
            <span>Public Institutional Profile</span>
            <span>•</span>
            <span>11 Authoritative Sections</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground mt-1">
            Institutional Public Profile & Web Package
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Authoritative public-facing digital profile for Metropolitan Apex University with standalone export capabilities.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <a
            href="/samples/IIRA_Institutional_Profile.html"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-border text-xs font-medium bg-card hover:bg-muted text-foreground transition-colors shadow-sm"
          >
            <ExternalLink className="size-4 text-teal" />
            Open Standalone HTML
          </a>
          <a
            href="/samples/IIRA_Website_Package.zip"
            download
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-teal text-white text-xs font-medium hover:bg-teal/90 transition-colors shadow-sm"
          >
            <Download className="size-4" />
            Download ZIP Package
          </a>
        </div>
      </div>

      {/* Package Specs Banner */}
      <div className="p-6 rounded-xl border border-border bg-card shadow-sm grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-teal font-semibold text-xs uppercase tracking-wider">
            <Globe className="size-4" />
            <span>Standalone Self-Contained</span>
          </div>
          <h3 className="font-bold text-base text-foreground">Zero-Dependency HTML Package</h3>
          <p className="text-xs text-muted-foreground leading-relaxed">
            The profile is bundled with all CSS, vector SVGs, and responsive logic embedded inline for instant deployment to university subdomains, CDNs, or static hosting.
          </p>
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-2 text-teal font-semibold text-xs uppercase tracking-wider">
            <ShieldCheck className="size-4" />
            <span>Cryptographic Trust</span>
          </div>
          <h3 className="font-bold text-base text-foreground">SHA-256 Provenance Attestation</h3>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Includes tamper-evident cryptographic hash verification linking published scorecards directly to immutable assessment logs.
          </p>
          <div className="pt-1 flex items-center gap-2">
            <code className="text-[10px] font-mono bg-muted px-2 py-1 rounded text-muted-foreground truncate max-w-[200px]">
              {sampleHash}
            </code>
            <button
              onClick={handleCopyHash}
              className="p-1 rounded hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
              title="Copy SHA-256 Hash"
            >
              {copiedHash ? <Check className="size-3.5 text-emerald-600" /> : <Copy className="size-3.5" />}
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-2 text-teal font-semibold text-xs uppercase tracking-wider">
            <FileCode className="size-4" />
            <span>Complete Artefact Parity</span>
          </div>
          <h3 className="font-bold text-base text-foreground">Zip Website Distribution</h3>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Contains <code className="text-teal font-mono">IIRA_Public_Profile/index.html</code> and structured documentation for public institutional accreditation portals.
          </p>
        </div>
      </div>

      {/* 11 Sections Architecture Breakdown */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-foreground">11-Section Document Architecture</h2>
            <p className="text-xs text-muted-foreground">
              Guaranteed sequence matching the developer-improved ARUI/ECRI institutional reference standard.
            </p>
          </div>
          <a
            href="/samples/IIRA_Institutional_Profile.html"
            target="_blank"
            rel="noreferrer"
            className="text-xs text-teal font-semibold hover:underline flex items-center gap-1"
          >
            Launch full view
            <ArrowRight className="size-3" />
          </a>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {PROFILE_SECTIONS.map((sec) => (
            <div
              key={sec.num}
              className="p-4 rounded-xl border border-border bg-card/60 hover:bg-card hover:border-teal/30 transition-all space-y-1.5 group"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono font-bold text-teal px-1.5 py-0.5 rounded bg-teal/10">
                  Section {sec.num.toString().padStart(2, "0")}
                </span>
                <CheckCircle2 className="size-3.5 text-teal/40 group-hover:text-teal transition-colors" />
              </div>
              <h4 className="text-xs font-bold text-foreground">{sec.title}</h4>
              <p className="text-[11px] text-muted-foreground leading-relaxed">{sec.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Interactive Live Frame Preview */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Globe className="size-4 text-teal" />
            <h3 className="text-sm font-bold text-foreground">Interactive Embedded Profile Preview</h3>
          </div>
          <a
            href="/samples/IIRA_Institutional_Profile.html"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-xs text-teal hover:underline font-medium"
          >
            <Maximize2 className="size-3.5" />
            Open in new window
          </a>
        </div>

        <div className="rounded-xl border border-border overflow-hidden bg-white shadow-lg h-[700px] relative">
          <iframe
            src="/samples/IIRA_Institutional_Profile.html"
            title="IIRA Public Institutional Profile Preview"
            className="w-full h-full border-0"
          />
        </div>
      </div>
    </div>
  );
}
