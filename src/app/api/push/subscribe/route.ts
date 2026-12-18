import { hasSubscription, pushEnabled, removeSubscription, saveSubscription } from "@/src/lib/account/push";
import { rateLimited, requireUser, tooMany } from "@/src/lib/api/guard";

const bad = () => Response.json({ error: "invalid" }, { status: 422, headers: { "cache-control": "no-store" } });
const text = (v: unknown, max: number) => (typeof v === "string" && v.length > 0 && v.length <= max ? v : null);

/** POST { subscription: PushSubscriptionJSON, locale } → saves this browser for the signed-in fan */
export async function POST(request: Request) {
  const g = await requireUser(request);
  if ("error" in g) return g.error;
  if (!pushEnabled) return Response.json({ error: "push_disabled" }, { status: 503 });
  if (rateLimited(`push:${g.user.id}`, 10)) return tooMany();

  const body = (await request.json().catch(() => null)) as {
    subscription?: { endpoint?: unknown; keys?: { p256dh?: unknown; auth?: unknown } };
    locale?: unknown;
  } | null;
  const endpoint = text(body?.subscription?.endpoint, 1000);
  const p256dh = text(body?.subscription?.keys?.p256dh, 200);
  const auth = text(body?.subscription?.keys?.auth, 100);
  if (!endpoint || !p256dh || !auth || !endpoint.startsWith("https://")) return bad();

  saveSubscription(g.user.id, { endpoint, p256dh, auth, locale: body?.locale === "en" ? "en" : "fa" });
  return Response.json({ ok: true }, { headers: { "cache-control": "no-store" } });
}

/** DELETE { endpoint } → this browser stops getting push */
export async function DELETE(request: Request) {
  const g = await requireUser(request);
  if ("error" in g) return g.error;
  const body = (await request.json().catch(() => null)) as { endpoint?: unknown } | null;
  const endpoint = text(body?.endpoint, 1000);
  if (!endpoint) return bad();
  removeSubscription(g.user.id, endpoint);
  return Response.json({ ok: true }, { headers: { "cache-control": "no-store" } });
}

/** GET ?endpoint=… → { subscribed } so the switch shows the truth after a reload */
export async function GET(request: Request) {
  const g = await requireUser(request);
  if ("error" in g) return g.error;
  const endpoint = text(new URL(request.url).searchParams.get("endpoint"), 1000);
  return Response.json({ subscribed: endpoint ? hasSubscription(g.user.id, endpoint) : false }, { headers: { "cache-control": "no-store" } });
}
