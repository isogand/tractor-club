import "server-only";
import type { Match } from "@/src/types";
import { contentDb as db, ensureContent } from "./schema";

ensureContent();

const read = (rows: { data: string }[]) => rows.map((r) => JSON.parse(r.data) as Match);

/** The soonest match that has not been played yet */
export function nextMatch(): Match | null {
  const r = db.prepare(`SELECT data FROM content_matches WHERE status IN ('upcoming','live') ORDER BY kickoff ASC LIMIT 1`).get() as { data: string } | undefined;
  return r ? (JSON.parse(r.data) as Match) : null;
}
export function lastMatch(): Match | null {
  const r = db.prepare(`SELECT data FROM content_matches WHERE status = 'finished' ORDER BY kickoff DESC LIMIT 1`).get() as { data: string } | undefined;
  return r ? (JSON.parse(r.data) as Match) : null;
}
/** Soonest first */
export const upcomingMatches = () => read(db.prepare(`SELECT data FROM content_matches WHERE status IN ('upcoming','live') ORDER BY kickoff ASC`).all() as { data: string }[]);
/** Newest first */
export const resultMatches = () => read(db.prepare(`SELECT data FROM content_matches WHERE status = 'finished' ORDER BY kickoff DESC`).all() as { data: string }[]);

export function matchById(id: string): Match | null {
  const r = db.prepare(`SELECT data FROM content_matches WHERE id = ?`).get(id) as { data: string } | undefined;
  return r ? (JSON.parse(r.data) as Match) : null;
}

/** Upcoming matches that start within `ms` from now (for the reminder sweep). */
export const listUpcomingForSweep = (ms: number) =>
  read(
    db
      .prepare(`SELECT data FROM content_matches WHERE status = 'upcoming' AND kickoff <= ? ORDER BY kickoff ASC`)
      .all(new Date(Date.now() + ms).toISOString()) as { data: string }[],
  );

export const listLiveForSweep = () =>
  read(db.prepare(`SELECT data FROM content_matches WHERE status = 'live'`).all() as { data: string }[]);

/** Finished matches whose kick-off was at most `ms` ago. */
export const listRecentFinishedForSweep = (ms: number) =>
  read(
    db
      .prepare(`SELECT data FROM content_matches WHERE status = 'finished' AND kickoff >= ?`)
      .all(new Date(Date.now() - ms).toISOString()) as { data: string }[],
  );
