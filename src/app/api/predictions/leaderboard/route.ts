import "@/src/lib/fan/schema";
import { auth } from "@/src/lib/auth";
import { leaderboard, settlePredictions, type LeaderboardRange } from "@/src/lib/fan/predictions";

/** GET /api/predictions/leaderboard?range=week|all -> { top, mine, total } */
export async function GET(request: Request) {
  const range: LeaderboardRange = new URL(request.url).searchParams.get("range") === "all" ? "all" : "week";
  settlePredictions();
  const session = await auth.api.getSession({ headers: request.headers });
  return Response.json(leaderboard(range, session?.user.id ?? null), { headers: { "cache-control": "no-store" } });
}
