import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";

import { HeroImage } from "@/components/home/HeroImage";
import { NewsTicker } from "@/components/layout/news-ticker";
import { AcademyTeaser } from "@/components/home/academy-teaser";
import { FeaturedNews } from "@/components/home/featured-news";
import { mockNews } from "@/mocks/news";
import { tickerItems } from "@/mocks/tickerItem";
import { asset } from "@/lib/asset";
import { routing } from "@/i18n/routing";
import { ClubTimeline } from "@/components/home/clubTimeline";
import { MatchesAndTables } from "@/components/home/matches-and-tables";
import { PlayersCarousel } from "@/components/home/players-carousel";
import { GalleryCarousel } from "@/components/home/gallery-carousel";
import { TrophiesGrid } from "@/components/home/trophies-grid";
import { SponsorsStrip } from "@/components/home/sponsors-strip";
import { mockLastMatch, mockNextMatch } from "@/mocks/matches";
import { mockPlayers } from "@/mocks/players";
import { mockGalleries } from "@/mocks/galleries";
import { mockTrophies } from "@/mocks/trophies";
import { mockSponsors } from "@/mocks/sponsors";
import { mockLeagues } from "@/mocks/leagues";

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

  return (
    <>
      <HeroImage
        src={asset("/images/home/norm.webp")}
        slogan={"Your flag will\nnever fall"}
        outlined
      >
        <NewsTicker items={tickerItems} />
      </HeroImage>

      <FeaturedNews news={mockNews} />

      <MatchesAndTables
        lastMatch={mockLastMatch}
        nextMatch={mockNextMatch}
        leagues={mockLeagues}
        backgroundImage={asset("/images/home/norm.webp")}
      />
      <PlayersCarousel players={mockPlayers} />
      <GalleryCarousel galleries={mockGalleries} />
      <TrophiesGrid trophies={mockTrophies} />

      <ClubTimeline />

      <AcademyTeaser
        images={[
          asset("/images/home/norm.webp"),
          asset("/images/home/norm.webp"),
          asset("/images/home/norm.webp"),
        ]}
      />
    </>
  );
}
