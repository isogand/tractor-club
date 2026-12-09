import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { MatchCenterTabs } from "@/src/components/match/match-center-tabs";
import { MatchList } from "@/src/components/match/match-list";
import { routing } from "@/src/i18n/routing";
import { getResultMatches } from "@/src/lib/api/matches";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "matchCenter" });
  return { title: t("tabs.results") };
}

export default async function ResultsPage({ params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const matches = await getResultMatches();

  return (
    <>
      <MatchCenterTabs />
      <section className="page-container py-8 tablet:pb-24">
        <MatchList matches={matches} />
      </section>
    </>
  );
}
