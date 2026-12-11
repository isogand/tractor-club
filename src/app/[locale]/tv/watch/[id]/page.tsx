import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { VideoPlayer } from "@/src/components/video/video-player";
import { redirect } from "@/src/i18n/navigation";
import { routing } from "@/src/i18n/routing";
import { asset } from "@/src/lib/asset";
import { getResultMatches, getUpcomingMatches } from "@/src/lib/api/matches";
import { getSession } from "@/src/lib/session";
import { mockPhoto } from "@/src/mocks/assets";

type Props = { params: Promise<{ locale: string; id: string }> };

export const metadata: Metadata = { robots: { index: false } };

/** Replay / live of one match. The stream address is a mock: replace it with the real one from your API. */
export default async function TvWatchPage({ params }: Props) {
  const { locale, id } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const session = await getSession();
  if (!session?.user.profileCompletedAt)
    return redirect({ href: "/login", locale });

  const [results, upcoming] = await Promise.all([
    getResultMatches(),
    getUpcomingMatches(),
  ]);
  const match = [...results, ...upcoming].find((item) => item.id === id);
  if (!match || match.status === "upcoming") notFound();

  const tm = await getTranslations("match");
  const t = await getTranslations("tv");
  const club = tm("club");
  const [home, away] = match.isHome
    ? [club, match.opponent.name]
    : [match.opponent.name, club];
  const title = `${home} - ${away}`;

  return (
    <div className="page-container space-y-4 py-8">
      <VideoPlayer
        src={asset("/videos/sample.mp4")}
        poster={mockPhoto}
        title={title}
      />
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-black">{title}</h1>
        {match.status === "live" && (
          <span className="rounded-full bg-live px-3 py-0.5 text-xs font-bold text-white">
            {t("liveBadge")}
          </span>
        )}
      </div>
      <p className="text-sm text-muted-foreground">{match.competition.name}</p>
    </div>
  );
}
