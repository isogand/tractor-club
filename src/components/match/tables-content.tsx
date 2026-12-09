"use client";

import { Info } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import type { HeadToHead, LeagueStandings } from "@/src/types";
import { LeagueSeasonSelect } from "./league-season-select";
import { MatchCenterTabs } from "./match-center-tabs";
import { StandingsTable } from "./standings-table";

/**
 * Tab bar (with the league/season pickers) + hint + table.
 * Reads ?league=&season= from the URL, so it works with static export. Wrap it in <Suspense>.
 */
export function TablesContent({
  leagues,
  seasons,
  headToHead,
}: {
  leagues: LeagueStandings[];
  seasons: string[];
  headToHead: Record<string, HeadToHead>;
}) {
  const t = useTranslations("matchCenter");
  const searchParams = useSearchParams();

  const league =
    leagues.find((l) => l.slug === searchParams.get("league")) ?? leagues[0];
  const requestedSeason = searchParams.get("season");
  const season =
    requestedSeason && seasons.includes(requestedSeason)
      ? requestedSeason
      : seasons[0];

  if (!league) {
    return (
      <>
        <MatchCenterTabs />
        <p className="py-16 text-center text-muted-foreground">
          {t("emptyTable")}
        </p>
      </>
    );
  }

  const hasDetails = league.standings.some((row) => headToHead[row.team.id]);

  return (
    <>
      <MatchCenterTabs
        trailing={
          <LeagueSeasonSelect
            leagues={leagues}
            seasons={seasons}
            league={league.slug}
            season={season}
          />
        }
      />

      <section className="page-container pb-24 pt-4">
        {hasDetails && (
          <p className="mb-3 inline-flex w-fit items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700 dark:bg-blue-500/10 dark:text-blue-300">
            <Info className="size-4 shrink-0" aria-hidden />
            {t("tableHint")}
          </p>
        )}

        {league.standings.length === 0 ? (
          <p className="py-16 text-center text-muted-foreground">
            {t("emptyTable")}
          </p>
        ) : (
          <StandingsTable
            standings={league.standings}
            headToHead={headToHead}
          />
        )}
      </section>
    </>
  );
}
