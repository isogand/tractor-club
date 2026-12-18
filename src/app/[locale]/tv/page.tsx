import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { TvHero } from "@/src/components/tv/tv-hero";
import { TvProgramRow } from "@/src/components/tv/tv-program-row";
import { TvSponsors } from "@/src/components/tv/tv-sponsors";
import { routing } from "@/src/i18n/routing";
import { getResultMatches, getUpcomingMatches } from "@/src/lib/api/matches";
import { getSession } from "@/src/lib/session";
import { getSponsors } from "@/src/lib/api/home";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "tv" });
  return { title: t("title") };
}

/** Live TV: guests only see the "log in" card; signed-in fans get the match card and the programs. */
export default async function TvPage({ params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const session = await getSession();
  const sponsors = await getSponsors();
  const signedIn = Boolean(session?.user.profileCompletedAt);

  if (!signedIn) {
    return (
      <div className="page-container space-y-16 py-8">
        <TvHero guest />
        <TvSponsors sponsors={sponsors} />
      </div>
    );
  }

  const t = await getTranslations("tv");
  const [results, upcoming] = await Promise.all([
    getResultMatches(),
    getUpcomingMatches(),
  ]);
  const latest = results[0];
  const featured =
    [...upcoming, ...results].find((match) => match.status === "live") ??
    latest ??
    upcoming[0];

  return (
    <div className="page-container space-y-16 py-8">
      <TvHero match={featured} />

      <section id="programs" className="mx-auto w-full max-w-2xl scroll-mt-32 space-y-10">
        {latest && (
          <div>
            <h2 className="mb-4 text-center text-3xl font-black">{t("latestProgram")}</h2>
            <TvProgramRow match={latest} highlight />
          </div>
        )}

        <div>
          <h2 className="mb-4 text-center text-3xl font-black">{t("upcomingPrograms")}</h2>
          {upcoming.length === 0 ? (
            <p className="py-8 text-center text-muted-foreground">{t("noPrograms")}</p>
          ) : (
            <ul className="space-y-4">
              {upcoming.map((match) => (
                <li key={match.id}>
                  <TvProgramRow match={match} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <TvSponsors sponsors={sponsors} />
    </div>
  );
}