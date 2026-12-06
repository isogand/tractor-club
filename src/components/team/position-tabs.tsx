"use client";

import type { ReactNode } from "react";
import { useState } from "react";
import { useScrollSpy } from "@/src/hooks/use-scroll-spy";
import { cn } from "@/src/lib/utils";
import { ChevronDown, Menu } from "lucide-react";

interface PositionTabsProps {
  sections: { id: string; label: string }[];
  ariaLabel: string;
  trailing?: ReactNode;
}

export function PositionTabs({
  sections,
  ariaLabel,
  trailing,
}: PositionTabsProps) {
  const active = useScrollSpy(
    sections.map((section) => section.id),
    170,
  );

  const [isOpen, setIsOpen] = useState(false);

  const activeSection = sections.find((section) => section.id === active);

  const handleSectionClick = (id: string) => {
    setIsOpen(false);

    document.getElementById(id)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  return (
    <div className="sticky top-(--topbar-h) desktop:top-22 z-30 border-b border-border bg-background/95 backdrop-blur">
      <div className="page-container flex items-center justify-between gap-4">
        {/* Desktop tabs */}
        <nav aria-label={ariaLabel} className="-mb-px hidden gap-6 tablet:flex">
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

        {/* Mobile menu trigger */}
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-label={ariaLabel}
          aria-expanded={isOpen}
          className="flex min-w-0 flex-1 items-center justify-between gap-3 py-3 tablet:hidden"
        >
          <span className="flex min-w-0 items-center gap-2">
            <Menu size={20} className="shrink-0" />
            <span className="truncate text-sm font-medium">
              {activeSection?.label ?? ariaLabel}
            </span>
          </span>

          <ChevronDown
            size={18}
            className={cn(
              "shrink-0 transition-transform duration-200",
              isOpen && "rotate-180",
            )}
          />
        </button>

        {/* Desktop squad selector */}
        {trailing && (
          <div className="hidden shrink-0 tablet:block">{trailing}</div>
        )}
      </div>

      {/* Mobile dropdown - opens downward */}
      {isOpen && (
        <>
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 top-(--topbar-h) z-[-1] bg-black/20 tablet:hidden"
          />

          <div className="absolute inset-x-0 top-full z-40 max-h-[calc(100dvh-var(--topbar-h)-4rem)] overflow-y-auto border-b border-border bg-background p-4 shadow-lg tablet:hidden">
            <nav aria-label={ariaLabel} className="flex flex-col gap-2">
              {sections.map((section) => {
                const isActive = active === section.id;

                return (
                  <button
                    key={section.id}
                    type="button"
                    onClick={() => handleSectionClick(section.id)}
                    className={cn(
                      "w-full rounded-lg px-4 py-3 text-start text-sm transition-colors",
                      isActive
                        ? "bg-brand font-semibold text-white"
                        : "bg-muted text-foreground hover:bg-muted/70",
                    )}
                  >
                    {section.label}
                  </button>
                );
              })}
            </nav>

            {trailing && (
              <div className="mt-4 border-t border-border pt-4">{trailing}</div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
