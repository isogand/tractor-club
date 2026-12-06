import { Clock, Eye } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { ImageWithFallback } from "@/src/components/shared/image-with-fallback";
import { RelativeTime } from "@/src/components/shared/relative-time";
import { Badge } from "@/src/components/ui/badge";
import { Link } from "@/src/i18n/navigation";
import { formatNumber } from "@/src/lib/format";
import type { NewsItem } from "@/src/types";
import { Button } from "@/src/components/ui/button";

export function NewsCard({
  news,
  variant = "default",
  priority = false,
}: {
  news: NewsItem;
  variant?: "default" | "featured";
  priority?: boolean;
}) {
  const t = useTranslations("news");
  const tc = useTranslations("category");
  const locale = useLocale();
  const featured = variant === "featured";

  return (
    <Link
      href={`/news/${news.slug}`}
      className="group relative col-span-1 flex h-full w-full flex-col overflow-hidden rounded-md"
    >
      {/* Image */}
      <div className="relative aspect-[1.77] w-full overflow-hidden rounded-md">
        <ImageWithFallback
          src={news.image}
          alt={news.title}
          fill
          priority={priority}
          sizes={
            featured
              ? "(max-width: 1024px) 100vw, 50vw"
              : "(max-width: 1024px) 100vw, 25vw"
          }
          className="object-cover transition-transform duration-1500 ease-out group-hover:scale-110"
        />
      </div>

      {/* Content */}

      <div className="relative mx-5 -mt-5 flex flex-col gap-3 rounded-md border border-neutral-100 bg-white px-4 pt-8 pb-3 dark:border-neutral-800/30 dark:bg-neutral-900">
        {/* Category */}
        <Button
          type="button"
          size="sm"
          className="absolute -top-4 left-1/2 min-h-9 -translate-x-1/2 rounded-lg bg-brand px-5 py-0.5 text-body2 font-semibold text-brand-foreground hover:bg-brand"
        >
          {tc(news.category)}
        </Button>

        {/* Title */}
        <h3 className="font-content line-clamp-2 text-center font-bold tablet:h-13 small-desktop:h-14 tablet:ltr:h-11 small-desktop:ltr:h-13">
          {news.title}
        </h3>

        {/* Divider */}
        <hr className="border-neutral-100/50 dark:border-neutral-800/40" />

        {/* Date and Views */}
        <div className="font-content text-caption flex items-center justify-center gap-4 divide-x divide-neutral-100 font-medium text-neutral-600 dark:divide-neutral-800 dark:text-neutral-300">
          <div className="flex items-center gap-1 pe-4">
            <Clock className="size-4 text-neutral-300 dark:text-neutral-600" />
            <RelativeTime date={news.publishedAt} />
          </div>

          <div className="flex items-center gap-1">
            <Eye className="size-5 text-neutral-300 dark:text-neutral-600" />
            <span dir="ltr">{formatNumber(news.views, locale, true)}</span>
            <span>{t("views")}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
