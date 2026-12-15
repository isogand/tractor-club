import { asset } from "@/src/lib/asset";
import type { CartItem, CartLine, CartSummary, Locale } from "@/src/types";
import { MAX_CART_LINES, MAX_QTY, shippingFor } from "./constants";
import { shopDb as db } from "./schema";

/** Checks the cart sent by the browser. Returns null if it is malformed; merges duplicate lines. */
export function parseItems(raw: unknown): CartItem[] | null {
  if (!Array.isArray(raw) || raw.length > MAX_CART_LINES) return null;

  const merged = new Map<string, CartItem>();
  for (const entry of raw) {
    const { productId, size, qty } = (entry ?? {}) as Record<string, unknown>;
    if (
      !Number.isInteger(productId) ||
      (productId as number) < 1 ||
      typeof size !== "string" ||
      size.length === 0 ||
      size.length > 10 ||
      !Number.isInteger(qty) ||
      (qty as number) < 1
    ) {
      return null;
    }
    const key = `${productId}:${size}`;
    const total = Math.min(
      MAX_QTY,
      (merged.get(key)?.qty ?? 0) + (qty as number),
    );
    merged.set(key, { productId: productId as number, size, qty: total });
  }
  return [...merged.values()];
}

interface Row {
  slug: string;
  nameFa: string;
  nameEn: string;
  price: number;
  images: string;
  stock: number;
}

/** Prices a cart from the database. Never trust prices sent by the browser. */
export function priceCart(items: CartItem[], locale: Locale): CartSummary {
  const find = db.prepare(
    `SELECT p.slug, p.nameFa, p.nameEn, p.price, p.images, v.stock
     FROM shop_products p JOIN shop_variants v ON v.productId = p.id
     WHERE p.id = ? AND v.size = ? AND p.active = 1`,
  );

  const lines: CartLine[] = items.map((item) => {
    const row = find.get(item.productId, item.size) as Row | undefined;
    if (!row) {
      return {
        ...item,
        slug: "",
        name: "",
        image: "",
        price: 0,
        stock: 0,
        lineTotal: 0,
        available: false,
      };
    }
    const available = row.stock >= item.qty;
    return {
      ...item,
      slug: row.slug,
      name: locale === "fa" ? row.nameFa : row.nameEn,
      image: asset((JSON.parse(row.images) as string[])[0] ?? ""),
      price: row.price,
      stock: row.stock,
      lineTotal: available ? row.price * item.qty : 0,
      available,
    };
  });

  const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0);
  const shipping = shippingFor(subtotal);
  return {
    lines,
    subtotal,
    shipping,
    total: subtotal + shipping,
    allAvailable: lines.length > 0 && lines.every((line) => line.available),
  };
}
