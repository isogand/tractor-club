import { timingSafeEqual } from "node:crypto";
import { bad } from "@/src/lib/api/http";
import { agentReply } from "@/src/lib/account/support";

/**
 * For your support team's tool (or curl): POST { "body": "..." } with header  x-agent-key: $SUPPORT_AGENT_KEY
 * Answers the ticket and sends the person a notification. Disabled when the variable is not set.
 */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const key = process.env.SUPPORT_AGENT_KEY;
  const given = request.headers.get("x-agent-key") ?? "";
  if (!key || given.length !== key.length || !timingSafeEqual(Buffer.from(given), Buffer.from(key))) return bad("unauthorized", 401);
  const b = (await request.json().catch(() => null)) as { body?: unknown } | null;
  if (typeof b?.body !== "string") return bad();
  return agentReply(Number((await params).id), b.body) ? Response.json({ ok: true }) : bad("not found", 404);
}
