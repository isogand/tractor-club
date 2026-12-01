import { useTranslations } from "next-intl";
import { Ornament } from "@/components/shared/ornament";
import type { Player, Position } from "@/types";
import { PlayerCard } from "./player-card";
import { PositionTabs } from "./position-tabs";

/** Players grouped by position with sticky tabs. Wrap the page in `<div data-theme="dark" className="bg-background text-foreground">`. */
export function PlayerGrid({ groups }: { groups: { position: Position; players: Player[] }[] }) {
  const t = useTranslations("positions");
  const sections = groups.map((g) => ({ id: g.position, label: t(`plural.${g.position}`) }));

  return (
    <>
      <PositionTabs sections={sections} />
      <div className="page-container space-y-20 py-14">
        {groups.map((group) => (
          <section
            key={group.position}
            id={group.position}
            aria-labelledby={`${group.position}-title`}
            className="scroll-mt-[calc(var(--header-h)+4rem)]"
          >
            <h2 id={`${group.position}-title`} className="mb-6 flex items-center justify-center gap-4 text-title">
              <Ornament className="size-5 text-brand" />
              {t(`plural.${group.position}`)}
              <Ornament className="size-5 text-brand" />
            </h2>
            <ul className="flex flex-wrap justify-center gap-x-6 gap-y-4">
              {group.players.map((player) => (
                <li key={player.id}>
                  <PlayerCard player={player} />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
