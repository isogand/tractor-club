import { useLocale, useTranslations } from "next-intl";
import { ImageWithFallback } from "@/src/components/shared/image-with-fallback";
import { formatDate, formatNumber } from "@/src/lib/format";
import { ONE_SIZE } from "@/src/lib/shop/constants";
import type { Order } from "@/src/types";
import { Price } from "./price";

/** Items, address, payment and totals of one order. */
export function OrderDetails({ order }: { order: Order }) {
  const t = useTranslations("shop");
  const locale = useLocale();

  return (
    <div className="grid items-start gap-6 desktop:grid-cols-[minmax(0,1fr)_22rem]">
      <section className="rounded-2xl border border-border bg-card p-6 text-card-foreground">
        <h2 className="text-xl font-black">{t("orders.items")}</h2>
        <ul className="mt-5 divide-y divide-border">
          {order.items.map((item, index) => (
            <li
              key={`${item.productId}-${item.size}-${index}`}
              className="flex gap-4 py-4 first:pt-0 last:pb-0"
            >
              <div className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-muted">
                <ImageWithFallback
                  src={item.image}
                  alt=""
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="line-clamp-2 font-bold">{item.name}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {item.size !== ONE_SIZE && (
                    <span dir="ltr">
                      {t("product.size")}: {item.size} ·{" "}
                    </span>
                  )}
                  {t("orders.qty")}: {formatNumber(item.qty, locale)}
                </p>
              </div>
              <Price
                value={item.price * item.qty}
                className="shrink-0 font-semibold"
              />
            </li>
          ))}
        </ul>
      </section>

      <div className="space-y-6">
        <section className="rounded-2xl border border-border bg-card p-6 text-card-foreground">
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-muted-foreground">{t("cart.subtotal")}</dt>
              <dd>
                <Price value={order.subtotal} />
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted-foreground">{t("cart.shipping")}</dt>
              <dd>
                {order.shipping === 0 ? (
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                    {t("cart.free")}
                  </span>
                ) : (
                  <Price value={order.shipping} />
                )}
              </dd>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between gap-3 text-emerald-600 dark:text-emerald-400">
                <dt>{t("order.discount")}{order.discountCode ? ` (${order.discountCode})` : ""}</dt>
                <dd className="flex gap-1"><span>−</span><Price value={order.discount} /></dd>
              </div>
            )}
            {order.deliveryDate && order.deliverySlot && (
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">{t("order.deliveryTime")}</dt>
                <dd className="text-end">
                  {formatDate(new Date(`${order.deliveryDate}T12:00:00+03:30`), locale, { weekday: "long", day: "numeric", month: "long" })}
                  <br />
                  <span className="text-xs text-muted-foreground">{t(`delivery.slot.${order.deliverySlot}`)}</span>
                </dd>
              </div>
            )}
            {order.paymentMethod && (
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">{t("order.payMethod")}</dt>
                <dd>{t(`order.${order.paymentMethod}`)}</dd>
              </div>
            )}
            <div className="flex justify-between gap-3 border-t border-border pt-4 text-base">
              <dt className="font-bold">{t("cart.total")}</dt>
              <dd>
                <Price value={order.total} className="text-xl font-black" />
              </dd>
            </div>
          </dl>
        </section>

        <section className="rounded-2xl border border-border bg-card p-6 text-card-foreground">
          <h2 className="text-lg font-black">{t("orders.address")}</h2>
          <address className="mt-3 space-y-1 text-sm not-italic leading-7">
            <p className="font-semibold">{order.recipient}</p>
            <p dir="ltr" className="text-start text-muted-foreground">
              {order.phone}
            </p>
            <p>
              {order.province}، {order.city}
            </p>
            <p>{order.address}</p>
            <p className="text-muted-foreground">
              {t("checkout.postalCode")}:{" "}
              <bdi dir="ltr">{order.postalCode}</bdi>
            </p>
          </address>
        </section>

        {(order.refId || order.trackingCode) && (
          <section className="rounded-2xl border border-border bg-card p-6 text-card-foreground">
            <dl className="space-y-3 text-sm">
              {order.refId && (
                <div className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">{t("orders.refId")}</dt>
                  <dd dir="ltr" className="font-semibold">
                    {order.refId}
                  </dd>
                </div>
              )}
              {order.paidAt && (
                <div className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">
                    {t("orders.paidAt")}
                  </dt>
                  <dd>{formatDate(order.paidAt, locale)}</dd>
                </div>
              )}
              {order.trackingCode && (
                <div className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">
                    {t("orders.tracking")}
                  </dt>
                  <dd dir="ltr" className="font-semibold">
                    {order.trackingCode}
                  </dd>
                </div>
              )}
            </dl>
          </section>
        )}
      </div>
    </div>
  );
}
