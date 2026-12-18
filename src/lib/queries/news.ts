"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { asset } from "@/src/lib/asset";
import type { Category, Locale, NewsItem } from "@/src/types";

export type NewsSort = "newest" | "oldest" | "views";

export interface NewsParams {
  locale: Locale;
  category?: Category;
  sort?: NewsSort;
  q?: string;
  from?: string;
  to?: string;
  limit?: number;
}
export interface NewsResult { items: NewsItem[]; total: number }

export const newsKey = (params: NewsParams) => ["news", params] as const;

export async function fetchNews(params: NewsParams, signal?: AbortSignal): Promise<NewsResult> {
  const qs = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) if (value !== undefined && value !== "") qs.set(key, String(value));
  const response = await fetch(asset(`/api/news?${qs}`), { signal });
  if (!response.ok) throw new Error("news request failed");
  return response.json();
}

/** Cached per filter combination; the previous list stays on screen while the next one loads. */
export const useNews = (params: NewsParams) =>
  useQuery({ queryKey: newsKey(params), queryFn: ({ signal }) => fetchNews(params, signal), placeholderData: keepPreviousData });
