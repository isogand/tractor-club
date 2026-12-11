"use client";

import { ChevronRight, Play } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { ImageWithFallback } from "@/src/components/shared/image-with-fallback";
import { Button } from "@/src/components/ui/button";
import { Link } from "@/src/i18n/navigation";
import { cn } from "@/src/lib/utils";
import type { VideoItem } from "@/src/types";

const INTERVAL = 6000;

interface Slide {
  video: VideoItem;
  /** Small yellow line above the title (the category) */
  kicker: string;
}

/**
 * Full-bleed slider of the video home page. It slides under the transparent header (-mt-(--header-h)).
 * Auto-advances every 6s, pauses on hover and with "reduce motion"; the first thumbnail shows the progress.
 */
export function VideoHero({ slides }: { slides: Slide[] }) {
  const t = useTranslations("video");
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = slides.length;

  useEffect(() => {
    if (paused || count < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setTimeout(() => setIndex((i) => (i + 1) % count), INTERVAL);
    return () => clearTimeout(id);
  }, [index, paused, count]);

  if (count === 0) return null;

  const current = slides[index];
  const go = (delta: number) => setIndex((i) => (i + delta + count) % count);
  // the active slide first, then the next two
  const thumbs = Array.from(
    { length: Math.min(3, count) },
    (_, offset) => (index + offset) % count,
  );
  const circle =
    "grid size-11 place-items-center rounded-full border border-white/80 text-white transition-colors hover:bg-white/15";

  return (
    <section
      aria-roledescription="carousel"
      aria-label={t("heroLabel")}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative isolate -mt-(--header-h) flex min-h-[36rem] overflow-hidden text-white desktop:min-h-[85svh]"
    >
      {slides.map((slide, i) => (
        <ImageWithFallback
          key={slide.video.id}
          src={slide.video.thumbnail}
          alt=""
          fill
          priority={i === 0}
          sizes="100vw"
          className={cn(
            "-z-20 object-cover transition-opacity duration-700",
            i === index ? "opacity-100" : "opacity-0",
          )}
        />
      ))}
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-gradient-to-t from-black/85 via-black/30 to-black/55"
      />
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[#3b1c6e]/25 mix-blend-multiply"
      />

      <div className="page-container flex flex-1 items-center pb-48 pt-(--header-h) tablet:pb-56">
        <div aria-live="polite" className="max-w-2xl">
          <p className="text-xl font-bold text-accent">{current.kicker}</p>
          <h1 className="mt-2 text-3xl font-black leading-snug desktop:text-4xl">
            {current.video.title}
          </h1>
          <Button asChild size="lg" className="mt-6 h-12 rounded-full px-7">
            <Link href={`/video/posts/${current.video.slug}`}>
              <Play className="fill-current" aria-hidden />
              {t("watchVideo")}
            </Link>
          </Button>
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-8">
        <div className="page-container flex items-end justify-between gap-6">
          <div className="flex gap-4">
            {thumbs.map((slideIndex, position) => (
              <button
                key={slides[slideIndex].video.id}
                type="button"
                onClick={() => setIndex(slideIndex)}
                aria-label={slides[slideIndex].video.title}
                aria-current={position === 0 ? "true" : undefined}
                className={cn(
                  "relative aspect-video w-36 overflow-hidden rounded-lg tablet:w-56 desktop:w-[19.3rem]",
                  position > 0 && "max-tablet:hidden",
                )}
              >
                <ImageWithFallback
                  src={slides[slideIndex].video.thumbnail}
                  alt=""
                  fill
                  sizes="310px"
                  className="object-cover"
                />
                {position === 0 && count > 1 && (
                  <span
                    key={index}
                    aria-hidden
                    className="absolute inset-x-0 bottom-0 h-1 origin-left bg-white"
                    style={{
                      animation: `hero-progress ${INTERVAL}ms linear forwards`,
                      animationPlayState: paused ? "paused" : "running",
                    }}
                  />
                )}
              </button>
            ))}
          </div>

          {count > 1 && (
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => go(-1)}
                aria-label={t("previous")}
                className={circle}
              >
                <ChevronRight className="size-5 ltr:rotate-180" aria-hidden />
              </button>
              <button
                type="button"
                onClick={() => go(1)}
                aria-label={t("next")}
                className={circle}
              >
                <ChevronRight className="size-5 rtl:rotate-180" aria-hidden />
              </button>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes hero-progress { from { transform: scaleX(0); } to { transform: scaleX(1); } }
        @media (prefers-reduced-motion: reduce) { [style*="hero-progress"] { animation: none !important; transform: scaleX(1); } }
      `}</style>
    </section>
  );
}
