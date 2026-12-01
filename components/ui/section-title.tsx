import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

/** Red notch that precedes every section heading (mirrors in RTL). */
export function TitleMarker() {
  return (
    <span
      aria-hidden
      className="h-6 w-2.5 shrink-0 bg-brand [clip-path:polygon(0_0,100%_50%,0_100%)] rtl:-scale-x-100"
    />
  );
}

interface SectionTitleProps {
  id?: string;
  children: ReactNode;
  /** Optional "View all" button */
  href?: string;
  actionLabel?: string;
  className?: string;
}

export function SectionTitle({ id, children, href, actionLabel, className }: SectionTitleProps) {
  return (
    <div className={cn("mb-8 flex items-center justify-between gap-4", className)}>
      <h2 id={id} className="flex items-center gap-3 text-title">
        <TitleMarker />
        {children}
      </h2>
      {href && actionLabel && (
        <Button asChild variant="outline" className="shrink-0 text-foreground">
          <Link href={href}>
            {actionLabel}
            <ArrowRight className="rtl:rotate-180" />
          </Link>
        </Button>
      )}
    </div>
  );
}
