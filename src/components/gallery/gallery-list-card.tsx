import { CalendarDays, Eye } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { ImageWithFallback } from "@/src/components/shared/image-with-fallback";
import { Ornament } from "@/src/components/shared/ornament";
import { RelativeTime } from "@/src/components/shared/relative-time";
import { Link } from "@/src/i18n/navigation";
import { formatNumber } from "@/src/lib/format";
import type { Gallery } from "@/src/types";

/**
 * Card of the /gallery list: 16:9 photo with the category tab on its bottom edge, a meta row, then the title.
 * The whole card is clickable through the title link (after:absolute stretches it).
 * On hover the photo zooms slowly and a red line draws under it.
 */
export function GalleryListCard({
  gallery,
  priority = false,
}: {
  gallery: Gallery;
  priority?: boolean;
}) {
  const t = useTranslations("gallery");
  const tc = useTranslations("category");
  const locale = useLocale();

  return (
    <article className="group relative flex flex-col">
      <div className="relative aspect-video overflow-hidden rounded-lg after:absolute after:inset-x-0 after:bottom-0 after:z-10 after:h-0.5 after:origin-left after:scale-x-0 after:bg-brand after:transition-transform after:duration-500 group-hover:after:scale-x-100 rtl:after:origin-right">
        <ImageWithFallback
          src={gallery.cover}
          alt=""
          fill
          priority={priority}
          sizes="(min-width: 1200px) 421px, (min-width: 768px) 33vw, 100vw"
          className="object-cover transition-transform duration-[1500ms] ease-out group-hover:scale-110"
        />
        {/* flush with the bottom start corner; only the top end corner is rounded */}
        <span className="absolute bottom-0 start-0 z-10 inline-flex items-center gap-1.5 rounded-se-lg bg-brand px-4 py-2 text-sm font-medium text-brand-foreground rtl:flex-row-reverse">
          <Ornament className="size-3" />
          {tc(gallery.category)}
        </span>
      </div>

      <div className="mt-3 flex items-center justify-between gap-3 text-xs text-muted-foreground">
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1">
            <CalendarDays className="size-4" aria-hidden />
            <RelativeTime date={gallery?.publishedAt} />
          </span>
          <span aria-hidden className="h-3 w-px bg-border" />
          <span className="flex items-center gap-1">
            <Eye className="size-4" aria-hidden />
            {formatNumber(gallery?.views, locale, true)}
            <span className="sr-only">{t("views")}</span>
          </span>
        </div>
        <span>{t("photos", { count: gallery.photosCount })}</span>
      </div>

      <h3 className="mt-2 line-clamp-2 text-lg font-bold leading-relaxed">
        <Link
          href={`/gallery/${gallery?.slug}`}
          className="after:absolute after:inset-0"
        >
          {gallery.title}
        </Link>
      </h3>
    </article>
  );
}
