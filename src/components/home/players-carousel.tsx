"use client";

import { useTranslations } from "next-intl";
import { PlayerCard } from "@/src/components/team/player-card";
import { Carousel } from "@/src/components/shared/carousel";
import type { Player } from "@/src/types";
import { SectionTitle } from "../ui/section-title";

export function PlayersCarousel({ players }: { players: Player[] }) {
  const t = useTranslations("home");

  return (
    <section aria-labelledby="gallery" className="py-16">
      <div className="page-container">
        <SectionTitle
          id="players"
          href="/team-players"
          actionLabel={t("viewAll")}
        >
          {t("players")}
        </SectionTitle>
      </div>
      <div className="mt-7 mr-5 desktop:mr-36">
        <Carousel label={t("players")} className="players-carousel">
          {players.map((player) => (
            <PlayerCard key={player.id} player={player} />
          ))}
        </Carousel>
      </div>
    </section>
  );
}
