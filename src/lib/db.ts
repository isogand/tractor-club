import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";

const globalForDb = globalThis as typeof globalThis & {
  tractorDb?: Database.Database;
};

const databasePath = path.join(process.cwd(), "data", "auth.db");

fs.mkdirSync(path.dirname(databasePath), {
  recursive: true,
});

export const db = globalForDb.tractorDb ?? new Database(databasePath);

if (process.env.NODE_ENV !== "production") {
  globalForDb.tractorDb = db;
}

db.pragma("foreign_keys = ON");

db.pragma("journal_mode = WAL");
