import { mockVideos } from "@/src/mocks/videos";
import type {
  Locale,
  Video,
  VideoCategory,
  VideoItem,
} from "@/src/types/video";

export type VideoSort = "newest" | "oldest" | "views";

export interface VideoQuery {
  locale: Locale;
  category?: VideoCategory;
  sort?: VideoSort;
  /** How many videos to return (the page grows this with "Show more") */
  limit?: number;
}

export interface VideoResult {
  items: VideoItem[];
  /** Total number of videos matching the filter, to know if "Show more" is needed */
  total: number;
}

const resolve = (video: Video, locale: Locale): VideoItem => ({
  ...video,
  title: video.title[locale],
});

const time = (video: Video) => new Date(video.publishedAt).getTime();

/** Mock implementation. Replace the bodies with fetch() calls to the real API; keep the signatures. */
export async function getVideos({
  locale,
  category,
  sort = "newest",
  limit = 9,
}: VideoQuery): Promise<VideoResult> {
  const filtered = category
    ? mockVideos.filter((video) => video.category === category)
    : mockVideos;

  const sorted = [...filtered].sort((a, b) => {
    if (sort === "views") return b.views - a.views;
    return sort === "oldest" ? time(a) - time(b) : time(b) - time(a);
  });

  return {
    items: sorted.slice(0, limit).map((video) => resolve(video, locale)),
    total: sorted.length,
  };
}

export async function getVideo(
  slug: string,
  locale: Locale,
): Promise<VideoItem | null> {
  const video = mockVideos.find((item) => item.slug === slug);
  return video ? resolve(video, locale) : null;
}

/** Same category first, then the newest of the rest */
export async function getRelatedVideos(
  video: VideoItem,
  locale: Locale,
  count = 9,
): Promise<VideoItem[]> {
  return [...mockVideos]
    .filter((item) => item.id !== video.id)
    .sort(
      (a, b) =>
        Number(b.category === video.category) -
          Number(a.category === video.category) || time(b) - time(a),
    )
    .slice(0, count)
    .map((item) => resolve(item, locale));
}

/** Slides of the video home page */
export async function getHeroVideos(locale: Locale): Promise<VideoItem[]> {
  return mockVideos
    .filter((video) => video.featured)
    .sort((a, b) => time(b) - time(a))
    .map((video) => resolve(video, locale));
}
