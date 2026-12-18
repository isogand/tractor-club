import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { redirect } from "@/src/i18n/navigation";
import { routing } from "@/src/i18n/routing";
import { db } from "@/src/lib/db";
import { parseNotifications } from "@/src/lib/profile/validate";
import { getSession } from "@/src/lib/session";
import { ProfileView } from "@/src/components/profile/profile-view";
import { fanLevel, recentPoints } from "@/src/lib/fan/points";
import { countOrders, listOrders } from "@/src/lib/shop/orders";
import type { Locale } from "@/src/types";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "auth" });
  return { title: t("profileLink"), robots: { index: false } };
}

export default async function ProfilePage({ params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const session = await getSession();
  if (!session) return redirect({ href: "/login", locale });
  const user = session.user;
  if (!user.profileCompletedAt)
    return redirect({ href: "/complete-profile", locale });

  const fanNumber = user.fanNumber ?? "";
  const row = db
    .prepare(
      `SELECT COUNT(*) AS count FROM "user" WHERE referredBy = ? AND profileCompletedAt IS NOT NULL`,
    )
    .get(fanNumber) as { count: number };

  const orders = listOrders(user.id, locale as Locale, 3);
  const ordersTotal = countOrders(user.id);

  return (
    <ProfileView
      firstName={user.firstName ?? ""}
      lastName={user.lastName ?? ""}
      fanNumber={fanNumber}
      joinedAt={user.profileCompletedAt}
      invited={row.count}
      notifications={parseNotifications(user.notifyPrefs)}
      orders={orders}
      ordersTotal={ordersTotal}
      fan={{ info: fanLevel(user.id), recent: recentPoints(user.id, 5) }}
    />
  );
}
