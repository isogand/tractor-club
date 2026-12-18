"use client";

import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useRef, useState } from "react";
import { ImageWithFallback } from "@/src/components/shared/image-with-fallback";
import { useHydrated } from "@/src/hooks/use-hydrated";
import { Link } from "@/src/i18n/navigation";
import { formatNumber } from "@/src/lib/format";
import { ONE_SIZE } from "@/src/lib/shop/constants";
import { cn } from "@/src/lib/utils";
import { useCart } from "./cart-provider";
import { Price } from "./price";
import { useCartSummary } from "./use-cart-summary";

/**
 * Cart icon with the number of pieces. Hover (mouse) or tap shows "Your cart": the items with
 * + / − / delete, the total and a button straight to checkout - no need to open the cart page.
 */
export function CartButton() {
  const t = useTranslations("shop");
  const locale = useLocale();
  const { count, ready, items, setQty, remove } = useCart();
  const [open, setOpen] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hydrated = useHydrated();
  const shown = hydrated && ready && count > 0;
  const { summary } = useCartSummary(open ? items : []);

  const hover = (on: boolean) => (event: React.PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    if (closeTimer.current) clearTimeout(closeTimer.current);
    if (on) setOpen(true);
    else closeTimer.current = setTimeout(() => setOpen(false), 150);
  };

  return (
    <div className="relative" onPointerEnter={hover(true)} onPointerLeave={hover(false)} onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
      <button
        type="button"
        aria-label={shown ? t("cart.countLabel", { count }) : t("cart.cartLabel")}
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => setOpen((v) => !v)}
        className="relative grid size-11 place-items-center rounded-full hover:bg-white/10"
      >
        <ShoppingBag className="size-5" aria-hidden />
        {shown && (
          <span aria-hidden className="absolute inset-e-0.5 top-0.5 grid min-w-5 place-items-center rounded-full bg-accent px-1 text-[11px] font-bold leading-5 text-accent-foreground">
            {formatNumber(count, locale)}
          </span>
        )}
      </button>

      {open && (
        <>
          <button type="button" tabIndex={-1} aria-hidden className="fixed inset-0 z-40 cursor-default tablet:hidden" onClick={() => setOpen(false)} />
          <div role="dialog" aria-label={t("cart.summary")} className="absolute end-0 top-full z-50 w-[min(24rem,calc(100vw-1.5rem))] pt-2">
            <div className="overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-2xl">
              <div className="flex items-baseline justify-between px-4 pt-4">
                <p className="font-black">{t("cart.summary")}</p>
                <p className="text-xs text-muted-foreground">{t("cart.pieces", { count: formatNumber(count, locale) })}</p>
              </div>

              {items.length === 0 ? (
                <div className="px-4 py-10 text-center">
                  <p className="text-sm font-bold">{t("cart.empty")}</p>
                  <Link href="/shop" onClick={() => setOpen(false)} className="mt-3 inline-block text-sm font-bold text-brand-text hover:underline">{t("cart.continueShopping")}</Link>
                </div>
              ) : (
                <>
                  <ul className="max-h-72 divide-y divide-border overflow-y-auto px-4">
                    {items.map((item) => {
                      const line = summary?.lines.find((l) => l.productId === item.productId && l.size === item.size);
                      return (
                        <li key={`${item.productId}-${item.size}`} className="flex gap-3 py-3">
                          <Link href={line ? `/shop/${line.slug}` : "/shop"} onClick={() => setOpen(false)} className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-muted">
                            {line && <ImageWithFallback src={line.image} alt="" fill sizes="64px" className="object-cover" />}
                          </Link>
                          <div className="min-w-0 flex-1">
                            <p className="line-clamp-2 text-xs font-bold leading-5">{line?.name ?? "…"}</p>
                            {item.size !== ONE_SIZE && <p className="text-[11px] text-muted-foreground">{item.size}</p>}
                            <div className="mt-1.5 flex items-center justify-between">
                              <div className="flex items-center rounded-lg border border-border">
                                <button type="button" aria-label={t("cart.adjust")} disabled={item.qty >= (line?.stock ?? 99)} onClick={() => setQty(item.productId, item.size, item.qty + 1)} className="grid size-7 place-items-center disabled:opacity-30"><Plus className="size-3.5" /></button>
                                <span className="w-6 text-center text-xs font-bold">{formatNumber(item.qty, locale)}</span>
                                {item.qty > 1 ? (
                                  <button type="button" aria-label={t("cart.adjust")} onClick={() => setQty(item.productId, item.size, item.qty - 1)} className="grid size-7 place-items-center"><Minus className="size-3.5" /></button>
                                ) : (
                                  <button type="button" aria-label={t("cart.remove")} onClick={() => remove(item.productId, item.size)} className="grid size-7 place-items-center text-brand-text"><Trash2 className="size-3.5" /></button>
                                )}
                              </div>
                              {line && <Price value={line.lineTotal} className={cn("text-xs font-bold")} />}
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                  <div className="space-y-3 border-t border-border p-4">
                    <div className="flex items-center justify-between text-sm"><span className="text-muted-foreground">{t("cart.subtotal")}</span>{summary ? <Price value={summary.subtotal} className="font-black" /> : <span className="h-5 w-20 animate-pulse rounded bg-muted" />}</div>
                    <Link href="/checkout" onClick={() => setOpen(false)} className="grid h-12 place-items-center rounded-xl bg-brand text-sm font-bold text-brand-foreground hover:bg-brand/90">{t("cart.checkout")}</Link>
                    <Link href="/cart" onClick={() => setOpen(false)} className="block text-center text-xs font-bold text-muted-foreground hover:text-foreground">{t("cart.viewCart")}</Link>
                  </div>
                </>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
