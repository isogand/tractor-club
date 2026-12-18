import "server-only";
import { fanDb as db } from "./schema";
import { levelFor, POINTS, type FanReason, type LevelInfo } from "./levels";

export * from "./levels";

/** Gives points once for a (person, reason, thing) triple. Returns true when it really paid. */
export function awardPoints(userId: string, reason: FanReason, points: number, refKey: string): boolean {
  if (points <= 0) return false;
  return (
    db
      .prepare(`INSERT OR IGNORE INTO fan_points (userId, reason, points, refKey, createdAt) VALUES (?, ?, ?, ?, ?)`)
      .run(userId, reason, points, refKey, new Date().toISOString()).changes === 1
  );
}

/** Everything the fan ever EARNED. The level is based on this, so spending points never lowers it. */
export const totalPoints = (userId: string) =>
  (db.prepare(`SELECT COALESCE(SUM(points), 0) AS p FROM fan_points WHERE userId = ? AND points > 0`).get(userId) as { p: number }).p;

/** What can be spent right now: earned minus spent. */
export const pointsBalance = (userId: string) =>
  (db.prepare(`SELECT COALESCE(SUM(points), 0) AS p FROM fan_points WHERE userId = ?`).get(userId) as { p: number }).p;

/**
 * Takes points for something (a coupon, a draw entry). Returns false when the balance is too low.
 * Call it inside db.transaction(...) together with whatever the points buy, so both happen or neither.
 */
export function spendPoints(userId: string, reason: "redeem" | "draw", cost: number, refKey: string): boolean {
  if (!Number.isInteger(cost) || cost <= 0 || pointsBalance(userId) < cost) return false;
  return (
    db
      .prepare(`INSERT OR IGNORE INTO fan_points (userId, reason, points, refKey, createdAt) VALUES (?, ?, ?, ?, ?)`)
      .run(userId, reason, -cost, refKey, new Date().toISOString()).changes === 1
  );
}

export const fanLevel = (userId: string): LevelInfo => levelFor(totalPoints(userId));

export interface PointsEntry { id: number; reason: FanReason; points: number; refKey: string; createdAt: string }

export const recentPoints = (userId: string, limit = 6) =>
  db
    .prepare(`SELECT id, reason, points, refKey, createdAt FROM fan_points WHERE userId = ? ORDER BY id DESC LIMIT ?`)
    .all(userId, limit) as PointsEntry[];

// ---- hooks used by the rest of the site ----

/** 1 point per 10,000 Toman, capped. Call when an order is paid (or placed as pay-on-delivery). */
export function awardForOrder(orderId: number) {
  const o = db.prepare(`SELECT userId, number, total FROM shop_orders WHERE id = ?`).get(orderId) as
    | { userId: string; number: string; total: number }
    | undefined;
  if (!o) return;
  const pts = Math.min(POINTS.orderMax, Math.floor(o.total / POINTS.orderPer));
  awardPoints(o.userId, "order", pts, o.number);
}

/** The person who invited a new fan gets their points once the invited one finishes signing up. */
export function awardForReferral(inviterFanNumber: string, invitedUserId: string) {
  const inviter = db.prepare(`SELECT id FROM "user" WHERE fanNumber = ?`).get(inviterFanNumber) as { id: string } | undefined;
  if (inviter && inviter.id !== invitedUserId) awardPoints(inviter.id, "referral", POINTS.referral, invitedUserId);
}

export const awardForReview = (userId: string, productId: number) =>
  awardPoints(userId, "review", POINTS.review, String(productId));
