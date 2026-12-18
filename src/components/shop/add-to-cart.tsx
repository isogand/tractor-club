"use client";

import { ArrowLeft, Check, Flame, ShoppingBag } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/src/components/ui/button";
import { Link } from "@/src/i18n/navigation";
import { formatNumber } from "@/src/lib/format";
import { MAX_QTY, ONE_SIZE } from "@/src/lib/shop/constants";
import { cn } from "@/src/lib/utils";
import type { Product } from "@/src/types";
import { useCart } from "./cart-provider";
import { QtyStepper } from "./qty-stepper";
import { SizeGuide } from "./size-guide";

/** Size chips (each with how many are left), quantity and the "add to cart" button. */
export function AddToCart({ product }: { product: Product }) {
  const t = useTranslations("shop");
  const locale = useLocale();
  const { add } = useCart();

  const oneSize =
    product.variants.length === 1 && product.variants[0].size === ONE_SIZE;
  const soldOut = product.variants.every((variant) => variant.stock === 0);

  const [size, setSize] = useState<string | null>(
    oneSize && !soldOut ? ONE_SIZE : null,
  );
  const [qty, setQty] = useState(1);
  const [needSize, setNeedSize] = useState(false);
  const [added, setAdded] = useState(false);

  const variant = product.variants.find((item) => item.size === size);
  const max = Math.max(1, Math.min(variant?.stock ?? 1, MAX_QTY));
  const n = (value: number) => formatNumber(value, locale);

  function pick(next: string) {
    const stock =
      product.variants.find((item) => item.size === next)?.stock ?? 1;
    setSize(next);
    setAdded(false);
    setNeedSize(false);
    setQty((current) =>
      Math.min(current, Math.max(1, Math.min(stock, MAX_QTY))),
    );
  }

  function submit() {
    if (!size || !variant) {
      setNeedSize(true);
      return;
    }
    add({ productId: product.id, size, qty });
    setAdded(true);
    toast.success(t("product.added"));
  }

  return (
    <div className="space-y-5">
      {!oneSize && (
        <fieldset>
          <legend className="mb-3 flex w-full items-center justify-between font-bold">
            {t("product.chooseSize")}
            <span className="text-xs font-normal text-muted-foreground">
              {t("product.stockEach")}
            </span>
          </legend>
          <div className="-mt-1 mb-3">
            <SizeGuide current={size} />
          </div>
          <div className="flex flex-wrap gap-2">
            {product.variants.map((item) => {
              const out = item.stock === 0;
              const low = !out && item.stock <= 3;
              return (
                <button
                  key={item.size}
                  type="button"
                  disabled={out}
                  aria-pressed={size === item.size}
                  onClick={() => pick(item.size)}
                  className={cn(
                    "flex min-w-[4.5rem] flex-col items-center rounded-xl border px-3 py-2 transition-colors",
                    size === item.size
                      ? "border-brand bg-brand/10 ring-1 ring-brand"
                      : "border-border hover:border-foreground",
                    out && "cursor-not-allowed opacity-50 hover:border-border",
                  )}
                >
                  <span
                    dir="ltr"
                    className={cn("text-sm font-bold", out && "line-through")}
                  >
                    {item.size}
                  </span>
                  <span
                    className={cn(
                      "text-[11px]",
                      low
                        ? "font-semibold text-brand-text"
                        : "text-muted-foreground",
                    )}
                  >
                    {out
                      ? t("soldOut")
                      : t("product.stockCount", { count: n(item.stock) })}
                  </span>
                </button>
              );
            })}
          </div>
          {needSize && (
            <p role="alert" className="mt-2 text-sm text-brand-text">
              {t("product.selectSizeFirst")}
            </p>
          )}
        </fieldset>
      )}

      {oneSize && !soldOut && (
        <p className="text-sm text-muted-foreground">
          {t("product.stockOne", { count: n(product.variants[0].stock) })}
        </p>
      )}

      {!soldOut && (
        <div className="flex flex-wrap items-center gap-4">
          <span className="font-bold">{t("product.quantity")}</span>
          <QtyStepper value={qty} max={max} onChange={setQty} />
          {variant && variant.stock > 0 && variant.stock <= 3 && (
            <span className="inline-flex items-center gap-1 text-sm font-semibold text-brand-text">
              <Flame className="size-4" aria-hidden />
              {t("product.lowStock", { count: n(variant.stock) })}
            </span>
          )}
        </div>
      )}

      {added ? (
        <div className="space-y-3" role="status">
          <p className="flex items-center gap-2 rounded-xl bg-emerald-500/10 px-4 py-3 text-sm font-bold text-emerald-500">
            <Check className="size-5" aria-hidden />
            {t("product.added")}
          </p>
          <Button asChild size="lg" className="h-14 w-full rounded-xl text-base">
            <Link href="/cart">
              {t("product.goToCart")}
              <ArrowLeft className="ltr:rotate-180" aria-hidden />
            </Link>
          </Button>
          <button
            type="button"
            onClick={() => setAdded(false)}
            className="h-10 w-full rounded-xl text-sm font-bold text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            {t("product.addMore")}
          </button>
        </div>
      ) : (
        <Button
          size="lg"
          onClick={submit}
          disabled={soldOut}
          className="h-14 w-full rounded-xl text-base"
        >
          <ShoppingBag aria-hidden />
          {soldOut ? t("product.soldOutButton") : t("product.addToCart")}
        </Button>
      )}
    </div>
  );
}