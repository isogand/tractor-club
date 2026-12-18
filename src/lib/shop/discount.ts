import "server-only";
import { accountDb as db } from "@/src/lib/account/schema";

export type DiscountResult =
  | { ok: true; code: string; discount: number }
  | { ok: false; reason: "invalid" | "expired" | "min_subtotal" | "used_up"; min?: number };

interface Row { code: string; kind: "percent" | "amount"; value: number; minSubtotal: number; maxDiscount: number | null; usageLimit: number | null; used: number; expiresAt: string | null; active: number }

/** How much a code takes off a subtotal (Toman). Never more than the subtotal. */
export function checkDiscount(rawCode: string, subtotal: number): DiscountResult {
  const code = rawCode.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, "");
  const r = code ? (db.prepare(`SELECT * FROM discount_codes WHERE code = ?`).get(code) as Row | undefined) : undefined;
  if (!r || !r.active) return { ok: false, reason: "invalid" };
  if (r.expiresAt && new Date(r.expiresAt).getTime() < Date.now()) return { ok: false, reason: "expired" };
  if (r.usageLimit !== null && r.used >= r.usageLimit) return { ok: false, reason: "used_up" };
  if (subtotal < r.minSubtotal) return { ok: false, reason: "min_subtotal", min: r.minSubtotal };
  let discount = r.kind === "percent" ? Math.floor((subtotal * r.value) / 100) : r.value;
  if (r.maxDiscount !== null) discount = Math.min(discount, r.maxDiscount);
  return { ok: true, code: r.code, discount: Math.min(discount, subtotal) };
}

export const useDiscountCode = (code: string) => db.prepare(`UPDATE discount_codes SET used = used + 1 WHERE code = ?`).run(code);
