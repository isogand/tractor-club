import type {
  Competition,
  FormResult,
  HeadToHead,
  HeadToHeadLeg,
  LeagueStandings,
  Match,
  MatchScore,
  Standing,
  Team,
} from "@/src/types";
import { mockLogo } from "./assets";
import { mockTeams } from "./teams";

type Row = Omit<Standing, "goalDiff"> & { goalDiff?: number };

/** goalDiff defaults to goalsFor - goalsAgainst */
const row = (r: Row): Standing => ({
  ...r,
  goalDiff: r.goalDiff ?? r.goalsFor - r.goalsAgainst,
});

const persianLeague: Competition = {
  id: "pgpl",
  name: "لیگ برتر خلیج فارس",
  logo: mockLogo,
};
const naftAbadan: Team = {
  id: "naft-abadan",
  name: "صنعت نفت آبادان",
  logo: mockLogo,
};

const daysAgo = (n: number) =>
  new Date(Date.now() - n * 86_400_000).toISOString();

const played = (
  id: string,
  opponent: Team,
  isHome: boolean,
  club: number,
  against: number,
  ago: number,
): Match => ({
  id,
  competition: persianLeague,
  kickoff: daysAgo(ago),
  venue: "",
  opponent,
  isHome,
  status: "finished",
  score: { club, opponent: against },
});

/** Oldest → newest (the newest badge gets the gold ring) */
const clubForm: FormResult[] = ["D", "W", "W", "L", "D"];
const clubFormMatches: Match[] = [
  played("f1", mockTeams.persepolis, false, 1, 1, 35),
  played("f2", mockTeams.kheybar, true, 2, 0, 28),
  played("f3", mockTeams.zobAhan, true, 1, 0, 21),
  played("f4", naftAbadan, false, 0, 3, 14),
  played("f5", mockTeams.esteghlal, true, 1, 1, 7),
];

export const mockPersianLeagueTable: Standing[] = [
  row({
    rank: 1,
    team: mockTeams.sepahan,
    played: 13,
    won: 8,
    drawn: 3,
    lost: 2,
    goalsFor: 25,
    goalsAgainst: 9,
    points: 27,
  }),
  row({
    rank: 2,
    team: mockTeams.persepolis,
    played: 13,
    won: 8,
    drawn: 2,
    lost: 3,
    goalsFor: 23,
    goalsAgainst: 7,
    points: 26,
  }),
  row({
    rank: 3,
    rankChange: "up",
    team: mockTeams.foolad,
    played: 13,
    won: 6,
    drawn: 6,
    lost: 1,
    goalsFor: 14,
    goalsAgainst: 8,
    points: 24,
  }),
  row({
    rank: 4,
    rankChange: "down",
    team: mockTeams.tractor,
    played: 11,
    won: 7,
    drawn: 2,
    lost: 2,
    goalsFor: 14,
    goalsAgainst: 5,
    points: 23,
    isClub: true,
    form: clubForm,
    formMatches: clubFormMatches,
  }),
  row({
    rank: 5,
    team: mockTeams.esteghlal,
    played: 11,
    won: 5,
    drawn: 6,
    lost: 0,
    goalsFor: 14,
    goalsAgainst: 5,
    points: 21,
  }),
  row({
    rank: 6,
    team: mockTeams.aluminium,
    played: 13,
    won: 4,
    drawn: 6,
    lost: 3,
    goalsFor: 12,
    goalsAgainst: 9,
    points: 18,
  }),
  row({
    rank: 7,
    team: mockTeams.fajr,
    played: 12,
    won: 4,
    drawn: 6,
    lost: 2,
    goalsFor: 13,
    goalsAgainst: 14,
    points: 18,
  }),
];

export const mockAfcEliteTable: Standing[] = [
  row({
    rank: 1,
    team: mockTeams.alWasl,
    played: 5,
    won: 4,
    drawn: 1,
    lost: 0,
    goalsFor: 12,
    goalsAgainst: 3,
    points: 13,
  }),
  row({
    rank: 2,
    team: mockTeams.tractor,
    played: 5,
    won: 2,
    drawn: 1,
    lost: 2,
    goalsFor: 7,
    goalsAgainst: 9,
    points: 7,
    isClub: true,
    form: clubForm,
    formMatches: clubFormMatches,
  }),
];

/** Shape expected by <MatchesAndTables leagues={...} /> */
export const mockLeagues: LeagueStandings[] = [
  {
    slug: "persian-gulf-pro-league",
    name: "لیگ برتر",
    logo: mockLogo,
    standings: mockPersianLeagueTable,
  },
  {
    slug: "afc-elite",
    name: "لیگ نخبگان",
    logo: mockLogo,
    standings: mockAfcEliteTable,
  },
];

const leg = (
  kickoff?: string,
  score?: MatchScore,
  highlightsUrl?: string,
): HeadToHeadLeg => ({ kickoff, score, highlightsUrl });

const h2h = (
  played: number,
  won: number,
  drawn: number,
  lost: number,
  firstLeg?: HeadToHeadLeg,
  secondLeg?: HeadToHeadLeg,
): HeadToHead => ({ played, won, drawn, lost, firstLeg, secondLeg });

/** Head-to-head vs the club, keyed by team id (the "Match info" row of the league table) */
export const mockHeadToHead: Record<string, HeadToHead> = {
  [mockTeams.sepahan.id]: h2h(
    20, 6, 7, 7,
    leg("2026-08-18T20:00:00+03:30", { club: 2, opponent: 0 }, "#"),
    leg(),
  ),
  [mockTeams.persepolis.id]: h2h(
    22, 5, 8, 9,
    leg("2026-09-02T19:00:00+03:30", { club: 1, opponent: 1 }, "#"),
    leg(),
  ),
  [mockTeams.foolad.id]: h2h(
    18, 8, 5, 5,
    leg("2026-10-24T17:00:00+03:30", { club: 1, opponent: 1 }, "#"),
    leg(),
  ),
  [mockTeams.esteghlal.id]: h2h(
    24, 7, 9, 8,
    leg("2026-09-20T18:30:00+03:30", { club: 0, opponent: 1 }),
    leg(),
  ),
  [mockTeams.aluminium.id]: h2h(
    10, 5, 3, 2,
    leg("2026-09-10T16:00:00+03:30", { club: 3, opponent: 1 }, "#"),
    leg(),
  ),
  [mockTeams.fajr.id]: h2h(
    8, 4, 3, 1,
    leg("2026-10-03T15:30:00+03:30", { club: 2, opponent: 2 }),
    leg(),
  ),
  [mockTeams.kheybar.id]: h2h(
    6, 3, 2, 1,
    leg("2026-11-07T15:30:00+03:30", { club: 2, opponent: 0 }, "#"),
    leg(),
  ),
  [mockTeams.zobAhan.id]: h2h(12, 5, 4, 3, leg(), leg()),
  [mockTeams.alWasl.id]: h2h(
    2, 0, 0, 2,
    leg("2026-11-23T19:30:00+03:30", { club: 1, opponent: 5 }),
    leg(),
  ),
};
