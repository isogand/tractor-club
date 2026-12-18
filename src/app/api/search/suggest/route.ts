import { json, localeParam } from "@/src/lib/api/http";
import { popularSearches, suggest } from "@/src/lib/content/search-suggest";

/**
 * GET /api/search/suggest?q=تر&locale=fa  -> { suggestions: [...] }
 * GET /api/search/suggest?locale=fa       -> { popular: [...] }  (empty box)
 */
export async function GET(request: Request) {
  const p = new URL(request.url).searchParams;
  const q = (p.get("q") ?? "").trim();
  if (q.length < 2) return json({ popular: popularSearches(6) });
  return json({ suggestions: suggest(q, localeParam(p.get("locale"))) });
}
