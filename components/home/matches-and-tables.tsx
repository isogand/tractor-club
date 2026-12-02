"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { LeagueTable } from "@/components/match/league-table";
import { MatchCard } from "@/components/match/match-card";
import { ImageWithFallback } from "@/components/shared/image-with-fallback";
import { SectionTitle } from "@/components/ui/section-title";
//import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Match, Standing } from "@/types";
import { asset } from "@/lib/asset";

interface LeagueTab {
  slug: string;
  name: string;
  logo: string;
  standings: Standing[];
}

/**
 * Last result + next match + mini table over a stadium photo.
 * Cards use `items-start`, so each one is as tall as its content (no empty half-cards).
 */
export function MatchesAndTables({
  lastMatch,
  nextMatch,
  leagues,
  backgroundImage = asset("/images/stadium-crowd.jpg"),
}: {
  lastMatch: Match | null;
  nextMatch: Match | null;
  leagues: LeagueTab[];
  backgroundImage?: string;
}) {
  const t = useTranslations("home");

  return (
    <section
      aria-labelledby="matches-tables"
      data-theme="dark"
      className="relative isolate overflow-hidden py-16 text-white"
    >
      <Image
        src={backgroundImage}
        alt=""
        fill
        sizes="100vw"
        className="-z-20 object-cover"
      />
      <div className="absolute inset-0 -z-10 bg-black/60" />

      <div className="page-container">
        <SectionTitle
          id="matches-tables"
          href="/match-center/tables"
          actionLabel={t("viewTable")}
        >
          {t("matchesAndTables")}
        </SectionTitle>

        <div className="grid items-start gap-6 desktop:grid-cols-[1fr_1fr_1.1fr]">
          {lastMatch && <MatchCard match={lastMatch} variant="result" />}
          {nextMatch && <MatchCard match={nextMatch} variant="next" />}

          {/* {leagues.length > 0 && (
            <Tabs defaultValue={leagues[0].slug} className="overflow-hidden rounded-xl bg-black/60 backdrop-blur-md">
              <TabsList className="flex h-auto w-full rounded-none bg-white/10 p-0">
                {leagues.map((league) => (
                  <TabsTrigger
                    key={league.slug}
                    value={league.slug}
                    className="flex-1 gap-2 rounded-none py-3 text-white/80 data-[state=active]:bg-black/40 data-[state=active]:text-accent"
                  >
                    <ImageWithFallback src={league.logo} alt="" width={20} height={20} className="size-5 object-contain" />
                    {league.name}
                  </TabsTrigger>
                ))}
              </TabsList>
              {leagues.map((league) => (
                <TabsContent key={league.slug} value={league.slug} className="mt-0 p-2">
                  <LeagueTable standings={league.standings} variant="compact" />
                </TabsContent>
              ))}
            </Tabs>
          )} */}
        </div>
      </div>
    </section>
  );
}
