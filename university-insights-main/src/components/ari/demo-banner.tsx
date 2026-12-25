import { Link } from "@tanstack/react-router";
import { Sparkles, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface DemoBannerProps {
  engine?: "arii" | "arui" | "ecri" | "iira";
  className?: string;
  showStartLink?: boolean;
}

export function DemoBanner({ engine = "ecri", className, showStartLink = true }: DemoBannerProps) {
  const isEcri = engine === "ecri";
  const isIira = engine === "iira";
  const startPath = isEcri ? "/ecri/login" : isIira ? "/iira/login" : "/arii/login";
  const frameworkName = isEcri ? "ECRI v6.0" : isIira ? "IIRA v3.0" : "ARII v4.0";


  return (
    <div
      role="banner"
      aria-label="Demo Profile Disclaimer"
      className={cn(
        "w-full border-b border-orange/30 bg-cream px-4 py-2.5 text-xs text-navy transition-colors",
        className,
      )}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1 rounded-sm bg-orange px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.1em] text-white">
            <Sparkles className="size-3" />
            DEMO PROFILE
          </span>
          <span className="font-bold text-navy">METROPOLITAN APEX UNIVERSITY</span>
          <span className="hidden sm:inline text-orange">·</span>
          <span className="text-foreground/80 font-medium">
            Synthetic / illustrative data. Not a real institutional assessment.
          </span>
          <span className="hidden md:inline rounded-sm bg-white border border-line px-1.5 py-0.5 text-[10px] font-mono text-navy">
            {frameworkName}
          </span>
        </div>

        {showStartLink && (
          <div className="flex items-center gap-3 text-xs">
            <Link
              to={startPath}
              className="inline-flex items-center gap-1 font-bold text-navy hover:text-orange underline decoration-orange underline-offset-2 transition-colors"
            >
              <span>Start a new institutional assessment</span>
              <ArrowRight className="size-3 text-orange" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
