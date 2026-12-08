import { mockNewsArticles } from "@/src/mocks/news-articles";
import type { Category, Locale, NewsItem } from "@/src/types";

export type NewsSort = "newest" | "oldest" | "views";

export interface NewsQuery {
  locale: Locale;
  category?: Category;
  sort?: NewsSort;
  /** Text to look for in the title and the excerpt */
  q?: string;
  /** YYYY-MM-DD, inclusive */
  from?: string;
  /** YYYY-MM-DD, inclusive */
  to?: string;
  /** How many articles to return (the page grows this with "Show more") */
  limit?: number;
}

export interface NewsResult {
  items: NewsItem[];
  /** Total number of articles matching the filters, to know if "Show more" is needed */
  total: number;
}

const startOfDay = (day: string) => new Date(`${day}T00:00:00`).getTime();
const endOfDay = (day: string) => new Date(`${day}T23:59:59.999`).getTime();

/** Mock implementation. Replace the body with a fetch() to the real API; keep the signature. */
export async function getNews({
  locale,
  category,
  sort = "newest",
  q,
  from,
  to,
  limit = 9,
}: NewsQuery): Promise<NewsResult> {
  const needle = q?.trim().toLowerCase();

  const filtered = mockNewsArticles.filter((article) => {
    if (category && article.category !== category) return false;
    const time = new Date(article.publishedAt).getTime();
    if (from && time < startOfDay(from)) return false;
    if (to && time > endOfDay(to)) return false;
    if (
      needle &&
      !`${article.title[locale]} ${article.excerpt[locale]}`
        .toLowerCase()
        .includes(needle)
    )
      return false;
    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    if (sort === "views") return b.views - a.views;
    const diff =
      new Date(a.publishedAt).getTime() - new Date(b.publishedAt).getTime();
    return sort === "oldest" ? diff : -diff;
  });

  const items: NewsItem[] = sorted.slice(0, limit).map((article) => ({
    ...article,
    title: article.title[locale],
    excerpt: article.excerpt[locale],
  }));

  return { items, total: sorted.length };
}
