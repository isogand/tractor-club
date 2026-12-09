import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import { MatchCenterTabs } from "@/src/components/match/match-center-tabs";
import { TablesContent } from "@/src/components/match/tables-content";
import { routing } from "@/src/i18n/routing";
import { getStandingsOverview } from "@/src/lib/api/standings";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "matchCenter" });
  return { title: t("tabs.tables") };
}

export default async function TablesPage({ params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const { leagues, seasons, headToHead } = await getStandingsOverview();

  return (
    <Suspense fallback={<MatchCenterTabs />}>
      <TablesContent
        leagues={leagues}
        seasons={seasons}
        headToHead={headToHead}
      />
    </Suspense>
  );
}
