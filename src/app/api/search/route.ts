import { json, localeParam } from "@/src/lib/api/http";
import { searchAll } from "@/src/lib/content/search";

/** GET /api/search?q=تراکتور&locale=fa */
export async function GET(request: Request) {
  const p = new URL(request.url).searchParams;
  return json(searchAll(p.get("q") ?? "", localeParam(p.get("locale"))));
}
