import { getPlayers } from "@/src/lib/api/squads";
import { json } from "@/src/lib/api/http";

export async function GET() {
  return json({ players: await getPlayers() });
}
