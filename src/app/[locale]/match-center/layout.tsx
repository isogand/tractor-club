import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import type { ReactNode } from "react";
import { NextMatchHero } from "@/src/components/match/next-match-hero";
import { routing } from "@/src/i18n/routing";
import { getNextMatch } from "@/src/lib/api/matches";

/**
 * Shared by /match-center/upcoming, /results and /tables: stadium hero + countdown.
 * Each page renders its own <MatchCenterTabs /> (the tables page adds the pickers to it).
 */
export default async function MatchCenterLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const nextMatch = await getNextMatch();

  return (
    <>
      <NextMatchHero match={nextMatch} />
      {children}
    </>
  );
}
