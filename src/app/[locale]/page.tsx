import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";

import { HeroImage } from "@/src/components/home/HeroImage";
import { NewsTicker } from "@/src/components/layout/news-ticker";
import { AcademyTeaser } from "@/src/components/home/academy-teaser";
import { FeaturedNews } from "@/src/components/home/featured-news";
import { mockNews } from "@/src/mocks/news";
import { tickerItems } from "@/src/mocks/tickerItem";
import { asset } from "@/src/lib/asset";
import { routing } from "@/src/i18n/routing";
import { ClubTimeline } from "@/src/components/home/clubTimeline";
import { MatchesAndTables } from "@/src/components/home/matches-and-tables";
import { PlayersCarousel } from "@/src/components/home/players-carousel";
import { GalleryCarousel } from "@/src/components/home/gallery-carousel";
import { TrophiesGrid } from "@/src/components/home/trophies-grid";
import { SponsorsStrip } from "@/src/components/home/sponsors-strip";
import { mockLastMatch, mockNextMatch } from "@/src/mocks/matches";
import { mockPlayers } from "@/src/mocks/players";
import { mockGalleries } from "@/src/mocks/galleries";
import { mockTrophies } from "@/src/mocks/trophies";
import { mockSponsors } from "@/src/mocks/sponsors";
import { mockLeagues } from "@/src/mocks/leagues";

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
        images={Array.from({ length: 40 }, () =>
          asset("/images/home/norm.webp"),
        )}
      />
    </>
  );
}
