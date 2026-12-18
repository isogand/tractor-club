import "@/src/lib/fan/schema";
import { bad } from "@/src/lib/api/http";
import { rateLimited, requireUser, tooMany } from "@/src/lib/api/guard";
import { auth } from "@/src/lib/auth";
import { crowdFor, myPredictions, savePrediction, settlePredictions } from "@/src/lib/fan/predictions";

const noStore = { "cache-control": "no-store" };

/**
 * GET /api/predictions?ids=m1,m2,m3
 * -> { signedIn, mine: { m1: {club, opponent, settled, points} }, crowd: { m1: {total, win, draw, loss} } }
 * Works for guests too (they only get the crowd), so the page can show the percentages before login.
 */
export async function GET(request: Request) {
  const ids = (new URL(request.url).searchParams.get("ids") ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter((s) => /^[\w-]{1,64}$/.test(s))
    .slice(0, 50);

  settlePredictions();
  const session = await auth.api.getSession({ headers: request.headers });
  const user = session?.user.profileCompletedAt ? session.user : null;

  return Response.json(
    { signedIn: Boolean(user), mine: user ? myPredictions(user.id, ids) : {}, crowd: crowdFor(ids) },
    { headers: noStore },
  );
}

/** PUT { matchId, club, opponent } -> { ok: true } | { error: "locked" } */
export async function PUT(request: Request) {
  const g = await requireUser(request);
  if ("error" in g) return g.error;
  if (!g.user.profileCompletedAt) return Response.json({ error: "unauthorized" }, { status: 401, headers: noStore });
  if (rateLimited(`predict:${g.user.id}`, 30)) return tooMany();

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const matchId = typeof body?.matchId === "string" ? body.matchId : "";
  const club = Number(body?.club);
  const opponent = Number(body?.opponent);
  const goal = (n: number) => Number.isInteger(n) && n >= 0 && n <= 20;
  if (!/^[\w-]{1,64}$/.test(matchId) || !goal(club) || !goal(opponent)) return bad("invalid");

  const result = savePrediction(g.user.id, matchId, club, opponent);
  if (result === "not_found") return bad("not_found", 404);
  if (result === "locked") return bad("locked", 409);
  return Response.json({ ok: true }, { headers: noStore });
}
