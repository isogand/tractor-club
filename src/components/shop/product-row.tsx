"use client";

import useEmblaCarousel from "embla-carousel-react";
import { ArrowRight, ChevronRight } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { Button } from "@/src/components/ui/button";
import { TitleMarker } from "@/src/components/ui/section-title";
import { Link } from "@/src/i18n/navigation";
import type { Product } from "@/src/types";
import { ProductCard } from "./product-card";

const arrow =
  "grid size-10 place-items-center rounded-full border border-current transition-opacity disabled:opacity-30";

/** A titled, swipeable row of product cards (best sellers, discounts, recently viewed ...). */
export function ProductRow({
  title,
  href,
  products,
  likedIds = [],
  signedIn = false,
  showLike = true,
}: {
  title: string;
  href?: string;
  products: Product[];
  likedIds?: number[];
  signedIn?: boolean;
  showLike?: boolean;
}) {
  const t = useTranslations("shop");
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

  if (products.length === 0) return null;

  return (
    <section aria-label={title} className="py-8">
      <div className="page-container">
        <div className="mb-6 flex items-center justify-between gap-4">
          <h2 className="flex items-center gap-3 text-2xl font-black tablet:text-3xl">
            <TitleMarker />
            {title}
          </h2>
          <div className="flex items-center gap-2">
            {href && (
              <Button
                asChild
                variant="outline"
                className="h-10 rounded-full px-4 max-tablet:hidden"
              >
                <Link href={href}>
                  {t("viewAll")}
                  <ArrowRight className="rtl:rotate-180" aria-hidden />
                </Link>
              </Button>
            )}
            <button
              type="button"
              onClick={() => api?.scrollPrev()}
              disabled={!canPrev}
              aria-label={t("previous")}
              className={arrow}
            >
              <ChevronRight className="size-5 ltr:rotate-180" aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => api?.scrollNext()}
              disabled={!canNext}
              aria-label={t("next")}
              className={arrow}
            >
              <ChevronRight className="size-5 rtl:rotate-180" aria-hidden />
            </button>
          </div>
        </div>

        <div ref={viewportRef} className="overflow-hidden">
          <div className="flex gap-4 tablet:gap-6">
            {products.map((product) => (
              <div
                key={product.id}
                className="min-w-0 flex-[0_0_calc((100%-1rem)/2)] tablet:flex-[0_0_calc((100%-3rem)/3)] desktop:flex-[0_0_calc((100%-4.5rem)/4)]"
              >
                <ProductCard
                  product={product}
                  liked={likedIds.includes(product.id)}
                  signedIn={signedIn}
                  showLike={showLike}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
