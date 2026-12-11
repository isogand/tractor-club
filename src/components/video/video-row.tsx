"use client";

import useEmblaCarousel from "embla-carousel-react";
import { ArrowRight, ChevronRight } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { Button } from "@/src/components/ui/button";
import { TitleMarker } from "@/src/components/ui/section-title";
import { Link } from "@/src/i18n/navigation";
import { cn } from "@/src/lib/utils";
import type { VideoItem } from "@/src/types";
import { VideoCard } from "./video-card";

const arrow =
  "grid size-11 place-items-center rounded-full border border-current transition-opacity disabled:opacity-30";

/** Section of the video home page: title, "view all", arrows, and a swipeable row of cards. */
export function VideoRow({
  title,
  href,
  videos,
}: {
  title: string;
  href: string;
  videos: VideoItem[];
}) {
  const t = useTranslations("video");
  const locale = useLocale();
  const [viewportRef, api] = useEmblaCarousel({
    direction: locale === "fa" ? "rtl" : "ltr",
    align: "start",
    containScroll: "trimSnaps",
  });
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  useEffect(() => {
    if (!api) return;
    const update = () => {
      setCanPrev(api.canScrollPrev());
      setCanNext(api.canScrollNext());
    };
    update();
    api.on("select", update).on("reInit", update);
    return () => {
      api.off("select", update).off("reInit", update);
    };
  }, [api]);

  if (videos.length === 0) return null;

  return (
    <section aria-label={title} className="py-8">
      <div className="page-container">
        <div className="mb-6 flex items-center justify-between gap-4">
          <h2 className="flex items-center gap-3 text-3xl font-black">
            <TitleMarker />
            {title}
          </h2>

          <div className="flex items-center gap-3">
            <Button
              asChild
              variant="outline"
              className="h-11 rounded-full px-5"
            >
              <Link href={href}>
                {t("viewAll")}
                <ArrowRight className="rtl:rotate-180" aria-hidden />
              </Link>
            </Button>
            <button
              type="button"
              onClick={() => api?.scrollPrev()}
              disabled={!canPrev}
              aria-label={t("previous")}
              className={cn(arrow)}
            >
              <ChevronRight className="size-5 ltr:rotate-180" aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => api?.scrollNext()}
              disabled={!canNext}
              aria-label={t("next")}
              className={cn(arrow)}
            >
              <ChevronRight className="size-5 rtl:rotate-180" aria-hidden />
            </button>
          </div>
        </div>

        <div ref={viewportRef} className="overflow-hidden">
          <div className="flex gap-6">
            {videos.map((video, index) => (
              <div
                key={video.id}
                className="min-w-0 flex-[0_0_85%] tablet:flex-[0_0_calc((100%-1.5rem)/2)] desktop:flex-[0_0_calc((100%-3rem)/3)]"
              >
                <VideoCard video={video} priority={index < 3} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
