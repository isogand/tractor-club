import { CalendarDays, Eye } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { ImageWithFallback } from "@/src/components/shared/image-with-fallback";
import { Ornament } from "@/src/components/shared/ornament";
import { RelativeTime } from "@/src/components/shared/relative-time";
import { Link } from "@/src/i18n/navigation";
import { formatNumber } from "@/src/lib/format";
import type { NewsItem } from "@/src/types";

/**
 * Card of the /news list: 16:9 photo with the category tab on its bottom edge, a meta row, title and a short excerpt.
 * The whole card is clickable through the title link. On hover the photo zooms slowly and a red line draws under it.
 */
export function NewsListCard({ news, priority = false }: { news: NewsItem; priority?: boolean }) {
  const t = useTranslations("news");
  const tc = useTranslations("category");
  const locale = useLocale();

  return (
    <article className="group relative flex flex-col">
      <div className="relative aspect-video overflow-hidden rounded-lg after:absolute after:inset-x-0 after:bottom-0 after:z-10 after:h-0.5 after:origin-left after:scale-x-0 after:bg-brand after:transition-transform after:duration-500 group-hover:after:scale-x-100 rtl:after:origin-right">
        <ImageWithFallback
          src={news.image}
          alt=""
          fill
          priority={priority}
          sizes="(min-width: 1200px) 421px, (min-width: 768px) 33vw, 100vw"
          className="object-cover object-[50%_25%] transition-transform duration-[1500ms] ease-out group-hover:scale-110"
        />
        <span className="absolute bottom-0 start-0 z-10 inline-flex items-center gap-1.5 rounded-se-lg bg-brand px-4 py-2 text-sm font-medium text-brand-foreground rtl:flex-row-reverse">
          <Ornament className="size-3" />
          {tc(news.category)}
        </span>
      </div>

      <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
        <span className="flex items-center gap-1">
          <CalendarDays className="size-4" aria-hidden />
          <RelativeTime date={news.publishedAt} />
        </span>
        <span aria-hidden className="h-3 w-px bg-border" />
        <span className="flex items-center gap-1">
          <Eye className="size-4" aria-hidden />
          {formatNumber(news.views, locale, true)}
          <span className="sr-only">{t("views")}</span>
        </span>
      </div>

      <h3 className="mt-2 line-clamp-2 text-xl font-bold leading-relaxed">
        <Link href={`/news/${news.slug}`} className="after:absolute after:inset-0">
          {news.title}
        </Link>
      </h3>
      <p className="mt-1 line-clamp-2 leading-relaxed text-muted-foreground">{news.excerpt}</p>
    </article>
  );
}
