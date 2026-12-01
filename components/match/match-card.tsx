import { Ticket } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { siteConfig } from "@/config/site";
import { formatDate, formatTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Match } from "@/types";
import { Countdown } from "./countdown";
import { MatchScore } from "./match-score";
import { TeamBlock } from "./team-block";

/** Glass card for the home "Matches & Tables" section (dark background assumed). */
export function MatchCard({
  match,
  variant,
  className,
}: {
  match: Match;
  variant: "result" | "next";
  className?: string;
}) {
  const t = useTranslations("match");
  const locale = useLocale();

  return (
    <article className={cn("overflow-hidden rounded-xl bg-black/60 text-white backdrop-blur-md", className)}>
      <div className="flex flex-col items-center gap-5 p-6">
        <div className="grid w-full grid-cols-[1fr_auto_1fr] items-start gap-3">
          <TeamBlock name={t("club")} logo={siteConfig.logo} />
          <div className="flex flex-col items-center gap-2 pt-2 text-center">
            <p className="text-sm text-white/80">{match.competition.name}</p>
            {match.score ? (
              <MatchScore score={match.score} className="bg-white/20 text-white" />
            ) : (
              <span className="rounded-md bg-white px-3 py-1 text-xl font-bold tabular-nums text-black">
                {formatTime(match.kickoff, locale)}
              </span>
            )}
          </div>
          <TeamBlock name={match.opponent.name} logo={match.opponent.logo} />
        </div>

        <p className="text-center text-sm text-white/80">
          {formatDate(match.kickoff, locale, { weekday: "short", day: "numeric", month: "long" })}
          <br />
          {match.venue}
        </p>

        {variant === "next" && <Countdown target={match.kickoff} />}
      </div>

      {variant === "next" && match.ticketUrl && (
        <a
          href={match.ticketUrl}
          className="flex h-12 items-center justify-center gap-2 bg-accent font-bold text-accent-foreground transition-colors hover:bg-accent/90"
        >
          <Ticket className="size-5" aria-hidden />
          {t("buyTicket")}
        </a>
      )}
    </article>
  );
}
