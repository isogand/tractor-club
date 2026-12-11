import { CalendarDays, Eye, Play } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { ImageWithFallback } from "@/src/components/shared/image-with-fallback";
import { RelativeTime } from "@/src/components/shared/relative-time";
import { Link } from "@/src/i18n/navigation";
import { formatDate, formatNumber } from "@/src/lib/format";
import { formatDuration } from "@/src/lib/video/duration";
import type { VideoItem } from "@/src/types";
import { MatchThumb } from "./match-thumb";

/** Video card: thumbnail, date | views, duration, title. The whole card is one link (the title). */
export function VideoCard({
  video,
  priority = false,
}: {
  video: VideoItem;
  priority?: boolean;
}) {
  const t = useTranslations("video");
  const locale = useLocale();

  return (
    <article className="group relative flex flex-col">
      <div className="relative aspect-video overflow-hidden rounded-lg bg-neutral-900">
        {video.match ? (
          <MatchThumb
            image={video.thumbnail}
            match={video.match}
            label={t("matchSummary")}
            date={formatDate(video.publishedAt, locale, {
              weekday: "long",
              day: "numeric",
              month: "long",
            })}
          />
        ) : (
          <ImageWithFallback
            src={video.thumbnail}
            alt=""
            fill
            priority={priority}
            sizes="(min-width: 1200px) 421px, (min-width: 768px) 50vw, 100vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
        )}
      </div>

      <div className="mt-3 flex items-center justify-between gap-3 text-xs text-muted-foreground">
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1">
            <CalendarDays className="size-4" aria-hidden />
            <RelativeTime date={video.publishedAt} />
          </span>
          <span aria-hidden className="h-3 w-px bg-border" />
          <span className="flex items-center gap-1">
            <Eye className="size-4" aria-hidden />
            {t("views", { count: formatNumber(video.views, locale) })}
          </span>
        </div>
        <span dir="ltr" className="flex items-center gap-1 tabular-nums">
          <Play className="size-3.5 fill-current" aria-hidden />
          {formatDuration(video.duration, locale)}
        </span>
      </div>

      <h3 className="mt-2 line-clamp-2 text-lg font-bold leading-relaxed">
        <Link
          href={`/video/posts/${video.slug}`}
          className="after:absolute after:inset-0"
        >
          {video.title}
        </Link>
      </h3>
    </article>
  );
}
