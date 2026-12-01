"use client";

import { useScrollSpy } from "@/hooks/use-scroll-spy";
import { cn } from "@/lib/utils";

/** Sticky in-page tabs (Goalkeepers / Defenders …) that follow the section in view. */
export function PositionTabs({ sections }: { sections: { id: string; label: string }[] }) {
  const active = useScrollSpy(sections.map((s) => s.id));

  return (
    <div className="sticky top-[var(--header-h)] z-30 border-b border-border bg-background/95 backdrop-blur">
      <nav className="page-container flex gap-8 overflow-x-auto">
        {sections.map((section) => {
          const isActive = active === section.id;
          return (
            <a
              key={section.id}
              href={`#${section.id}`}
              aria-current={isActive ? "true" : undefined}
              className={cn(
                "relative shrink-0 py-4 text-base transition-colors",
                isActive
                  ? "font-semibold text-brand-text after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-brand"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {section.label}
            </a>
          );
        })}
      </nav>
    </div>
  );
}
