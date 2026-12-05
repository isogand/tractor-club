import type { PlayerGroup } from "./player";

export type SquadSlug = "senior-team" | "academy" | "women-team";

/** One team's roster, already grouped by position (goalkeepers, defenders …) */
export interface Squad {
  slug: SquadSlug;
  groups: PlayerGroup[];
}
