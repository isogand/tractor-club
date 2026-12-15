import { Flame, Star } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { ImageWithFallback } from "@/src/components/shared/image-with-fallback";
import { Link } from "@/src/i18n/navigation";
import { formatNumber } from "@/src/lib/format";
import { formatToman, ONE_SIZE } from "@/src/lib/shop/constants";
import { cn } from "@/src/lib/utils";
import type { Product } from "@/src/types";
import { LikeButton } from "./like-button";
import { Price } from "./price";

/**
 * Product tile: photo (the second one on hover), discount / sold-out badge, heart, rating,
 * sizes and price. The whole card is a link; the heart sits above it.
 */
export function ProductCard({
  product,
  liked = false,
  signedIn = false,
  showLike = true,
  priority = false,
}: {
  product: Product;
  liked?: boolean;
  signedIn?: boolean;
  showLike?: boolean;
  priority?: boolean;
}) {
  const t = useTranslations("shop");
  const locale = useLocale();

  const stock = product.variants.reduce(
    (sum, variant) => sum + variant.stock,
    0,
  );
  const soldOut = stock === 0;
  const lowStock = stock > 0 && stock <= 5;
  const discount =
    product.oldPrice && product.oldPrice > product.price
      ? Math.round((1 - product.price / product.oldPrice) * 100)
      : 0;
  const sizes = product.variants.filter((variant) => variant.size !== ONE_SIZE);
  const hover = product.images[1];

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-brand/60 hover:shadow-xl">
      <div className="relative aspect-[4/5] overflow-hidden bg-muted">
        <ImageWithFallback
          src={product.images[0]}
          alt=""
          fill
          priority={priority}
          sizes="(min-width: 1200px) 320px, (min-width: 768px) 33vw, 50vw"
          className={cn(
            "object-cover transition-all duration-700 ease-out group-hover:scale-105",
            hover && "group-hover:opacity-0",
            soldOut && "opacity-50 grayscale",
          )}
        />
        {hover && (
          <ImageWithFallback
            src={hover}
            alt=""
            fill
            sizes="(min-width: 1200px) 320px, (min-width: 768px) 33vw, 50vw"
            className={cn(
              "object-cover opacity-0 transition-opacity duration-700 group-hover:opacity-100",
              soldOut && "grayscale",
            )}
          />
        )}
        <div
          aria-hidden
          className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/45 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        />

        {soldOut ? (
          <span className="absolute start-3 top-3 rounded-full bg-neutral-900/85 px-3 py-1 text-xs font-bold text-white">
            {t("soldOut")}
          </span>
        ) : (
          discount > 0 && (
            <span className="absolute start-3 top-3 rounded-full bg-brand px-3 py-1 text-xs font-bold text-brand-foreground shadow">
              {t("discount", { percent: formatNumber(discount, locale) })}
            </span>
          )
        )}

        {showLike && (
          <div className="absolute end-3 top-3 z-10">
            <LikeButton
              productId={product.id}
              initialLiked={liked}
              initialCount={product.likeCount}
              signedIn={signedIn}
            />
          </div>
        )}

        {lowStock && (
          <span className="absolute bottom-3 start-3 inline-flex items-center gap-1 rounded-full bg-black/70 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
            <Flame className="size-3.5 text-orange-400" aria-hidden />
            {t("card.lowStock", { count: formatNumber(stock, locale) })}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
          <span>{t(`categories.${product.category}`)}</span>
          {product.reviewCount > 0 && (
            <span className="inline-flex items-center gap-1 font-semibold text-foreground">
              <Star
                className="size-3.5 fill-yellow-400 text-yellow-400"
                aria-hidden
              />
              <span className="tabular-nums">
                {formatNumber(product.rating, locale)}
              </span>
              <span className="font-normal text-muted-foreground tabular-nums">
                ({formatNumber(product.reviewCount, locale)})
              </span>
            </span>
          )}
        </div>

        <h3 className="line-clamp-2 min-h-12 font-bold leading-6">
          <Link
            href={`/shop/${product.slug}`}
            className="after:absolute after:inset-0"
          >
            {product.name}
          </Link>
        </h3>

        {sizes.length > 0 && (
          <p dir="ltr" className="text-start text-xs text-muted-foreground">
            {sizes.map((variant) => variant.size).join(" · ")}
          </p>
        )}

        <div className="mt-auto flex flex-wrap items-baseline gap-x-2 pt-2">
          <Price value={product.price} className="text-lg font-black" />
          {discount > 0 && product.oldPrice && (
            <span className="text-sm tabular-nums text-muted-foreground line-through">
              {formatToman(product.oldPrice, locale)}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
