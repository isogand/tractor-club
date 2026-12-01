import { Clock, Eye } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { ImageWithFallback } from "@/components/shared/image-with-fallback";
import { RelativeTime } from "@/components/shared/relative-time";
import { Badge } from "@/components/ui/badge";
import { Link } from "@/i18n/navigation";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { News } from "@/types";

/**
 * The whole card is clickable through the title link (after:absolute stretches it),
 * so screen readers get one link per card with a real name.
 */
export function NewsCard({
  news,
  variant = "default",
  priority = false,
}: {
  news: News;
  variant?: "default" | "featured";
  priority?: boolean;
}) {
  const t = useTranslations("news");
  const tc = useTranslations("category");
  const locale = useLocale();
  const featured = variant === "featured";

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-xl bg-card text-card-foreground shadow-md">
      <div className="relative aspect-[16/10] overflow-hidden">
        <ImageWithFallback
          src={news.image}
          alt=""
          fill
          priority={priority}
          sizes={featured ? "(min-width: 768px) 50vw, 100vw" : "(min-width: 768px) 33vw, 100vw"}
          className="object-cover object-[50%_25%] transition-transform duration-500 group-hover:scale-105"
        />
      </div>

      {/* badge straddles the image edge */}
      <div className="relative z-10 -mt-4 flex justify-center">
        <Badge>{tc(news.category)}</Badge>
      </div>

      <div className="flex flex-1 flex-col p-5 pt-3">
        <h3 className={cn("text-center font-bold leading-snug", featured ? "text-xl tablet:text-2xl" : "text-lg")}>
          <Link href={`/news/${news.slug}`} className="line-clamp-2 after:absolute after:inset-0 after:content-['']">
            {news.title}
          </Link>
        </h3>

        <div className="mt-auto flex items-center justify-center gap-4 border-t border-border pt-4 text-sm text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <Clock className="size-4" aria-hidden />
            <RelativeTime date={news.publishedAt} />
          </span>
          <span aria-hidden className="h-4 w-px bg-border" />
          <span className="flex items-center gap-1.5">
            <Eye className="size-4" aria-hidden />
            {formatNumber(news.views, locale, true)}
            <span className="sr-only">{t("views")}</span>
          </span>
        </div>
      </div>
    </article>
  );
}
