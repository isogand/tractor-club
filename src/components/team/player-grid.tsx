import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Ornament } from "@/src/components/shared/ornament";
import type { PlayerGroup } from "@/src/types";
import { PlayerCard } from "./player-card";
import { PositionTabs } from "./position-tabs";

interface PlayerGridProps {
  groups: PlayerGroup[];
  /** Goes at the end of the sticky tab bar (the squad picker) */
  toolbar?: ReactNode;
}

/**
 * Sticky position tabs + one section per position.
 * PlayerCard already carries the 72px top margin its photo overflows into, so rows need no extra gap.
 */
export function PlayerGrid({ groups, toolbar }: PlayerGridProps) {
  const t = useTranslations("positions");
  const tt = useTranslations("team");
  const sections = groups.map((group) => ({
    id: group.position,
    label: t(`plural.${group.position}`),
  }));

  return (
    <>
      <PositionTabs
        sections={sections}
        ariaLabel={tt("positionsLabel")}
        trailing={toolbar}
      />

      <div className="page-container pb-24">
        {groups.map((group) => (
          <section
            key={group.position}
            id={group.position}
            aria-labelledby={`${group.position}-title`}
            className="pt-12"
          >
            <h2
              id={`${group.position}-title`}
              className="flex items-center justify-center gap-4 text-center text-4xl font-black tablet:text-5xl"
            >
              <Ornament className="size-6 text-brand tablet:size-7" />
              {t(`plural.${group.position}`)}
              <Ornament className="size-6 text-brand tablet:size-7" />
            </h2>

            <ul className="mx-auto flex max-w-300 flex-wrap justify-center gap-x-4">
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
