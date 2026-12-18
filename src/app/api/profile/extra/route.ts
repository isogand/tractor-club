import { requireUser } from "@/src/lib/api/guard";
import { extraSchema } from "@/src/lib/profile/extra-schema";
import { getExtra, saveExtra } from "@/src/lib/profile/extra";

export async function GET(request: Request) {
  const g = await requireUser(request);
  if ("error" in g) return g.error;
  return Response.json(getExtra(g.user.id, { firstName: g.user.firstName ?? "", lastName: g.user.lastName ?? "" }), { headers: { "cache-control": "no-store" } });
}

export async function PUT(request: Request) {
  const g = await requireUser(request);
  if ("error" in g) return g.error;
  const parsed = extraSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) errors[String(issue.path[0])] ??= issue.message;
    return Response.json({ errors }, { status: 422 });
  }
  saveExtra(g.user.id, parsed.data);
  return Response.json({ ok: true });
}
