import "server-only";
import { accountDb as db } from "@/src/lib/account/schema";
import type { ExtraData } from "./extra-schema";

export type ExtraProfile = Omit<ExtraData, "supporterSince"> & { supporterSince: number | "" };

interface Row {
  bio: string; province: string; city: string; job: string; education: string; favoritePlayer: string;
  supporterSince: number | null; instagram: string; telegram: string; shirtSize: ExtraProfile["shirtSize"]; interests: string;
}

export function getExtra(userId: string, names: { firstName: string; lastName: string }): ExtraProfile {
  const r = db.prepare(`SELECT * FROM user_profile WHERE userId = ?`).get(userId) as Row | undefined;
  return {
    ...names,
    bio: r?.bio ?? "", province: r?.province ?? "", city: r?.city ?? "", job: r?.job ?? "", education: r?.education ?? "",
    favoritePlayer: r?.favoritePlayer ?? "", supporterSince: r?.supporterSince ?? "", instagram: r?.instagram ?? "",
    telegram: r?.telegram ?? "", shirtSize: r?.shirtSize ?? "", interests: r ? (JSON.parse(r.interests) as ExtraProfile["interests"]) : [],
  };
}

export const saveExtra = db.transaction((userId: string, d: ExtraData) => {
  const now = new Date().toISOString();
  db.prepare(
    `INSERT INTO user_profile (userId, bio, province, city, job, education, favoritePlayer, supporterSince, instagram, telegram, shirtSize, interests, updatedAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT (userId) DO UPDATE SET bio = excluded.bio, province = excluded.province, city = excluded.city, job = excluded.job,
       education = excluded.education, favoritePlayer = excluded.favoritePlayer, supporterSince = excluded.supporterSince,
       instagram = excluded.instagram, telegram = excluded.telegram, shirtSize = excluded.shirtSize, interests = excluded.interests, updatedAt = excluded.updatedAt`,
  ).run(userId, d.bio, d.province, d.city, d.job, d.education, d.favoritePlayer, d.supporterSince === "" ? null : d.supporterSince,
    d.instagram, d.telegram, d.shirtSize, JSON.stringify(d.interests), now);
  db.prepare(`UPDATE "user" SET firstName = ?, lastName = ?, name = ?, updatedAt = ? WHERE id = ?`).run(d.firstName, d.lastName, `${d.firstName} ${d.lastName}`, now, userId);
});

// ---- adding / changing the email (verified with a code, so nobody can claim someone else's address) ----
db.exec(`CREATE TABLE IF NOT EXISTS email_changes (
  userId TEXT PRIMARY KEY REFERENCES "user"(id) ON DELETE CASCADE,
  email TEXT NOT NULL, code TEXT NOT NULL, attempts INTEGER NOT NULL DEFAULT 0, expiresAt TEXT NOT NULL
)`);

export const emailTaken = (email: string, userId: string) =>
  Boolean(db.prepare(`SELECT 1 FROM "user" WHERE lower(email) = ? AND id != ?`).get(email.toLowerCase(), userId));

export function startEmailChange(userId: string, email: string) {
  const code = String(Math.floor(10000 + Math.random() * 90000));
  db.prepare(`INSERT OR REPLACE INTO email_changes (userId, email, code, attempts, expiresAt) VALUES (?, ?, ?, 0, ?)`)
    .run(userId, email.toLowerCase(), code, new Date(Date.now() + 10 * 60_000).toISOString());
  return code;
}

export function finishEmailChange(userId: string, code: string): "ok" | "wrong" | "expired" {
  const r = db.prepare(`SELECT * FROM email_changes WHERE userId = ?`).get(userId) as { email: string; code: string; attempts: number; expiresAt: string } | undefined;
  if (!r || new Date(r.expiresAt).getTime() < Date.now() || r.attempts >= 5) return "expired";
  if (r.code !== code) {
    db.prepare(`UPDATE email_changes SET attempts = attempts + 1 WHERE userId = ?`).run(userId);
    return "wrong";
  }
  db.prepare(`UPDATE "user" SET email = ?, emailVerified = 1, updatedAt = ? WHERE id = ?`).run(r.email, new Date().toISOString(), userId);
  db.prepare(`DELETE FROM email_changes WHERE userId = ?`).run(userId);
  return "ok";
}
