import { getStandingsOverview } from "@/src/lib/api/standings";
import { json } from "@/src/lib/api/http";

export async function GET() {
  return json(await getStandingsOverview());
}
