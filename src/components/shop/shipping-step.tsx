"use client";

import { ArrowLeft } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect } from "react";
import { Button } from "@/src/components/ui/button";
import { Link, useRouter } from "@/src/i18n/navigation";
import { useCheckoutState } from "@/src/lib/shop/checkout-state";
import { slotById } from "@/src/lib/shop/delivery";
import type { Address } from "@/src/types";
import { AddressBook } from "./address-book";
import { CheckoutSteps } from "./checkout-steps";
import { useCart } from "./cart-provider";
import { DeliveryPicker } from "./delivery-picker";
import { OrderSummary, totalsOf } from "./order-summary";
import { useCartSummary } from "./use-cart-summary";

/** Step 2: where (address + map pin) and when (day + time window). */
export function ShippingStep({ initialAddresses, defaults }: { initialAddresses: Address[]; defaults: { recipient: string; phone: string } }) {
  const t = useTranslations("shop");
  const router = useRouter();
  const { items, ready } = useCart();
  const { summary } = useCartSummary(items);
  const { state, update } = useCheckoutState();

  // first visit: the default address is already chosen
  useEffect(() => {
    if (state.addressId === null && initialAddresses.length) update({ addressId: (initialAddresses.find((a) => a.isDefault) ?? initialAddresses[0]).id });
  }, [state.addressId, initialAddresses, update]);

  useEffect(() => { router.prefetch("/checkout/payment"); }, [router]);

  if (ready && items.length === 0) {
    return (
      <div className="mx-auto max-w-md py-24 text-center">
        <h2 className="text-2xl font-black">{t("cart.empty")}</h2>
        <Button asChild size="lg" className="mt-8"><Link href="/shop">{t("cart.continueShopping")}</Link></Button>
      </div>
    );
  }

  const slot = state.deliverySlot ? slotById(state.deliverySlot) : undefined;
  const totals = summary ? totalsOf(summary, slot?.fee ?? 0, 0) : null;
  const complete = Boolean(state.addressId && state.deliveryDate && slot);

  return (
    <>
      <CheckoutSteps current={2} />
      <div className="grid items-start gap-8 desktop:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="space-y-6">
          <section>
            <h2 className="mb-4 text-xl font-black">{t("checkout.address")}</h2>
            <AddressBook initial={initialAddresses} defaults={defaults} selectedId={state.addressId} onSelect={(id) => update({ addressId: id })} />
          </section>
          <DeliveryPicker date={state.deliveryDate} slot={state.deliverySlot} baseShipping={summary?.shipping ?? 0} onChange={(d, s) => update({ deliveryDate: d, deliverySlot: s })} />
        </div>

        <OrderSummary summary={summary} totals={totals}>
          {summary && !summary.allAvailable && (
            <p role="alert" className="mt-4 text-sm text-brand-text">{t("cart.fixUnavailable")} <Link href="/cart" className="underline">{t("cart.title")}</Link></p>
          )}
          <Button type="button" size="lg" disabled={!complete || !summary?.allAvailable} onClick={() => router.push("/checkout/payment")} className="mt-6 h-14 w-full rounded-xl text-base">
            {t("checkout.continue")}
            <ArrowLeft className="rtl:rotate-0 ltr:rotate-180" aria-hidden />
          </Button>
          {!complete && <p className="mt-3 text-center text-xs text-muted-foreground">{t("checkout.needDelivery")}</p>}
        </OrderSummary>
      </div>
    </>
  );
}
