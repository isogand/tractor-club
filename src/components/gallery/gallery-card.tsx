import { Images } from "lucide-react";
import { useTranslations } from "next-intl";
import { ImageWithFallback } from "@/src/components/shared/image-with-fallback";
import { Badge } from "@/src/components/ui/badge";
import { Link } from "@/src/i18n/navigation";
import { cn } from "@/src/lib/utils";
import type { Gallery } from "@/src/types";

/** Photo-report card: cover image with the title laid over a dark gradient. Set the size from outside (`w-72`, `aspect-[3/4]`). */
export function GalleryCard({
  gallery,
  className,
  priority = false,
}: {
  gallery: Gallery;
  className?: string;
  priority?: boolean;
}) {
  const t = useTranslations("gallery");
  const tc = useTranslations("category");

  return (
    <article
      className={cn(
        "group relative isolate aspect-4/5 overflow-hidden rounded-2xl text-white",
        className,
      )}
    >
      <ImageWithFallback
        src={gallery.cover}
        alt=""
        fill
        priority={priority}
        sizes="(min-width: 768px) 288px, 80vw"
        className="-z-20 object-cover transition-transform duration-500 group-hover:scale-105"
      />
      <div className="absolute inset-0 -z-10 bg-photo-overlay" />

      <div className="flex h-full flex-col justify-end gap-3 p-5">
        <Badge className="self-start">{tc(gallery.category)}</Badge>
        <h3 className="text-lg font-bold leading-snug">
          <Link
            href={`/gallery/${gallery.slug}`}
            className="line-clamp-3 after:absolute after:inset-0 after:content-['']"
          >
            {gallery.title}
          </Link>
        </h3>
        <p className="flex items-center gap-2 text-sm text-white/80">
          <Images className="size-4" aria-hidden />
          {t("photos", { count: gallery.photosCount })}
        </p>
      </div>
    </article>
  );
}
