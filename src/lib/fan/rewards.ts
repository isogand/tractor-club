import "server-only";
import { randomBytes, randomInt } from "node:crypto";
import { notify } from "@/src/lib/account/notifications";
import { accountDb } from "@/src/lib/account/schema";
import { fanDb as db } from "./schema";
import { COUPON_REWARDS, type CouponRewardKey } from "./levels";
import { fanLevel, pointsBalance, spendPoints } from "./points";

/** Same database connection as the account tables, so one transaction covers points + codes. */
void accountDb;

const DAY = 86_400_000;
// no 0/O/1/I: codes get read aloud and typed by hand
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const newCode = () => "FAN-" + Array.from(randomBytes(8), (b) => ALPHABET[b % ALPHABET.length]).join("");

export type RedeemResult =
  | { ok: true; code: string; expiresAt: string }
  | { ok: false; reason: "unknown_reward" | "not_enough_points" };

/** Turns points into a single-use discount code. All or nothing. */
export function redeemCoupon(userId: string, key: string): RedeemResult {
  const reward = COUPON_REWARDS.find((r) => r.key === key);
  if (!reward) return { ok: false, reason: "unknown_reward" };

  return db.transaction((): RedeemResult => {
    const code = newCode();
    if (!spendPoints(userId, "redeem", reward.cost, `coupon:${code}`)) return { ok: false, reason: "not_enough_points" };
    const now = new Date();
    const expiresAt = new Date(now.getTime() + reward.validDays * DAY).toISOString();
    db.prepare(
      `INSERT INTO discount_codes (code, kind, value, minSubtotal, maxDiscount, usageLimit, expiresAt) VALUES (?, ?, ?, ?, ?, 1, ?)`,
    ).run(code, reward.kind, reward.value, reward.minSubtotal, reward.maxDiscount, expiresAt);
    db.prepare(`INSERT INTO fan_redemptions (userId, rewardKey, cost, code, createdAt) VALUES (?, ?, ?, ?, ?)`).run(
      userId,
      reward.key,
      reward.cost,
      code,
      now.toISOString(),
    );
    return { ok: true, code, expiresAt };
  })();
}

export interface MyCoupon {
  code: string;
  rewardKey: string;
  createdAt: string;
  expiresAt: string | null;
  status: "ready" | "used" | "expired";
}
export interface DrawInfo {
  id: number;
  titleFa: string;
  titleEn: string;
  costPerEntry: number;
  maxEntries: number;
  winners: number;
  endsAt: string;
  drawnAt: string | null;
  myEntries: number;
  totalEntries: number;
  iWon: boolean;
}
export interface RewardsState {
  balance: number;
  level: string;
  coupons: MyCoupon[];
  draws: DrawInfo[];
}

export function rewardsState(userId: string): RewardsState {
  const now = Date.now();
  const coupons = (
    db
      .prepare(
        `SELECT r.code, r.rewardKey, r.createdAt, d.expiresAt, d.used, d.usageLimit
         FROM fan_redemptions r LEFT JOIN discount_codes d ON d.code = r.code
         WHERE r.userId = ? ORDER BY r.id DESC LIMIT 20`,
      )
      .all(userId) as { code: string; rewardKey: string; createdAt: string; expiresAt: string | null; used: number | null; usageLimit: number | null }[]
  ).map((r): MyCoupon => ({
    code: r.code,
    rewardKey: r.rewardKey,
    createdAt: r.createdAt,
    expiresAt: r.expiresAt,
    status: (r.used ?? 0) >= (r.usageLimit ?? 1) ? "used" : r.expiresAt && new Date(r.expiresAt).getTime() < now ? "expired" : "ready",
  }));

  // open draws, plus the ones drawn in the last 30 days (so a winner can see they won)
  const since = new Date(now - 30 * DAY).toISOString();
  const draws = (
    db
      .prepare(
        `SELECT t.id, t.titleFa, t.titleEn, t.costPerEntry, t.maxEntries, t.winners, t.endsAt, t.drawnAt,
           COALESCE((SELECT entries FROM ticket_draw_entries e WHERE e.drawId = t.id AND e.userId = ?), 0) AS myEntries,
           COALESCE((SELECT SUM(entries) FROM ticket_draw_entries e WHERE e.drawId = t.id), 0) AS totalEntries,
           EXISTS (SELECT 1 FROM ticket_draw_winners w WHERE w.drawId = t.id AND w.userId = ?) AS iWon
         FROM ticket_draws t
         WHERE t.drawnAt IS NULL OR t.drawnAt >= ?
         ORDER BY t.endsAt ASC`,
      )
      .all(userId, userId, since) as (Omit<DrawInfo, "iWon"> & { iWon: number })[]
  ).map((d) => ({ ...d, iWon: d.iWon === 1 }));

  return { balance: pointsBalance(userId), level: fanLevel(userId).level, coupons, draws };
}

export type EnterResult =
  | { ok: true; entries: number }
  | { ok: false; reason: "no_draw" | "closed" | "limit" | "not_enough_points" };

