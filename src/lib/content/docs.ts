import "server-only";
import { contentDb as db, ensureContent } from "./schema";

ensureContent();

/** All items of a small collection, in their stored order. */
export function listDocs<T>(collection: string): T[] {
  return (
    db
      .prepare(`SELECT data FROM content_docs WHERE collection = ? ORDER BY position`)
      .all(collection) as { data: string }[]
  ).map((row) => JSON.parse(row.data) as T);
}

export function getDoc<T>(collection: string, id: string): T | null {
  const row = db
    .prepare(`SELECT data FROM content_docs WHERE collection = ? AND id = ?`)
    .get(collection, id) as { data: string } | undefined;
  return row ? (JSON.parse(row.data) as T) : null;
}

/** { id: item } for every item of a collection (head-to-head records are keyed by team id) */
export function docMap<T>(collection: string): Record<string, T> {
  const out: Record<string, T> = {};
  for (const row of db
    .prepare(`SELECT id, data FROM content_docs WHERE collection = ? ORDER BY position`)
    .all(collection) as { id: string; data: string }[])
    out[row.id] = JSON.parse(row.data) as T;
  return out;
}
