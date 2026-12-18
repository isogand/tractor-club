import "server-only";
import { auth } from "@/src/lib/auth";

/** For route handlers: the signed-in person with a finished profile, or a ready 401 response. */
export async function requireUser(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) return { error: Response.json({ error: "unauthorized" }, { status: 401, headers: { "cache-control": "no-store" } }) } as const;
  return { user: session.user } as const;
}

/** Tiny in-memory limiter for write endpoints: `limit` calls per `windowMs` per key. */
const hits = new Map<string, number[]>();
export function rateLimited(key: string, limit = 20, windowMs = 60_000) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.some((t) => now - t < windowMs)) hits.delete(k);
  return recent.length > limit;
}

export const tooMany = () => Response.json({ error: "too_many_requests" }, { status: 429, headers: { "retry-after": "60" } });
