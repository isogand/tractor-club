import "server-only";
import { notify } from "@/src/lib/account/notifications";
import { matchById } from "@/src/lib/content/matches";
import { fanDb as db } from "./schema";
import { awardPoints, POINTS, outcomeOf } from "./points";

export interface Prediction {
  matchId: string;
  club: number;
  opponent: number;
  settled: boolean;
  /** points this prediction earned (0 until the match is over) */
  points: number;
}

export type SaveResult = "ok" | "locked" | "not_found";

/** A fan can change their mind until the whistle. */
export function savePrediction(userId: string, matchId: string, club: number, opponent: number): SaveResult {
  const match = matchById(matchId);
  if (!match) return "not_found";
  if (match.status !== "upcoming" || new Date(match.kickoff).getTime() <= Date.now()) return "locked";

  const at = new Date().toISOString();
  db.prepare(
    `INSERT INTO predictions (userId, matchId, club, opponent, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT (userId, matchId) DO UPDATE SET club = excluded.club, opponent = excluded.opponent, updatedAt = excluded.updatedAt`,
  ).run(userId, matchId, club, opponent, at, at);
  awardPoints(userId, "prediction_placed", POINTS.predictionPlaced, matchId);
  return "ok";
}

export function myPredictions(userId: string, matchIds: string[]): Record<string, Prediction> {
  if (matchIds.length === 0) return {};
  const rows = db
    .prepare(
      `SELECT matchId, club, opponent, settledAt, points FROM predictions
       WHERE userId = ? AND matchId IN (${matchIds.map(() => "?").join(",")})`,
    )
    .all(userId, ...matchIds) as { matchId: string; club: number; opponent: number; settledAt: string | null; points: number }[];
  return Object.fromEntries(
    rows.map((r) => [r.matchId, { matchId: r.matchId, club: r.club, opponent: r.opponent, settled: r.settledAt !== null, points: r.points }]),
  );
}

export interface Crowd { total: number; win: number; draw: number; loss: number }

/** How all the fans see each match: shares of win / draw / loss. */
export function crowdFor(matchIds: string[]): Record<string, Crowd> {
  if (matchIds.length === 0) return {};
  const rows = db
    .prepare(
      `SELECT matchId,
         COUNT(*) AS total,
         SUM(club > opponent) AS win,
         SUM(club = opponent) AS draw,
         SUM(club < opponent) AS loss
       FROM predictions WHERE matchId IN (${matchIds.map(() => "?").join(",")}) GROUP BY matchId`,
    )
    .all(...matchIds) as (Crowd & { matchId: string })[];
  return Object.fromEntries(rows.map((r) => [r.matchId, { total: r.total, win: r.win, draw: r.draw, loss: r.loss }]));
}

/**
 * Gives the points for every prediction whose match is over. Cheap to call often: it only touches
 * predictions that are not settled yet, and runs at most every 30 seconds per process.
 */
