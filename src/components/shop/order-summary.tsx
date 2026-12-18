"use client";

import { useLocale, useTranslations } from "next-intl";
import { formatNumber } from "@/src/lib/format";
import type { CartSummary } from "@/src/types";
import { Price } from "./price";

export interface Totals {
  subtotal: number;
  shipping: number;
  discount: number;
  total: number;
  /** what the person saves compared with the old prices + the discount code */
  saved: number;
}

export function totalsOf(summary: CartSummary, slotFee: number, discount: number): Totals {
  const shipping = summary.shipping + slotFee;
  return { subtotal: summary.subtotal, shipping, discount, total: summary.subtotal - discount + shipping, saved: discount };
}

/** The box on the right of the checkout steps: items count, shipping, discount, amount to pay. */
export function OrderSummary({ summary, totals, children }: { summary: CartSummary | null; totals: Totals | null; children?: React.ReactNode }) {
  const t = useTranslations("shop");
  const locale = useLocale();
  const count = summary?.lines.reduce((n, l) => n + l.qty, 0) ?? 0;

  return (
    <aside className="rounded-2xl border border-border bg-card p-6 text-card-foreground desktop:sticky desktop:top-32">
      {summary && totals ? (
        <dl className="space-y-3.5 text-sm">
          <div className="flex justify-between gap-3">
            <dt className="text-muted-foreground">{t("checkout.itemsPrice", { count: formatNumber(count, locale) })}</dt>
            <dd><Price value={totals.subtotal} /></dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-muted-foreground">{t("cart.shipping")}</dt>
            <dd>{totals.shipping === 0 ? <span className="font-semibold text-emerald-500">{t("cart.free")}</span> : <Price value={totals.shipping} />}</dd>
          </div>
          {totals.discount > 0 && (
            <div className="flex justify-between gap-3 text-emerald-500">
              <dt>{t("checkout.discountCode")}</dt>
              <dd className="flex gap-1"><span>−</span><Price value={totals.discount} /></dd>
            </div>
          )}
          <div className="flex items-end justify-between gap-3 border-t border-border pt-4">
            <dt className="font-bold">{t("checkout.payable")}</dt>
            <dd><Price value={totals.total} className="text-xl font-black" /></dd>
          </div>
          {totals.saved > 0 && (
            <p className="rounded-lg bg-emerald-500/10 px-3 py-2 text-xs font-bold text-emerald-500">
              {t("checkout.youSave")} <Price value={totals.saved} />
            </p>
          )}
        </dl>
      ) : (
        <div className="h-36 animate-pulse rounded-lg bg-muted" aria-hidden />
      )}
      {children}
    </aside>
  );
}
