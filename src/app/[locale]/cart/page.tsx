import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { CartView } from "@/src/components/shop/cart-view";
import { routing } from "@/src/i18n/routing";
import { getSession } from "@/src/lib/session";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "shop" });
  return { title: t("cart.title"), robots: { index: false } };
}

export default async function CartPage({ params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const t = await getTranslations("shop");
  const session = await getSession();

  return (
    <div className="page-container py-10 tablet:pb-24">
      <h1 className="mb-6 text-3xl font-black">{t("cart.title")}</h1>
      <CartView signedIn={Boolean(session?.user.profileCompletedAt)} />
    </div>
  );
}
