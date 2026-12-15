import { randomInt } from "node:crypto";
import { asset } from "@/src/lib/asset";
import type { CartItem, Locale, Order, OrderStatus } from "@/src/types";
import { shippingFor } from "./constants";
import { shopDb as db } from "./schema";

export class ShopError extends Error {
  constructor(
    public code: "invalid_item" | "out_of_stock" | "invalid_address",
    public detail?: string,
  ) {
    super(code);
  }
}

/** A pending order that is not paid within this time gives its stock back */
const PENDING_MINUTES = 45;

const now = () => new Date().toISOString();

function restoreStock(orderId: number) {
  const items = db
    .prepare(
      `SELECT productId, size, qty FROM shop_order_items WHERE orderId = ?`,
    )
    .all(orderId) as { productId: number; size: string; qty: number }[];
  const put = db.prepare(
    `UPDATE shop_variants SET stock = stock + ? WHERE productId = ? AND size = ?`,
  );
  for (const item of items) put.run(item.qty, item.productId, item.size);
}

export const releaseExpiredOrders = db.transaction(() => {
  const cutoff = new Date(Date.now() - PENDING_MINUTES * 60_000).toISOString();
  const expired = db
    .prepare(
      `SELECT id FROM shop_orders WHERE status = 'pending' AND createdAt < ?`,
    )
    .all(cutoff) as { id: number }[];
  for (const { id } of expired) {
    restoreStock(id);
    db.prepare(
      `UPDATE shop_orders SET status = 'failed', updatedAt = ? WHERE id = ?`,
    ).run(now(), id);
  }
});

interface CreateOrderInput {
  userId: string;
  locale: Locale;
  items: CartItem[];
  /** One of the user's saved addresses */
  addressId: number;
}

/**
 * Creates a "pending" order and takes the stock in one transaction, so two buyers can never
 * get the last item. Prices come from the database, and the address from the user's own saved
 * addresses (copied into the order, so editing it later never changes an old order).
 */
