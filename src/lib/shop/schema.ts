import { db } from "@/src/lib/db";
import { featuresBySlug, seedProducts } from "./seed";

/** Bump it when the tables change; the migration below runs once per database. */
const VERSION = 2;

/**
 * Every table points to the ones it belongs to (FOREIGN KEY), so the database itself refuses
 * an order without a user, a review without a product, a variant without a product ...
 * `"user"` is the Better Auth table. Foreign keys are switched on in src/lib/db.ts.
 */
const SCHEMA = `
  CREATE TABLE IF NOT EXISTS shop_products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT NOT NULL UNIQUE,
    category TEXT NOT NULL,
    nameFa TEXT NOT NULL,
    nameEn TEXT NOT NULL,
    descFa TEXT NOT NULL,
    descEn TEXT NOT NULL,
    featuresFa TEXT NOT NULL DEFAULT '[]',   -- JSON [["جنس","پلی‌استر"], ...]
    featuresEn TEXT NOT NULL DEFAULT '[]',
    price INTEGER NOT NULL CHECK (price >= 0),   -- Toman
    oldPrice INTEGER,                            -- Toman, only for the discount badge
    images TEXT NOT NULL,                        -- JSON array of paths in /public
    views INTEGER NOT NULL DEFAULT 0,
    active INTEGER NOT NULL DEFAULT 1,
    createdAt TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS shop_variants (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    productId INTEGER NOT NULL REFERENCES shop_products(id) ON DELETE CASCADE,
    size TEXT NOT NULL,                          -- "S", "M", ... or "one"
    stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
    UNIQUE (productId, size)
  );

  CREATE TABLE IF NOT EXISTS shop_addresses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
    recipient TEXT NOT NULL,
    phone TEXT NOT NULL,
    province TEXT NOT NULL,
    city TEXT NOT NULL,
    address TEXT NOT NULL,
    postalCode TEXT NOT NULL,
    isDefault INTEGER NOT NULL DEFAULT 0,
    createdAt TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS shop_addresses_user ON shop_addresses (userId);

  CREATE TABLE IF NOT EXISTS shop_orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    number TEXT NOT NULL UNIQUE,                 -- shown to the customer: TC-12345678
    userId TEXT NOT NULL REFERENCES "user"(id),
    addressId INTEGER REFERENCES shop_addresses(id) ON DELETE SET NULL,
    status TEXT NOT NULL,                        -- pending | paid | processing | shipped | delivered | cancelled | failed
    locale TEXT NOT NULL,
    subtotal INTEGER NOT NULL,
    shipping INTEGER NOT NULL,
    total INTEGER NOT NULL,
    recipient TEXT NOT NULL,                     -- the address is copied, so changing it later never changes an old order
    phone TEXT NOT NULL,
    province TEXT NOT NULL,
    city TEXT NOT NULL,
    address TEXT NOT NULL,
    postalCode TEXT NOT NULL,
    authority TEXT,                              -- gateway reference of the payment request
    refId TEXT,                                  -- gateway reference of the successful payment
    cardPan TEXT,
    trackingCode TEXT,                           -- post tracking code, set by hand when you ship
    createdAt TEXT NOT NULL,
    paidAt TEXT,
    updatedAt TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS shop_orders_user ON shop_orders (userId, createdAt);
  CREATE UNIQUE INDEX IF NOT EXISTS shop_orders_authority ON shop_orders (authority) WHERE authority IS NOT NULL;

  CREATE TABLE IF NOT EXISTS shop_order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    orderId INTEGER NOT NULL REFERENCES shop_orders(id) ON DELETE CASCADE,
    productId INTEGER NOT NULL REFERENCES shop_products(id),
    nameFa TEXT NOT NULL,                        -- names and prices are copied, so old orders never change
    nameEn TEXT NOT NULL,
    size TEXT NOT NULL,
    price INTEGER NOT NULL,
    qty INTEGER NOT NULL,
    image TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS shop_order_items_order ON shop_order_items (orderId);
  CREATE INDEX IF NOT EXISTS shop_order_items_product ON shop_order_items (productId);

  CREATE TABLE IF NOT EXISTS shop_likes (
    userId TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
    productId INTEGER NOT NULL REFERENCES shop_products(id) ON DELETE CASCADE,
    createdAt TEXT NOT NULL,
    PRIMARY KEY (userId, productId)
  );
  CREATE INDEX IF NOT EXISTS shop_likes_product ON shop_likes (productId);

  CREATE TABLE IF NOT EXISTS shop_reviews (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    productId INTEGER NOT NULL REFERENCES shop_products(id) ON DELETE CASCADE,
    userId TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
    rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
    body TEXT NOT NULL,
    approved INTEGER NOT NULL DEFAULT 1,         -- set to 0 to hide a review
    createdAt TEXT NOT NULL,
    updatedAt TEXT NOT NULL,
    UNIQUE (productId, userId)                   -- one review per person per product
  );
  CREATE INDEX IF NOT EXISTS shop_reviews_product ON shop_reviews (productId, createdAt);

  CREATE TABLE IF NOT EXISTS shop_views (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    productId INTEGER NOT NULL REFERENCES shop_products(id) ON DELETE CASCADE,
    userId TEXT REFERENCES "user"(id) ON DELETE CASCADE,   -- empty for visitors who are not signed in
    visitorId TEXT NOT NULL,                               -- the browser (cookie tc_vid)
    viewedAt TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS shop_views_visitor ON shop_views (visitorId, viewedAt);
  CREATE INDEX IF NOT EXISTS shop_views_user ON shop_views (userId, viewedAt);
`;

