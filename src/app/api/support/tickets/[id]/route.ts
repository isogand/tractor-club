import { bad } from "@/src/lib/api/http";
import { requireUser } from "@/src/lib/api/guard";
import { closeTicket, getTicket, listMessages } from "@/src/lib/account/support";

type Ctx = { params: Promise<{ id: string }> };
const headers = { "cache-control": "no-store" };

export async function GET(request: Request, { params }: Ctx) {
  const g = await requireUser(request);
  if ("error" in g) return g.error;
  const id = Number((await params).id);
  const ticket = Number.isInteger(id) ? getTicket(g.user.id, id) : null;
  if (!ticket) return bad("not found", 404);
  return Response.json({ ticket, messages: listMessages(g.user.id, id) }, { headers });
}

/** PATCH { status: "closed" } */
export async function PATCH(request: Request, { params }: Ctx) {
  const g = await requireUser(request);
  if ("error" in g) return g.error;
  const id = Number((await params).id);
  return closeTicket(g.user.id, id) ? Response.json({ ok: true }) : bad("not found", 404);
}
