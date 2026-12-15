import { auth } from "@/src/lib/auth";
import { recentProductIds, recordView } from "@/src/lib/shop/engagement";
import { getProductsByIds } from "@/src/lib/shop/queries";
import { getVisitor } from "@/src/lib/shop/visitor";

function reply(body: unknown, setCookie: string | null, status = 200) {
  const headers = new Headers({
    "content-type": "application/json",
    "cache-control": "no-store",
  });
  if (setCookie) headers.append("set-cookie", setCookie);
  return new Response(JSON.stringify(body), { status, headers });
}

/** A product page was opened: { "productId": 3 } */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as {
    productId?: unknown;
  } | null;
  const productId = Number(body?.productId);
  if (!Number.isInteger(productId) || productId < 1)
    return reply({ error: "invalid" }, null, 422);

  const session = await auth.api.getSession({ headers: request.headers });
  const visitor = getVisitor(request);
  recordView({
    productId,
    userId: session?.user.id ?? null,
    visitorId: visitor.id,
  });
  return reply({ ok: true }, visitor.setCookie);
}

/** The products this person really opened, latest first: ?locale=fa&exclude=3 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const locale = url.searchParams.get("locale") === "en" ? "en" : "fa";
  const exclude = Number(url.searchParams.get("exclude")) || 0;

  const session = await auth.api.getSession({ headers: request.headers });
  const visitor = getVisitor(request);
  const ids = recentProductIds({
    userId: session?.user.id ?? null,
    visitorId: visitor.id,
    excludeId: exclude,
    limit: 8,
  });
  return reply({ products: getProductsByIds(ids, locale) }, visitor.setCookie);
}
