import { parseItems, priceCart } from "@/src/lib/shop/cart";

/** Prices the cart kept in the browser (ids and quantities) with the real prices and stock. Public. */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<
    string,
    unknown
  > | null;
  const items = parseItems(body?.items);
  if (!items) return Response.json({ error: "invalid" }, { status: 422 });

  const locale = body?.locale === "en" ? "en" : "fa";
  return Response.json(priceCart(items, locale));
}
