import { CheckCircle2, Clock, XCircle } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { CheckPaymentButton } from "@/src/components/shop/check-payment-button";
import { ClearCart } from "@/src/components/shop/clear-cart";
import { OrderDetails } from "@/src/components/shop/order-details";
import { OrderStatusBadge } from "@/src/components/shop/order-status-badge";
import { OrderTimeline } from "@/src/components/shop/order-timeline";
import { Button } from "@/src/components/ui/button";
import { Link, redirect } from "@/src/i18n/navigation";
import { routing } from "@/src/i18n/routing";
import { nextQuery } from "@/src/lib/auth/next";
import { formatDate } from "@/src/lib/format";
import { getSession } from "@/src/lib/session";
import { getOrder } from "@/src/lib/shop/orders";
import type { Locale } from "@/src/types";

type Props = { params: Promise<{ locale: string; number: string }> };

export const metadata: Metadata = { robots: { index: false } };

/** Where the gateway sends the customer back to, and the detail page of an order in the profile. */
export default async function OrderPage({ params }: Props) {
  const { locale: raw, number } = await params;
  if (!hasLocale(routing.locales, raw)) notFound();
  setRequestLocale(raw);
  const locale = raw as Locale;

  const session = await getSession();
  if (!session) {
    return redirect({
      href: `/login${nextQuery(`/shop/orders/${number}`)}`,
      locale,
    });
  }

  const order = getOrder(number, session.user.id, locale);
  if (!order) notFound();

  const t = await getTranslations("shop");

  // right after paying: empty the cart (only for a payment made in the last minutes)
  const justPaid =
    order.status === "paid" &&
    order.paidAt !== null &&
    Date.now() - new Date(order.paidAt).getTime() < 10 * 60_000;

  const banner =
    order.status === "failed"
      ? {
          icon: XCircle,
          tone: "border-red-500/40 bg-red-500/10",
          key: "failed",
        }
      : order.status === "pending"
        ? {
            icon: Clock,
            tone: "border-yellow-500/40 bg-yellow-500/10",
            key: "pending",
          }
        : order.status === "cancelled"
          ? null
          : {
              icon: CheckCircle2,
              tone: "border-emerald-500/40 bg-emerald-500/10",
              key: "paid",
            };

  return (
    <div className="page-container py-10 tablet:pb-24">
      {justPaid && <ClearCart />}

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-black">
            {t("orders.number")}: <bdi dir="ltr">{order.number}</bdi>
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {formatDate(order.createdAt, locale)}
          </p>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>

      {banner && (
        <div
          className={`mb-6 flex gap-4 rounded-2xl border p-5 ${banner.tone}`}
          role="status"
        >
          <banner.icon className="size-8 shrink-0" aria-hidden />
          <div>
            <h2 className="text-lg font-black">
              {t(`orders.banner.${banner.key}Title`)}
            </h2>
            <p className="mt-1 text-sm leading-7">
              {t(`orders.banner.${banner.key}Text`)}
            </p>
            {order.status === "pending" && (
              <CheckPaymentButton number={order.number} />
            )}
            {order.status === "failed" && (
              <Button asChild className="mt-4">
                <Link href="/cart">{t("orders.backToCart")}</Link>
              </Button>
            )}
          </div>
        </div>
      )}

      <div className="mb-8">
        <OrderTimeline status={order.status} />
      </div>

      <OrderDetails order={order} />

      <div className="mt-8">
        <Link
          href="/profile/orders"
          className="text-sm font-semibold text-brand-text hover:underline"
        >
          {t("orders.backToOrders")}
        </Link>
      </div>
    </div>
  );
}
