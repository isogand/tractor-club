import type { Category } from "./common";

export interface Gallery {
  id: string;
  slug: string;
  title: string;
  cover: string;
  category: Category;
  photosCount: number;
  /** ISO 8601 */
  publishedAt: string;
}
