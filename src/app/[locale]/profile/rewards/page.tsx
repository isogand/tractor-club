import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { RewardsView } from "@/src/components/fan/rewards-view";
import { redirect } from "@/src/i18n/navigation";
import { routing } from "@/src/i18n/routing";
import { rewardsState } from "@/src/lib/fan/rewards";
import { getSession } from "@/src/lib/session";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "rewards" });
  return { title: t("title"), robots: { index: false } };
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const session = await getSession();
  if (!session) return redirect({ href: "/login?next=%2Fprofile%2Frewards", locale });
  if (!session.user.profileCompletedAt) return redirect({ href: "/complete-profile", locale });

  return (
    <div className="page-container py-10 tablet:pb-24">
      <RewardsView state={rewardsState(session.user.id)} />
    </div>
  );
}
