import { getLastMatch, getNextMatch, getResultMatches, getUpcomingMatches } from "@/src/lib/api/matches";
import { bad, json } from "@/src/lib/api/http";

/** GET /api/matches?kind=next | last | upcoming | results */
export async function GET(request: Request) {
  switch (new URL(request.url).searchParams.get("kind")) {
    case "next": return json({ match: await getNextMatch() });
    case "last": return json({ match: await getLastMatch() });
    case "upcoming": return json({ matches: await getUpcomingMatches() });
    case "results": return json({ matches: await getResultMatches() });
    default: return bad("kind must be next, last, upcoming or results");
  }
}