export const createOrder = db.transaction(
  ({ userId, locale, items, addressId }: CreateOrderInput) => {
    releaseExpiredOrders();

    const address = db
      .prepare(
        `SELECT recipient, phone, province, city, address, postalCode FROM shop_addresses WHERE id = ? AND userId = ?`,
      )
      .get(addressId, userId) as
      | {
          recipient: string;
          phone: string;
          province: string;
          city: string;
          address: string;
          postalCode: string;
        }
      | undefined;
    if (!address) throw new ShopError("invalid_address");

    const find = db.prepare(
      `SELECT p.id, p.nameFa, p.nameEn, p.price, p.images, v.stock
       FROM shop_products p JOIN shop_variants v ON v.productId = p.id
       WHERE p.id = ? AND v.size = ? AND p.active = 1`,
    );
    const take = db.prepare(
      `UPDATE shop_variants SET stock = stock - ? WHERE productId = ? AND size = ? AND stock >= ?`,
    );

    let subtotal = 0;
    const lines = items.map((item) => {
      const row = find.get(item.productId, item.size) as
        | {
            id: number;
            nameFa: string;
            nameEn: string;
            price: number;
            images: string;
            stock: number;
          }
        | undefined;
      if (!row) throw new ShopError("invalid_item");
      if (row.stock < item.qty) {
        throw new ShopError(
          "out_of_stock",
          locale === "fa" ? row.nameFa : row.nameEn,
        );
      }
      subtotal += row.price * item.qty;
      return { ...item, row };
    });

    const shipping = shippingFor(subtotal);
    const total = subtotal + shipping;

    let number = "";
    for (let attempt = 0; attempt < 10; attempt++) {
      const candidate = `TC-${randomInt(10_000_000, 100_000_000)}`;
      if (
        !db.prepare(`SELECT 1 FROM shop_orders WHERE number = ?`).get(candidate)
      ) {
        number = candidate;
        break;
      }
    }
    if (!number) throw new Error("Could not create an order number");

    const createdAt = now();
    const { lastInsertRowid } = db
      .prepare(
        `INSERT INTO shop_orders
           (number, userId, addressId, status, locale, subtotal, shipping, total, recipient, phone, province, city,
            address, postalCode, createdAt, updatedAt)
         VALUES (?, ?, ?, 'pending', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        number,
        userId,
        addressId,
        locale,
        subtotal,
        shipping,
        total,
        address.recipient,
        address.phone,
        address.province,
        address.city,
        address.address,
        address.postalCode,
        createdAt,
        createdAt,
      );

    const insertItem = db.prepare(
      `INSERT INTO shop_order_items (orderId, productId, nameFa, nameEn, size, price, qty, image)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    for (const { row, ...item } of lines) {
      insertItem.run(
        lastInsertRowid,
        row.id,
        row.nameFa,
        row.nameEn,
        item.size,
        row.price,
        item.qty,
        (JSON.parse(row.images) as string[])[0] ?? "",
      );
      if (
        take.run(item.qty, item.productId, item.size, item.qty).changes !== 1
      ) {
        throw new ShopError(
          "out_of_stock",
          locale === "fa" ? row.nameFa : row.nameEn,
        );
      }
    }

    return { id: Number(lastInsertRowid), number, total, phone: address.phone };
  },
);

export function setAuthority(orderId: number, authority: string) {
  db.prepare(
    `UPDATE shop_orders SET authority = ?, updatedAt = ? WHERE id = ?`,
  ).run(authority, now(), orderId);
}

/** The payment failed or was cancelled: the order is closed and the stock goes back on the shelf. */
export const markFailed = db.transaction((orderId: number) => {
  const order = db
    .prepare(`SELECT status FROM shop_orders WHERE id = ?`)
    .get(orderId) as { status: OrderStatus } | undefined;
  if (order?.status !== "pending") return;
  restoreStock(orderId);
  db.prepare(
    `UPDATE shop_orders SET status = 'failed', updatedAt = ? WHERE id = ?`,
  ).run(now(), orderId);
});

/**
 * The gateway confirmed the payment. Safe to call twice.
 * An order that expired (status "failed") but was still paid takes its stock again, never below zero.
 */
export const markPaid = db.transaction(
  (orderId: number, refId: string, cardPan: string | null) => {
    const order = db
      .prepare(`SELECT status FROM shop_orders WHERE id = ?`)
      .get(orderId) as { status: OrderStatus } | undefined;
    if (!order || (order.status !== "pending" && order.status !== "failed"))
      return;

    if (order.status === "failed") {
      const items = db
        .prepare(
          `SELECT productId, size, qty FROM shop_order_items WHERE orderId = ?`,
        )
        .all(orderId) as { productId: number; size: string; qty: number }[];
      const take = db.prepare(
        `UPDATE shop_variants SET stock = MAX(stock - ?, 0) WHERE productId = ? AND size = ?`,
      );
      for (const item of items) take.run(item.qty, item.productId, item.size);
    }

    const at = now();
    db.prepare(
      `UPDATE shop_orders SET status = 'paid', paidAt = ?, refId = ?, cardPan = ?, updatedAt = ? WHERE id = ?`,
    ).run(at, refId, cardPan, at, orderId);
  },
);

export function findOrderByAuthority(authority: string) {
  return db
    .prepare(
      `SELECT id, number, status, total, locale, phone FROM shop_orders WHERE authority = ?`,
    )
    .get(authority) as
    | {
        id: number;
        number: string;
        status: OrderStatus;
        total: number;
        locale: Locale;
        phone: string;
      }
    | undefined;
}

// ---------- reading ----------

interface OrderRow {
  id: number;
  number: string;
  status: OrderStatus;
  subtotal: number;
  shipping: number;
  total: number;
  recipient: string;
  phone: string;
  province: string;
  city: string;
  address: string;
  postalCode: string;
  refId: string | null;
  trackingCode: string | null;
  createdAt: string;
  paidAt: string | null;
}

const ORDER_COLUMNS = `id, number, status, subtotal, shipping, total, recipient, phone, province, city,
  address, postalCode, refId, trackingCode, createdAt, paidAt`;

function withItems(rows: OrderRow[], locale: Locale): Order[] {
  return rows.map(({ id, ...row }) => {
    const items = db
      .prepare(
        `SELECT productId, nameFa, nameEn, size, price, qty, image FROM shop_order_items
         WHERE orderId = ? ORDER BY id`,
      )
      .all(id) as {
      productId: number;
      nameFa: string;
      nameEn: string;
      size: string;
      price: number;
      qty: number;
      image: string;
    }[];

    return {
      ...row,
      items: items.map((item) => ({
        productId: item.productId,
        name: locale === "fa" ? item.nameFa : item.nameEn,
        size: item.size,
        price: item.price,
        qty: item.qty,
        image: asset(item.image),
      })),
    };
  });
}

/** One order of this user (or null, also when it belongs to somebody else) */
export function getOrder(
  number: string,
  userId: string,
  locale: Locale,
): Order | null {
  const row = db
    .prepare(
      `SELECT ${ORDER_COLUMNS} FROM shop_orders WHERE number = ? AND userId = ?`,
    )
    .get(number, userId) as OrderRow | undefined;
  return row ? withItems([row], locale)[0] : null;
}

/** Newest first. Orders that were never paid (failed, expired) are listed too. */
export function listOrders(
  userId: string,
  locale: Locale,
  limit = 50,
): Order[] {
  const rows = db
    .prepare(
      `SELECT ${ORDER_COLUMNS} FROM shop_orders WHERE userId = ? ORDER BY createdAt DESC LIMIT ?`,
    )
    .all(userId, limit) as OrderRow[];
  return withItems(rows, locale);
}

export function countOrders(userId: string): number {
  return (
    db
      .prepare(`SELECT COUNT(*) AS count FROM shop_orders WHERE userId = ?`)
      .get(userId) as {
      count: number;
    }
  ).count;
}