const tableExists = (name: string) =>
  Boolean(db.prepare(`SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = ?`).get(name));

/**
 * Version 1 had no foreign keys. SQLite cannot add them to an existing table, so the four old
 * tables are renamed, the new ones created, the rows copied over, and the old ones dropped.
 * Orders, items, stock and products are kept.
 */
function migrateFromV1() {
  db.pragma("foreign_keys = OFF"); // cannot be changed inside a transaction
  try {
    db.transaction(() => {
      db.exec(`
        DROP INDEX IF EXISTS shop_orders_user;
        DROP INDEX IF EXISTS shop_orders_authority;
        DROP INDEX IF EXISTS shop_order_items_order;
        ALTER TABLE shop_order_items RENAME TO shop_order_items_v1;
        ALTER TABLE shop_orders RENAME TO shop_orders_v1;
        ALTER TABLE shop_variants RENAME TO shop_variants_v1;
        ALTER TABLE shop_products RENAME TO shop_products_v1;
      `);
      db.exec(SCHEMA);
      db.exec(`
        INSERT INTO shop_products (id, slug, category, nameFa, nameEn, descFa, descEn, price, oldPrice, images, active, createdAt)
          SELECT id, slug, category, nameFa, nameEn, descFa, descEn, price, oldPrice, images, active, createdAt
          FROM shop_products_v1;
        INSERT INTO shop_variants (id, productId, size, stock)
          SELECT id, productId, size, stock FROM shop_variants_v1;
        INSERT INTO shop_orders (id, number, userId, status, locale, subtotal, shipping, total, recipient, phone,
            province, city, address, postalCode, authority, refId, cardPan, trackingCode, createdAt, paidAt, updatedAt)
          SELECT id, number, userId, status, locale, subtotal, shipping, total, recipient, phone,
            province, city, address, postalCode, authority, refId, cardPan, trackingCode, createdAt, paidAt, updatedAt
          FROM shop_orders_v1;
        INSERT INTO shop_order_items (id, orderId, productId, nameFa, nameEn, size, price, qty, image)
          SELECT id, orderId, productId, nameFa, nameEn, size, price, qty, image FROM shop_order_items_v1;
        DROP TABLE shop_order_items_v1;
        DROP TABLE shop_orders_v1;
        DROP TABLE shop_variants_v1;
        DROP TABLE shop_products_v1;
      `);
    })();
  } finally {
    db.pragma("foreign_keys = ON");
  }
}

/** Creates the shop tables (or upgrades them) and fills an empty shop with sample products. Safe to run many times. */
function ensureShopSchema() {
  const version = db.pragma("user_version", { simple: true }) as number;

  if (version < VERSION && tableExists("shop_products")) migrateFromV1();
  else db.exec(SCHEMA);
  if (version < VERSION) db.pragma(`user_version = ${VERSION}`);

  const { count } = db.prepare(`SELECT COUNT(*) AS count FROM shop_products`).get() as {
    count: number;
  };
  if (count === 0) {
    seedProducts(db);
  } else {
    // products from version 1 have no features yet
    const fill = db.prepare(
      `UPDATE shop_products SET featuresFa = ?, featuresEn = ? WHERE slug = ? AND featuresFa = '[]'`,
    );
    for (const [slug, f] of Object.entries(featuresBySlug)) {
      fill.run(JSON.stringify(f.fa), JSON.stringify(f.en), slug);
    }
  }
}

ensureShopSchema();

export const shopDb = db;