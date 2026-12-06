"use client";

import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, type KeyboardEvent } from "react";
import { ImageWithFallback } from "@/src/components/shared/image-with-fallback";
import type { Photo } from "@/src/types";

interface PhotoViewerProps {
  photos: Photo[];
  /** Gallery title, used for the dialog name and the photos' alt text */
  title: string;
  /** Index of the photo that is open, or null when the viewer is closed */
  index: number | null;
  onIndexChange: (index: number) => void;
  onClose: () => void;
}

const controlClass =
  "absolute grid size-12 place-items-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20";

/**
 * Full-screen photo viewer built on the native <dialog>: the browser handles the focus trap,
 * the Escape key and the backdrop, so no extra library is needed.
 * Arrow keys follow the reading direction (in Persian the left arrow goes forward).
 */
export function PhotoViewer({
  photos,
  title,
  index,
  onIndexChange,
  onClose,
}: PhotoViewerProps) {
  const t = useTranslations("gallery.viewer");
  const rtl = useLocale() === "fa";
  const dialogRef = useRef<HTMLDialogElement>(null);
  const isOpen = index !== null;
  const total = photos.length;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) dialog.showModal();
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  // Lock page scrolling while the viewer is open
  useEffect(() => {
    if (!isOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [isOpen]);

  const go = useCallback(
    (delta: number) => {
      if (index === null || total === 0) return;
      onIndexChange((index + delta + total) % total);
    },
    [index, total, onIndexChange],
  );

  function handleKeyDown(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key === "ArrowRight") go(rtl ? -1 : 1);
    else if (event.key === "ArrowLeft") go(rtl ? 1 : -1);
    else if (event.key === "Home") onIndexChange(0);
    else if (event.key === "End") onIndexChange(total - 1);
    else return;
    event.preventDefault();
  }

  const photo = index === null ? undefined : photos[index];
  const position = (index ?? 0) + 1;

  return (
    <dialog
      ref={dialogRef}
      aria-label={title}
      onClose={onClose}
      onKeyDown={handleKeyDown}
      className="fixed inset-0 m-0 size-full max-h-none max-w-none bg-transparent p-0 text-white backdrop:bg-black/90"
    >
      {photo && (
        <div
          className="absolute inset-0 flex items-center justify-center p-4 tablet:p-12"
          // a click on the dark area around the photo closes the viewer
          onClick={(event) => {
            if (event.target === event.currentTarget) onClose();
          }}
        >
          <figure className="relative size-full max-w-6xl">
            <ImageWithFallback
              key={photo.id}
              src={photo.src}
              alt={t("photoAlt", { title, n: position })}
              fill
              priority
              sizes="100vw"
              className="object-contain"
            />
          </figure>

          <button
            type="button"
            onClick={onClose}
            aria-label={t("close")}
            className={`${controlClass} end-4 top-4`}
          >
            <X className="size-6" aria-hidden />
          </button>

          <p className="absolute start-4 top-4 flex h-12 items-center rounded-full bg-white/10 px-4 text-sm tabular-nums">
            {t("counter", { current: position, total })}
          </p>

          {total > 1 && (
            <>
              <button
                type="button"
                onClick={() => go(-1)}
                aria-label={t("previous")}
                className={`${controlClass} start-4 top-1/2 -translate-y-1/2`}
              >
                <ChevronLeft className="size-6 rtl:rotate-180" aria-hidden />
              </button>
              <button
                type="button"
                onClick={() => go(1)}
                aria-label={t("next")}
                className={`${controlClass} end-4 top-1/2 -translate-y-1/2`}
              >
                <ChevronRight className="size-6 rtl:rotate-180" aria-hidden />
              </button>
            </>
          )}
        </div>
      )}
    </dialog>
  );
}
