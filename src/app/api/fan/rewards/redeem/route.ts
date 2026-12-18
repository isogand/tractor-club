import { json } from "@/src/lib/api/http";
import { rateLimited, requireUser, tooMany } from "@/src/lib/api/guard";
import { redeemCoupon } from "@/src/lib/fan/rewards";

/** POST { key } → { ok:true, code, expiresAt } | { ok:false, reason } */
export async function POST(request: Request) {
  const g = await requireUser(request);
  if ("error" in g) return g.error;
  if (rateLimited(`redeem:${g.user.id}`, 10)) return tooMany();
  const body = (await request.json().catch(() => null)) as { key?: unknown } | null;
  if (typeof body?.key !== "string") return json({ ok: false, reason: "unknown_reward" }, { status: 422, cache: "none" });
  const r = redeemCoupon(g.user.id, body.key);
  return json(r, { status: r.ok ? 200 : r.reason === "not_enough_points" ? 409 : 422, cache: "none" });
}
