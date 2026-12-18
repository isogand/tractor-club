import "server-only";
import { shopDb as db } from "@/src/lib/shop/schema"; // makes sure the shop tables exist first

/**
 * Tables for everything around the signed-in person: notifications, support tickets,
 * extra profile fields and discount codes. Runs once per process; safe to run again.
 */
const SCHEMA = `
  CREATE TABLE IF NOT EXISTS notifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
    type TEXT NOT NULL,                 -- order | news | video | gallery | live | support | promo | system
    titleFa TEXT NOT NULL, titleEn TEXT NOT NULL,
    bodyFa TEXT NOT NULL DEFAULT '', bodyEn TEXT NOT NULL DEFAULT '',
    href TEXT,                          -- a path of this site WITHOUT the language, e.g. /shop/orders/TC-1
    actionFa TEXT, actionEn TEXT,       -- label of the small button on the right
    readAt TEXT,
    createdAt TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS notifications_user ON notifications (userId, createdAt);
  CREATE INDEX IF NOT EXISTS notifications_unread ON notifications (userId, readAt);

  CREATE TABLE IF NOT EXISTS support_tickets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT NOT NULL UNIQUE,          -- shown to the person: SP-48213
    userId TEXT REFERENCES "user"(id) ON DELETE SET NULL,   -- empty for a guest who could not sign in
    contact TEXT,                       -- how to reach a guest (phone or email)
    subject TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'general',
    status TEXT NOT NULL DEFAULT 'open',   -- open | answered | closed
    createdAt TEXT NOT NULL,
    updatedAt TEXT NOT NULL,
    lastMessageAt TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS support_tickets_user ON support_tickets (userId, lastMessageAt);

  CREATE TABLE IF NOT EXISTS support_messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ticketId INTEGER NOT NULL REFERENCES support_tickets(id) ON DELETE CASCADE,
    sender TEXT NOT NULL,               -- user | agent | system
    body TEXT NOT NULL,
    createdAt TEXT NOT NULL,
    editedAt TEXT,                      -- set when the person edits their own message
    deletedAt TEXT                      -- soft delete: the row stays, the text is hidden
  );
  CREATE INDEX IF NOT EXISTS support_messages_ticket ON support_messages (ticketId, id);

  CREATE TABLE IF NOT EXISTS user_profile (
    userId TEXT PRIMARY KEY REFERENCES "user"(id) ON DELETE CASCADE,
    bio TEXT NOT NULL DEFAULT '',
    province TEXT NOT NULL DEFAULT '',
    city TEXT NOT NULL DEFAULT '',
    job TEXT NOT NULL DEFAULT '',
    education TEXT NOT NULL DEFAULT '',
    favoritePlayer TEXT NOT NULL DEFAULT '',
    supporterSince INTEGER,             -- year
    instagram TEXT NOT NULL DEFAULT '',
    telegram TEXT NOT NULL DEFAULT '',
    shirtSize TEXT NOT NULL DEFAULT '',
    interests TEXT NOT NULL DEFAULT '[]',  -- JSON array of keys
    updatedAt TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS discount_codes (
    code TEXT PRIMARY KEY,              -- upper case
    kind TEXT NOT NULL,                 -- percent | amount
    value INTEGER NOT NULL,             -- 10 = 10%   or   200000 = 200,000 Toman
    minSubtotal INTEGER NOT NULL DEFAULT 0,
    maxDiscount INTEGER,                -- cap for percent codes
    usageLimit INTEGER,                 -- null = unlimited
    used INTEGER NOT NULL DEFAULT 0,
    expiresAt TEXT,
    active INTEGER NOT NULL DEFAULT 1
  );
`;

const columns = (table: string) =>
  (db.prepare(`PRAGMA table_info(${table})`).all() as { name: string }[]).map((c) => c.name);

function addColumn(table: string, name: string, definition: string) {
  if (!columns(table).includes(name)) db.exec(`ALTER TABLE ${table} ADD COLUMN ${name} ${definition}`);
}

declare global {
  var __accountReady: boolean | undefined;
}

export function ensureAccountSchema() {
  if (globalThis.__accountReady) return;
  db.exec(SCHEMA);

  // checkout: where on the map, which delivery slot, which discount, how it was paid
  addColumn("shop_addresses", "lat", "REAL");
  addColumn("shop_addresses", "lng", "REAL");
  addColumn("shop_addresses", "plaque", "TEXT NOT NULL DEFAULT ''");
  addColumn("shop_orders", "lat", "REAL");
  addColumn("shop_orders", "lng", "REAL");
  addColumn("shop_orders", "discountCode", "TEXT");
  addColumn("shop_orders", "discount", "INTEGER NOT NULL DEFAULT 0");
  addColumn("shop_orders", "deliveryDate", "TEXT");   // YYYY-MM-DD
  addColumn("shop_orders", "deliverySlot", "TEXT");   // "9-17" | "17-23"
  addColumn("shop_orders", "paymentMethod", "TEXT");

  const { c } = db.prepare(`SELECT COUNT(*) AS c FROM discount_codes`).get() as { c: number };
  if (c === 0) {
    const ins = db.prepare(
      `INSERT INTO discount_codes (code, kind, value, minSubtotal, maxDiscount, usageLimit, expiresAt) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    );
    const year = new Date(Date.now() + 365 * 86_400_000).toISOString();
    ins.run("TRACTOR10", "percent", 10, 500_000, 500_000, null, year);
    ins.run("WELCOME200", "amount", 200_000, 1_500_000, null, 1000, year);
  }
  globalThis.__accountReady = true;
}

ensureAccountSchema();
export const accountDb = db;
