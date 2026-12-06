"use client";

import Image from "next/image";
import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";

import { LeagueTable } from "@/src/components/match/league-table";
import { MatchCard } from "@/src/components/match/match-card";
import { ImageWithFallback } from "@/src/components/shared/image-with-fallback";
import { SectionTitle } from "@/src/components/ui/section-title";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/src/components/ui/tabs";

import { asset } from "@/src/lib/asset";
import type { Match, Standing } from "@/src/types";

interface LeagueTab {
  slug: string;
  name: string;
  logo: string;
  standings: Standing[];
}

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
  const locale = useLocale();

  const [activeLeague, setActiveLeague] = useState(
    () =>
      leagues.find((league) => league.slug === "persian-gulf-pro-league")
        ?.slug ??
      leagues[0]?.slug ??
      "",
  );

  return (
    <section
      aria-labelledby="matches-tables"
      data-theme="dark"
      className="
        relative isolate overflow-hidden
        py-14 text-white
        desktop:pt-[120px]
        desktop:pb-[120px]
      "
    >
      {/* Background */}
      <Image
        src={backgroundImage}
        alt=""
        fill
        sizes="100vw"
        priority
        className="-z-20 object-cover object-center"
      />

      {/* Main overlay */}
      <div className="absolute inset-0 -z-10 bg-black/20" />

      {/* Gradient overlay */}
      <div
        aria-hidden
        className="
          pointer-events-none absolute inset-0 -z-10
          bg-gradient-to-b
          from-black/10
          via-transparent
          to-black/20
        "
      />

      <div className="page-container">
        <SectionTitle
          id="matches-tables"
          href="/match-center/tables"
          actionLabel={t("viewTable")}
        >
          {locale === "fa" ? "مسابقات و جدول" : t("matchesAndTables")}
        </SectionTitle>

        <div
          dir="ltr"
          className="
            mt-8 grid items-stretch
            grid-cols-1 gap-5
            tablet:grid-cols-2
            desktop:mt-10
            desktop:grid-cols-[minmax(0,404fr)_minmax(0,417fr)_minmax(0,417fr)]
            desktop:gap-x-[19px]
            desktop:gap-y-5
          "
        >
          {/* League table */}
          {leagues.length > 0 && (
            <Tabs
              value={activeLeague}
              onValueChange={setActiveLeague}
              dir="rtl"
              className="
                relative flex min-w-0 flex-col
                overflow-hidden rounded-xl
                border border-white/20
                bg-[#101812]/65
                shadow-[0_8px_32px_rgba(0,0,0,0.22)]
                backdrop-blur-lg
                desktop:h-[306px]
                desktop:after:absolute
                desktop:after:-right-[10px]
                desktop:after:top-[44px]
                desktop:after:h-[220px]
                desktop:after:w-[2px]
                desktop:after:bg-white/80
              "
            >
              <TabsList
                className="
                  flex h-[44px] w-full shrink-0
                  items-center justify-center
                  rounded-none border-0
                  border-b border-white/15
                  bg-black/25 p-0
                "
              >
                {leagues.map((league) => (
                  <TabsTrigger
                    key={league.slug}
                    value={league.slug}
                    className="
                      flex h-full min-w-0 flex-1
                      cursor-pointer items-center
                      justify-center gap-2
                      rounded-none border-0 px-2
                      text-xs font-medium
                      text-white/75
                      transition-colors
                      hover:bg-white/10
                      data-[state=active]:bg-white/15
                      data-[state=active]:text-white
                    "
                  >
                    <ImageWithFallback
                      src={league.logo}
                      alt=""
                      width={20}
                      height={20}
                      className="size-5 shrink-0 object-contain"
                    />

                    <span className="truncate whitespace-nowrap">
                      {league.name}
                    </span>
                  </TabsTrigger>
                ))}
              </TabsList>

              {leagues.map((league) => (
                <TabsContent
                  key={league.slug}
                  value={league.slug}
                  className="
                    mt-0 flex min-h-0 flex-1
                    flex-col overflow-hidden outline-none
                  "
                >
                  <div
                    className="
                      league-table-scroll
                      min-h-0 flex-1
                      overflow-x-hidden overflow-y-auto
                      scroll-smooth
                    "
                  >
                    <LeagueTable
                      standings={league.standings}
                      variant="compact"
                      limit={league.standings.length}
                      active={activeLeague === league.slug}
                      clubTeamName="تراکتور"
                    />
                  </div>
                </TabsContent>
              ))}
            </Tabs>
          )}

          {/* Upcoming match - middle */}
          {nextMatch && <MatchCard match={nextMatch} className="min-w-0" />}

          {/* Last match - right */}
          {lastMatch && <MatchCard match={lastMatch} className="min-w-0" />}
        </div>
      </div>
    </section>
  );
}
