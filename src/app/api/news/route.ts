import { bad, dayParam, intParam, json, localeParam, oneOf } from "@/src/lib/api/http";
import { getNews } from "@/src/lib/api/news";
import type { Category } from "@/src/types";

const categories = ["adults", "club", "academy", "women"] as const satisfies readonly Category[];
const sorts = ["newest", "oldest", "views"] as const;

/** GET /api/news?locale=fa&category=club&sort=views&q=…&from=2026-01-01&to=…&limit=9 */
export async function GET(request: Request) {
  const p = new URL(request.url).searchParams;
  if (p.get("q") && p.get("q")!.length > 100) return bad("q too long");
  const result = await getNews({
    locale: localeParam(p.get("locale")),
    category: oneOf(p.get("category"), categories),
    sort: oneOf(p.get("sort"), sorts),
    q: p.get("q")?.trim() || undefined,
    from: dayParam(p.get("from")),
    to: dayParam(p.get("to")),
    limit: intParam(p.get("limit"), 9, 1, 90),
  });
  return json(result);
}
