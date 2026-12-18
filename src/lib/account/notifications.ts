import "server-only";
import { accountDb as db } from "./schema";
import { pushToUsers } from "./push";

import { notificationTypes, type NotificationDTO, type NotificationType } from "./notifications-types";

export { notificationTypes };
export type { NotificationDTO, NotificationType };

interface Row {
  id: number; type: NotificationType; titleFa: string; titleEn: string; bodyFa: string; bodyEn: string;
  href: string | null; actionFa: string | null; actionEn: string | null; readAt: string | null; createdAt: string;
}

const map = (r: Row, locale: "fa" | "en"): NotificationDTO => ({
  id: r.id, type: r.type, href: r.href, read: r.readAt !== null, createdAt: r.createdAt,
  title: locale === "fa" ? r.titleFa : r.titleEn,
  body: locale === "fa" ? r.bodyFa : r.bodyEn,
  action: locale === "fa" ? r.actionFa : r.actionEn,
});

export interface NewNotification {
  type: NotificationType;
  title: { fa: string; en: string };
  body?: { fa: string; en: string };
  href?: string;
  action?: { fa: string; en: string };
}

const insert = () =>
  db.prepare(
    `INSERT INTO notifications (userId, type, titleFa, titleEn, bodyFa, bodyEn, href, actionFa, actionEn, createdAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  );

export function notify(userId: string, n: NewNotification) {
  insert().run(userId, n.type, n.title.fa, n.title.en, n.body?.fa ?? "", n.body?.en ?? "", n.href ?? null, n.action?.fa ?? null, n.action?.en ?? null, new Date().toISOString());
  pushToUsers([userId], n); // browsers that allowed push get it too
}

/** To everybody who has not switched that kind off in their profile (news | video | gallery | live). */
export function notifyAll(pref: "news" | "video" | "gallery" | "live", n: NewNotification) {
  const sent = db.transaction(() => {
    const users = db
      .prepare(`SELECT id, notifyPrefs FROM "user" WHERE profileCompletedAt IS NOT NULL`)
      .all() as { id: string; notifyPrefs: string | null }[];
    const stmt = insert();
    const now = new Date().toISOString();
    const ids: string[] = [];
    for (const u of users) {
      try { if (u.notifyPrefs && JSON.parse(u.notifyPrefs)[pref] === false) continue; } catch { /* default: on */ }
      stmt.run(u.id, n.type, n.title.fa, n.title.en, n.body?.fa ?? "", n.body?.en ?? "", n.href ?? null, n.action?.fa ?? null, n.action?.en ?? null, now);
      ids.push(u.id);
    }
    return ids;
  })();
  pushToUsers(sent, n); // same people, same switches: whoever turned "live" off gets no push either
  return sent.length;
}

export function listNotifications(userId: string, o: { locale: "fa" | "en"; types?: NotificationType[]; unreadOnly?: boolean; before?: number; limit?: number }) {
  const where = ["userId = ?"];
  const args: (string | number)[] = [userId];
  if (o.types?.length) { where.push(`type IN (${o.types.map(() => "?").join(",")})`); args.push(...o.types); }
  if (o.unreadOnly) where.push("readAt IS NULL");
  if (o.before) { where.push("id < ?"); args.push(o.before); }
  const limit = Math.min(o.limit ?? 20, 50);
  const rows = db.prepare(`SELECT * FROM notifications WHERE ${where.join(" AND ")} ORDER BY id DESC LIMIT ?`).all(...args, limit + 1) as Row[];
  const hasMore = rows.length > limit;
  const items = rows.slice(0, limit).map((r) => map(r, o.locale));
  return { items, nextBefore: hasMore ? items[items.length - 1].id : null };
}

export const countUnread = (userId: string) =>
  (db.prepare(`SELECT COUNT(*) AS c FROM notifications WHERE userId = ? AND readAt IS NULL`).get(userId) as { c: number }).c;

export function markRead(userId: string, ids: number[] | "all") {
  const now = new Date().toISOString();
  if (ids === "all") db.prepare(`UPDATE notifications SET readAt = ? WHERE userId = ? AND readAt IS NULL`).run(now, userId);
  else {
    const stmt = db.prepare(`UPDATE notifications SET readAt = ? WHERE userId = ? AND id = ? AND readAt IS NULL`);
    db.transaction(() => ids.forEach((id) => stmt.run(now, userId, id)))();
  }
  return countUnread(userId);
}

export const removeNotification = (userId: string, id: number) =>
  db.prepare(`DELETE FROM notifications WHERE userId = ? AND id = ?`).run(userId, id).changes === 1;
