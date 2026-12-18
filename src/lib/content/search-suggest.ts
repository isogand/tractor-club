import "server-only";
import { fanDb as db } from "@/src/lib/fan/schema";
import type { Locale } from "@/src/types";
import { searchAll } from "./search";
import { normalizeFa } from "./text";

const clean = (s: string) => normalizeFa(s).toLowerCase().replace(/\s+/g, " ").trim().slice(0, 60);

/** Remember a search that found something (counts how often, so we can show the popular ones). */
export function recordSearch(raw: string) {
  const term = clean(raw);
  if (term.length < 2) return;
  db.prepare(
    `INSERT INTO search_terms (term, hits, lastAt) VALUES (?, 1, ?)
     ON CONFLICT (term) DO UPDATE SET hits = hits + 1, lastAt = excluded.lastAt`,
  ).run(term, new Date().toISOString());
}

/** Most searched words of the last 30 days (falls back to all time when it is quiet). */
export function popularSearches(limit = 6): string[] {
  const since = new Date(Date.now() - 30 * 86_400_000).toISOString();
  const rows = db
    .prepare(`SELECT term FROM search_terms WHERE lastAt >= ? ORDER BY hits DESC, lastAt DESC LIMIT ?`)
    .all(since, limit) as { term: string }[];
  if (rows.length >= limit) return rows.map((r) => r.term);
  return (db.prepare(`SELECT term FROM search_terms ORDER BY hits DESC, lastAt DESC LIMIT ?`).all(limit) as { term: string }[]).map((r) => r.term);
}

export type Suggestion =
  | { kind: "term"; label: string }
  | { kind: "page"; label: string; group: "players" | "products" | "news" | "videos"; href: string };

/** While typing: earlier searches that start the same way, then a few direct hits. */
export function suggest(q: string, locale: Locale): Suggestion[] {
  const text = q.trim().slice(0, 100);
  if (text.length < 2) return [];
  const needle = clean(text);

  const terms = (db
    .prepare(`SELECT term FROM search_terms WHERE term LIKE ? AND term != ? ORDER BY hits DESC LIMIT 3`)
    .all(`${needle.replace(/[%_]/g, "")}%`, needle) as { term: string }[]).map((r): Suggestion => ({ kind: "term", label: r.term }));

  const r = searchAll(text, locale, 2);
  const pages: Suggestion[] = [
    ...r.players.map((p): Suggestion => ({ kind: "page", group: "players", label: `${p.firstName} ${p.lastName}`, href: "/team-players/senior-team" })),
    ...r.products.map((p): Suggestion => ({ kind: "page", group: "products", label: p.name, href: `/shop/${p.slug}` })),
    ...r.news.map((n): Suggestion => ({ kind: "page", group: "news", label: n.title, href: `/news/${n.slug}` })),
    ...r.videos.map((v): Suggestion => ({ kind: "page", group: "videos", label: v.title, href: `/video/posts/${v.slug}` })),
  ];
  return [...terms, ...pages].slice(0, 7);
}
