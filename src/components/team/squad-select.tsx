"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { useRouter } from "@/src/i18n/navigation";
import { cn } from "@/src/lib/utils";

interface SquadSelectProps {
  squads: { slug: string; label: string }[];
  current: string;
  basePath: string;
  label: string;
}

export function SquadSelect({
  squads,
  current,
  basePath,
  label,
}: SquadSelectProps) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);

  const currentSquad = squads.find((squad) => squad.slug === current);

  const handleSelect = (slug: string) => {
    setIsOpen(false);
    router.push(`${basePath}/${slug}`);
  };

  return (
    <>
      {/* Desktop native select */}
      <div className="relative hidden tablet:block">
        <select
          aria-label={label}
          value={current}
          onChange={(event) => router.push(`${basePath}/${event.target.value}`)}
          className="h-10 w-full cursor-pointer appearance-none rounded-lg border border-border bg-transparent pe-10 ps-4 text-base text-foreground transition-colors hover:bg-foreground/5"
        >
          {squads.map((squad) => (
            <option key={squad.slug} value={squad.slug}>
              {squad.label}
            </option>
          ))}
        </select>

        <ChevronDown
          aria-hidden
          className="pointer-events-none absolute inset-e-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
        />
      </div>

      {/* Mobile custom dropdown */}
      <div className="relative tablet:hidden">
        <button
          type="button"
          aria-label={label}
          aria-expanded={isOpen}
          onClick={() => setIsOpen((prev) => !prev)}
          className="flex h-11 w-full items-center justify-between gap-3 rounded-lg border border-border bg-background px-4 text-sm text-foreground"
        >
          <span className="truncate">{currentSquad?.label ?? label}</span>

          <ChevronDown
            size={18}
            className={cn(
              "shrink-0 transition-transform duration-200",
              isOpen && "rotate-180",
            )}
          />
        </button>

        {isOpen && (
          <div className="mt-2 overflow-hidden rounded-lg border border-border bg-background">
            {squads.map((squad) => (
              <button
                key={squad.slug}
                type="button"
                onClick={() => handleSelect(squad.slug)}
                aria-current={squad.slug === current ? "true" : undefined}
                className={cn(
                  "w-full px-4 py-3 text-start text-sm transition-colors",
                  squad.slug === current
                    ? "bg-muted font-semibold text-brand-text"
                    : "text-foreground hover:bg-muted",
                )}
              >
                {squad.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
