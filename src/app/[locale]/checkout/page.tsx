import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { CheckoutForm } from "@/src/components/shop/checkout-form";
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
  return { title: t("checkout.title"), robots: { index: false } };
}

/**
 * Only for signed-in fans with a finished profile: a guest is sent to the login and comes back here
 * afterwards (?next=/checkout). The cart stays in the browser meanwhile.
 */
export default async function CheckoutPage({ params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const session = await getSession();
  if (!session) return redirect({ href: `/login${nextQuery("/checkout")}`, locale });
  if (!session.user.profileCompletedAt) {
    return redirect({ href: `/complete-profile${nextQuery("/checkout")}`, locale });
  }

  const user = session.user as typeof session.user & { phoneNumber?: string | null };
  const t = await getTranslations("shop");

  return (
    <div className="page-container py-10 tablet:pb-24">
      <h1 className="mb-6 text-3xl font-black">{t("checkout.title")}</h1>
      <CheckoutForm
        initialAddresses={listAddresses(user.id)}
        defaults={{
          recipient: `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim(),
          phone: normalizePhone(user.phoneNumber ?? ""),
        }}
      />
    </div>
  );
}