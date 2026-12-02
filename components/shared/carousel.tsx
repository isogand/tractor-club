"use client";

// import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface CarouselProps {
  label: string;
  /** Slides: give each one a fixed width (e.g. `w-72`). */
  children: ReactNode;
  className?: string;
}

/** Embla carousel with RTL support and prev/next buttons that point the right way. */
export function Carousel({ label, children, className }: CarouselProps) {
  // const locale = useLocale();
  // const t = useTranslations("common");
  // const [viewportRef, api] = useEmblaCarousel({
  //   direction: locale === "fa" ? "rtl" : "ltr",
  //   align: "start",
  //   containScroll: "trimSnaps",
  //   dragFree: true,
  // });
  // const [canPrev, setCanPrev] = useState(false);
  // const [canNext, setCanNext] = useState(false);

  // const update = useCallback(() => {
  //   if (!api) return;
  //   setCanPrev(api.canScrollPrev());
  //   setCanNext(api.canScrollNext());
  // }, [api]);

  // useEffect(() => {
  //   if (!api) return;
  //   update();
  //   api.on("select", update).on("reInit", update).on("scroll", update);
  //   return () => {
  //     api.off("select", update).off("reInit", update).off("scroll", update);
  //   };
  // }, [api, update]);

  return (
    <div></div>
    // <section aria-roledescription="carousel" aria-label={label} className={cn("relative", className)}>
    //   <div ref={viewportRef} className="overflow-hidden">
    //     <div className="flex gap-4 [&>*]:shrink-0">{children}</div>
    //   </div>
    //   <div className="mt-6 flex justify-center gap-2">
    //     <Button
    //       variant="outline"
    //       size="icon"
    //       aria-label={t("previous")}
    //       disabled={!canPrev}
    //       onClick={() => api?.scrollPrev()}
    //       className="text-foreground"
    //     >
    //       <ChevronLeft className="rtl:rotate-180" />
    //     </Button>
    //     <Button
    //       variant="outline"
    //       size="icon"
    //       aria-label={t("next")}
    //       disabled={!canNext}
    //       onClick={() => api?.scrollNext()}
    //       className="text-foreground"
    //     >
    //       <ChevronRight className="rtl:rotate-180" />
    //     </Button>
    //   </div>
    // </section>
  );
}
