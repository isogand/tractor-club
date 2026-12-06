"use client";

import { ArrowLeft } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import { siteConfig } from "@/config/site";
import { formatDate, formatTime } from "@/src/lib/format";
import { cn } from "@/src/lib/utils";
import type { Match } from "@/src/types";

import { Countdown } from "./countdown";
import { MatchScore } from "./match-score";
import { TeamBlock } from "./team-block";

interface MatchCardProps {
  match: Match;
  className?: string;
  showLiveFooter?: boolean;
}

export function MatchCard({
  match,
  className,
  showLiveFooter = match.status === "live",
}: MatchCardProps) {
  const t = useTranslations("match");
  const locale = useLocale();

  const weekday = formatDate(match.kickoff, locale, {
    weekday: locale === "fa" ? "long" : "short",
  });

  const day =
    locale === "fa"
      ? formatDate(match.kickoff, locale, {
          month: "2-digit",
          day: "2-digit",
        })
      : formatDate(match.kickoff, locale, {
          day: "numeric",
          month: "short",
        });

  const isUpcoming = match.status === "upcoming";

  return (
    <article
      dir="rtl"
      className={cn(
        `
          flex min-h-[306px] w-full flex-col
          overflow-hidden rounded-xl
          border border-white/20
          bg-[#111713]/60
          text-white
          shadow-[0_8px_32px_rgba(0,0,0,0.24)]
          backdrop-blur-lg
          desktop:h-[306px]
          desktop:min-h-0
        `,
        className,
      )}
    >
      {/* Match information */}
      <div className="flex min-h-0 flex-1 flex-col px-4 pt-5">
        <div
          className="
            grid w-full grid-cols-[1fr_auto_1fr]
            items-start gap-1
          "
        >
          {/* Opponent */}
          <TeamBlock
            name={match.opponent.name}
            logo={match.opponent.logo}
            size={64}
          />

          {/* Competition and score/time */}
          <div
            className="
              flex min-w-[104px] flex-col
              items-center gap-2.5 pt-3
              text-center
            "
          >
            <p
              className="
                max-w-[150px]
                text-xs font-medium
                leading-5 text-white/85
              "
            >
              {match.competition.name}
            </p>

            {match.score ? (
              <MatchScore
                score={match.score}
                className="
                  min-w-[76px]
                  justify-center
                  rounded-lg
                  border border-white/10
                  bg-white/35
                  px-3 py-1.5
                  text-lg font-extrabold
                  text-white
                "
              />
            ) : (
              <span
                className="
                  min-w-[76px]
                  rounded-lg
                  bg-white
                  px-3 py-1.5
                  text-lg font-extrabold
                  tabular-nums text-black
                "
              >
                {formatTime(match.kickoff, locale)}
              </span>
            )}
          </div>

          {/* Tractor */}
          <TeamBlock name={t("club")} logo={siteConfig.logo} size={64} />
        </div>

        {/* Date and venue */}
        <div
          className="
            mt-4 flex flex-1
            items-start justify-center
            text-center
          "
        >
          <p className="text-xs leading-6 text-white/60">
            {weekday} {day}
            <br />
            {match.venue}
          </p>
        </div>
      </div>

      {/* Live match footer */}
      {showLiveFooter && (
        <a
          href="https://tv.tractor-club.com/fa"
          target="_blank"
          rel="noopener noreferrer"
          className="
            flex h-[52px] shrink-0
            items-center justify-center gap-2
            border-t border-white/15
            bg-black/20
            text-sm font-bold
            text-white
            transition-colors
            hover:bg-black/35
          "
        >
          <ArrowLeft className="size-4" aria-hidden />
          پخش زنده
        </a>
      )}

      {/* Upcoming match countdown footer */}
      {isUpcoming && (
        <div
          className="
            flex h-13.5 shrink-0
            items-center justify-center
            border-t border-white/15
            bg-black/20 px-3
          "
        >
          <div dir="ltr" className="w-full">
            <Countdown target={match.kickoff} />
          </div>
        </div>
      )}
    </article>
  );
}
