import Database from "better-sqlite3";

const globalForDb = globalThis as unknown as { tractorDb?: Database.Database };

/** One connection shared by Better Auth and the profile routes (also survives hot reload in dev). */
export const db =
  globalForDb.tractorDb ??
  new Database(process.env.DATABASE_PATH ?? "./data/auth.db");

if (process.env.NODE_ENV !== "production") globalForDb.tractorDb = db;

db.pragma("journal_mode = WAL");

/** Things Better Auth does not create. Safe to run many times. */
function ensureProfileSchema() {
  db.exec(
    `CREATE TABLE IF NOT EXISTS tv_link (code TEXT PRIMARY KEY, userId TEXT NOT NULL, createdAt TEXT NOT NULL)`,
  );
  try {
    db.exec(`
      CREATE UNIQUE INDEX IF NOT EXISTS user_fanNumber ON "user" (fanNumber) WHERE fanNumber IS NOT NULL;
      CREATE UNIQUE INDEX IF NOT EXISTS user_nationalCode ON "user" (nationalCode) WHERE nationalCode IS NOT NULL;
    `);
  } catch {
    // the user table / new columns do not exist yet: run `npx @better-auth/cli migrate`, then restart
  }
}

ensureProfileSchema();
