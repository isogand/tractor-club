import { bad } from "@/src/lib/api/http";
import { requireUser } from "@/src/lib/api/guard";
import { markRead } from "@/src/lib/account/notifications";

/** POST { "ids": [1,2] }  or  { "all": true }  → { unread } */
export async function POST(request: Request) {
  const g = await requireUser(request);
  if ("error" in g) return g.error;
  const body = (await request.json().catch(() => null)) as { ids?: unknown; all?: unknown } | null;
  if (body?.all === true) return Response.json({ unread: markRead(g.user.id, "all") });
  if (!Array.isArray(body?.ids) || body.ids.length > 100 || !body.ids.every((i) => Number.isInteger(i))) return bad();
  return Response.json({ unread: markRead(g.user.id, body.ids as number[]) });
}
