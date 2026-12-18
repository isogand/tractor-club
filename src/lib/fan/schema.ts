import "server-only";
import { accountDb as db } from "@/src/lib/account/schema"; // makes sure the account tables exist first

/**
 * Tables for the fan side of the club: match predictions, the points ledger behind the fan
 * levels, and the small bookkeeping tables that stop an automatic notification from going out twice.
 * Runs once per process; safe to run again.
 */
const SCHEMA = `
  CREATE TABLE IF NOT EXISTS predictions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
    matchId TEXT NOT NULL,                 -- content_matches.id
    club INTEGER NOT NULL CHECK (club BETWEEN 0 AND 20),       -- goals Tractor scores
    opponent INTEGER NOT NULL CHECK (opponent BETWEEN 0 AND 20),
    createdAt TEXT NOT NULL,
    updatedAt TEXT NOT NULL,
    settledAt TEXT,                        -- set once the match is finished and the points are given
    points INTEGER NOT NULL DEFAULT 0,
    UNIQUE (userId, matchId)
  );
  CREATE INDEX IF NOT EXISTS predictions_match ON predictions (matchId);
  CREATE INDEX IF NOT EXISTS predictions_open ON predictions (settledAt);

  -- Every point a fan ever got. The level is the sum of this table, nothing is stored twice.
  CREATE TABLE IF NOT EXISTS fan_points (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
    reason TEXT NOT NULL,                  -- prediction_placed | prediction_outcome | prediction_exact | order | referral | review
    points INTEGER NOT NULL,
    refKey TEXT NOT NULL,                  -- what it was for: a match id, an order number ...
    createdAt TEXT NOT NULL,
    UNIQUE (userId, reason, refKey)        -- the same thing never pays twice
  );
  CREATE INDEX IF NOT EXISTS fan_points_user ON fan_points (userId, createdAt);
  CREATE INDEX IF NOT EXISTS fan_points_reason ON fan_points (reason, createdAt);

  -- One row per automatic message that was already sent (a reminder for a match, a price drop ...)
  CREATE TABLE IF NOT EXISTS notification_events (
    key TEXT PRIMARY KEY,
    createdAt TEXT NOT NULL
  );

  -- Words people searched for (only those that found something): feeds "popular searches"
  CREATE TABLE IF NOT EXISTS search_terms (
    term TEXT PRIMARY KEY,                 -- normalised: lower-case, Persian letters unified
    hits INTEGER NOT NULL DEFAULT 1,
    lastAt TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS search_terms_hits ON search_terms (hits DESC, lastAt DESC);

  -- Browsers that agreed to get push messages (one row per browser/device)
  CREATE TABLE IF NOT EXISTS push_subscriptions (
    endpoint TEXT PRIMARY KEY,
    userId TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
    p256dh TEXT NOT NULL,
    auth TEXT NOT NULL,
    locale TEXT NOT NULL DEFAULT 'fa',
    createdAt TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS push_subscriptions_user ON push_subscriptions (userId);

  -- Points spent on a discount code (the code itself lives in discount_codes)
  CREATE TABLE IF NOT EXISTS fan_redemptions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
    rewardKey TEXT NOT NULL,
    cost INTEGER NOT NULL,
    code TEXT NOT NULL,
    createdAt TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS fan_redemptions_user ON fan_redemptions (userId, id DESC);

  -- Ticket draws: fans spend points for entries, then somebody (the club) runs the draw
  CREATE TABLE IF NOT EXISTS ticket_draws (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    titleFa TEXT NOT NULL,
    titleEn TEXT NOT NULL,
    costPerEntry INTEGER NOT NULL CHECK (costPerEntry > 0),
    maxEntries INTEGER NOT NULL DEFAULT 5 CHECK (maxEntries > 0),   -- per fan
    winners INTEGER NOT NULL DEFAULT 1 CHECK (winners > 0),
    endsAt TEXT NOT NULL,
    drawnAt TEXT,
    createdAt TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS ticket_draw_entries (
    drawId INTEGER NOT NULL REFERENCES ticket_draws(id) ON DELETE CASCADE,
    userId TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
    entries INTEGER NOT NULL CHECK (entries > 0),
    PRIMARY KEY (drawId, userId)
  );
  CREATE TABLE IF NOT EXISTS ticket_draw_winners (
    drawId INTEGER NOT NULL REFERENCES ticket_draws(id) ON DELETE CASCADE,
    userId TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
    PRIMARY KEY (drawId, userId)
  );

  -- What a product looked like the last time we checked: lets us notice "cheaper" and "back in stock"
  CREATE TABLE IF NOT EXISTS shop_watch (
    productId INTEGER PRIMARY KEY REFERENCES shop_products(id) ON DELETE CASCADE,
    price INTEGER NOT NULL,
    sizesInStock TEXT NOT NULL DEFAULT '[]',   -- JSON array of sizes with stock > 0
    checkedAt TEXT NOT NULL
  );
`;

declare global {
  var __fanReady: boolean | undefined;
}

export function ensureFanSchema() {
  if (globalThis.__fanReady) return;
  db.exec(SCHEMA);
  globalThis.__fanReady = true;
}

ensureFanSchema();
export const fanDb = db;
