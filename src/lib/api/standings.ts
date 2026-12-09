import { mockHeadToHead, mockLeagues } from "@/src/mocks/leagues";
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

/**
 * Mock implementation. The site is a static export, so the page cannot read searchParams on the server:
 * it loads everything once and the client picks league/season from the URL.
 * Replace the body with a fetch(); keep the signature.
 */
export async function getStandingsOverview(): Promise<StandingsOverview> {
  return { leagues: mockLeagues, seasons, headToHead: mockHeadToHead };
}
