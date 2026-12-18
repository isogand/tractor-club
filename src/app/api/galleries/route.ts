import { getGalleries } from "@/src/lib/api/galleries";
import { intParam, json, oneOf } from "@/src/lib/api/http";

export async function GET(request: Request) {
  const p = new URL(request.url).searchParams;
  return json(
    await getGalleries({
      category: oneOf(p.get("category"), ["adults", "club", "academy", "women"] as const),
      sort: oneOf(p.get("sort"), ["newest", "oldest", "views"] as const),
      q: p.get("q")?.trim().slice(0, 100) || undefined,
      limit: intParam(p.get("limit"), 9, 1, 90),
    }),
  );
}
