import { Ticket } from "lucide-react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/src/components/ui/button";
import { siteConfig } from "@/config/site";
import { formatDate, formatTime } from "@/src/lib/format";
import type { Match } from "@/src/types";
import { Countdown } from "./countdown";
import { TeamBlock } from "./team-block";
import { asset } from "@/src/lib/asset";

/** Top of the Match Center: stadium photo with the next fixture and a live countdown. */
export function NextMatchHero({
  match,
  image = asset("/images/stadium-crowd.jpg"),
}: {
  match: Match | null;
  image?: string;
}) {
  const t = useTranslations("match");
  const locale = useLocale();
  if (!match) return null;

  return (
    <section
      aria-label={t("nextMatch")}
      className="relative isolate overflow-hidden text-white"
    >
      <Image
        src={image}
        alt=""
        fill
        priority
        sizes="100vw"
        className="-z-20 object-cover"
      />
      <div className="absolute inset-0 -z-10 bg-black/55" />

      <div className="page-container flex min-h-[26rem] items-center justify-center py-12">
        <div className="w-full max-w-xl rounded-xl bg-black/60 p-8 text-center backdrop-blur-md">
          <h2 className="text-lg font-semibold">{t("nextMatch")}</h2>

          <div className="mt-6 grid grid-cols-[1fr_auto_1fr] items-start gap-4">
            <TeamBlock name={t("club")} logo={siteConfig.logo} size={80} />
            <div className="flex flex-col items-center gap-2 pt-3">
              <span className="rounded-md bg-white px-3 py-1 text-xl font-bold tabular-nums text-black">
                {formatTime(match.kickoff, locale)}
              </span>
              <span className="text-sm text-white/80">
                {match.competition.name}
              </span>
            </div>
            <TeamBlock
              name={match.opponent.name}
              logo={match.opponent.logo}
              size={80}
            />
          </div>

          <p className="mt-5 text-sm text-white/80">
            {formatDate(match.kickoff, locale, {
              weekday: "long",
              day: "numeric",
              month: "long",
            })}
            <br />
            {match.venue}
          </p>

          <Countdown target={match.kickoff} className="mt-6" />

          {match.ticketUrl && (
            <Button asChild size="lg" className="mt-6 w-full">
              <a href={match.ticketUrl}>
                <Ticket aria-hidden />
                {t("buyTicket")}
              </a>
            </Button>
          )}
        </div>
      </div>
    </section>
  );
}
