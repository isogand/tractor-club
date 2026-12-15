import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Price } from "@/src/components/shop/price";
import { routing } from "@/src/i18n/routing";
import { asset } from "@/src/lib/asset";
import { findOrderByAuthority } from "@/src/lib/shop/orders";
import { paymentMode } from "@/src/lib/shop/payment";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ authority?: string }>;
};

export const metadata: Metadata = { robots: { index: false } };

/** A fake payment page for development (no ZARINPAL_MERCHANT_ID). It does not exist in production. */
export default async function MockGatewayPage({ params, searchParams }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  if (paymentMode() !== "mock") notFound();

  const { authority = "" } = await searchParams;
  const order = authority ? findOrderByAuthority(authority) : undefined;
  if (!order) notFound();

  const t = await getTranslations("shop");
  const callback = (status: "OK" | "NOK") =>
    asset(
      `/api/shop/payment/callback?Authority=${encodeURIComponent(authority)}&Status=${status}`,
    );

  return (
    <div className="page-container py-16">
      <div className="mx-auto max-w-md rounded-2xl border-2 border-dashed border-yellow-500 bg-card p-8 text-center text-card-foreground">
        <p className="text-xs font-bold uppercase tracking-widest text-yellow-600">
          DEV ONLY
        </p>
        <h1 className="mt-2 text-2xl font-black">{t("mock.title")}</h1>
        <p className="mt-3 text-sm leading-7 text-muted-foreground">
          {t("mock.text")}
        </p>

        <dl className="mt-6 space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted-foreground">{t("orders.number")}</dt>
            <dd dir="ltr" className="font-bold">
              {order.number}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted-foreground">{t("mock.amount")}</dt>
            <dd>
              <Price value={order.total} className="font-black" />
            </dd>
          </div>
        </dl>

        <div className="mt-8 grid gap-3">
          <a
            href={callback("OK")}
            className="grid h-12 place-items-center rounded-lg bg-emerald-600 font-semibold text-white hover:bg-emerald-700"
          >
            {t("mock.success")}
          </a>
          <a
            href={callback("NOK")}
            className="grid h-12 place-items-center rounded-lg border border-border font-semibold hover:bg-foreground/5"
          >
            {t("mock.fail")}
          </a>
        </div>
      </div>
    </div>
  );
}
