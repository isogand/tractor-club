import type { Category, Gallery } from "@/src/types";
import { mockPhoto } from "./assets";

const daysAgo = (n: number) =>
  new Date(Date.now() - n * 86_400_000).toISOString();

const gallery = (
  n: number,
  title: string,
  category: Category,
  photosCount: number,
  views: number,
  published: number,
): Gallery => ({
  id: `g${n}`,
  slug: `gallery-${n}`,
  title,
  category,
  photosCount,
  views,
  publishedAt: daysAgo(published),
  cover: mockPhoto,
});

// Titles of the first six come from the live site; the rest are placeholders.
export const mockGalleries: Gallery[] = [
  gallery(1, "گزارش تصویری دیدار تراکتور – فولاد", "adults", 15, 35, 2),
  gallery(
    2,
    "تمرین امروز (دوشنبه ۹ آذرماه) تیم فوتبال تراکتور زیر نظر کادرفنی برگزار شد و شاگردان جواد نکونام خود را برای دیدار مقابل فولاد خوزستان آماده کردند",
    "adults",
    8,
    36,
    4,
  ),
  gallery(
    3,
    "گزارش تصویری هفته چهاردهم لیگ برتر خلیج فارس _ تراکتور- ذوب آهن",
    "adults",
    28,
    59,
    6,
  ),
  gallery(
    4,
    "گزارش تصویری تمرین امروز – سه شنبه ۲۶ آبان – تراکتور",
    "adults",
    10,
    43,
    17,
  ),
  gallery(
    5,
    "تصاویری از تمرین تیم فوتبال تراکتور _ شنبه ۲۳ آبان",
    "adults",
    10,
    60,
    20,
  ),
  gallery(
    6,
    "گزارش تصویری جوانان تراکتور – زرین پرشیای شمال",
    "academy",
    21,
    89,
    30,
  ),
  gallery(
    7,
    "گزارش تصویری تراکتور زیر ۱۸ سال برابر ملوان",
    "academy",
    20,
    61,
    8,
  ),
  gallery(8, "گزارش تصویری پیروزی سه گله بانوان تراکتور", "women", 14, 120, 12),
  gallery(9, "مراسم رونمایی از پیراهن جدید باشگاه", "club", 24, 210, 15),
  gallery(10, "حضور هواداران در ورزشگاه یادگار امام", "club", 40, 340, 22),
  gallery(11, "گزارش تصویری تمرین تیم بانوان تراکتور", "women", 12, 48, 25),
  gallery(12, "گزارش تصویری دیدار تراکتور – پیکان", "adults", 30, 150, 40),
];
