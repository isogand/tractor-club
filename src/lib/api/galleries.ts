import "server-only";
import { findGallery, queryGalleries, type GallerySort } from "@/src/lib/content/galleries";
import type { Category, Gallery, GalleryDetail } from "@/src/types";

export type { GallerySort };
export interface GalleryQuery { category?: Category; sort?: GallerySort; limit?: number; q?: string }
export interface GalleryResult { items: Gallery[]; total: number }

export async function getGalleries(query: GalleryQuery = {}): Promise<GalleryResult> {
  return queryGalleries(query);
}
export async function getGallery(slug: string): Promise<GalleryDetail | null> {
  return findGallery(slug);
}
