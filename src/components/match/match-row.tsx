import { Ticket, Video } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { ImageWithFallback } from "@/src/components/shared/image-with-fallback";
import { siteConfig } from "@/config/site";
import { formatDate, formatTime } from "@/src/lib/format";
import type { Match } from "@/src/types";
import { MatchScore } from "./match-score";
import { TeamBlock } from "./team-block";

const actionBase =
  "flex items-center justify-center gap-2 p-5 text-center font-semibold transition-colors";

/**
 * One fixture/result in the Match Center. Stacks on mobile, 3 columns from tablet up:
 * time + venue | home team, score, away team | action. The home team comes first (right in RTL).
 */
export function MatchRow({ match, footer }: { match: Match; footer?: ReactNode }) {
  const t = useTranslations("match");
  const locale = useLocale();

  const club = { name: t("club"), logo: siteConfig.logo };
  const [home, away] = match.isHome
    ? [club, match.opponent]
    : [match.opponent, club];

  let action: ReactNode = <span />;
  if (match.status === "live") {
    action = (
      <a
        href={siteConfig.urls.streaming}
        className={`${actionBase} bg-accent text-accent-foreground hover:bg-accent/90`}
      >
        <span
          aria-hidden
          className="size-2 animate-pulse-live rounded-full bg-live"
        />
        {t("watchLive")}
      </a>
    );
  } else if (match.status === "upcoming" && match.ticketUrl) {
    action = (
      <a
        href={match.ticketUrl}
        className={`${actionBase} bg-brand text-brand-foreground hover:bg-brand/90`}
      >
        <Ticket className="size-4" aria-hidden />
        {t("buyTicket")}
      </a>
    );
  } else if (match.status === "finished" && match.highlightsUrl) {
    action = (
      <a
        href={match.highlightsUrl}
        className={`${actionBase} text-brand-text hover:bg-muted`}
      >
        {t("highlights")}
        <Video className="size-4" aria-hidden />
      </a>
    );
  } else if (match.status === "finished") {
    action = (
      <span className={`${actionBase} text-muted-foreground`}>
        {t("comingSoon")}
      </span>
    );
  }

  return (
    <article className="grid overflow-hidden rounded-xl border border-border bg-card text-card-foreground tablet:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)_11rem]">
      {/* Time, date, venue */}
      <div className="flex items-center gap-4 p-5">
        <ImageWithFallback
          src={match.competition.logo}
          alt={match.competition.name}
          width={48}
          height={48}
          className="size-12 shrink-0 object-contain"
        />
        <div className="min-w-0">
          <p className="text-2xl font-bold tabular-nums">
            {formatTime(match.kickoff, locale)}
          </p>
          <p className="text-sm tabular-nums text-muted-foreground">
            {formatDate(match.kickoff, locale, {
              year: "numeric",
              month: "2-digit",
              day: "2-digit",
            })}
          </p>
          <p className="text-sm text-muted-foreground">{match.venue}</p>
        </div>
      </div>

      {/* Teams and score */}
      <div className="flex items-center justify-center gap-4 border-y border-border p-5 tablet:gap-6 tablet:border-x tablet:border-y-0">
        <div className="flex w-24 justify-center tablet:w-36">
          <TeamBlock name={home.name} logo={home.logo} size={56} />
        </div>

        {match.score ? (
          <MatchScore
            score={match.score}
            isHome={match.isHome}
            className="min-w-22 justify-center bg-black px-5 py-2 text-white dark:bg-white/15"
          />
        ) : (
          <span
            aria-label={t("vs")}
            className="text-lg font-bold italic text-muted-foreground"
          >
            {t("vs")}
          </span>
        )}

        <div className="flex w-24 justify-center tablet:w-36">
          <TeamBlock name={away.name} logo={away.logo} size={56} />
        </div>
      </div>

      {action}

      {footer && <div className="border-t border-border bg-muted/40 p-4 tablet:col-span-3 tablet:px-5">{footer}</div>}
    </article>
  );
}
