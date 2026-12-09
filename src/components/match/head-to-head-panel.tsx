import { ArrowLeft, CalendarDays, Clock } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { siteConfig } from "@/config/site";
import { ImageWithFallback } from "@/src/components/shared/image-with-fallback";
import { formatDate, formatTime } from "@/src/lib/format";
import type { HeadToHead, HeadToHeadLeg, Team } from "@/src/types";
import { MatchScore } from "./match-score";

function Side({ name, logo }: { name: string; logo: string }) {
  return (
    <div className="flex min-w-0 items-center gap-2">
      <ImageWithFallback
        src={logo}
        alt=""
        width={32}
        height={32}
        className="size-8 shrink-0 object-contain"
      />
      <span className="truncate font-semibold">{name}</span>
    </div>
  );
}

function LegCard({
  title,
  leg,
  opponent,
}: {
  title: string;
  leg: HeadToHeadLeg;
  opponent: Team;
}) {
  const t = useTranslations("match");
  const tm = useTranslations("matchCenter");
  const locale = useLocale();
  const meta = "inline-flex items-center gap-1";

  return (
    <div className="flex min-w-0 items-stretch overflow-hidden rounded-lg bg-card text-card-foreground shadow-sm">
      <div className="min-w-0 flex-1 p-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-sm font-bold">{title}</h3>
          <div className="flex items-center gap-3 text-xs tabular-nums text-muted-foreground">
            {leg.kickoff ? (
              <>
                <span className={meta}>
                  <Clock className="size-3.5" aria-hidden />
                  {formatTime(leg.kickoff, locale)}
                </span>
                <span className={meta}>
                  <CalendarDays className="size-3.5" aria-hidden />
                  {formatDate(leg.kickoff, locale, {
                    year: "numeric",
                    month: "2-digit",
                    day: "2-digit",
                  })}
                </span>
              </>
            ) : (
              <span className={meta}>
                <CalendarDays className="size-3.5" aria-hidden />
                {tm("dateTbd")}
              </span>
            )}
          </div>
        </div>

        <div className="mt-3 flex items-center justify-center gap-3">
          <Side name={t("club")} logo={siteConfig.logo} />
          {leg.score ? (
            <MatchScore
              score={leg.score}
              className="bg-muted px-3 py-1 text-base"
            />
          ) : (
            <span
              aria-label={t("vs")}
              className="px-2 text-sm font-bold italic text-muted-foreground"
            >
              {t("vs")}
            </span>
          )}
          <Side name={opponent.name} logo={opponent.logo} />
        </div>
      </div>

      {leg.highlightsUrl && (
        <a
          href={leg.highlightsUrl}
          className="flex items-center gap-2 border-s border-border px-5 text-sm font-semibold text-brand-text transition-colors hover:bg-muted"
        >
          {t("highlights")}
          <ArrowLeft className="size-4 ltr:rotate-180" aria-hidden />
        </a>
      )}
    </div>
  );
}

/** The two league meetings of a team against the club (first leg, second leg). */
export function HeadToHeadPanel({
  detail,
  opponent,
}: {
  detail: HeadToHead;
  opponent: Team;
}) {
  const tm = useTranslations("matchCenter");

  return (
    <div className="grid gap-3 tablet:grid-cols-2">
      <LegCard
        title={tm("firstLeg")}
        leg={detail.firstLeg ?? {}}
        opponent={opponent}
      />
      <LegCard
        title={tm("secondLeg")}
        leg={detail.secondLeg ?? {}}
        opponent={opponent}
      />
    </div>
  );
}
