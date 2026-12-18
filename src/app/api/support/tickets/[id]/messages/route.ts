import { bad } from "@/src/lib/api/http";
import { rateLimited, requireUser, tooMany } from "@/src/lib/api/guard";
import { addUserMessage, MAX_BODY } from "@/src/lib/account/support";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const g = await requireUser(request);
  if ("error" in g) return g.error;
  if (rateLimited(`msg:${g.user.id}`, 30)) return tooMany();
  const id = Number((await params).id);
  const b = (await request.json().catch(() => null)) as { body?: unknown } | null;
  if (typeof b?.body !== "string" || !b.body.trim() || b.body.length > MAX_BODY) return bad("body");
  const messageId = addUserMessage(g.user.id, id, b.body);
  return messageId ? Response.json({ id: messageId }, { status: 201 }) : bad("not found", 404);
}
