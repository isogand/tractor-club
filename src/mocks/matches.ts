import type { Competition, Match } from "@/src/types";
import { mockLogo } from "./assets";
import { mockTeams } from "./teams";

const persianLeague: Competition = {
  id: "pgpl",
  name: "لیگ برتر خلیج فارس",
  logo: mockLogo,
};
const afcElite: Competition = {
  id: "afc-elite",
  name: "لیگ نخبگان آسیا",
  logo: mockLogo,
};

const day = 86_400_000;
const inDays = (n: number) => new Date(Date.now() + n * day).toISOString();

export const mockLastMatch: Match = {
  id: "m-last",
  competition: afcElite,
  kickoff: "2026-11-23T19:30:00+03:30",
  venue: "ورزشگاه سلطان قابوس مسقط",
  opponent: mockTeams.alWasl,
  isHome: false,
  status: "finished",
  score: { club: 1, opponent: 5 },
};

export const mockNextMatch: Match = {
  id: "m-next",
  competition: persianLeague,
  kickoff: inDays(3),
  venue: "ورزشگاه یادگار امام",
  opponent: mockTeams.zobAhan,
  isHome: true,
  status: "upcoming",
  ticketUrl: "https://ticket.tractor-club.com",
};

/** Match Center → upcoming (sorted by date) */
export const mockUpcomingMatches: Match[] = [
  mockNextMatch,
  {
    id: "m-up-2",
    competition: persianLeague,
    kickoff: inDays(14),
    venue: "ورزشگاه آزادی",
    opponent: mockTeams.persepolis,
    isHome: false,
    status: "upcoming",
  },
  {
    id: "m-up-3",
    competition: persianLeague,
    kickoff: inDays(45),
    venue: "ورزشگاه یادگار امام",
    opponent: mockTeams.esteghlal,
    isHome: true,
    status: "upcoming",
    ticketUrl: "https://ticket.tractor-club.com",
  },
];

/** Match Center → results (newest first) */
export const mockResultMatches: Match[] = [
  mockLastMatch,
  {
    id: "m-res-2",
    competition: persianLeague,
    kickoff: "2026-11-07T15:30:00+03:30",
    venue: "ورزشگاه یادگار امام",
    opponent: mockTeams.kheybar,
    isHome: true,
    status: "finished",
    score: { club: 2, opponent: 0 },
    highlightsUrl: "#",
  },
  {
    id: "m-res-3",
    competition: persianLeague,
    kickoff: "2026-10-24T17:00:00+03:30",
    venue: "ورزشگاه فولاد آرنا",
    opponent: mockTeams.foolad,
    isHome: false,
    status: "finished",
    score: { club: 1, opponent: 1 },
  },
];
