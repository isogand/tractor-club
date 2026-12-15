import { ArrowLeft, Sparkles } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { ImageWithFallback } from "@/src/components/shared/image-with-fallback";
import { Ornament } from "@/src/components/shared/ornament";
import { Button } from "@/src/components/ui/button";
import { Link } from "@/src/i18n/navigation";
import { formatNumber } from "@/src/lib/format";
import { formatToman } from "@/src/lib/shop/constants";
import type { Product } from "@/src/types";
import { Price } from "./price";

/** The big banner on top of the shop: one featured product (the best seller in stock). */
export function ShopHero({ product }: { product: Product }) {
  const t = useTranslations("shop");
  const locale = useLocale();
  const discount =
    product.oldPrice && product.oldPrice > product.price
      ? Math.round((1 - product.price / product.oldPrice) * 100)
      : 0;

  return (
    <section className="page-container pt-6">
      <div className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-br from-[#220000] via-[#660000] to-brand text-white shadow-2xl">
        <Ornament className="absolute -start-10 -top-10 -z-10 size-64 text-white/5" />
        <Ornament className="absolute -bottom-14 end-1/3 -z-10 size-48 rotate-12 text-accent/10" />
        <div
          aria-hidden
          className="absolute -end-24 top-1/2 -z-10 size-[30rem] -translate-y-1/2 rounded-full bg-accent/15 blur-3xl"
        />

        <div className="grid items-center gap-10 p-8 tablet:p-12 desktop:grid-cols-2 desktop:p-16">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-sm font-semibold text-accent backdrop-blur">
              <Sparkles className="size-4" aria-hidden />
              {t("hero.eyebrow")}
            </span>
            <h1 className="mt-5 text-4xl font-black leading-tight tablet:text-5xl">
              {product.name}
            </h1>
            <p className="mt-4 max-w-lg leading-8 text-white/80">
              {product.description}
            </p>

            <div className="mt-6 flex flex-wrap items-baseline gap-3">
              <Price value={product.price} className="text-3xl font-black" />
              {discount > 0 && product.oldPrice && (
                <>
                  <span className="tabular-nums text-white/60 line-through">
                    {formatToman(product.oldPrice, locale)}
                  </span>
                  <span className="rounded-full bg-accent px-3 py-0.5 text-sm font-bold text-accent-foreground">
                    {t("discount", { percent: formatNumber(discount, locale) })}
                  </span>
                </>
              )}
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <Button
                asChild
                variant="accent"
                size="lg"
                className="h-14 rounded-xl px-8 text-base"
              >
                <Link href={`/shop/${product.slug}`}>
                  <ArrowLeft className="ltr:rotate-180" aria-hidden />
                  {t("hero.cta")}
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="h-14 rounded-xl border-white/50 px-8 text-base text-white hover:bg-white/10"
              >
                <a href="#all-products">{t("hero.all")}</a>
              </Button>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-sm">
            <div className="relative aspect-[4/5] rotate-3 overflow-hidden rounded-3xl border-4 border-white/20 bg-black/30 shadow-2xl">
              <ImageWithFallback
                src={product.images[0]}
                alt={product.name}
                fill
                priority
                sizes="400px"
                className="object-cover"
              />
            </div>
            {discount > 0 && (
              <span className="absolute -start-3 -top-3 grid size-20 -rotate-12 place-items-center rounded-full bg-accent text-center text-lg font-black leading-tight text-accent-foreground shadow-xl">
                {formatNumber(discount, locale)}٪
                <br />
                <span className="text-xs font-bold">{t("hero.off")}</span>
              </span>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
