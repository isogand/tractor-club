import "server-only";
import { getDoc, listDocs } from "@/src/lib/content/docs";
import type { Player } from "@/src/types";
import type { Squad, SquadSlug } from "@/src/types/squad";

export const squadSlugs: SquadSlug[] = ["senior-team", "academy", "women-team"];

const isSquadSlug = (value: string): value is SquadSlug => (squadSlugs as string[]).includes(value);

export async function getSquad(slug: string): Promise<Squad | null> {
  return isSquadSlug(slug) ? getDoc<Squad>("squads", slug) : null;
}
/** The players shown on the home page carousel */
export const getPlayers = async (): Promise<Player[]> => listDocs<Player>("players");