/** Buys draw entries with points (one transaction: points and entries move together). */
export function enterDraw(userId: string, drawId: number, count = 1): EnterResult {
  if (!Number.isInteger(drawId) || !Number.isInteger(count) || count < 1 || count > 20) return { ok: false, reason: "no_draw" };
  return db.transaction((): EnterResult => {
    const d = db.prepare(`SELECT * FROM ticket_draws WHERE id = ?`).get(drawId) as
      | { id: number; costPerEntry: number; maxEntries: number; endsAt: string; drawnAt: string | null }
      | undefined;
    if (!d) return { ok: false, reason: "no_draw" };
    if (d.drawnAt || new Date(d.endsAt).getTime() <= Date.now()) return { ok: false, reason: "closed" };

    const mine = (db.prepare(`SELECT entries FROM ticket_draw_entries WHERE drawId = ? AND userId = ?`).get(drawId, userId) as { entries: number } | undefined)?.entries ?? 0;
    if (mine + count > d.maxEntries) return { ok: false, reason: "limit" };

    // refKey is unique per (draw, entry number), so a double click can never charge the same entry twice
    for (let i = 1; i <= count; i++) {
      if (!spendPoints(userId, "draw", d.costPerEntry, `draw:${drawId}:${mine + i}`)) {
        throw new NotEnoughPoints(); // rolls the whole transaction back
      }
    }
    db.prepare(
      `INSERT INTO ticket_draw_entries (drawId, userId, entries) VALUES (?, ?, ?)
       ON CONFLICT (drawId, userId) DO UPDATE SET entries = entries + excluded.entries`,
    ).run(drawId, userId, count);
    return { ok: true, entries: mine + count };
  })();
}
class NotEnoughPoints extends Error {}

/** wraps enterDraw so the rolled-back "not enough points" becomes a normal result */
export function tryEnterDraw(userId: string, drawId: number, count = 1): EnterResult {
  try {
    return enterDraw(userId, drawId, count);
  } catch (e) {
    if (e instanceof NotEnoughPoints) return { ok: false, reason: "not_enough_points" };
    throw e;
  }
}

// ---------- for the club (called from /api/cron/draws, protected by CRON_SECRET) ----------

export function createDraw(o: { titleFa: string; titleEn: string; costPerEntry: number; maxEntries?: number; winners?: number; endsAt: string }) {
  const ends = new Date(o.endsAt);
  if (Number.isNaN(ends.getTime())) throw new Error("endsAt must be a date");
  const r = db
    .prepare(`INSERT INTO ticket_draws (titleFa, titleEn, costPerEntry, maxEntries, winners, endsAt, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?)`)
    .run(o.titleFa, o.titleEn, o.costPerEntry, o.maxEntries ?? 5, o.winners ?? 1, ends.toISOString(), new Date().toISOString());
  return Number(r.lastInsertRowid);
}

/** Picks the winners (every entry is one ticket in the hat; nobody wins twice) and tells them. Runs once per draw. */
export function runDraw(drawId: number): { ok: true; winners: string[] } | { ok: false; reason: "no_draw" | "already_drawn" | "not_ended" } {
  return db.transaction((): { ok: true; winners: string[] } | { ok: false; reason: "no_draw" | "already_drawn" | "not_ended" } => {
    const d = db.prepare(`SELECT * FROM ticket_draws WHERE id = ?`).get(drawId) as
      | { id: number; titleFa: string; titleEn: string; winners: number; endsAt: string; drawnAt: string | null }
      | undefined;
    if (!d) return { ok: false, reason: "no_draw" };
    if (d.drawnAt) return { ok: false, reason: "already_drawn" };
    if (new Date(d.endsAt).getTime() > Date.now()) return { ok: false, reason: "not_ended" };

    const pool = db.prepare(`SELECT userId, entries FROM ticket_draw_entries WHERE drawId = ?`).all(drawId) as { userId: string; entries: number }[];
    const chosen: string[] = [];
    const left = pool.map((p) => ({ ...p }));
    while (chosen.length < d.winners && left.length > 0) {
      const total = left.reduce((s, p) => s + p.entries, 0);
      let pick = randomInt(total);
      const index = left.findIndex((p) => (pick -= p.entries) < 0);
      chosen.push(left[index].userId);
      left.splice(index, 1);
    }
    const ins = db.prepare(`INSERT INTO ticket_draw_winners (drawId, userId) VALUES (?, ?)`);
    for (const id of chosen) ins.run(drawId, id);
    db.prepare(`UPDATE ticket_draws SET drawnAt = ? WHERE id = ?`).run(new Date().toISOString(), drawId);

    for (const id of chosen) {
      notify(id, {
        type: "promo",
        title: { fa: `برنده‌ی قرعه‌کشی شدی: ${d.titleFa}`, en: `You won the draw: ${d.titleEn}` },
        body: { fa: "تبریک! تیم باشگاه برای هماهنگی بلیت با تو تماس می‌گیرد.", en: "Congratulations! The club team will contact you to arrange the ticket." },
        href: "/profile/rewards",
        action: { fa: "مشاهده", en: "View" },
      });
    }
    return { ok: true, winners: chosen };
  })();
}

export type { CouponRewardKey };
