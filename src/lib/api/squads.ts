import { mockSquads } from "@/src/mocks/squads";
import type { Squad, SquadSlug } from "@/src/types/squad";

export const squadSlugs: SquadSlug[] = ["senior-team", "academy", "women-team"];

const isSquadSlug = (value: string): value is SquadSlug =>
  (squadSlugs as string[]).includes(value);

/** Mock implementation. Replace the body with a fetch() to the real API; keep the signature. */
export async function getSquad(slug: string): Promise<Squad | null> {
  return isSquadSlug(slug) ? mockSquads[slug] : null;
}
