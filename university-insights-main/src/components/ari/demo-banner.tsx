import { Link } from "@tanstack/react-router";
import { Sparkles, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface DemoBannerProps {
  engine?: "arui" | "ecri" | "iira";
  className?: string;
  showStartLink?: boolean;
}

export function DemoBanner({ engine = "ecri", className, showStartLink = true }: DemoBannerProps) {
  const isEcri = engine === "ecri";
  const isIira = engine === "iira";
  const startPath = isEcri ? "/ecri/login" : isIira ? "/iira/login" : "/arui/login";
  const frameworkName = isEcri ? "ECRI v6.0" : isIira ? "IIRA v3.0" : "MIRA v4.0";


  return (
    <div
      role="banner"
      aria-label="Demo Profile Disclaimer"
      className={cn(
        "w-full border-b border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-950 dark:text-amber-200 transition-colors",
        className,
      )}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1 rounded bg-amber-600 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white shadow-xs">
            <Sparkles className="size-3" />
            DEMO PROFILE
          </span>
          <span className="font-bold text-foreground">METROPOLITAN APEX UNIVERSITY</span>
          <span className="hidden sm:inline text-amber-700/60 dark:text-amber-400/60">·</span>
          <span className="text-foreground/80 font-medium">
            Synthetic / illustrative data. Not a real institutional assessment.
          </span>
          <span className="hidden md:inline rounded bg-amber-500/15 border border-amber-500/25 px-1.5 py-0.5 text-[10px] font-mono text-amber-900 dark:text-amber-300">
            {frameworkName}
          </span>
        </div>

        {showStartLink && (
          <div className="flex items-center gap-3 text-xs">
            <Link
              to={startPath}
              className="inline-flex items-center gap-1 font-semibold text-amber-900 dark:text-amber-300 hover:text-foreground underline hover:no-underline transition-colors"
            >
              <span>Start a new institutional assessment</span>
              <ArrowRight className="size-3" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
