import { CalendarClock, Eye } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Ornament } from "@/src/components/shared/ornament";
import { RelativeTime } from "@/src/components/shared/relative-time";
import { VideoActions } from "@/src/components/video/video-actions";
import { VideoPlayer } from "@/src/components/video/video-player";
import { VideoRow } from "@/src/components/video/video-row";
import { Link } from "@/src/i18n/navigation";
import { routing } from "@/src/i18n/routing";
import { getRelatedVideos, getVideo } from "@/src/lib/api/videos";
import { formatNumber } from "@/src/lib/format";
import type { Locale } from "@/src/types";

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const video = await getVideo(slug, locale as Locale);
  if (!video) return {};
  return {
    title: video.title,
    openGraph: { title: video.title, images: [video.thumbnail] },
  };
}

export default async function VideoPostPage({ params }: Props) {
  const { locale: raw, slug } = await params;
  if (!hasLocale(routing.locales, raw)) notFound();
  setRequestLocale(raw);
  const locale = raw as Locale;

  const video = await getVideo(slug, locale);
  if (!video) notFound();

  const t = await getTranslations("video");
  const tc = await getTranslations("video.categories");
  const related = await getRelatedVideos(video, locale);

  return (
    <>
      <div className="page-container py-6">
        <VideoPlayer src={video.src} poster={video.thumbnail} title={video.title} />

        <div className="mt-6 flex flex-wrap items-start justify-between gap-4">
          <h1 className="max-w-3xl text-2xl font-black leading-relaxed tablet:text-3xl">
            {video.title}
          </h1>
          <VideoActions title={video.title} src={video.src} />
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
          <Link
            href={`/video/categories/${video.category}`}
            className="inline-flex items-center gap-1.5 font-bold text-brand-text hover:underline"
          >
            <Ornament className="size-3" />
            {tc(video.category)}
          </Link>
          <span aria-hidden className="h-4 w-px bg-border" />
          <span className="flex items-center gap-1.5">
            <CalendarClock className="size-5" aria-hidden />
            <RelativeTime date={video.publishedAt} />
          </span>
          <span aria-hidden className="h-4 w-px bg-border" />
          <span className="flex items-center gap-1.5">
            <Eye className="size-5" aria-hidden />
            {t("views", { count: formatNumber(video.views, locale) })}
          </span>
        </div>
      </div>

      <div className="pb-16">
        <VideoRow title={t("related")} href="/video/categories/all" videos={related} />
      </div>
    </>
  );
}