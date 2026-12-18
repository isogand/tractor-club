import { rateLimited, requireUser, tooMany } from "@/src/lib/api/guard";
import { parseItems, priceCart } from "@/src/lib/shop/cart";
import { checkDiscount } from "@/src/lib/shop/discount";

/** POST { code, items } → { ok, discount } | { ok:false, reason } — only to show the amount; the order prices it again. */
export async function POST(request: Request) {
  const g = await requireUser(request);
  if ("error" in g) return g.error;
  if (rateLimited(`discount:${g.user.id}`, 15)) return tooMany();
  const body = (await request.json().catch(() => null)) as { code?: unknown; items?: unknown } | null;
  const items = parseItems(body?.items);
  if (!items || typeof body?.code !== "string") return Response.json({ ok: false, reason: "invalid" }, { status: 422 });
  const { subtotal } = priceCart(items, "fa");
  return Response.json(checkDiscount(body.code, subtotal));
}
