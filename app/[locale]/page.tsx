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
      <div
        style={{ marginTop: "calc(-1 * var(--header-h))" }}
        className="desktop:h-[85vh] relative h-[70vh] w-full overflow-hidden"
      >
        <HeroImage
          src={asset("/images/home/norm.webp")}
          slogan={"Your flag will\nnever fall"}
          outlined
        >
          <NewsTicker items={tickerItems} />
        </HeroImage>
      </div>

      <AcademyTeaser
        images={[
          asset("/images/home/norm.webp"),
          asset("/images/home/norm.webp"),
          asset("/images/home/norm.webp"),
        ]}
      />

      <FeaturedNews news={mockNews} />
    </>
  );
}
