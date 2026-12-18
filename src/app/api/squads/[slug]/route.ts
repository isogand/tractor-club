import { getSquad } from "@/src/lib/api/squads";
import { bad, json } from "@/src/lib/api/http";

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const squad = await getSquad((await params).slug);
  return squad ? json(squad) : bad("not found", 404);
}
