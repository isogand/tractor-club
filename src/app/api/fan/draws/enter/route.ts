import { json } from "@/src/lib/api/http";
import { rateLimited, requireUser, tooMany } from "@/src/lib/api/guard";
import { tryEnterDraw } from "@/src/lib/fan/rewards";

/** POST { drawId, entries? } → { ok:true, entries } | { ok:false, reason } */
export async function POST(request: Request) {
  const g = await requireUser(request);
  if ("error" in g) return g.error;
  if (rateLimited(`draw:${g.user.id}`, 20)) return tooMany();
  const body = (await request.json().catch(() => null)) as { drawId?: unknown; entries?: unknown } | null;
  const r = tryEnterDraw(g.user.id, Number(body?.drawId), body?.entries === undefined ? 1 : Number(body.entries));
  return json(r, { status: r.ok ? 200 : r.reason === "not_enough_points" ? 409 : 422, cache: "none" });
}
