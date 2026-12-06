import type {
  FormResult,
  HeadToHead,
  LeagueStandings,
  Standing,
} from "@/src/types";
import { mockLogo } from "./assets";
import { mockTeams } from "./teams";

type Row = Omit<Standing, "goalDiff"> & { goalDiff?: number };

/** goalDiff defaults to goalsFor - goalsAgainst */
const row = (r: Row): Standing => ({
  ...r,
  goalDiff: r.goalDiff ?? r.goalsFor - r.goalsAgainst,
});

const clubForm: FormResult[] = ["W", "L", "D", "W", "W"];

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

/** Head-to-head vs the club, keyed by team id (for LeagueTable's "Match info" row) */
export const mockHeadToHead: Record<string, HeadToHead> = {
  [mockTeams.sepahan.id]: { played: 20, won: 6, drawn: 7, lost: 7 },
  [mockTeams.persepolis.id]: { played: 22, won: 5, drawn: 8, lost: 9 },
  [mockTeams.foolad.id]: { played: 18, won: 8, drawn: 5, lost: 5 },
  [mockTeams.esteghlal.id]: { played: 24, won: 7, drawn: 9, lost: 8 },
};
