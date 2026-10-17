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

export const Route = createFileRoute("/arui/sample")({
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
    group: "ARUI",
    items: [
      { to: "/arui/sample", label: "Overview & Scope", icon: Compass, exact: true },
      { to: "/arui/sample#what-is-arui", label: "What is ARUI?", icon: BookOpen },
      { to: "/arui/sample#why-arui", label: "Why ARUI?", icon: Zap },
      { to: "/arui/sample#methodology", label: "ARUI Methodology", icon: Sliders },
      { to: "/arui/sample#domains", label: "11 Domains", icon: Layers },
      { to: "/arui/sample#how-it-works", label: "How the Assessment Works", icon: HelpCircle },
      { to: "/arui/sample#what-you-receive", label: "What Your Institution Receives", icon: Award },
    ],
  },
  {
    group: "SAMPLE ASSESSMENT",
    items: [
      { to: "/arui/sample/institution", label: "Institution View", icon: Briefcase },
      { to: "/arui/sample/assessor", label: "Assessor View", icon: ShieldCheck },
    ],
  },
  {
    group: "SAMPLE OUTPUTS",
    items: [
      { to: "/arui/sample/reports", label: "Report Library (All 9 Canonical Outputs)", icon: FileText },
      {
        to: "/samples/ARUI_Sample_Executive_Intelligence_Report.pdf",
        label: "Executive Intelligence Report",
        icon: FileText,
        external: true,
      },
      {
        to: "/samples/ARUI_Sample_Detailed_143_Metric_Diagnostic.pdf",
        label: "Detailed 143-Metric Diagnostic",
        icon: BarChart3,
        external: true,
      },
      {
        to: "/samples/ARUI_Sample_Board_Scorecard.pdf",
        label: "Board Scorecard",
        icon: Award,
        external: true,
      },
      {
        to: "/samples/ARUI_Sample_Evidence_Integrity_Dossier.pdf",
        label: "Evidence & Integrity",
        icon: ShieldCheck,
        external: true,
      },
      {
        to: "/samples/ARUI_Sample_Transformation_Roadmap.pdf",
        label: "Transformation Roadmap",
        icon: TrendingUp,
        external: true,
      },
    ],
  },
  {
    group: "CONTINUOUS ARUI",
    items: [
      { to: "/arui/sample/continuous", label: "Continuous Assessment", icon: TrendingUp },
      {
        to: "/arui/sample/continuous",
        label: "Reassessment & Transformation Delta",
        icon: TrendingUp,
      },
    ],
  },
  {
    group: "PUBLIC OUTPUT",
    items: [
      { to: "/arui/sample/profile", label: "Public ARUI Institutional Profile", icon: Globe },
    ],
  },
  {
    group: "START",
    items: [
      {
        to: "/arui/overview",
        label: "Proceed to ARUI Assessment",
        icon: ArrowRight,
        highlight: true,
      },
    ],
  },
];

function AruiSampleLayout() {
  const currentPath = useRouterState({ select: (s) => s.location.pathname });

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col lg:flex-row">
      {/* Persistent 16-Item Left Navigation identical to ECRI */}
      <aside className="w-full lg:w-72 border-r border-border bg-card/60 backdrop-blur shrink-0 flex flex-col justify-between p-6">
        <div>
          {/* Brand Header */}
          <div className="pb-6 border-b border-border flex items-center justify-between">
            <Link to="/arui" className="block">
              <Wordmark engine="arui" />
            </Link>
            <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-teal/10 text-teal uppercase tracking-wider">
              DEMO HUB
            </span>
          </div>

          <div className="my-4 p-3 rounded-lg bg-teal/5 border border-teal/15">
            <p className="text-[11px] font-bold text-teal uppercase tracking-wider">
              Canonical Institution
            </p>
            <p className="text-xs font-semibold text-foreground mt-0.5">
              Metropolitan Apex University
            </p>
            <p className="text-[10px] text-muted-foreground mt-0.5">
              ARUI v4.2 · Synthetic / Illustrative Baseline
            </p>
          </div>

          {/* Navigation Items */}
          <nav className="mt-4 space-y-6">
            {sampleNavItems.map((group, gIdx) => (
              <div key={gIdx}>
                <p className="px-2 text-[10px] font-bold tracking-wider text-muted-foreground uppercase mb-2">
                  {group.group}
                </p>
                <div className="space-y-1">
                  {group.items.map((item, idx) => {
                    const Icon = item.icon;
                    const isActive = item.exact
                      ? currentPath === item.to
                      : currentPath.startsWith(item.to) && item.to !== "/arui/sample";

                    if (item.external) {
                      return (
                        <a
                          key={idx}
                          href={item.to}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2.5 px-2.5 py-2 rounded-md text-xs font-medium transition-colors text-muted-foreground hover:text-foreground hover:bg-muted/50"
                        >
                          <Icon className="size-4 shrink-0" />
                          <span className="truncate">{item.label}</span>
                        </a>
                      );
                    }

                    return (
                      <Link
                        key={idx}
                        to={item.to}
                        className={cn(
                          "flex items-center gap-2.5 px-2.5 py-2 rounded-md text-xs font-medium transition-colors",
                          item.highlight
                            ? "bg-teal text-white hover:bg-teal/90 shadow-sm"
                            : isActive
                              ? "bg-teal/10 text-teal font-semibold"
                              : "text-muted-foreground hover:text-foreground hover:bg-muted/50",
                        )}
                      >
                        <Icon className="size-4 shrink-0" />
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
        <div className="pt-6 mt-6 border-t border-border text-[11px] text-muted-foreground">
          <p>© 2026 ARUI Global Advisory</p>
          <p className="mt-1">Single Canonical Assessment Model</p>
        </div>
      </aside>

      {/* Main Experience Viewport */}
      <main className="flex-1 min-w-0 bg-background/50 overflow-y-auto flex flex-col">
        <DemoBanner engine="arui" />
        <div className="flex-1">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