let lastSettle = 0;
export function settlePredictions(force = false) {
  const now = Date.now();
  if (!force && now - lastSettle < 30_000) return 0;
  lastSettle = now;

  const rows = db
    .prepare(
      `SELECT p.id, p.userId, p.matchId, p.club, p.opponent, m.data AS matchData
       FROM predictions p JOIN content_matches m ON m.id = p.matchId
       WHERE p.settledAt IS NULL AND m.status = 'finished'`,
    )
    .all() as { id: number; userId: string; matchId: string; club: number; opponent: number; matchData: string }[];

  const done = db.transaction(() => {
    const mark = db.prepare(`UPDATE predictions SET settledAt = ?, points = ? WHERE id = ?`);
    for (const r of rows) {
      const m = JSON.parse(r.matchData) as { score?: { club: number; opponent: number }; opponent: { name: string } };
      if (!m.score) continue; // finished but the score is not entered yet: wait
      const exact = r.club === m.score.club && r.opponent === m.score.opponent;
      const outcome = outcomeOf(r.club, r.opponent) === outcomeOf(m.score.club, m.score.opponent);
      const pts = exact ? POINTS.predictionExact : outcome ? POINTS.predictionOutcome : 0;
      mark.run(new Date().toISOString(), pts, r.id);
      if (pts > 0) awardPoints(r.userId, exact ? "prediction_exact" : "prediction_outcome", pts, r.matchId);
      const nf = new Intl.NumberFormat("fa-IR");
      const ne = new Intl.NumberFormat("en-GB");
      notify(r.userId, {
        type: "match",
        title: pts
          ? { fa: `پیش‌بینی‌ات درست بود! ${nf.format(pts)} امتیاز گرفتی`, en: `You called it: +${pts} points` }
          : { fa: "نتیجه‌ی پیش‌بینی‌ات آمد", en: "Your prediction result is in" },
        body: {
          fa: `تراکتور ${nf.format(m.score.club)} - ${nf.format(m.score.opponent)} ${m.opponent.name} · پیش‌بینی تو: ${nf.format(r.club)} - ${nf.format(r.opponent)}`,
          en: `Tractor ${ne.format(m.score.club)}-${ne.format(m.score.opponent)} ${m.opponent.name} · your pick: ${ne.format(r.club)}-${ne.format(r.opponent)}`,
        },
        href: "/match-center/predictions",
        action: { fa: "جدول رده‌بندی", en: "Leaderboard" },
      });
    }
  });
  done();
  return rows.length;
}

export type LeaderboardRange = "week" | "all";

export interface LeaderboardRow {
  rank: number;
  userId: string;
  name: string;
  points: number;
  exact: number;
  played: number;
  you: boolean;
}

/** "Ali R." — first name and the first letter of the last name: enough to recognise yourself, not enough to expose anyone. */
const shortName = (first: string | null, last: string | null) =>
  [first?.trim(), last?.trim() ? `${last.trim()[0]}.` : ""].filter(Boolean).join(" ") || "—";

/** Week = since Saturday 00:00 Tehran time (the Iranian week). */
function weekStart() {
  const tehran = new Date(Date.now() + 3.5 * 3_600_000);
  const sinceSaturday = (tehran.getUTCDay() + 1) % 7; // Sat=0 ... Fri=6
  tehran.setUTCHours(0, 0, 0, 0);
  return new Date(tehran.getTime() - sinceSaturday * 86_400_000 - 3.5 * 3_600_000).toISOString();
}

export function leaderboard(range: LeaderboardRange, viewerId: string | null, limit = 20) {
  const since = range === "week" ? weekStart() : "1970-01-01T00:00:00.000Z";
  const all = db
    .prepare(
      `SELECT f.userId, u.firstName, u.lastName,
         SUM(f.points) AS points,
         SUM(f.reason = 'prediction_exact') AS exact,
         (SELECT COUNT(*) FROM predictions p WHERE p.userId = f.userId AND p.settledAt IS NOT NULL AND p.settledAt >= ?) AS played
       FROM fan_points f JOIN "user" u ON u.id = f.userId
       WHERE f.reason IN ('prediction_outcome', 'prediction_exact') AND f.createdAt >= ?
       GROUP BY f.userId
       ORDER BY points DESC, exact DESC, played ASC, f.userId ASC`,
    )
    .all(since, since) as { userId: string; firstName: string | null; lastName: string | null; points: number; exact: number; played: number }[];

  const rows: LeaderboardRow[] = all.map((r, i) => ({
    rank: i + 1,
    userId: r.userId,
    name: shortName(r.firstName, r.lastName),
    points: r.points,
    exact: r.exact,
    played: r.played,
    you: r.userId === viewerId,
  }));
  const mine = viewerId ? rows.find((r) => r.you) ?? null : null;
  // userId is never sent to the browser
  const strip = ({ userId: _u, ...rest }: LeaderboardRow) => rest;
  return { top: rows.slice(0, limit).map(strip), mine: mine ? strip(mine) : null, total: rows.length };
}
