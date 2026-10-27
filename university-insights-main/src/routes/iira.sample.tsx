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
  Eye,
  Briefcase,
  TrendingUp,
  Sliders,
  Globe,
  Check,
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
      { to: "/iira/sample#how-it-works", label: "How Assessment Works", icon: HelpCircle },
      { to: "/iira/sample#what-you-receive", label: "What You Receive", icon: Award },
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
        label: "Evidence Integrity Dossier",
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
      { to: "/iira/sample/profile", label: "Sample Public Profile", icon: Globe },
      {
        to: "/samples/IIRA_Institutional_Profile.html",
        label: "Institutional Profile (HTML)",
        icon: Globe,
        external: true,
      },
    ],
  },
];

function IiraSampleLayout() {
  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Top Universal Banner */}
      <DemoBanner />

      {/* Main Container */}
      <div className="flex-1 flex flex-col md:flex-row">
        {/* Left Sidebar Navigation */}
        <aside className="w-full md:w-64 border-r border-border bg-card/40 shrink-0 p-4 space-y-6">
          <div className="pb-3 border-b border-border">
            <Link to="/iira" className="inline-block hover:opacity-80 transition-opacity">
              <Wordmark product="iira" />
            </Link>
            <div className="mt-2 flex items-center gap-1.5 text-[11px] font-semibold text-teal">
              <CheckCircle2 className="size-3.5" />
              <span>Sample Demonstration Suite</span>
            </div>
            <p className="text-[10px] text-muted-foreground mt-0.5">
              Metropolitan Apex University · Illustrative
            </p>
          </div>

          <nav className="space-y-5">
            {sampleNavItems.map((group) => (
              <div key={group.group} className="space-y-1">
                <p className="text-[10px] font-bold text-muted-foreground tracking-wider uppercase px-2 mb-1">
                  {group.group}
                </p>
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = item.exact
                    ? currentPath === item.to
                    : currentPath.startsWith(item.to) && item.to !== "/iira/sample";

                  if (item.external) {
                    return (
                      <a
                        key={item.to}
                        href={item.to}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors group"
                      >
                        <Icon className="size-3.5 text-muted-foreground group-hover:text-teal transition-colors" />
                        <span className="truncate">{item.label}</span>
                        <span className="ml-auto text-[9px] font-mono text-muted-foreground/60 uppercase">
                          ext
                        </span>
                      </a>
                    );
                  }

                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      className={cn(
                        "flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors",
                        isActive
                          ? "bg-teal/10 text-teal font-semibold"
                          : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                      )}
                    >
                      <Icon
                        className={cn("size-3.5", isActive ? "text-teal" : "text-muted-foreground")}
                      />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            ))}
          </nav>

          {/* Action Card: Real Assessment CTA */}
          <div className="p-3.5 rounded-xl bg-teal/5 border border-teal/20 space-y-2 mt-4">
            <div className="flex items-center gap-1.5 text-xs font-bold text-teal">
              <Award className="size-4" /> Ready for Real Assessment?
            </div>
            <p className="text-[11px] text-muted-foreground leading-relaxed">
              Transition from this demonstration to initiate your institution's verified evaluation.
            </p>
            <Link
              to="/iira/login"
              className="w-full mt-1 px-3 py-1.5 rounded-lg bg-teal text-white text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-teal/90 transition-colors"
            >
              <span>Begin Assessment</span>
              <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </aside>

        {/* Content Area */}
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
