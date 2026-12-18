import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { redirect } from "@/src/i18n/navigation";
import { routing } from "@/src/i18n/routing";

/** The old single-page checkout address now leads to the first step. */
export default async function CheckoutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  return redirect({ href: "/checkout/shipping", locale });
}
