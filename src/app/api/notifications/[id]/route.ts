import { bad } from "@/src/lib/api/http";
import { requireUser } from "@/src/lib/api/guard";
import { countUnread, removeNotification } from "@/src/lib/account/notifications";

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const g = await requireUser(request);
  if ("error" in g) return g.error;
  const id = Number((await params).id);
  if (!Number.isInteger(id)) return bad();
  if (!removeNotification(g.user.id, id)) return bad("not found", 404);
  return Response.json({ unread: countUnread(g.user.id) });
}
