import "server-only";
import { docMap, listDocs } from "@/src/lib/content/docs";
import type { HeadToHead, LeagueStandings } from "@/src/types";

/** Newest first, "YYYY-YYYY". The Persian label (۱۴۰۵-۱۴۰۶) is derived from it in the UI. */
export const seasons = ["2026-2027", "2025-2026"];

export interface StandingsOverview {
  /** Every league with its table; the page picks one with ?league= */
  leagues: LeagueStandings[];
  seasons: string[];
  /** Head-to-head vs the club, keyed by team id */
  headToHead: Record<string, HeadToHead>;
}

export async function getStandingsOverview(): Promise<StandingsOverview> {
  return { leagues: listDocs<LeagueStandings>("leagues"), seasons, headToHead: docMap<HeadToHead>("h2h") };
}
