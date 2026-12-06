"use client";

import useEmblaCarousel from "embla-carousel-react";
import { useLocale } from "next-intl";
import { cn } from "@/src/lib/utils";
import type { ReactNode } from "react";

interface CarouselProps {
  label: string;
  children: ReactNode;
  className?: string;
}

export function Carousel({ label, children, className }: CarouselProps) {
  const locale = useLocale();

  const [viewportRef] = useEmblaCarousel({
    direction: locale === "fa" ? "rtl" : "ltr",
    align: "start",
    containScroll: "trimSnaps",
    dragFree: true,
  });

  return (
    <section
      aria-roledescription="carousel"
      aria-label={label}
      className={cn("relative w-full", className)}
    >
      <div ref={viewportRef} className="overflow-hidden">
        <div className="flex gap-5">{children}</div>
      </div>
    </section>
  );
}
