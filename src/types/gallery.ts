import type { Category } from "./common";

export interface Gallery {
  id: string;
  slug: string;
  title: string;
  cover: string;
  category: Category;
  photosCount: number;
  views: number;
  /** ISO 8601 */
  publishedAt: string;
}

export interface Photo {
  id: string;
  src: string;
  width: number;
  height: number;
}

/** A gallery together with all of its photos (the /gallery/[slug] page) */
export interface GalleryDetail extends Gallery {
  photos: Photo[];
}