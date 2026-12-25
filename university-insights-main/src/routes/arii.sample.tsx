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

export const Route = createFileRoute("/arii/sample")({
  component: AruiSampleLayout,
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
    group: "ARII",
    items: [
      { to: "/arii/sample", label: "Overview & Scope", icon: Compass, exact: true },
      { to: "/arii/sample#what-is-arii", label: "What is ARII?", icon: BookOpen },
      { to: "/arii/sample#why-arii", label: "Why ARII?", icon: Zap },
      { to: "/arii/sample#methodology", label: "ARII Methodology", icon: Sliders },
      { to: "/arii/sample#domains", label: "11 Domains", icon: Layers },
      { to: "/arii/sample#how-it-works", label: "How the Assessment Works", icon: HelpCircle },
      { to: "/arii/sample#what-you-receive", label: "What Your Institution Receives", icon: Award },
    ],
  },
  {
    group: "SAMPLE ASSESSMENT",
    items: [
      { to: "/arii/sample/institution", label: "Institution View", icon: Briefcase },
      { to: "/arii/sample/assessor", label: "Assessor View", icon: ShieldCheck },
    ],
  },
  {
    group: "SAMPLE OUTPUTS",
    items: [
      { to: "/arii/sample/reports", label: "Report Library (All 9 Canonical Outputs)", icon: FileText },
      {
        to: "/samples/ARII_Sample_Executive_Intelligence_Report.pdf",
        label: "Executive Intelligence Report",
        icon: FileText,
        external: true,
      },
      {
        to: "/samples/ARII_Sample_Detailed_143_Metric_Diagnostic.pdf",
        label: "Detailed 143-Metric Diagnostic",
        icon: BarChart3,
        external: true,
      },
      {
        to: "/samples/ARII_Sample_Board_Scorecard.pdf",
        label: "Board Scorecard",
        icon: Award,
        external: true,
      },
      {
        to: "/samples/ARII_Sample_Evidence_Integrity_Dossier.pdf",
        label: "Evidence & Integrity",
        icon: ShieldCheck,
        external: true,
      },
      {
        to: "/samples/ARII_Sample_Transformation_Roadmap.pdf",
        label: "Transformation Roadmap",
        icon: TrendingUp,
        external: true,
      },
    ],
  },
  {
    group: "CONTINUOUS ARII",
    items: [
      { to: "/arii/sample/continuous", label: "Continuous Assessment", icon: TrendingUp },
      {
        to: "/arii/sample/continuous",
        label: "Reassessment & Transformation Delta",
        icon: TrendingUp,
      },
    ],
  },
  {
    group: "PUBLIC OUTPUT",
    items: [
      { to: "/arii/sample/profile", label: "Public ARII Institutional Profile", icon: Globe },
    ],
  },
  {
    group: "START",
    items: [
      {
        to: "/arii/overview",
        label: "Proceed to ARII Assessment",
        icon: ArrowRight,
        highlight: true,
      },
    ],
  },
];

function AruiSampleLayout() {
  const currentPath = useRouterState({ select: (s) => s.location.pathname });

  return (
    <div className="min-h-screen bg-cream-2 text-foreground flex flex-col lg:flex-row">
      {/* Persistent 16-Item Left Navigation — CampusMind Navy Sidebar */}
      <aside className="w-full lg:w-72 border-r border-white/12 bg-navy text-[#e7e9e9] shrink-0 flex flex-col justify-between p-6">
        <div>
          {/* Brand Header */}
          <div className="pb-6 border-b border-white/14 flex items-center justify-between gap-2">
            <Wordmark inverse engine="arii" to="/arii" />
            <span className="px-2 py-0.5 text-[9px] font-extrabold rounded-[2px] border border-orange/50 bg-orange/15 text-[#f39a4b] uppercase tracking-wider shrink-0">
              DEMO
            </span>
          </div>

          <div className="my-4 p-3 rounded-[2px] bg-white/[0.04] border border-white/12">
            <p className="text-[10px] font-extrabold text-[#e7b58c] uppercase tracking-[0.12em]">
              Canonical Institution
            </p>
            <p className="text-xs font-semibold text-white mt-0.5">
              Metropolitan Apex University
            </p>
            <p className="text-[10px] text-[#aab8c3] mt-0.5">
              ARII v4.2 · Synthetic / Illustrative Baseline
            </p>
          </div>

          {/* Navigation Items */}
          <nav className="mt-4 space-y-6">
            {sampleNavItems.map((group, gIdx) => (
              <div key={gIdx}>
                <p className="px-2 text-[10px] font-extrabold tracking-[0.14em] text-[#e7b58c] uppercase mb-2">
                  {group.group}
                </p>
                <div className="space-y-0.5">
                  {group.items.map((item, idx) => {
                    const Icon = item.icon;
                    const isActive = item.exact
                      ? currentPath === item.to
                      : currentPath.startsWith(item.to) && item.to !== "/arii/sample";

                    if (item.external) {
                      return (
                        <a
                          key={idx}
                          href={item.to}
                          target="_blank"
                          rel="noopener noreferrer"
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
          <p>© 2026 ARII Global Advisory</p>
          <p className="mt-1">Single Canonical Assessment Model</p>
        </div>
      </aside>

      {/* Main Experience Viewport */}
      <main className="flex-1 min-w-0 bg-cream-2 overflow-y-auto flex flex-col">
        <DemoBanner engine="arii" />
        <div className="flex-1">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
