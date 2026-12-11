// import type { Team } from "./match";

// /** Order = order of the chips on the categories page (after "all") */
// export const videoCategories = [
//   "press",
//   "afc",
//   "onfield",
//   "player",
//   "champions",
//   "campaign",
//   "exclusive",
//   "full-match",
//   "highlights",
// ] as const;
// export type VideoCategory = (typeof videoCategories)[number];

// /** Score banner drawn on a match-summary thumbnail. The home team comes first. */
// export interface VideoMatch {
//   home: Team;
//   away: Team;
//   homeScore: number;
//   awayScore: number;
// }

// /** A video as it comes from the API / mocks: title in both languages */
// export interface Video {
//   id: string;
//   slug: string;
//   title: LocalizedText;
//   category: VideoCategory;
//   thumbnail: string;
//   /** mp4 / HLS url. Missing = the player says "not available" */
//   src?: string;
//   /** seconds */
//   duration: number;
//   views: number;
//   /** ISO 8601 */
//   publishedAt: string;
//   /** Match summaries get the score artwork instead of a plain thumbnail */
//   match?: VideoMatch;
//   /** Shown in the slider on the video home page */
//   featured?: boolean;
// }

// /** A video with the title already resolved for one locale: what the cards render */
// export type VideoItem = Omit<Video, "title"> & { title: string };

// export type Locale = "fa" | "en";

// export type LocalizedText = {
//   fa: string;
//   en: string;
// };

import type { LocalizedText } from "./common";
import type { Team } from "./match";

/** Order = order of the chips on the categories page (after "all") */
export const videoCategories = [
  "press",
  "afc",
  "onfield",
  "player",
  "champions",
  "campaign",
  "exclusive",
  "full-match",
  "highlights",
] as const;
export type VideoCategory = (typeof videoCategories)[number];

/** Score banner drawn on a match-summary thumbnail. The home team comes first. */
export interface VideoMatch {
  home: Team;
  away: Team;
  homeScore: number;
  awayScore: number;
}

/** A video as it comes from the API / mocks: title in both languages */
export interface Video {
  id: string;
  slug: string;
  title: LocalizedText;
  category: VideoCategory;
  thumbnail: string;
  /** mp4 / HLS url. Missing = the player says "not available" */
  src?: string;
  /** seconds */
  duration: number;
  views: number;
  /** ISO 8601 */
  publishedAt: string;
  /** Match summaries get the score artwork instead of a plain thumbnail */
  match?: VideoMatch;
  /** Shown in the slider on the video home page */
  featured?: boolean;
}

/** A video with the title already resolved for one locale: what the cards render */
export type VideoItem = Omit<Video, "title"> & { title: string };
