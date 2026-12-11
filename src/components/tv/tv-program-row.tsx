import { useLocale, useTranslations } from "next-intl";
import { siteConfig } from "@/config/site";
import { TeamLogo } from "@/src/components/match/team-logo";
import { Link } from "@/src/i18n/navigation";
import { formatDate, formatTime } from "@/src/lib/format";
import { cn } from "@/src/lib/utils";
import type { Match } from "@/src/types";

/** One program of the TV page: date + time, competition and teams, logos. Finished and live ones open the watch page. */
export function TvProgramRow({
  match,
  highlight = false,
}: {
  match: Match;
  /** Time in red (the latest program) */
  highlight?: boolean;
}) {
  const tm = useTranslations("match");
  const locale = useLocale();

  const club = { name: tm("club"), logo: siteConfig.logo };
  const [home, away] = match.isHome
    ? [club, match.opponent]
    : [match.opponent, club];

  const body = (
    <article className="grid grid-cols-[8.5rem_minmax(0,1fr)_auto] items-center overflow-hidden rounded-xl bg-neutral-800/70 text-white tablet:grid-cols-[11rem_minmax(0,1fr)_auto]">
      <div className="flex flex-col items-center justify-center gap-1 self-stretch bg-neutral-700/50 px-3 py-4 text-center">
        <p className="text-sm font-semibold">
          {formatDate(match.kickoff, locale, {
            weekday: "long",
            day: "numeric",
            month: "long",
          })}
        </p>
        <p
          className={cn(
            "text-xl font-semibold tabular-nums",
            highlight ? "text-brand-text" : "text-white/60",
          )}
        >
          {formatTime(match.kickoff, locale)}
        </p>
      </div>

      <div className="px-4 text-center">
        <p className="text-xs text-white/70">{match.competition.name}</p>
        <p className="mt-1 font-bold">
          {home.name} - {away.name}
        </p>
      </div>

      <div dir="ltr" className="flex items-center gap-2 px-4 tablet:px-6">
        <TeamLogo
          src={away.logo}
          name={away.name}
          size={56}
          decorative
          className="size-10 tablet:size-14"
        />
        <span className="text-sm font-black italic text-white/80">VS</span>
        <TeamLogo
          src={home.logo}
          name={home.name}
          size={56}
          decorative
          className="size-10 tablet:size-14"
        />
      </div>
    </article>
  );

  return match.status === "upcoming" ? (
    body
  ) : (
    <Link
      href={`/tv/watch/${match.id}`}
      className="block transition-opacity hover:opacity-90"
    >
      {body}
    </Link>
  );
}
