import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ShippingStep } from "@/src/components/shop/shipping-step";
import { redirect } from "@/src/i18n/navigation";
import { routing } from "@/src/i18n/routing";
import { nextQuery } from "@/src/lib/auth/next";
import { getSession } from "@/src/lib/session";
import { listAddresses } from "@/src/lib/shop/addresses";
import { normalizePhone } from "@/src/lib/shop/validate";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "shop" });
  return { title: t("checkout.shippingTitle"), robots: { index: false } };
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const session = await getSession();
  const here = "/checkout/shipping";
  if (!session) return redirect({ href: `/login${nextQuery(here)}`, locale });
  if (!session.user.profileCompletedAt) return redirect({ href: `/complete-profile${nextQuery(here)}`, locale });

  const user = session.user as typeof session.user & { phoneNumber?: string | null };
  const t = await getTranslations("shop");
  return (
    <div className="page-container py-10 tablet:pb-24">
      <h1 className="mb-6 text-3xl font-black">{t("checkout.shippingTitle")}</h1>
      <ShippingStep
        initialAddresses={listAddresses(user.id)}
        defaults={{ recipient: `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim(), phone: normalizePhone(user.phoneNumber ?? "") }}
      />
    </div>
  );
}
