import type { Category, LocalizedText } from "./common";

/** News as it comes from the API / mocks: text in both languages */
export interface News {
  id: string;
  slug: string;
  title: LocalizedText;
  excerpt: LocalizedText;
  image: string;
  category: Category;
  /** ISO 8601 */
  publishedAt: string;
  views: number;
}

/** News with the text already resolved for one locale: what the cards render */
export type NewsItem = Omit<News, "title" | "excerpt"> & {
  title: string;
  excerpt: string;
};
