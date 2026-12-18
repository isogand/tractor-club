"use client";

import { ChevronUp } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useId, useMemo, useState, type ReactNode } from "react";
import { TitleMarker } from "@/src/components/ui/section-title";
import { formatMonthYear } from "@/src/lib/format";
import { cn } from "@/src/lib/utils";
import type { Match } from "@/src/types";
import { MatchExtras } from "@/src/components/predictions/match-extras";
import { usePredictions } from "@/src/lib/queries/predictions";
import { MatchRow } from "./match-row";

function MonthGroup({
  month,
  defaultOpen,
  children,
}: {
  month: string;
  defaultOpen: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const panelId = useId();

  return (
    <section className="border-b border-border last:border-b-0">
      <h2>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={open ? panelId : undefined}
          onClick={() => setOpen((value) => !value)}
          className="flex w-full items-center justify-between gap-4 py-6 text-start"
        >
          <span className="flex items-center gap-3 text-3xl font-black tablet:text-4xl">
            <TitleMarker />
            {month}
          </span>
          <ChevronUp
            aria-hidden
            className={cn(
              "size-7 shrink-0 transition-transform duration-200",
              !open && "rotate-180",
            )}
          />
        </button>
      </h2>

      {open && <div id={panelId}>{children}</div>}
    </section>
  );
}

/** Matches grouped by month (input must already be sorted). The first month starts open. */
export function MatchList({ matches }: { matches: Match[] }) {
  const t = useTranslations("match");
  const locale = useLocale();

  const groups = useMemo(() => {
    const map = new Map<string, Match[]>();
    for (const match of matches) {
      const key = formatMonthYear(match.kickoff, locale);
      const bucket = map.get(key);
      if (bucket) bucket.push(match);
      else map.set(key, [match]);
    }
    return [...map];
  }, [matches, locale]);

  const upcomingIds = useMemo(() => matches.filter((m) => m.status === "upcoming").map((m) => m.id), [matches]);
  const predictions = usePredictions(upcomingIds);

  if (groups.length === 0) {
    return (
      <p className="py-16 text-center text-muted-foreground">{t("empty")}</p>
    );
  }

  return (
    <div>
      {groups.map(([month, items], index) => (
        <MonthGroup key={month} month={month} defaultOpen={index === 0}>
          <ul className="space-y-4 pb-8">
            {items.map((match) => (
              <li key={match.id}>
                <MatchRow
                  match={match}
                  footer={match.status === "upcoming" ? <MatchExtras match={match} data={predictions.data} /> : undefined}
                />
              </li>
            ))}
          </ul>
        </MonthGroup>
      ))}
    </div>
  );
}
