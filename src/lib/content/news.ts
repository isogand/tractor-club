import "server-only";
import type { Category, Locale, News, NewsItem } from "@/src/types";
import { contentDb as db, ensureContent } from "./schema";
import { likeEscape, sqlNorm } from "./text";

ensureContent();

export type NewsSort = "newest" | "oldest" | "views";

export interface NewsQuery {
  locale: Locale;
  category?: Category;
  sort?: NewsSort;
  /** Text to look for in the title and the excerpt */
  q?: string;
  /** YYYY-MM-DD, inclusive */
  from?: string;
  /** YYYY-MM-DD, inclusive */
  to?: string;
  limit?: number;
  featured?: boolean;
}

export interface NewsResult {
  items: NewsItem[];
  total: number;
}

interface Row {
  id: string; slug: string; titleFa: string; titleEn: string; excerptFa: string; excerptEn: string;
  image: string; category: Category; views: number; publishedAt: string;
}

const COLS = `id, slug, titleFa, titleEn, excerptFa, excerptEn, image, category, views, publishedAt`;

const toItem = (r: Row, locale: Locale): NewsItem => ({
  id: r.id, slug: r.slug, image: r.image, category: r.category, views: r.views, publishedAt: r.publishedAt,
  title: locale === "fa" ? r.titleFa : r.titleEn,
  excerpt: locale === "fa" ? r.excerptFa : r.excerptEn,
});


export function queryNews({ locale, category, sort = "newest", q, from, to, limit = 9, featured }: NewsQuery): NewsResult {
  const where: string[] = [];
  const args: (string | number)[] = [];
  if (category) { where.push("category = ?"); args.push(category); }
  if (featured) where.push("featured = 1");
  if (from) { where.push("publishedAt >= ?"); args.push(new Date(`${from}T00:00:00`).toISOString()); }
  if (to) { where.push("publishedAt <= ?"); args.push(new Date(`${to}T23:59:59.999`).toISOString()); }
  if (q?.trim()) {
    const n = likeEscape(q);
    where.push(`(${sqlNorm("titleFa")} LIKE ? ESCAPE '\\' OR titleEn LIKE ? ESCAPE '\\' OR ${sqlNorm("excerptFa")} LIKE ? ESCAPE '\\' OR excerptEn LIKE ? ESCAPE '\\')`);
    args.push(n, n, n, n);
  }
  const w = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const order = sort === "views" ? "views DESC, publishedAt DESC" : sort === "oldest" ? "publishedAt ASC" : "publishedAt DESC";

  const total = (db.prepare(`SELECT COUNT(*) AS c FROM content_news ${w}`).get(...args) as { c: number }).c;
  const rows = db.prepare(`SELECT ${COLS} FROM content_news ${w} ORDER BY ${order} LIMIT ?`).all(...args, Math.min(Math.max(limit, 1), 100)) as Row[];
  return { items: rows.map((r) => toItem(r, locale)), total };
}

export function getNewsBySlug(slug: string): News | null {
  const r = db.prepare(`SELECT ${COLS} FROM content_news WHERE slug = ?`).get(slug) as Row | undefined;
  if (!r) return null;
  return {
    id: r.id, slug: r.slug, image: r.image, category: r.category, views: r.views, publishedAt: r.publishedAt,
    title: { fa: r.titleFa, en: r.titleEn }, excerpt: { fa: r.excerptFa, en: r.excerptEn },
  };
}

/** Articles flagged for the home page, with both languages (the card picks one) */
export function featuredNews(limit = 6): News[] {
  const rows = db.prepare(`SELECT ${COLS} FROM content_news WHERE featured = 1 ORDER BY publishedAt DESC LIMIT ?`).all(limit) as Row[];
  return rows.map((r) => ({
    id: r.id, slug: r.slug, image: r.image, category: r.category, views: r.views, publishedAt: r.publishedAt,
    title: { fa: r.titleFa, en: r.titleEn }, excerpt: { fa: r.excerptFa, en: r.excerptEn },
  }));
}
