import { getVideos } from "@/src/lib/api/videos";
import { intParam, json, localeParam, oneOf } from "@/src/lib/api/http";
import { videoCategories } from "@/src/types";

export async function GET(request: Request) {
  const p = new URL(request.url).searchParams;
  return json(
    await getVideos({
      locale: localeParam(p.get("locale")),
      category: oneOf(p.get("category"), videoCategories),
      sort: oneOf(p.get("sort"), ["newest", "oldest", "views"] as const),
      q: p.get("q")?.trim().slice(0, 100) || undefined,
      limit: intParam(p.get("limit"), 9, 1, 90),
    }),
  );
}
