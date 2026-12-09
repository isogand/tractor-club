import {
  mockNextMatch,
  mockResultMatches,
  mockUpcomingMatches,
} from "@/src/mocks/matches";
import type { Match } from "@/src/types";

const time = (match: Match) => new Date(match.kickoff).getTime();

/** Mock implementations. Replace the bodies with fetch() calls to the real API; keep the signatures. */
export async function getNextMatch(): Promise<Match | null> {
  return mockNextMatch;
}

/** Soonest first */
export async function getUpcomingMatches(): Promise<Match[]> {
  return [...mockUpcomingMatches].sort((a, b) => time(a) - time(b));
}

/** Newest first */
export async function getResultMatches(): Promise<Match[]> {
  return [...mockResultMatches].sort((a, b) => time(b) - time(a));
}
