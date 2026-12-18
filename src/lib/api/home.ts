import "server-only";
import { listDocs } from "@/src/lib/content/docs";
import type { Sponsor, TickerItem, Trophy } from "@/src/types";

export const getTickerItems = async () => listDocs<TickerItem>("ticker");
export const getTrophies = async () => listDocs<Trophy>("trophies");
export const getSponsors = async () => listDocs<Sponsor>("sponsors");
export type TimelineEvent = {
  year: string;
  title: { fa: string; en: string };
  description: { fa: string; en: string };
  side: "left" | "right";
  image: string;
};
export const getTimeline = async () => listDocs<TimelineEvent>("timeline");
