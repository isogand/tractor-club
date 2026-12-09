import type { FormResult } from "./common";
import type { Match, MatchScore, Team } from "./match";

export interface Standing {
  rank: number;
  rankChange?: "up" | "down";
  team: Team;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDiff: number;
  points: number;
  /** Oldest → newest */
  form?: FormResult[];
  /** The match behind each badge of `form` (same order). Shown in the hover card of the badge. */
  formMatches?: Match[];
  isClub?: boolean;
}

/** One of the two league meetings (first leg / second leg) of a team against the club */
export interface HeadToHeadLeg {
  /** ISO 8601. Missing = date not set yet */
  kickoff?: string;
  /** Missing = not played yet */
  score?: MatchScore;
  highlightsUrl?: string;
}

/** Head-to-head record of a team against the club */
export interface HeadToHead {
  played: number;
  won: number;
  drawn: number;
  lost: number;
  firstLeg?: HeadToHeadLeg;
  secondLeg?: HeadToHeadLeg;
}

export interface League {
  slug: string;
  name: string;
  logo: string;
}

/** A league together with its table: the shape MatchesAndTables expects */
export interface LeagueStandings extends League {
  standings: Standing[];
}
