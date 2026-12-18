"use client";

import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { FilterBar } from "@/src/components/shared/filter-bar";
import { Link, usePathname } from "@/src/i18n/navigation";
import { cn } from "@/src/lib/utils";

const tabs = [
  { key: "upcoming", href: "/match-center/upcoming" },
  { key: "results", href: "/match-center/results" },
  { key: "tables", href: "/match-center/tables" },
  { key: "predictions", href: "/match-center/predictions" },
] as const;

/**
 * Sticky sub-navigation of the Match Center: upcoming | results | league table.
 * `trailing` goes at the end of the bar (the league/season pickers on the tables page).
 */
export function MatchCenterTabs({ trailing }: { trailing?: ReactNode }) {
  const t = useTranslations("matchCenter");
  const pathname = usePathname();

  return (
    <FilterBar>
      <nav
        aria-label={t("label")}
        className="-mb-px flex w-full gap-6 overflow-x-auto tablet:w-auto"
      >
        {tabs.map((tab) => {
          const active = pathname.startsWith(tab.href);
          return (
            <Link
              key={tab.key}
              href={tab.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative shrink-0 py-3.5 text-base transition-colors",
                active
                  ? "font-semibold text-brand-text after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-brand"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {t(`tabs.${tab.key}`)}
            </Link>
          );
        })}
      </nav>

      {trailing}
    </FilterBar>
  );
}
