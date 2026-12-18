import "server-only";
import { shopDb } from "@/src/lib/shop/schema";
import type { Gallery, Locale, NewsItem, Player, VideoItem } from "@/src/types";
import { listDocs } from "./docs";
import { queryGalleries } from "./galleries";
import { normalizeFa } from "./text";
import { queryNews } from "./news";
import { queryVideos } from "./videos";

export interface ProductHit { id: number; slug: string; name: string; price: number; image: string }
export interface SearchResults {
  q: string;
  news: NewsItem[];
  videos: VideoItem[];
  galleries: Gallery[];
  players: Player[];
  products: ProductHit[];
  total: number;
}

const norm = (s: string) => normalizeFa(s).toLowerCase();

/** One search over everything on the site. Each group is limited, the pages link to the full lists. */
export function searchAll(q: string, locale: Locale, limit = 6): SearchResults {
  const text = q.trim().slice(0, 100);
  if (text.length < 2) return { q: text, news: [], videos: [], galleries: [], players: [], products: [], total: 0 };

  const needle = norm(text);
  const players = listDocs<Player>("players").filter((p) => norm(`${p.firstName} ${p.lastName} ${p.number}`).includes(needle)).slice(0, limit);

  const like = `%${normalizeFa(text)}%`;
  const products = (shopDb
    .prepare(`SELECT id, slug, nameFa, nameEn, price, images FROM shop_products WHERE active = 1 AND (replace(replace(nameFa,'ي','ی'),'ك','ک') LIKE ? OR nameEn LIKE ? OR replace(replace(descFa,'ي','ی'),'ك','ک') LIKE ? OR descEn LIKE ?) LIMIT ?`)
    .all(like, like, like, like, limit) as { id: number; slug: string; nameFa: string; nameEn: string; price: number; images: string }[])
    .map((r) => ({ id: r.id, slug: r.slug, name: locale === "fa" ? r.nameFa : r.nameEn, price: r.price, image: (JSON.parse(r.images) as string[])[0] ?? "" }));

  const news = queryNews({ locale, q: text, limit }).items;
  const videos = queryVideos({ locale, q: text, limit }).items;
  const galleries = queryGalleries({ q: text, limit }).items;

  return { q: text, news, videos, galleries, players, products, total: news.length + videos.length + galleries.length + players.length + products.length };
}
