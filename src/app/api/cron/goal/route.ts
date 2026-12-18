import { cronAuthorized, unauthorized } from "@/src/lib/api/cron-auth";
import { notifyGoal } from "@/src/lib/account/sweeps";
import { matchById } from "@/src/lib/content/matches";

/**
 * The live-data feed (or a person in the club's media room) calls this for every goal:
 *   curl -X POST -H "authorization: Bearer $CRON_SECRET" -H "content-type: application/json" \
 *     -d '{"matchId":"m123","minute":34,"scorer":"نام بازیکن","forClub":true,"score":{"club":1,"opponent":0}}' \
 *     https://tractor-club.com/api/cron/goal
 * The same goal sent twice is ignored. Fans get an in-site message and, if they allowed it, a push.
 */
export async function POST(request: Request) {
  if (!cronAuthorized(request)) return unauthorized();
  const b = (await request.json().catch(() => null)) as {
    matchId?: unknown; minute?: unknown; scorer?: unknown; forClub?: unknown; score?: { club?: unknown; opponent?: unknown };
  } | null;

  const ok =
    b && typeof b.matchId === "string" && Number.isInteger(b.minute) && typeof b.scorer === "string" && typeof b.forClub === "boolean" &&
    Number.isInteger(b.score?.club) && Number.isInteger(b.score?.opponent);
  if (!ok) return Response.json({ error: "invalid" }, { status: 422 });

  const match = matchById(b.matchId as string);
  if (!match) return Response.json({ error: "unknown_match" }, { status: 404 });

  notifyGoal(match, {
    minute: b.minute as number,
    scorer: (b.scorer as string).slice(0, 80),
    forClub: b.forClub as boolean,
    score: { club: b.score!.club as number, opponent: b.score!.opponent as number },
  });
  return Response.json({ ok: true });
}
