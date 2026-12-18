import { requireUser } from "@/src/lib/api/guard";
import { finishEmailChange } from "@/src/lib/profile/extra";

/** POST { code } → the email becomes the account's (verified) email, usable to sign in. */
export async function POST(request: Request) {
  const g = await requireUser(request);
  if ("error" in g) return g.error;
  const b = (await request.json().catch(() => null)) as { code?: unknown } | null;
  const result = typeof b?.code === "string" && /^\d{5}$/.test(b.code) ? finishEmailChange(g.user.id, b.code) : "wrong";
  return result === "ok" ? Response.json({ ok: true }) : Response.json({ error: result }, { status: 422 });
}
