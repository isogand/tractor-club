"use client";

import { LockKeyhole } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { ImageWithFallback } from "@/src/components/shared/image-with-fallback";
import { Button } from "@/src/components/ui/button";
import { Link, useRouter } from "@/src/i18n/navigation";
import { asset } from "@/src/lib/asset";
import { formatNumber } from "@/src/lib/format";
import { ONE_SIZE } from "@/src/lib/shop/constants";
import type { Address } from "@/src/types";
import { AddressBook } from "./address-book";
import { useCart } from "./cart-provider";

import { Price } from "./price";
import { useCartSummary } from "./use-cart-summary";
import { CheckoutSteps } from "./checkout-steps";

/**
 * Step 2: choose (or add) the delivery address, check the summary, pay.
 * The button creates the order and sends the customer to the gateway.
 */
export function CheckoutForm({
  initialAddresses,
  defaults,
}: {
  initialAddresses: Address[];
  defaults: { recipient: string; phone: string };
}) {
  const t = useTranslations("shop");
  const locale = useLocale();
  const router = useRouter();
  const { items, ready } = useCart();
  const { summary } = useCartSummary(items);

  const [selectedId, setSelectedId] = useState<number | null>(
    (
      initialAddresses.find((address) => address.isDefault) ??
      initialAddresses[0]
    )?.id ?? null,
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [paying, setPaying] = useState(false);

  async function pay() {
    if (paying) return; // a second click while it is working
    if (!selectedId) {
      setFormError(t("checkout.errors.noAddress"));
      return;
    }
    if (!summary?.allAvailable) return;

    setPaying(true);
    setFormError(null);
    try {
      const response = await fetch(asset("/api/shop/checkout"), {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ items, addressId: selectedId, locale }),
      });
      const json = (await response.json().catch(() => ({}))) as {
        url?: string;
        error?: string;
        item?: string;
      };

      if (response.status === 401) {
        router.replace("/login?next=%2Fcheckout");
        return;
      }
      if (response.status === 409) {
        setFormError(
          json.error === "out_of_stock"
            ? t("checkout.errors.outOfStock", { item: json.item ?? "" })
            : json.error === "invalid_address"
              ? t("checkout.errors.noAddress")
              : t("checkout.errors.invalidItem"),
        );
        setPaying(false);
        return;
      }
      if (response.status === 503) {
        setFormError(t("checkout.errors.unavailable"));
        setPaying(false);
        return;
      }
      if (!response.ok || !json.url) throw new Error("request failed");

      // the button stays disabled until the browser has left the page
      window.location.href = json.url;
    } catch {
      setFormError(t("checkout.errors.paymentFailed"));
      setPaying(false);
    }
  }

  if (ready && items.length === 0) {
    return (
      <div className="mx-auto max-w-md py-24 text-center">
        <h2 className="text-2xl font-black">{t("cart.empty")}</h2>
        <Button asChild size="lg" className="mt-8">
          <Link href="/shop">{t("cart.continueShopping")}</Link>
        </Button>
      </div>
    );
  }

  return (
    <>
      <CheckoutSteps current={2} />

      <div className="grid items-start gap-8 desktop:grid-cols-[minmax(0,1fr)_24rem]">
        <section>
          <h2 className="mb-4 text-xl font-black">{t("checkout.address")}</h2>
          <AddressBook
            initial={initialAddresses}
            defaults={defaults}
            selectedId={selectedId}
            onSelect={setSelectedId}
          />
        </section>

        <aside className="rounded-2xl border border-border bg-card p-6 text-card-foreground desktop:sticky desktop:top-32">
          <h2 className="text-xl font-black">{t("checkout.summary")}</h2>

          {summary ? (
            <>
              <ul className="mt-5 space-y-3">
                {summary.lines.map((line) => (
                  <li
                    key={`${line.productId}-${line.size}`}
                    className="flex gap-3 text-sm"
                  >
                    <div className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-muted">
                      {line.image && (
                        <ImageWithFallback
                          src={line.image}
                          alt=""
                          fill
                          sizes="56px"
                          className="object-cover"
                        />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-1 font-medium">{line.name}</p>
                      <p className="text-muted-foreground">
                        {line.size !== ONE_SIZE && (
                          <span dir="ltr">{line.size} · </span>
                        )}
                        {formatNumber(line.qty, locale)} ×
                      </p>
                    </div>
                    <Price
                      value={line.lineTotal}
                      className="shrink-0 font-semibold"
                    />
                  </li>
                ))}
              </ul>

              <dl className="mt-5 space-y-3 border-t border-border pt-5 text-sm">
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
            </>
          ) : (
            <div
              className="mt-5 h-40 animate-pulse rounded-lg bg-muted"
              aria-hidden
            />
          )}

          {formError && (
            <p
              role="alert"
              className="mt-4 rounded-lg bg-brand/10 p-3 text-sm text-brand-text"
            >
              {formError}
            </p>
          )}
          {summary && !summary.allAvailable && (
            <p role="alert" className="mt-4 text-sm text-brand-text">
              {t("cart.fixUnavailable")}{" "}
              <Link href="/cart" className="underline">
                {t("cart.title")}
              </Link>
            </p>
          )}

          <Button
            type="button"
            size="lg"
            onClick={pay}
            disabled={paying || !summary?.allAvailable || !selectedId}
            aria-busy={paying}
            className="mt-6 h-14 w-full rounded-xl text-base"
          >
            {paying ? (
              <span
                aria-hidden
                className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent"
              />
            ) : (
              <LockKeyhole aria-hidden />
            )}
            {paying ? t("checkout.paying") : t("checkout.pay")}
          </Button>
          {!selectedId && (
            <p className="mt-3 text-center text-xs text-muted-foreground">
              {t("checkout.needAddress")}
            </p>
          )}
          <p className="mt-3 text-center text-xs text-muted-foreground">
            {t("checkout.secure")}
          </p>
        </aside>
      </div>
    </>
  );
}
