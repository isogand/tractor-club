import { bad } from "@/src/lib/api/http";
import { requireUser } from "@/src/lib/api/guard";
import { runSweeps } from "@/src/lib/account/sweeps";
import { countUnread, listNotifications, notificationTypes } from "@/src/lib/account/notifications";

/** GET /api/notifications?locale=fa&type=order,support&unread=1&before=120&limit=20 */
export async function GET(request: Request) {
  const g = await requireUser(request);
  if ("error" in g) return g.error;
  runSweeps();
  const p = new URL(request.url).searchParams;
  const types = (p.get("type") ?? "").split(",").filter(Boolean);
  if (types.some((t) => !(notificationTypes as readonly string[]).includes(t))) return bad("type");
  const result = listNotifications(g.user.id, {
    locale: p.get("locale") === "en" ? "en" : "fa",
    types: types as (typeof notificationTypes)[number][],
    unreadOnly: p.get("unread") === "1",
    before: Number(p.get("before")) || undefined,
    limit: Number(p.get("limit")) || 20,
  });
  return Response.json({ ...result, unread: countUnread(g.user.id) }, { headers: { "cache-control": "no-store" } });
}
