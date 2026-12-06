export interface Team {
  id: string;
  name: string;
  logo: string;
}

export interface Competition {
  id: string;
  name: string;
  logo: string;
}

export type MatchStatus = "upcoming" | "live" | "finished";

export interface MatchScore {
  club: number;
  opponent: number;
}

/** The club (Tractor) is implicit: every match is "Tractor vs opponent". */
export interface Match {
  id: string;
  competition: Competition;
  /** ISO 8601 */
  kickoff: string;
  venue: string;
  opponent: Team;
  isHome: boolean;
  status: MatchStatus;
  score?: MatchScore;
  ticketUrl?: string;
  highlightsUrl?: string;
}
