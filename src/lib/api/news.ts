import "server-only";
import { featuredNews, queryNews, type NewsQuery, type NewsResult } from "@/src/lib/content/news";

export type { NewsQuery, NewsResult, NewsSort } from "@/src/lib/content/news";

/** Server side (pages, route handlers). The browser goes through /api/news (see lib/queries/news.ts). */
export async function getNews(query: NewsQuery): Promise<NewsResult> {
  return queryNews(query);
}
export const getFeaturedNews = async () => featuredNews();
