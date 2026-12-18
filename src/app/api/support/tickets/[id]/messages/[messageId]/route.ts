import { bad } from "@/src/lib/api/http";
import { requireUser } from "@/src/lib/api/guard";
import { deleteMessage, editMessage, MAX_BODY } from "@/src/lib/account/support";

type Ctx = { params: Promise<{ id: string; messageId: string }> };
const status = { not_found: 404, too_old: 403, answered: 403, empty: 422 } as const;

/** PATCH { body } — edit your own message */
export async function PATCH(request: Request, { params }: Ctx) {
  const g = await requireUser(request);
  if ("error" in g) return g.error;
  const { id, messageId } = await params;
  const b = (await request.json().catch(() => null)) as { body?: unknown } | null;
  if (typeof b?.body !== "string" || b.body.length > MAX_BODY) return bad("body");
  const r = editMessage(g.user.id, Number(id), Number(messageId), b.body);
  return r.ok ? Response.json({ ok: true }) : Response.json({ error: r.reason }, { status: status[r.reason] });
}

export async function DELETE(request: Request, { params }: Ctx) {
  const g = await requireUser(request);
  if ("error" in g) return g.error;
  const { id, messageId } = await params;
  const r = deleteMessage(g.user.id, Number(id), Number(messageId));
  return r.ok ? Response.json({ ok: true }) : Response.json({ error: r.reason }, { status: status[r.reason] });
}
