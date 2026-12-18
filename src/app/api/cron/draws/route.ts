import { cronAuthorized, unauthorized } from "@/src/lib/api/cron-auth";
import { createDraw, runDraw } from "@/src/lib/fan/rewards";

/**
 * The club's tool for ticket draws (Authorization: Bearer $CRON_SECRET).
 *   create: { "action":"create", "titleFa":"…", "titleEn":"…", "costPerEntry":100, "maxEntries":5, "winners":2, "endsAt":"2026-12-30T18:00:00Z" }
 *   run:    { "action":"run", "drawId": 3 }   (only after endsAt; picks and notifies the winners, once)
 */
export async function POST(request: Request) {
  if (!cronAuthorized(request)) return unauthorized();
  const b = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!b) return Response.json({ error: "invalid" }, { status: 422 });

  if (b.action === "create") {
    if (typeof b.titleFa !== "string" || typeof b.titleEn !== "string" || typeof b.endsAt !== "string" || !Number.isInteger(b.costPerEntry) || (b.costPerEntry as number) < 1) {
      return Response.json({ error: "invalid" }, { status: 422 });
    }
    try {
      const id = createDraw({
        titleFa: b.titleFa.slice(0, 120),
        titleEn: b.titleEn.slice(0, 120),
        costPerEntry: b.costPerEntry as number,
        maxEntries: Number.isInteger(b.maxEntries) ? (b.maxEntries as number) : undefined,
        winners: Number.isInteger(b.winners) ? (b.winners as number) : undefined,
        endsAt: b.endsAt,
      });
      return Response.json({ ok: true, drawId: id });
    } catch {
      return Response.json({ error: "invalid" }, { status: 422 });
    }
  }
  if (b.action === "run" && Number.isInteger(b.drawId)) return Response.json(runDraw(b.drawId as number));
  return Response.json({ error: "invalid" }, { status: 422 });
}
