import "server-only";
import { db } from "@/src/lib/db";
import { mockAcademyPhotos, mockRegistrationSlots } from "@/src/db/seed-data/academy";
import { mockGalleries } from "@/src/db/seed-data/galleries";
import { mockHeadToHead, mockLeagues } from "@/src/db/seed-data/leagues";
import { mockLastMatch, mockNextMatch, mockResultMatches, mockUpcomingMatches } from "@/src/db/seed-data/matches";
import { mockNews } from "@/src/db/seed-data/news";
import { mockNewsArticles } from "@/src/db/seed-data/news-articles";
import { mockPlayers } from "@/src/db/seed-data/players";
import { mockSponsors } from "@/src/db/seed-data/sponsors";
import { mockSquads } from "@/src/db/seed-data/squads";
import { tickerItems } from "@/src/db/seed-data/tickerItem";
import { events } from "@/src/db/seed-data/timelineEvent";
import { mockTrophies } from "@/src/db/seed-data/trophies";
import { mockVideos } from "@/src/db/seed-data/videos";
import type { Gallery, Match, News, Video } from "@/src/types";

/**
 * Site content (news, videos, galleries, matches, players, standings ...) lives in SQLite.
 * The first time the tables are empty they are filled from src/db/seed-data (the old mock files),
 * so a fresh checkout still shows a full site. After that, edit the database - not the code.
 */
const SCHEMA = `
  CREATE TABLE IF NOT EXISTS content_news (
    id TEXT PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE,
    titleFa TEXT NOT NULL, titleEn TEXT NOT NULL,
    excerptFa TEXT NOT NULL, excerptEn TEXT NOT NULL,
    image TEXT NOT NULL,
    category TEXT NOT NULL,
    views INTEGER NOT NULL DEFAULT 0,
    featured INTEGER NOT NULL DEFAULT 0,
    publishedAt TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS content_news_pub ON content_news (publishedAt);

  CREATE TABLE IF NOT EXISTS content_videos (
    id TEXT PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE,
    titleFa TEXT NOT NULL, titleEn TEXT NOT NULL,
    category TEXT NOT NULL,
    thumbnail TEXT NOT NULL,
    src TEXT,
    duration INTEGER NOT NULL DEFAULT 0,
    views INTEGER NOT NULL DEFAULT 0,
    featured INTEGER NOT NULL DEFAULT 0,
    match TEXT,                                   -- JSON VideoMatch
    publishedAt TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS content_videos_cat ON content_videos (category, publishedAt);

  CREATE TABLE IF NOT EXISTS content_galleries (
    id TEXT PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    cover TEXT NOT NULL,
    category TEXT NOT NULL,
    photosCount INTEGER NOT NULL DEFAULT 0,
    views INTEGER NOT NULL DEFAULT 0,
    publishedAt TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS content_matches (
    id TEXT PRIMARY KEY,
    status TEXT NOT NULL,                         -- upcoming | live | finished
    kickoff TEXT NOT NULL,
    data TEXT NOT NULL                            -- JSON Match
  );
  CREATE INDEX IF NOT EXISTS content_matches_kick ON content_matches (status, kickoff);

  -- Small collections that are only ever read as a whole (players, trophies, sponsors, ticker,
  -- timeline, leagues + tables, head-to-head, academy ...). One row per item, the item is JSON.
  CREATE TABLE IF NOT EXISTS content_docs (
    collection TEXT NOT NULL,
    id TEXT NOT NULL,
    position INTEGER NOT NULL DEFAULT 0,
    data TEXT NOT NULL,
    PRIMARY KEY (collection, id)
  );
`;

const count = (table: string) =>
  (db.prepare(`SELECT COUNT(*) AS c FROM ${table}`).get() as { c: number }).c;

function seedAll() {
  const tx = db.transaction(() => {
    if (count("content_news") === 0) {
      const ins = db.prepare(
        `INSERT OR IGNORE INTO content_news (id, slug, titleFa, titleEn, excerptFa, excerptEn, image, category, views, featured, publishedAt)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      );
      const add = (n: News, featured: number) =>
        ins.run(n.id, n.slug, n.title.fa, n.title.en, n.excerpt.fa, n.excerpt.en, n.image, n.category, n.views, featured, n.publishedAt);
      mockNews.forEach((n) => add(n, 1));
      mockNewsArticles.forEach((n) => add(n, 0));
    }

    if (count("content_videos") === 0) {
      const ins = db.prepare(
        `INSERT OR IGNORE INTO content_videos (id, slug, titleFa, titleEn, category, thumbnail, src, duration, views, featured, match, publishedAt)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      );
      for (const v of mockVideos as Video[])
        ins.run(v.id, v.slug, v.title.fa, v.title.en, v.category, v.thumbnail, v.src ?? null, v.duration, v.views, v.featured ? 1 : 0, v.match ? JSON.stringify(v.match) : null, v.publishedAt);
    }

    if (count("content_galleries") === 0) {
      const ins = db.prepare(
        `INSERT OR IGNORE INTO content_galleries (id, slug, title, cover, category, photosCount, views, publishedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      );
      for (const g of mockGalleries as Gallery[])
        ins.run(g.id, g.slug, g.title, g.cover, g.category, g.photosCount, g.views, g.publishedAt);
    }

    if (count("content_matches") === 0) {
      const ins = db.prepare(`INSERT OR IGNORE INTO content_matches (id, status, kickoff, data) VALUES (?, ?, ?, ?)`);
      for (const x of [...mockUpcomingMatches, ...mockResultMatches, mockNextMatch, mockLastMatch] as Match[])
        ins.run(x.id, x.status, x.kickoff, JSON.stringify(x));
    }

    if (count("content_docs") === 0) {
      const ins = db.prepare(`INSERT OR REPLACE INTO content_docs (collection, id, position, data) VALUES (?, ?, ?, ?)`);
      const put = <T,>(collection: string, items: T[], id: (x: T) => string = (x) => String((x as { id: unknown }).id)) =>
        items.forEach((x, i) => ins.run(collection, id(x), i, JSON.stringify(x)));
      put("players", mockPlayers);
      put("trophies", mockTrophies);
      put("sponsors", mockSponsors);
      put("ticker", tickerItems);
      put("timeline", events, (x) => x.year);
      put("leagues", mockLeagues, (x) => x.slug);
      put("academy-photos", (mockAcademyPhotos as string[]).map((src, i) => ({ id: String(i), src })));
      put("academy-slots", mockRegistrationSlots);
      Object.entries(mockSquads).forEach(([slug, squad], i) => ins.run("squads", slug, i, JSON.stringify(squad)));
      Object.entries(mockHeadToHead).forEach(([teamId, h], i) => ins.run("h2h", teamId, i, JSON.stringify(h)));
    }
  });
  tx();
}

declare global {
  var __contentReady: boolean | undefined;
}

export function ensureContent() {
  if (globalThis.__contentReady) return;
  db.exec(SCHEMA);
  seedAll();
  globalThis.__contentReady = true;
}

ensureContent();
export const contentDb = db;
