import type { FormResult } from "./common";
import type { Team } from "./match";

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
  isClub?: boolean;
}

/** Head-to-head record of a team against the club */
export interface HeadToHead {
  played: number;
  won: number;
  drawn: number;
  lost: number;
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
