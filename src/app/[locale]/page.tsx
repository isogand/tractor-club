import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";

import { HeroImage } from "@/src/components/home/HeroImage";
import { NewsTicker } from "@/src/components/layout/news-ticker";
import { AcademyTeaser } from "@/src/components/home/academy-teaser";
import { FeaturedNews } from "@/src/components/home/featured-news";
import { asset } from "@/src/lib/asset";
import { routing } from "@/src/i18n/routing";
import { getFeaturedNews } from "@/src/lib/api/news";
import { getLastMatch, getNextMatch } from "@/src/lib/api/matches";
import { getPlayers } from "@/src/lib/api/squads";
import { getGalleries } from "@/src/lib/api/galleries";
import { getAcademyPhotos } from "@/src/lib/api/academy";
import { getTickerItems, getTimeline, getTrophies } from "@/src/lib/api/home";
import { getStandingsOverview } from "@/src/lib/api/standings";
import { ClubTimeline } from "@/src/components/home/clubTimeline";
import { MatchesAndTables } from "@/src/components/home/matches-and-tables";
import { PlayersCarousel } from "@/src/components/home/players-carousel";
import { GalleryCarousel } from "@/src/components/home/gallery-carousel";
import { TrophiesGrid } from "@/src/components/home/trophies-grid";

export default async function Home({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);

  const [news, tickerItems, lastMatch, nextMatch, players, galleries, trophies, timeline, standings, academy] =
    await Promise.all([
      getFeaturedNews(),
      getTickerItems(),
      getLastMatch(),
      getNextMatch(),
      getPlayers(),
      getGalleries({ limit: 12 }),
      getTrophies(),
      getTimeline(),
      getStandingsOverview(),
      getAcademyPhotos(),
    ]);

  return (
    <>
      <HeroImage
        src={asset("/images/home/norm.webp")}
        slogan={"Your flag will\nnever fall"}
        outlined
      >
        <NewsTicker items={tickerItems} />
      </HeroImage>

      <FeaturedNews news={news} />

      <MatchesAndTables
        lastMatch={lastMatch}
        nextMatch={nextMatch}
        leagues={standings.leagues}
        backgroundImage={asset("/images/home/norm.webp")}
      />
      <PlayersCarousel players={players} />
      <GalleryCarousel galleries={galleries.items} />
      <TrophiesGrid trophies={trophies} />

      <ClubTimeline events={timeline} />

      <AcademyTeaser
        images={Array.from({ length: 40 }, (_, i) => academy[i % academy.length] ?? asset("/images/home/norm.webp"))}
      />
    </>
  );
}
