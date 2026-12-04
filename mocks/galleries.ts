import type { Gallery } from "@/types";
import { mockPhoto } from "./assets";

export const mockGalleries: Gallery[] = [
  { id: "g1", slug: "training-before-al-wasl", title: "آخرین تمرین تیم تراکتور پیش از دیدار با الوصل امارات", category: "adults", photosCount: 10, publishedAt: "2026-11-22T10:00:00Z", cover: mockPhoto },
  { id: "g2", slug: "training-friday-nov-20", title: "گزارش تصویری تمرین امروز تیم تراکتور", category: "adults", photosCount: 18, publishedAt: "2026-11-20T10:00:00Z", cover: mockPhoto },
  { id: "g3", slug: "u18-vs-malavan", title: "گزارش تصویری تراکتور زیر ۱۸ سال برابر ملوان", category: "academy", photosCount: 20, publishedAt: "2026-11-18T10:00:00Z", cover: mockPhoto },
  { id: "g4", slug: "women-win", title: "پیروزی سه گله بانوان تراکتور", category: "women", photosCount: 14, publishedAt: "2026-11-15T10:00:00Z", cover: mockPhoto },
];
