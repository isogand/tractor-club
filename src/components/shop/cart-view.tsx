"use client";

import { LogIn, ShoppingBag, Trash2, Truck } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { ImageWithFallback } from "@/src/components/shared/image-with-fallback";
import { Button } from "@/src/components/ui/button";
import { Link } from "@/src/i18n/navigation";
import { nextQuery } from "@/src/lib/auth/next";
import { formatNumber } from "@/src/lib/format";
import {
  FREE_SHIPPING_FROM,
  MAX_QTY,
  ONE_SIZE,
} from "@/src/lib/shop/constants";
import { cn } from "@/src/lib/utils";
import { useCart } from "./cart-provider";
import { Price } from "./price";
import { QtyStepper } from "./qty-stepper";
import { useCartSummary } from "./use-cart-summary";
import { CheckoutSteps } from "./checkout-steps";

function Empty() {
  const t = useTranslations("shop");
  return (
    <div className="mx-auto max-w-md py-24 text-center">
      <ShoppingBag
        className="mx-auto size-16 text-muted-foreground"
        strokeWidth={1.25}
        aria-hidden
      />
      <h2 className="mt-6 text-2xl font-black">{t("cart.empty")}</h2>
      <p className="mt-2 text-muted-foreground">{t("cart.emptyHint")}</p>
      <Button asChild size="lg" className="mt-8">
        <Link href="/shop">{t("cart.continueShopping")}</Link>
      </Button>
    </div>
  );
}

/**
 * The cart page (step 1): lines with quantity and remove, a free-shipping bar and the price summary.
 * Guests can fill the cart, but the button asks them to log in right here, not at the end.
 */
