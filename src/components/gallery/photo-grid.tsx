"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { ImageWithFallback } from "@/src/components/shared/image-with-fallback";
import type { Photo } from "@/src/types";
import { PhotoViewer } from "./photo-viewer";

export function PhotoGrid({
  photos,
  title,
}: {
  photos: Photo[];
  title: string;
}) {
  const t = useTranslations("gallery.viewer");
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [showAll, setShowAll] = useState(false);
  const remainingPhotosRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (showAll) {
      remainingPhotosRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }, [showAll]);

  if (!photos.length) return null;

  const featuredPhotos = photos.slice(0, 4);
  const remainingPhotos = photos.slice(4);

  return (
    <>
      <div className="space-y-3">
        {/* Main photo */}
        <button
          type="button"
          onClick={() => setOpenIndex(0)}
          aria-label={t("open", { n: 1 })}
          className="group relative block aspect-[16/9] w-full overflow-hidden rounded-xl bg-muted"
        >
          <ImageWithFallback
            src={photos[0].src}
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02]"
          />
        </button>

        {/* Three thumbnails */}
        {featuredPhotos.length > 1 && (
          <div className="grid grid-cols-3 gap-3">
            {featuredPhotos.slice(1).map((photo, index) => {
              const photoIndex = index + 1;
              const isLast = photoIndex === 3;

              return (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() =>
                    isLast && remainingPhotos.length > 0
                      ? setShowAll(true)
                      : setOpenIndex(photoIndex)
                  }
                  aria-label={
                    isLast && remainingPhotos.length > 0
                      ? `Show all ${photos.length} photos`
                      : t("open", { n: photoIndex + 1 })
                  }
                  className="group relative block aspect-[4/3] w-full overflow-hidden rounded-xl bg-muted"
                >
                  <ImageWithFallback
                    src={photo.src}
                    alt=""
                    fill
                    sizes="(min-width: 768px) 33vw, 33vw"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />

                  {isLast && remainingPhotos.length > 0 && (
                    <span className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-black/55 text-white transition-colors group-hover:bg-black/65">
                      <span className="text-2xl font-semibold">
                        +{remainingPhotos.length}
                      </span>
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Remaining photos */}
        {showAll && remainingPhotos.length > 0 && (
          <div ref={remainingPhotosRef} className="space-y-4 scroll-mt-24">
            <ul className="grid grid-cols-2 gap-3 tablet:grid-cols-3 desktop:grid-cols-4">
              {remainingPhotos.map((photo, index) => {
                const photoIndex = index + 4;

                return (
                  <li key={photo.id}>
                    <button
                      type="button"
                      onClick={() => setOpenIndex(photoIndex)}
                      aria-label={t("open", { n: photoIndex + 1 })}
                      className="group relative block aspect-[4/3] w-full overflow-hidden rounded-xl bg-muted"
                    >
                      <ImageWithFallback
                        src={photo.src}
                        alt=""
                        fill
                        sizes="(min-width: 1200px) 25vw, (min-width: 768px) 33vw, 50vw"
                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>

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
