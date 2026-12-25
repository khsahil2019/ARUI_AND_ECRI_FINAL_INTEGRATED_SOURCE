import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import {
  Compass,
  FileText,
  CheckCircle2,
  Layers,
  ArrowRight,
  ShieldCheck,
  BarChart3,
  BookOpen,
  HelpCircle,
  Award,
  Zap,
  Briefcase,
  TrendingUp,
  Sliders,
  Globe,
} from "lucide-react";
import { Wordmark } from "@/components/ari/wordmark";
import { DemoBanner } from "@/components/ari/demo-banner";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/iira/sample")({
  component: IiraSampleLayout,
});

interface SampleNavItem {
  to: string;
  label: string;
  icon: React.ElementType;
  exact?: boolean;
  external?: boolean;
  highlight?: boolean;
}

interface SampleNavGroup {
  group: string;
  items: SampleNavItem[];
}

const sampleNavItems: SampleNavGroup[] = [
  {
    group: "IIRA",
    items: [
      { to: "/iira/sample", label: "Overview & Scope", icon: Compass, exact: true },
      { to: "/iira/sample#what-is-iira", label: "What is IIRA?", icon: BookOpen },
      { to: "/iira/sample#why-iira", label: "Why IIRA?", icon: Zap },
      { to: "/iira/sample#methodology", label: "IIRA Methodology", icon: Sliders },
      { to: "/iira/sample#dimensions", label: "11 Dimensions", icon: Layers },
      { to: "/iira/sample#how-it-works", label: "How the Assessment Works", icon: HelpCircle },
      { to: "/iira/sample#what-you-receive", label: "What Your Institution Receives", icon: Award },
    ],
  },
  {
    group: "SAMPLE ASSESSMENT",
    items: [
      { to: "/iira/sample/institution", label: "Institution View", icon: Briefcase },
      { to: "/iira/sample/assessor", label: "Assessor View", icon: ShieldCheck },
    ],
  },
  {
    group: "SAMPLE OUTPUTS",
    items: [
      { to: "/iira/sample/reports", label: "Report Library (All 9 Canonical Outputs)", icon: FileText },
      {
        to: "/samples/iira/iira-executive.pdf",
        label: "Executive Assessment Report",
        icon: FileText,
        external: true,
      },
      {
        to: "/samples/iira/iira-diagnostic.pdf",
        label: "Detailed 55-Metric Diagnostic",
        icon: BarChart3,
        external: true,
      },
      {
        to: "/samples/iira/iira-board.pdf",
        label: "Board Scorecard",
        icon: Award,
        external: true,
      },
      {
        to: "/samples/iira/iira-evidence.pdf",
        label: "Evidence & Integrity",
        icon: ShieldCheck,
        external: true,
      },
      {
        to: "/samples/iira/iira-roadmap.pdf",
        label: "Transformation Roadmap",
        icon: TrendingUp,
        external: true,
      },
    ],
  },
  {
    group: "CONTINUOUS IIRA",
    items: [
      { to: "/iira/sample/continuous", label: "Continuous Assessment", icon: TrendingUp },
      {
        to: "/iira/sample/continuous",
        label: "Reassessment & Transformation Delta",
        icon: TrendingUp,
      },
    ],
  },
  {
    group: "PUBLIC OUTPUT",
    items: [
      { to: "/iira/sample/profile", label: "Public IIRA Institutional Profile", icon: Globe },
    ],
  },
  {
    group: "START",
    items: [
      {
        to: "/iira/overview",
        label: "Proceed to IIRA Assessment",
        icon: ArrowRight,
        highlight: true,
      },
    ],
  },
];

function IiraSampleLayout() {
  const currentPath = useRouterState({ select: (s) => s.location.pathname });

  return (
    <div className="min-h-screen bg-cream-2 text-foreground flex flex-col lg:flex-row">
      {/* Persistent 16-Item Left Navigation — CampusMind Navy Sidebar */}
      <aside className="w-full lg:w-72 border-r border-white/12 bg-navy text-[#e7e9e9] shrink-0 flex flex-col justify-between p-6">
        <div>
          {/* Brand Header */}
          <div className="pb-6 border-b border-white/14 flex items-center justify-between gap-2">
            <Wordmark inverse engine="iira" to="/iira" />
            <span className="px-2 py-0.5 text-[9px] font-extrabold rounded-[2px] border border-orange/50 bg-orange/15 text-[#f39a4b] uppercase tracking-wider shrink-0">
              DEMO
            </span>
          </div>

          {/* Institution Context Card */}
          <div className="my-4 p-3 rounded-[2px] bg-white/[0.04] border border-white/12">
            <div className="flex items-center gap-1.5 text-[10px] font-extrabold text-[#e7b58c] uppercase tracking-[0.12em]">
              <CheckCircle2 className="size-3.5 text-orange" />
              <span>Sample Institution</span>
            </div>
            <p className="text-xs font-semibold text-white mt-1 truncate">
              Metropolitan Apex Institution
            </p>
            <p className="text-[10px] text-[#aab8c3] mt-0.5">
              IIRA v3.0 · Synthetic / Illustrative Baseline
            </p>
          </div>

          {/* Navigation Links */}
          <nav className="pt-2 space-y-6">
            {sampleNavItems.map((group, gIdx) => (
              <div key={gIdx} className="space-y-1">
                <p className="text-[10px] font-extrabold text-[#e7b58c] tracking-[0.14em] uppercase px-2 mb-1.5">
                  {group.group}
                </p>
                <div className="space-y-0.5">
                  {group.items.map((item, idx) => {
                    const Icon = item.icon;
                    const isActive = item.exact
                      ? currentPath === item.to
                      : currentPath.startsWith(item.to) && item.to !== "/iira/sample";

                    if (item.external) {
                      return (
                        <a
                          key={idx}
                          href={item.to}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-2.5 px-2.5 py-2 rounded-[2px] text-xs font-medium transition-colors text-[#c0cbd3] hover:text-white hover:bg-white/[0.06]"
                        >
                          <Icon className="size-4 shrink-0 opacity-80" />
                          <span className="truncate">{item.label}</span>
                        </a>
                      );
                    }

                    return (
                      <Link
                        key={idx}
                        to={item.to}
                        className={cn(
                          "flex items-center gap-2.5 px-2.5 py-2 rounded-[2px] text-xs font-medium transition-colors",
                          item.highlight
                            ? "cm-btn-orange w-full justify-start"
                            : isActive
                              ? "bg-navy-2 text-white font-semibold border-l-2 border-orange"
                              : "text-[#c0cbd3] hover:text-white hover:bg-white/[0.06]",
                        )}
                      >
                        <Icon className={cn("size-4 shrink-0", isActive && !item.highlight ? "text-orange" : "opacity-85")} />
                        <span className="truncate">{item.label}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>
        </div>

        {/* Footer info */}
        <div className="pt-6 mt-6 border-t border-white/12 text-[11px] text-[#8b9ba8]">
          <p>© 2026 IIRA Global Advisory</p>
          <p className="mt-1">Single Canonical Assessment Model</p>
        </div>
      </aside>

      {/* Main Experience Viewport */}
      <main className="flex-1 min-w-0 bg-cream-2 overflow-y-auto flex flex-col">
        <DemoBanner engine="iira" />
        <div className="flex-1">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
