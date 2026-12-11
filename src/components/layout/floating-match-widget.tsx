"use client";

import { Ticket, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { TeamLogo } from "@/src/components/match/team-logo";
import { Button } from "@/src/components/ui/button";
import { siteConfig } from "@/config/site";
import { useDismissible } from "@/src/hooks/use-dismissible";
import type { Match } from "@/src/types";

/**
 * Small "next match" card in the corner.
 * - appears after the first screen is scrolled, so it never covers the hero ticker
 * - can be closed (remembered for the session)
 * - the Live button + pulsing dot only exist while the match is actually live
 */
export function FloatingMatchWidget({ match }: { match: Match | null }) {
  const t = useTranslations("widget");
  const tm = useTranslations("match");
  const { dismissed, dismiss } = useDismissible("match-widget");
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 320);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!match || match.status === "finished" || dismissed || !scrolled)
    return null;
  const live = match.status === "live";

  return (
    <aside
      aria-label={t("label")}
      className="fixed bottom-[calc(6rem+env(safe-area-inset-bottom))] inset-e-4 z-widget w-56 rounded-xl border-2 border-accent bg-card/95 p-4 text-card-foreground shadow-2xl backdrop-blur desktop:bottom-6 desktop:inset-e-6"
    >
      <button
        type="button"
        onClick={dismiss}
        aria-label={t("close")}
        className="absolute inset-s-1 top-1 grid size-9 place-items-center rounded-full text-muted-foreground hover:bg-foreground/10 hover:text-foreground"
      >
        <X className="size-4" />
      </button>

      <div className="flex items-center justify-center gap-3 pt-4">
        <TeamLogo src={siteConfig.logo} name={tm("club")} size={48} />
        <span
          aria-hidden
          className="text-sm font-bold italic text-muted-foreground"
        >
          {tm("vs")}
        </span>
        <TeamLogo
          src={match.opponent.logo}
          name={match.opponent.name}
          size={48}
        />
      </div>

      <div className="mt-4 grid gap-2">
        {match.ticketUrl && match.status === "upcoming" && (
          <Button asChild size="sm">
            <a href={match.ticketUrl}>
              <Ticket aria-hidden />
              {t("buyTicket")}
            </a>
          </Button>
        )}
        {live && (
          <Button asChild variant="accent" size="sm">
            <a href={siteConfig.urls.streaming}>
              <span
                aria-hidden
                className="size-2 animate-pulse-live rounded-full bg-live"
              />
              {t("liveStream")}
            </a>
          </Button>
        )}
      </div>
    </aside>
  );
}
