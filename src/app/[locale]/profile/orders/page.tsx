import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { OrderCard } from "@/src/components/shop/order-card";
import { Button } from "@/src/components/ui/button";
import { Link, redirect } from "@/src/i18n/navigation";
import { routing } from "@/src/i18n/routing";
import { getSession } from "@/src/lib/session";
import { listOrders } from "@/src/lib/shop/orders";
import type { Locale } from "@/src/types";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "shop" });
  return { title: t("orders.title"), robots: { index: false } };
}

export default async function OrdersPage({ params }: Props) {
  const { locale: raw } = await params;
  if (!hasLocale(routing.locales, raw)) notFound();
  setRequestLocale(raw);
  const locale = raw as Locale;

  const session = await getSession();
  if (!session) return redirect({ href: "/login", locale });
  if (!session.user.profileCompletedAt) return redirect({ href: "/complete-profile", locale });

  const t = await getTranslations("shop");
  const orders = listOrders(session.user.id, locale);

  return (
    <div className="page-container py-10 tablet:pb-24">
      <div className="mx-auto max-w-3xl">
        <Link href="/profile" className="text-sm font-semibold text-brand-text hover:underline">
          {t("orders.backToProfile")}
        </Link>
        <h1 className="mb-8 mt-3 text-3xl font-black">{t("orders.title")}</h1>

        {orders.length === 0 ? (
          <div className="rounded-2xl border border-border bg-card p-10 text-center text-card-foreground">
            <p className="text-muted-foreground">{t("orders.empty")}</p>
            <Button asChild className="mt-6">
              <Link href="/shop">{t("orders.emptyCta")}</Link>
            </Button>
          </div>
        ) : (
          <ul className="space-y-4">
            {orders.map((order) => (
              <li key={order.number}>
                <OrderCard order={order} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}