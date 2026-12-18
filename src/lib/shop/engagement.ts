import type { Review, RatingSummary } from "@/src/types";
import { shopDb as db } from "./schema";

// ---------- likes ----------

export const setLike = db.transaction(
  (userId: string, productId: number, liked: boolean) => {
    if (liked) {
      db.prepare(
        `INSERT OR IGNORE INTO shop_likes (userId, productId, createdAt) VALUES (?, ?, ?)`,
      ).run(userId, productId, new Date().toISOString());
    } else {
      db.prepare(
        `DELETE FROM shop_likes WHERE userId = ? AND productId = ?`,
      ).run(userId, productId);
    }
    return (
      db
        .prepare(`SELECT COUNT(*) AS count FROM shop_likes WHERE productId = ?`)
        .get(productId) as {
        count: number;
      }
    ).count;
  },
);

export function likedProductIds(userId: string): number[] {
  return (
    db
      .prepare(`SELECT productId FROM shop_likes WHERE userId = ?`)
      .all(userId) as {
      productId: number;
    }[]
  ).map((row) => row.productId);
}

// ---------- reviews ----------

/** Writes the review of this user, or replaces the one they wrote before. */
export function saveReview(input: {
  userId: string;
  productId: number;
  rating: number;
  body: string;
}) {
  const at = new Date().toISOString();
  db.prepare(
    `INSERT INTO shop_reviews (productId, userId, rating, body, createdAt, updatedAt)
     VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT (productId, userId) DO UPDATE SET rating = excluded.rating, body = excluded.body, updatedAt = excluded.updatedAt`,
  ).run(input.productId, input.userId, input.rating, input.body, at, at);
}

/** Newest first. `verified` = the author has a paid order with this product. */
export function getReviews(
  productId: number,
  currentUserId: string | null,
  limit = 20,
): Review[] {
  const rows = db
    .prepare(
      `SELECT r.id, r.rating, r.body, r.createdAt, r.userId, u.firstName, u.lastName,
         EXISTS (
           SELECT 1 FROM shop_order_items i JOIN shop_orders o ON o.id = i.orderId
           WHERE i.productId = r.productId AND o.userId = r.userId
             AND o.status IN ('paid', 'processing', 'shipped', 'delivered')
         ) AS verified
       FROM shop_reviews r JOIN "user" u ON u.id = r.userId
       WHERE r.productId = ? AND r.approved = 1
       ORDER BY r.createdAt DESC LIMIT ?`,
    )
    .all(productId, limit) as {
    id: number;
    rating: number;
    body: string;
    createdAt: string;
    userId: string;
    firstName: string | null;
    lastName: string | null;
    verified: number;
  }[];

  return rows.map((row) => ({
    id: row.id,
    rating: row.rating,
    body: row.body,
    createdAt: row.createdAt,
    // first name and the first letter of the last name: no full names on a public page
    author:
      [row.firstName, row.lastName ? `${[...row.lastName][0]}.` : ""]
        .filter(Boolean)
        .join(" ") || "—",
    verified: row.verified === 1,
    mine: row.userId === currentUserId,
  }));
}

export function getRatingSummary(productId: number): RatingSummary {
  const rows = db
    .prepare(
      `SELECT rating, COUNT(*) AS count FROM shop_reviews WHERE productId = ? AND approved = 1 GROUP BY rating`,
    )
    .all(productId) as { rating: number; count: number }[];

  const distribution = [5, 4, 3, 2, 1].map(
    (stars) => rows.find((row) => row.rating === stars)?.count ?? 0,
  );
  const count = distribution.reduce((sum, value) => sum + value, 0);
  const total = [5, 4, 3, 2, 1].reduce(
    (sum, stars, i) => sum + stars * distribution[i],
    0,
  );
  return {
    average: count ? Math.round((total / count) * 10) / 10 : 0,
    count,
    distribution,
  };
}

/** The user's own review of a product, to fill the form (null if none) */
export function getMyReview(productId: number, userId: string) {
  return (
    (db
      .prepare(
        `SELECT rating, body FROM shop_reviews WHERE productId = ? AND userId = ?`,
      )
      .get(productId, userId) as
      | { rating: number; body: string }
      | undefined) ?? null
  );
}

// ---------- recently viewed ----------

const VIEW_DEDUPE_MINUTES = 30;
const VIEW_KEEP_DAYS = 90;

/**
 * A product page was really opened. The same person opening it again within 30 minutes
 * does not count twice. Signed-in users are matched by account, everybody by browser (cookie).
 */
export const recordView = db.transaction(
  (input: { productId: number; userId: string | null; visitorId: string }) => {
    const product = db
      .prepare(`SELECT 1 FROM shop_products WHERE id = ? AND active = 1`)
      .get(input.productId);
    if (!product) return;

    const since = new Date(
      Date.now() - VIEW_DEDUPE_MINUTES * 60_000,
    ).toISOString();
    const seen = db
      .prepare(
        `SELECT 1 FROM shop_views
         WHERE productId = ? AND viewedAt > ?
           AND (CASE WHEN ? IS NULL THEN userId IS NULL AND visitorId = ? ELSE userId = ? END)`,
      )
      .get(input.productId, since, input.userId, input.visitorId, input.userId);
    if (seen) return;

    db.prepare(
      `INSERT INTO shop_views (productId, userId, visitorId, viewedAt) VALUES (?, ?, ?, ?)`,
    ).run(
      input.productId,
      input.userId,
      input.visitorId,
      new Date().toISOString(),
    );
    db.prepare(`UPDATE shop_products SET views = views + 1 WHERE id = ?`).run(
      input.productId,
    );

    // keep the table small
    db.prepare(`DELETE FROM shop_views WHERE viewedAt < ?`).run(
      new Date(Date.now() - VIEW_KEEP_DAYS * 86_400_000).toISOString(),
    );
  },
);

/**
 * Ids of the products this person opened, latest first, each once.
 *  - signed in: what THIS ACCOUNT opened (on any browser);
 *  - signed out: only what this browser opened while it was signed out.
 * A view recorded while signed in is never shown to a signed-out browser, even though it carries
 * the same visitor cookie - that was the "I logged out and still saw my last product" bug.
 */
export function recentProductIds(input: {
  userId: string | null;
  visitorId: string | null;
  excludeId?: number;
  limit?: number;
}): number[] {
  const where = input.userId
    ? `v.userId = ?`
    : input.visitorId
      ? `v.userId IS NULL AND v.visitorId = ?`
      : null;
  if (!where) return [];

  return (
    db
      .prepare(
        `SELECT v.productId FROM shop_views v
         JOIN shop_products p ON p.id = v.productId AND p.active = 1
         WHERE ${where} AND v.productId != ?
         GROUP BY v.productId ORDER BY MAX(v.viewedAt) DESC LIMIT ?`,
      )
      .all(input.userId ?? input.visitorId, input.excludeId ?? 0, input.limit ?? 8) as {
      productId: number;
    }[]
  ).map((row) => row.productId);
}
