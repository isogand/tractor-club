"use client";

import { useMutation } from "@tanstack/react-query";
import { Banknote, CreditCard, Loader2, LockKeyhole, MapPin, Ticket, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { Button } from "@/src/components/ui/button";
import { Link, useRouter } from "@/src/i18n/navigation";
import { asset } from "@/src/lib/asset";
import { formatDate } from "@/src/lib/format";
import { useCheckoutState } from "@/src/lib/shop/checkout-state";
import { slotById, type PaymentMethod } from "@/src/lib/shop/delivery";
import { cn } from "@/src/lib/utils";
import type { Address } from "@/src/types";
import { CheckoutSteps } from "./checkout-steps";
import { useCart } from "./cart-provider";
import { OrderSummary, totalsOf } from "./order-summary";
import { useCartSummary } from "./use-cart-summary";

type Discount = { ok: true; code: string; discount: number } | { ok: false; reason: string; min?: number };

/** Step 3: payment method, discount code, last look at everything, pay. */
export function PaymentStep({ addresses }: { addresses: Address[] }) {
  const t = useTranslations("shop");
  const locale = useLocale();
  const router = useRouter();
  const { items, ready } = useCart();
  const { summary } = useCartSummary(items);
  const { state, update, reset } = useCheckoutState();
  const [code, setCode] = useState(state.discountCode ?? "");
  const [discount, setDiscount] = useState<Discount | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const address = addresses.find((a) => a.id === state.addressId);
  const slot = state.deliverySlot ? slotById(state.deliverySlot) : undefined;
  const incomplete = ready && (!address || !state.deliveryDate || !slot);

  // the earlier steps were skipped (or the tab was reopened): go back to them
  useEffect(() => { if (incomplete && items.length > 0) router.replace("/checkout/shipping"); }, [incomplete, items.length, router]);

  const applyDiscount = useMutation({
    mutationFn: async (value: string) => {
      const r = await fetch(asset("/api/shop/discount"), { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ code: value, items }) });
      return (await r.json()) as Discount;
    },
    onSuccess: (r, value) => { setDiscount(r); update({ discountCode: r.ok ? r.code : null }); if (!r.ok) setCode(value); },
  });

  // an applied code is checked again whenever the cart changes
  const cartKey = JSON.stringify(items);
  useEffect(() => { if (state.discountCode && items.length) applyDiscount.mutate(state.discountCode); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [cartKey]);

  const pay = useMutation({
    mutationFn: async () => {
      const r = await fetch(asset("/api/shop/checkout"), {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ items, addressId: state.addressId, locale, deliveryDate: state.deliveryDate, deliverySlot: state.deliverySlot, paymentMethod: state.paymentMethod, discountCode: discount?.ok ? discount.code : null }),
      });
      const json = (await r.json().catch(() => ({}))) as { url?: string; error?: string; item?: string };
      return { status: r.status, json };
    },
    onSuccess: ({ status, json }) => {
      if (status === 401) return router.replace("/login?next=%2Fcheckout%2Fpayment");
      if (status === 409 || status === 503 || !json.url) {
        const e = json.error;
        setFormError(
          e === "out_of_stock" ? t("checkout.errors.outOfStock", { item: json.item ?? "" })
            : e === "invalid_address" ? t("checkout.errors.noAddress")
            : e === "invalid_delivery" ? t("checkout.errors.invalidDelivery")
            : e === "invalid_discount" ? t("checkout.discountReasons.invalid")
            : status === 503 ? t("checkout.errors.unavailable")
            : status === 409 ? t("checkout.errors.invalidItem") : t("checkout.errors.paymentFailed"),
        );
        return;
      }
      reset();
      // a full load: the gateway is another site, and the order page is read fresh
      window.location.href = asset(json.url);
    },
    onError: () => setFormError(t("checkout.errors.paymentFailed")),
  });

  if (ready && items.length === 0) {
    return (
      <div className="mx-auto max-w-md py-24 text-center">
        <h2 className="text-2xl font-black">{t("cart.empty")}</h2>
        <Button asChild size="lg" className="mt-8"><Link href="/shop">{t("cart.continueShopping")}</Link></Button>
      </div>
    );
  }

  const applied = discount?.ok ? discount.discount : 0;
  const totals = summary ? totalsOf(summary, slot?.fee ?? 0, applied) : null;
  const busy = pay.isPending || pay.isSuccess;

  const methods: { id: PaymentMethod; icon: typeof CreditCard }[] = [{ id: "online", icon: CreditCard }, { id: "cod", icon: Banknote }];
  const reason = discount && !discount.ok ? t(`checkout.discountReasons.${discount.reason}`) : null;

  return (
    <>
      <CheckoutSteps current={3} />
      <div className="grid items-start gap-8 desktop:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="space-y-6">
          <section className="rounded-2xl border border-border bg-card p-5 text-card-foreground tablet:p-6">
            <h2 className="text-lg font-black">{t("checkout.method")}</h2>
            <div role="radiogroup" aria-label={t("checkout.method")} className="mt-4 grid gap-3 tablet:grid-cols-2">
              {methods.map(({ id, icon: Icon }) => {
                const on = state.paymentMethod === id;
                return (
                  <button key={id} type="button" role="radio" aria-checked={on} onClick={() => update({ paymentMethod: id })}
                    className={cn("flex items-start gap-3 rounded-xl border-2 p-4 text-start transition-colors", on ? "border-brand bg-brand/10" : "border-border hover:border-foreground/30")}>
                    <span className={cn("mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border-2", on ? "border-brand" : "border-muted-foreground/50")}>{on && <span className="size-2.5 rounded-full bg-brand" />}</span>
                    <span className="min-w-0 flex-1"><span className="flex items-center gap-2 text-sm font-black"><Icon className="size-4" aria-hidden />{t(`checkout.methods.${id}.title`)}</span><span className="mt-1 block text-xs leading-6 text-muted-foreground">{t(`checkout.methods.${id}.text`)}</span></span>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="rounded-2xl border border-border bg-card p-5 text-card-foreground tablet:p-6">
            <h2 className="flex items-center gap-2 text-lg font-black"><Ticket className="size-5" aria-hidden />{t("checkout.discountCode")}</h2>
            {discount?.ok ? (
              <p className="mt-4 flex items-center justify-between rounded-xl bg-emerald-500/10 px-4 py-3 text-sm font-bold text-emerald-500">
                <span dir="ltr">{discount.code}</span>
                <button type="button" aria-label={t("checkout.removeDiscount")} onClick={() => { setDiscount(null); setCode(""); update({ discountCode: null }); }} className="grid size-7 place-items-center rounded-full hover:bg-emerald-500/20"><X className="size-4" /></button>
              </p>
            ) : (
              <form className="mt-4 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (code.trim()) applyDiscount.mutate(code); }}>
                <input value={code} onChange={(e) => setCode(e.target.value)} dir="ltr" autoCapitalize="characters" placeholder={t("checkout.discountPlaceholder")} aria-label={t("checkout.discountCode")} aria-invalid={Boolean(reason)} className="h-11 min-w-0 flex-1 rounded-xl border border-border bg-background px-3 text-sm uppercase outline-none focus:border-brand/60 aria-[invalid=true]:border-brand" />
                <button type="submit" disabled={!code.trim() || applyDiscount.isPending} className="inline-flex h-11 items-center gap-2 rounded-xl border border-foreground/30 px-5 text-sm font-bold hover:bg-muted disabled:opacity-50">
                  {applyDiscount.isPending && <Loader2 className="size-4 animate-spin" aria-hidden />}{t("checkout.apply")}
                </button>
              </form>
            )}
            {reason && <p role="alert" className="mt-2 text-xs text-brand-text">{reason}{discount && !discount.ok && discount.min ? ` (${new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en-GB").format(discount.min)})` : ""}</p>}
          </section>

          {address && state.deliveryDate && slot && (
            <section className="rounded-2xl border border-border bg-card p-5 text-card-foreground tablet:p-6">
              <div className="flex items-start justify-between gap-3">
                <h2 className="text-lg font-black">{t("checkout.orderSummary")}</h2>
                <Link href="/checkout/shipping" className="text-sm font-bold text-brand-text hover:underline">{t("checkout.change")}</Link>
              </div>
              <p className="mt-3 flex gap-2 text-sm leading-7"><MapPin className="mt-1.5 size-4 shrink-0 text-muted-foreground" aria-hidden /><span>{address.province}، {address.city}، {address.address}<br /><span className="text-muted-foreground">{address.recipient} · <bdi dir="ltr">{address.phone}</bdi></span></span></p>
              <p className="mt-2 text-sm text-muted-foreground">{t("checkout.deliveryOn", { date: formatDate(new Date(`${state.deliveryDate}T12:00:00+03:30`), locale, { weekday: "long", day: "numeric", month: "long" }), slot: t(`delivery.slot.${slot.id}`) })}</p>
            </section>
          )}
        </div>

        <OrderSummary summary={summary} totals={totals}>
          {formError && <p role="alert" className="mt-4 rounded-lg bg-brand/10 p-3 text-sm text-brand-text">{formError}</p>}
          {summary && !summary.allAvailable && <p role="alert" className="mt-4 text-sm text-brand-text">{t("cart.fixUnavailable")} <Link href="/cart" className="underline">{t("cart.title")}</Link></p>}
          <Button type="button" size="lg" loading={busy} disabled={busy || !summary?.allAvailable || incomplete} onClick={() => { setFormError(null); pay.mutate(); }} className="mt-6 h-14 w-full rounded-xl text-base">
            {!busy && <LockKeyhole aria-hidden />}
            {busy ? t("checkout.paying") : state.paymentMethod === "cod" ? t("checkout.placeOrder") : t("checkout.pay")}
          </Button>
          <p className="mt-3 text-center text-xs text-muted-foreground">{t("checkout.secure")}</p>
        </OrderSummary>
      </div>
    </>
  );
}
