"use client";

import { useTranslations } from "next-intl";
import { Plus } from "lucide-react";
import { PlayerCard } from "@/components/team/player-card";
import { Carousel } from "@/components/shared/carousel";
import type { Player } from "@/types";
import { SectionTitle } from "../ui/section-title";

export function PlayersCarousel({ players }: { players: Player[] }) {
  const t = useTranslations("home");

  return (
    <section
      aria-labelledby="players"
      className="players-section relative overflow-hidden py-10 tablet:py-16 desktop:py-26 text-black"
    >
      <div className="page-container">
        <SectionTitle
          id="players"
          href="/team-players"
          actionLabel={t("viewAll")}
        >
          {t("players")}
        </SectionTitle>
      </div>
      <div className="mt-7 desktop:mr-36">
        <Carousel label={t("players")} className="players-carousel">
          {players.map((player) => (
            <PlayerCard key={player.id} player={player} />
          ))}
        </Carousel>
      </div>
    </section>
  );
}
