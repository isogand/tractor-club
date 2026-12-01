import { useTranslations } from "next-intl";
import { PlayerCard } from "@/components/team/player-card";
import { Carousel } from "@/components/shared/carousel";
import { SectionTitle } from "@/components/ui/section-title";
import type { Player } from "@/types";

/** Always dark, like the original (data-theme="dark" re-applies the dark tokens locally). */
export function PlayersCarousel({ players }: { players: Player[] }) {
  const t = useTranslations("home");
  return (
    <section aria-labelledby="players" data-theme="dark" className="bg-background py-16 text-foreground">
      <div className="page-container">
        <SectionTitle id="players" href="/team/senior-team" actionLabel={t("viewAll")}>
          {t("players")}
        </SectionTitle>
        <Carousel label={t("players")}>
          {players.map((player) => (
            <PlayerCard key={player.id} player={player} />
          ))}
        </Carousel>
      </div>
    </section>
  );
}
