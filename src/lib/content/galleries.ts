import "server-only";
import type { Category, Gallery, GalleryDetail } from "@/src/types";
import { mockPhoto } from "@/src/lib/images";
import { contentDb as db, ensureContent } from "./schema";
import { likeEscape, sqlNorm } from "./text";

ensureContent();

export type GallerySort = "newest" | "oldest" | "views";
const COLS = `id, slug, title, cover, category, photosCount, views, publishedAt`;

export function queryGalleries(o: { category?: Category; sort?: GallerySort; limit?: number; q?: string } = {}) {
  const where: string[] = [];
  const args: (string | number)[] = [];
  if (o.category) { where.push("category = ?"); args.push(o.category); }
  if (o.q?.trim()) { where.push(`${sqlNorm("title")} LIKE ? ESCAPE '\\'`); args.push(likeEscape(o.q)); }
  const w = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const order = o.sort === "views" ? "views DESC, publishedAt DESC" : o.sort === "oldest" ? "publishedAt ASC" : "publishedAt DESC";
  const total = (db.prepare(`SELECT COUNT(*) AS c FROM content_galleries ${w}`).get(...args) as { c: number }).c;
  const items = db.prepare(`SELECT ${COLS} FROM content_galleries ${w} ORDER BY ${order} LIMIT ?`).all(...args, Math.min(o.limit ?? 9, 100)) as Gallery[];
  return { items, total };
}

/** One gallery with its photos. (Photos are placeholders until a real photos table exists.) */
export function findGallery(slug: string): GalleryDetail | null {
  const g = db.prepare(`SELECT ${COLS} FROM content_galleries WHERE slug = ?`).get(slug) as Gallery | undefined;
  if (!g) return null;
  const photos = Array.from({ length: g.photosCount }, (_, i) => ({
    id: `${g.id}-photo-${i + 1}`, src: mockPhoto, width: 1600, height: 1067,
  }));
  return { ...g, photos };
}
