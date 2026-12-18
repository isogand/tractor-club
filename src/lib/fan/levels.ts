/** Pure data, no database: safe to import from client components too. */
export type FanLevelKey = "bronze" | "silver" | "gold";

export const LEVELS: readonly { key: FanLevelKey; from: number }[] = [
  { key: "bronze", from: 0 },
  { key: "silver", from: 300 },
  { key: "gold", from: 1000 },
];

/** What each action is worth. Change a number here and the whole site follows. */
export const POINTS = {
  predictionPlaced: 2,
  predictionOutcome: 10, // right winner (or a draw)
  predictionExact: 25, // exact score (instead of the 10 above)
  referral: 100, // a friend finished signing up with your code
  review: 10, // one review per product
  orderPer: 10_000, // one point for every 10,000 Toman paid
  orderMax: 500, // cap per order
} as const;

export type FanReason =
  | "prediction_placed"
  | "prediction_outcome"
  | "prediction_exact"
  | "order"
  | "referral"
  | "review"
  | "redeem" // points spent on a discount code (negative)
  | "draw"; // points spent on ticket-draw entries (negative)

export interface LevelInfo {
  level: FanLevelKey;
  points: number;
  /** start of the current level */
  from: number;
  /** points needed for the next level, null at the top */
  next: number | null;
  nextLevel: FanLevelKey | null;
  /** 0..1 progress inside the current level (1 at the top) */
  progress: number;
}

export function levelFor(points: number): LevelInfo {
  const p = Math.max(0, Math.floor(points));
  let i = 0;
  for (let k = 0; k < LEVELS.length; k++) if (p >= LEVELS[k].from) i = k;
  const cur = LEVELS[i];
  const nxt = LEVELS[i + 1];
  return {
    level: cur.key,
    points: p,
    from: cur.from,
    next: nxt ? nxt.from : null,
    nextLevel: nxt ? nxt.key : null,
    progress: nxt ? Math.min(1, (p - cur.from) / (nxt.from - cur.from)) : 1,
  };
}

/** The three outcomes of a score line, from the club's point of view. */
export const outcomeOf = (club: number, opponent: number): "win" | "draw" | "loss" =>
  club > opponent ? "win" : club === opponent ? "draw" : "loss";


/**
 * What points can buy. Edit the numbers here (they are business decisions): the rewards page,
 * the checks and the generated discount codes all read this list.
 * A coupon is a single-use code that works at checkout like any other discount code.
 */
export const COUPON_REWARDS = [
  { key: "coupon_small", cost: 150, kind: "percent", value: 5, maxDiscount: 300_000, minSubtotal: 1_000_000, validDays: 60 },
  { key: "coupon_big", cost: 400, kind: "percent", value: 10, maxDiscount: 700_000, minSubtotal: 2_000_000, validDays: 60 },
] as const;
export type CouponRewardKey = (typeof COUPON_REWARDS)[number]["key"];