export function CartView({ signedIn }: { signedIn: boolean }) {
  const t = useTranslations("shop");
  const locale = useLocale();
  const { items, ready, setQty, remove } = useCart();
  const { summary, loading, error } = useCartSummary(items);

  if (!ready)
    return (
      <div className="h-96 animate-pulse rounded-2xl bg-muted" aria-hidden />
    );
  if (items.length === 0) return <Empty />;

  const lines = summary?.lines ?? [];
  const toFree =
    summary && summary.shipping > 0 ? FREE_SHIPPING_FROM - summary.subtotal : 0;
  const progress = summary
    ? Math.min(100, (summary.subtotal / FREE_SHIPPING_FROM) * 100)
    : 0;

  return (
    <>
      <CheckoutSteps current={1} />

      <div className="grid items-start gap-8 desktop:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="space-y-4">
          {summary && (
            <div className="rounded-2xl border border-border bg-card p-4 text-card-foreground">
              <p className="flex items-center gap-2 text-sm font-semibold">
                <Truck className="size-5 text-brand-text" aria-hidden />
                {toFree > 0
                  ? t("cart.freeShippingLeft", {
                      amount: formatNumber(toFree, locale),
                    })
                  : t("cart.freeShippingDone")}
              </p>
              <div
                className="mt-3 h-2 overflow-hidden rounded-full bg-muted"
                aria-hidden
              >
                <div
                  className="h-full rounded-full bg-gradient-to-l from-brand to-yellow-400 transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          <ul
            className={cn(
              "space-y-4 transition-opacity",
              loading && "opacity-60",
            )}
          >
            {summary === null && !error && (
              <li
                className="h-40 animate-pulse rounded-2xl bg-muted"
                aria-hidden
              />
            )}
            {error && (
              <li
                role="alert"
                className="rounded-2xl border border-border p-6 text-muted-foreground"
              >
                {t("cart.error")}
              </li>
            )}

            {lines.map((line) => (
              <li
                key={`${line.productId}-${line.size}`}
                className="flex gap-4 rounded-2xl border border-border bg-card p-4 text-card-foreground shadow-sm"
              >
                <div className="relative size-24 shrink-0 overflow-hidden rounded-xl bg-muted tablet:size-28">
                  {line.image && (
                    <ImageWithFallback
                      src={line.image}
                      alt=""
                      fill
                      sizes="112px"
                      className="object-cover"
                    />
                  )}
                </div>

                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      {line.slug ? (
                        <Link
                          href={`/shop/${line.slug}`}
                          className="line-clamp-2 font-bold hover:underline"
                        >
                          {line.name}
                        </Link>
                      ) : (
                        <p className="font-bold text-muted-foreground">
                          {t("cart.unavailable")}
                        </p>
                      )}
                      {line.size !== ONE_SIZE && (
                        <p
                          dir="ltr"
                          className="mt-1 text-start text-sm text-muted-foreground"
                        >
                          {t("product.size")}: {line.size}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => remove(line.productId, line.size)}
                      aria-label={t("cart.remove")}
                      className="grid size-9 shrink-0 place-items-center rounded-full text-muted-foreground hover:bg-foreground/10 hover:text-brand-text"
                    >
                      <Trash2 className="size-4" aria-hidden />
                    </button>
                  </div>

                  {!line.available && line.slug && (
                    <p role="alert" className="mt-2 text-sm text-brand-text">
                      {line.stock > 0
                        ? t("cart.notEnough", {
                            count: formatNumber(line.stock, locale),
                          })
                        : t("cart.unavailable")}
                      {line.stock > 0 && (
                        <button
                          type="button"
                          onClick={() =>
                            setQty(line.productId, line.size, line.stock)
                          }
                          className="ms-2 underline"
                        >
                          {t("cart.adjust")}
                        </button>
                      )}
                    </p>
                  )}

                  <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-3">
                    <QtyStepper
                      value={line.qty}
                      max={Math.max(
                        1,
                        Math.min(line.stock || MAX_QTY, MAX_QTY),
                      )}
                      onChange={(qty) => setQty(line.productId, line.size, qty)}
                    />
                    {line.slug && (
                      <Price
                        value={line.price * line.qty}
                        className="text-lg font-black"
                      />
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <aside className="rounded-2xl border border-border bg-card p-6 text-card-foreground shadow-sm desktop:sticky desktop:top-32">
          <h2 className="text-xl font-black">{t("cart.summary")}</h2>
          {summary && (
            <>
              <dl className="mt-5 space-y-3 text-sm">
                <div className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">
                    {t("cart.subtotal")}
                  </dt>
                  <dd>
                    <Price value={summary.subtotal} />
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">
                    {t("cart.shipping")}
                  </dt>
                  <dd>
                    {summary.shipping === 0 ? (
                      <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                        {t("cart.free")}
                      </span>
                    ) : (
                      <Price value={summary.shipping} />
                    )}
                  </dd>
                </div>
                <div className="flex justify-between gap-3 border-t border-border pt-4 text-base">
                  <dt className="font-bold">{t("cart.total")}</dt>
                  <dd>
                    <Price
                      value={summary.total}
                      className="text-xl font-black"
                    />
                  </dd>
                </div>
              </dl>

              {!summary.allAvailable ? (
                <>
                  <Button
                    size="lg"
                    disabled
                    className="mt-6 h-14 w-full rounded-xl text-base"
                  >
                    {t("cart.checkout")}
                  </Button>
                  <p role="alert" className="mt-3 text-sm text-brand-text">
                    {t("cart.fixUnavailable")}
                  </p>
                </>
              ) : signedIn ? (
                <Button
                  asChild
                  size="lg"
                  className="mt-6 h-14 w-full rounded-xl text-base"
                >
                  <Link href="/checkout">{t("cart.checkout")}</Link>
                </Button>
              ) : (
                <>
                  <Button
                    asChild
                    size="lg"
                    className="mt-6 h-14 w-full rounded-xl text-base"
                  >
                    <Link href={`/login${nextQuery("/checkout")}`}>
                      <LogIn aria-hidden />
                      {t("cart.loginToContinue")}
                    </Link>
                  </Button>
                  <p className="mt-3 text-center text-xs text-muted-foreground">
                    {t("cart.loginHint")}
                  </p>
                </>
              )}
            </>
          )}
        </aside>
      </div>
    </>
  );
}
