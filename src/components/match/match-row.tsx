import { Ticket, Video } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { ImageWithFallback } from "@/src/components/shared/image-with-fallback";
import { siteConfig } from "@/config/site";
import { formatDate, formatTime } from "@/src/lib/format";
import type { Match } from "@/src/types";
import { MatchScore } from "./match-score";
import { TeamBlock } from "./team-block";

const actionBase =
  "flex items-center justify-center gap-2 p-5 text-center font-semibold transition-colors";

/** One fixture/result in the Match Center. Stacks on mobile, 3 columns from tablet up. */
export function MatchRow({ match }: { match: Match }) {
  const t = useTranslations("match");
  const locale = useLocale();

  let action: React.ReactNode;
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
        <Video className="size-4" aria-hidden />
        {t("highlights")}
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
      <div className="flex items-center gap-4 p-5">
        <ImageWithFallback
          src={match.competition.logo}
          alt={match.competition.name}
          width={48}
          height={48}
          className="size-12 shrink-0 object-contain"
        />
        <div>
          <p className="text-2xl font-bold tabular-nums">
            {formatTime(match.kickoff, locale)}
          </p>
          <p className="text-sm text-muted-foreground">
            {formatDate(match.kickoff, locale)}
          </p>
          <p className="text-sm text-muted-foreground">{match.venue}</p>
        </div>
      </div>

      <div className="flex items-center justify-center gap-6 border-y border-border p-5 tablet:border-x tablet:border-y-0">
        <TeamBlock name={t("club")} logo={siteConfig.logo} size={56} />
        {match.score ? (
          <MatchScore score={match.score} />
        ) : (
          <span
            aria-label={t("vs")}
            className="text-lg font-bold italic text-muted-foreground"
          >
            {t("vs")}
          </span>
        )}
        <TeamBlock
          name={match.opponent.name}
          logo={match.opponent.logo}
          size={56}
        />
      </div>

      {action ?? <span />}
    </article>
  );
}
