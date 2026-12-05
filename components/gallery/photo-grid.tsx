"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { ImageWithFallback } from "@/components/shared/image-with-fallback";
import type { Photo } from "@/types";
import { PhotoViewer } from "./photo-viewer";

/** Thumbnails of one gallery. Clicking a photo opens it in the full-screen viewer. */
export function PhotoGrid({ photos, title }: { photos: Photo[]; title: string }) {
  const t = useTranslations("gallery.viewer");
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <>
      <ul className="grid grid-cols-2 gap-3 tablet:grid-cols-3 desktop:grid-cols-4">
        {photos.map((photo, index) => (
          <li key={photo.id}>
            <button
              type="button"
              onClick={() => setOpenIndex(index)}
              aria-label={t("open", { n: index + 1 })}
              className="group relative block aspect-[3/2] w-full cursor-zoom-in overflow-hidden rounded-lg bg-muted"
            >
              <ImageWithFallback
                src={photo.src}
                alt=""
                fill
                priority={index < 4}
                sizes="(min-width: 1200px) 316px, (min-width: 768px) 33vw, 50vw"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
            </button>
          </li>
        ))}
      </ul>

      <PhotoViewer
        photos={photos}
        title={title}
        index={openIndex}
        onIndexChange={setOpenIndex}
        onClose={() => setOpenIndex(null)}
      />
    </>
  );
}
