import "server-only";
import { findVideo, heroVideos, queryVideos, relatedVideos, type VideoSort } from "@/src/lib/content/videos";
import type { Locale, VideoCategory, VideoItem } from "@/src/types";

export type { VideoSort };
export interface VideoQuery { locale: Locale; category?: VideoCategory; sort?: VideoSort; limit?: number; q?: string }
export interface VideoResult { items: VideoItem[]; total: number }

export const getVideos = async (query: VideoQuery): Promise<VideoResult> => queryVideos(query);
export const getVideo = async (slug: string, locale: Locale) => findVideo(slug, locale);
export const getRelatedVideos = async (video: VideoItem, locale: Locale, count = 9) => relatedVideos(video, locale, count);
export const getHeroVideos = async (locale: Locale) => heroVideos(locale);
