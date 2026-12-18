import { json } from "@/src/lib/api/http";
import { requireUser } from "@/src/lib/api/guard";
import { rewardsState } from "@/src/lib/fan/rewards";

/** GET → { balance, level, coupons, draws } for the signed-in fan */
export async function GET(request: Request) {
  const g = await requireUser(request);
  if ("error" in g) return g.error;
  return json(rewardsState(g.user.id), { cache: "none" });
}
