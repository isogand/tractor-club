export type Locale = "fa" | "en";
export type Category = "adults" | "club" | "academy" | "women";
export type Position = "goalkeeper" | "defender" | "midfielder" | "striker" | "manager";
export type FormResult = "W" | "D" | "L";
export interface LocalizedText {
  fa: string;
  en: string;
}
export interface News {
  id: string;
  slug: string;
  title: LocalizedText;
  excerpt: LocalizedText;
  image: string;
  category: Category;
  publishedAt: string;
  views: number;
}

export type NewsItem = Omit<News, "title" | "excerpt"> & {
  title: string;
  excerpt: string;
};
export interface Gallery {
  id: string;
  slug: string;
  title: string;
  cover: string;
  category: Category;
  photosCount: number;
  publishedAt: string;
}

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

/** The club (Tractor) is implicit: every match is "Tractor vs opponent". */
export interface Match {
  id: string;
  competition: Competition;
  kickoff: string; // ISO
  venue: string;
  opponent: Team;
  isHome: boolean;
  status: "upcoming" | "live" | "finished";
  score?: { club: number; opponent: number };
  ticketUrl?: string;
  highlightsUrl?: string;
}

export interface Player {
  id: string;
  slug: string;
  firstName: string;
  lastName: string;
  number: number;
  position: Position;
  photo: string; // transparent cut-out PNG/WebP
  countryCode: string; // "ir" → /public/flags/ir.svg
  age: number;
}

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
  form?: FormResult[];
  isClub?: boolean;
}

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

export interface Trophy {
  id: string;
  title: string;
  count: number;
  image: string;
}

export interface Sponsor {
  id: string;
  name: string;
  logo: string;
  url?: string;
}

export interface TickerItem {
  id: string;
  title: string;
  source: string;
  publishedAt: string;
  href: string;
}