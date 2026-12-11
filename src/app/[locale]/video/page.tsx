import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { VideoHero } from "@/src/components/video/video-hero";
import { VideoRow } from "@/src/components/video/video-row";
import { routing } from "@/src/i18n/routing";
import { getHeroVideos, getVideos } from "@/src/lib/api/videos";
import type { Locale } from "@/src/types";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "video" });
  return { title: t("title") };
}

export default async function VideoHomePage({ params }: Props) {
  const { locale: raw } = await params;
  if (!hasLocale(routing.locales, raw)) notFound();
  setRequestLocale(raw);
  const locale = raw as Locale;

  const t = await getTranslations("video");
  const tc = await getTranslations("video.categories");

  const [hero, latest, highlights, exclusive] = await Promise.all([
    getHeroVideos(locale),
    getVideos({ locale, limit: 9 }),
    getVideos({ locale, category: "highlights", limit: 9 }),
    getVideos({ locale, category: "exclusive", limit: 9 }),
  ]);

  return (
    <>
      <VideoHero
        slides={hero.map((video) => ({ video, kicker: tc(video.category) }))}
      />

      <div className="pb-16">
        <VideoRow
          title={t("latest")}
          href="/video/categories/all"
          videos={latest.items}
        />
        <VideoRow
          title={t("highlightsRow")}
          href="/video/categories/highlights"
          videos={highlights.items}
        />
        <VideoRow
          title={t("exclusiveRow")}
          href="/video/categories/exclusive"
          videos={exclusive.items}
        />
      </div>
    </>
  );
}
