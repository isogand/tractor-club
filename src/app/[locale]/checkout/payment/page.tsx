import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PaymentStep } from "@/src/components/shop/payment-step";
import { redirect } from "@/src/i18n/navigation";
import { routing } from "@/src/i18n/routing";
import { nextQuery } from "@/src/lib/auth/next";
import { getSession } from "@/src/lib/session";
import { listAddresses } from "@/src/lib/shop/addresses";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "shop" });
  return { title: t("checkout.paymentTitle"), robots: { index: false } };
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const session = await getSession();
  const here = "/checkout/payment";
  if (!session) return redirect({ href: `/login${nextQuery(here)}`, locale });
  if (!session.user.profileCompletedAt) return redirect({ href: `/complete-profile${nextQuery(here)}`, locale });

  const t = await getTranslations("shop");
  return (
    <div className="page-container py-10 tablet:pb-24">
      <h1 className="mb-6 text-3xl font-black">{t("checkout.paymentTitle")}</h1>
      <PaymentStep addresses={listAddresses(session.user.id)} />
    </div>
  );
}
