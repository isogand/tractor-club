import "server-only";
import * as webpush from "web-push";
import { fanDb as db } from "@/src/lib/fan/schema";
import type { NewNotification } from "./notifications";

/**
 * Browser push. Needs three environment variables (make the keys once with `npx web-push generate-vapid-keys`):
 *   VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT (mailto:you@club.com or the site URL)
 * Without them everything here quietly does nothing, so the site works the same as before.
 */
const publicKey = process.env.VAPID_PUBLIC_KEY;
const privateKey = process.env.VAPID_PRIVATE_KEY;
const subject = process.env.VAPID_SUBJECT ?? "mailto:info@tractor-club.com";

export const pushEnabled = Boolean(publicKey && privateKey);
export const vapidPublicKey = publicKey ?? null;
if (pushEnabled) webpush.setVapidDetails(subject, publicKey!, privateKey!);

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

interface Sub {
  endpoint: string;
  p256dh: string;
  auth: string;
  locale: "fa" | "en";
}

/** Sends one notification to every browser the given people subscribed. Never throws, never blocks the caller. */
export function pushToUsers(userIds: string[], n: NewNotification) {
  if (!pushEnabled || userIds.length === 0) return;
  void send(userIds, n).catch((e) => console.error("[push]", e));
}

async function send(userIds: string[], n: NewNotification) {
  const subs: Sub[] = [];
  for (let i = 0; i < userIds.length; i += 500) {
    const chunk = userIds.slice(i, i + 500);
    subs.push(
      ...(db
        .prepare(
          `SELECT endpoint, p256dh, auth, locale FROM push_subscriptions WHERE userId IN (${chunk.map(() => "?").join(",")})`,
        )
        .all(...chunk) as Sub[]),
    );
  }

  const gone = db.prepare(`DELETE FROM push_subscriptions WHERE endpoint = ?`);
  for (let i = 0; i < subs.length; i += 50) {
    await Promise.all(
      subs.slice(i, i + 50).map(async (s) => {
        const body = JSON.stringify({
          title: n.title[s.locale],
          body: n.body?.[s.locale] ?? "",
          url: `${BASE_PATH}/${s.locale}${n.href ?? ""}`,
          tag: n.type,
        });
        try {
          await webpush.sendNotification(
            { endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
            body,
            { TTL: 3600 },
          );
        } catch (e) {
          const status = (e as { statusCode?: number }).statusCode;
          if (status === 404 || status === 410) gone.run(s.endpoint); // the person removed the permission or the app
        }
      }),
    );
  }
}

export function saveSubscription(
  userId: string,
  s: { endpoint: string; p256dh: string; auth: string; locale: "fa" | "en" },
) {
  db.transaction(() => {
    db.prepare(
      `INSERT INTO push_subscriptions (endpoint, userId, p256dh, auth, locale, createdAt) VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT (endpoint) DO UPDATE SET userId = excluded.userId, p256dh = excluded.p256dh, auth = excluded.auth, locale = excluded.locale`,
    ).run(
      s.endpoint,
      userId,
      s.p256dh,
      s.auth,
      s.locale,
      new Date().toISOString(),
    );
    // at most 5 devices per person: the oldest ones go
    db.prepare(
      `DELETE FROM push_subscriptions WHERE userId = ? AND endpoint NOT IN (SELECT endpoint FROM push_subscriptions WHERE userId = ? ORDER BY createdAt DESC LIMIT 5)`,
    ).run(userId, userId);
  })();
}

export const removeSubscription = (userId: string, endpoint: string) =>
  db
    .prepare(`DELETE FROM push_subscriptions WHERE userId = ? AND endpoint = ?`)
    .run(userId, endpoint);

export const hasSubscription = (userId: string, endpoint: string) =>
  Boolean(
    db
      .prepare(
        `SELECT 1 FROM push_subscriptions WHERE userId = ? AND endpoint = ?`,
      )
      .get(userId, endpoint),
  );
