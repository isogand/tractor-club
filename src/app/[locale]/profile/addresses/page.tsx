import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { AddressBook } from "@/src/components/shop/address-book";
import { Link, redirect } from "@/src/i18n/navigation";
import { routing } from "@/src/i18n/routing";
import { getSession } from "@/src/lib/session";
import { listAddresses } from "@/src/lib/shop/addresses";
import { normalizePhone } from "@/src/lib/shop/validate";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "shop" });
  return { title: t("addresses.title"), robots: { index: false } };
}

/** "My addresses": the same address book as in the checkout, without choosing one. */
export default async function AddressesPage({ params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const session = await getSession();
  if (!session) return redirect({ href: "/login", locale });
  if (!session.user.profileCompletedAt)
    return redirect({ href: "/complete-profile", locale });

  const user = session.user as typeof session.user & {
    phoneNumber?: string | null;
  };
  const t = await getTranslations("shop");

  return (
    <div className="page-container py-10 tablet:pb-24">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/profile"
          className="text-sm font-semibold text-brand-text hover:underline"
        >
          {t("orders.backToProfile")}
        </Link>
        <h1 className="mb-8 mt-3 text-3xl font-black">
          {t("addresses.title")}
        </h1>
        <AddressBook
          initial={listAddresses(user.id)}
          defaults={{
            recipient: `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim(),
            phone: normalizePhone(user.phoneNumber ?? ""),
          }}
        />
      </div>
    </div>
  );
}
