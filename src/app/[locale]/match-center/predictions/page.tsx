import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { MatchCenterTabs } from "@/src/components/match/match-center-tabs";
import { Leaderboard } from "@/src/components/predictions/leaderboard";
import { routing } from "@/src/i18n/routing";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "predictions" });
  return { title: t("title"), description: t("subtitle") };
}

export default async function PredictionsPage({ params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations("predictions");

  return (
    <>
      <MatchCenterTabs />
      <section className="page-container py-8 tablet:pb-24">
        <header className="mb-8 max-w-2xl">
          <h1 className="text-title">{t("title")}</h1>
          <p className="mt-3 leading-8 text-muted-foreground">{t("subtitle")}</p>
        </header>
        <Leaderboard />
      </section>
    </>
  );
}
