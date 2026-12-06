import { mockGalleries } from "@/src/mocks/galleries";
import { mockPhoto } from "@/src/mocks/assets";
import type { Category, Gallery, GalleryDetail } from "@/src/types";

export type GallerySort = "newest" | "oldest" | "views";

export interface GalleryQuery {
  category?: Category;
  sort?: GallerySort;
  /** How many galleries to return (the page grows this with "Show more") */
  limit?: number;
}

export interface GalleryResult {
  items: Gallery[];
  /** Total number of galleries matching the filter, to know if "Show more" is needed */
  total: number;
}

/** Mock implementation. Replace the body with a fetch() to the real API; keep the signature. */
export async function getGalleries({
  category,
  sort = "newest",
  limit = 9,
}: GalleryQuery = {}): Promise<GalleryResult> {
  const filtered = category
    ? mockGalleries.filter((g) => g.category === category)
    : mockGalleries;

  const sorted = [...filtered].sort((a, b) => {
    if (sort === "views") return b.views - a.views;
    const diff =
      new Date(a.publishedAt).getTime() - new Date(b.publishedAt).getTime();
    return sort === "oldest" ? diff : -diff;
  });

  return { items: sorted.slice(0, limit), total: sorted.length };
}

/** One gallery with its photos, or null if the slug does not exist. Mock: every photo is the same placeholder. */
export async function getGallery(slug: string): Promise<GalleryDetail | null> {
  const gallery = mockGalleries.find((g) => g.slug === slug);
  if (!gallery) return null;

  const photos = Array.from({ length: gallery.photosCount }, (_, i) => ({
    id: `${gallery.id}-photo-${i + 1}`,
    src: mockPhoto,
    width: 1600,
    height: 1067,
  }));

  return { ...gallery, photos };
}
