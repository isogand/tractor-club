import "server-only";
import type { Locale, Video, VideoCategory, VideoItem } from "@/src/types";
import { contentDb as db, ensureContent } from "./schema";
import { likeEscape, sqlNorm } from "./text";

ensureContent();

export type VideoSort = "newest" | "oldest" | "views";

interface Row {
  id: string; slug: string; titleFa: string; titleEn: string; category: VideoCategory; thumbnail: string;
  src: string | null; duration: number; views: number; featured: number; match: string | null; publishedAt: string;
}

const COLS = `id, slug, titleFa, titleEn, category, thumbnail, src, duration, views, featured, match, publishedAt`;

const toVideo = (r: Row): Video => ({
  id: r.id, slug: r.slug, title: { fa: r.titleFa, en: r.titleEn }, category: r.category, thumbnail: r.thumbnail,
  src: r.src ?? undefined, duration: r.duration, views: r.views, publishedAt: r.publishedAt,
  match: r.match ? JSON.parse(r.match) : undefined, featured: r.featured === 1 || undefined,
});
const toItem = (r: Row, locale: Locale): VideoItem => {
  const { title: _t, ...rest } = toVideo(r);
  void _t;
  return { ...rest, title: locale === "fa" ? r.titleFa : r.titleEn };
};

const order = (sort: VideoSort) =>
  sort === "views" ? "views DESC, publishedAt DESC" : sort === "oldest" ? "publishedAt ASC" : "publishedAt DESC";

export function queryVideos(o: { locale: Locale; category?: VideoCategory; sort?: VideoSort; limit?: number; q?: string }) {
  const where: string[] = [];
  const args: (string | number)[] = [];
  if (o.category) { where.push("category = ?"); args.push(o.category); }
  if (o.q?.trim()) { where.push(`(${sqlNorm("titleFa")} LIKE ? ESCAPE '\\' OR titleEn LIKE ? ESCAPE '\\')`); args.push(likeEscape(o.q), likeEscape(o.q)); }
  const w = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const total = (db.prepare(`SELECT COUNT(*) AS c FROM content_videos ${w}`).get(...args) as { c: number }).c;
  const rows = db.prepare(`SELECT ${COLS} FROM content_videos ${w} ORDER BY ${order(o.sort ?? "newest")} LIMIT ?`).all(...args, Math.min(o.limit ?? 9, 100)) as Row[];
  return { items: rows.map((r) => toItem(r, o.locale)), total };
}

export function findVideo(slug: string, locale: Locale): VideoItem | null {
  const r = db.prepare(`SELECT ${COLS} FROM content_videos WHERE slug = ?`).get(slug) as Row | undefined;
  return r ? toItem(r, locale) : null;
}

/** Same category first, then the newest of the rest */
export function relatedVideos(video: VideoItem, locale: Locale, count = 9): VideoItem[] {
  const rows = db
    .prepare(`SELECT ${COLS} FROM content_videos WHERE id != ? ORDER BY (category = ?) DESC, publishedAt DESC LIMIT ?`)
    .all(video.id, video.category, count) as Row[];
  return rows.map((r) => toItem(r, locale));
}

export function heroVideos(locale: Locale): VideoItem[] {
  return (db.prepare(`SELECT ${COLS} FROM content_videos WHERE featured = 1 ORDER BY publishedAt DESC`).all() as Row[]).map((r) => toItem(r, locale));
}
