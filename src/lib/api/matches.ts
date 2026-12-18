import "server-only";
import { lastMatch, nextMatch, resultMatches, upcomingMatches } from "@/src/lib/content/matches";
import type { Match } from "@/src/types";

export const getNextMatch = async (): Promise<Match | null> => nextMatch();
export const getLastMatch = async (): Promise<Match | null> => lastMatch();
/** Soonest first */
export const getUpcomingMatches = async (): Promise<Match[]> => upcomingMatches();
/** Newest first */
export const getResultMatches = async (): Promise<Match[]> => resultMatches();
