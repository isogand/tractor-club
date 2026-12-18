import { asset } from "@/src/lib/asset";
import type { News } from "@/src/types";

export const mockNews: News[] = [
  {
    id: "1",
    slug: "tractor-important-victory",
    title: {
      fa: "پیروزی ارزشمند تراکتور در دیداری حساس",
      en: "Tractor Secures a Valuable Victory in a Crucial Match",
    },
    excerpt: {
      fa: "تراکتور با نمایشی درخشان موفق شد سه امتیاز مهم این مسابقه را کسب کند.",
      en: "Tractor delivered an impressive performance to secure three important points.",
    },
    image: asset("/images/home/norm.webp"),
    publishedAt: "2026-12-02T10:30:00.000Z",
    category: "adults",
    views: 1250,
  },
  {
    id: "2",
    slug: "tractor-next-match-training",
    title: {
      fa: "تمرینات آماده‌سازی تراکتور برای مسابقه آینده",
      en: "Tractor Continue Preparations for Their Next Match",
    },
    excerpt: {
      fa: "سرخ‌پوشان تبریزی تمرینات خود را برای دیدار پیش رو ادامه می‌دهند.",
      en: "The Tractor players continue their training sessions ahead of the upcoming match.",
    },
    image: asset("/images/home/norm.webp"),
    publishedAt: "2026-12-01T14:00:00.000Z",
    category: "adults",
    views: 980,
  },
  {
    id: "3",
    slug: "tractor-club-latest-news",
    title: {
      fa: "آخرین اخبار و رویدادهای باشگاه تراکتور",
      en: "Latest Tractor Club News and Updates",
    },
    excerpt: {
      fa: "آخرین اخبار، تصمیمات و رویدادهای باشگاه تراکتور را دنبال کنید.",
      en: "Follow the latest news, decisions, and events from Tractor Club.",
    },
    image: asset("/images/home/norm.webp"),
    publishedAt: "2026-11-30T09:15:00.000Z",
    category: "club",
    views: 1570,
  },
  {
    id: "4",
    slug: "tractor-academy-young-players",
    title: {
      fa: "درخشش بازیکنان جوان آکادمی تراکتور",
      en: "Tractor Academy's Young Players Shine",
    },
    excerpt: {
      fa: "استعدادهای جوان آکادمی تراکتور در مسابقات اخیر عملکرد درخشانی داشتند.",
      en: "Young talents from Tractor Academy delivered impressive performances in recent matches.",
    },
    image: asset("/images/home/norm.webp"),
    publishedAt: "2026-11-29T12:00:00.000Z",
    category: "academy",
    views: 760,
  },
  {
    id: "5",
    slug: "tractor-women-team-news",
    title: {
      fa: "تازه‌ترین اخبار تیم بانوان تراکتور",
      en: "Latest News from Tractor Women's Team",
    },
    excerpt: {
      fa: "گزارشی از آخرین فعالیت‌ها و مسابقات تیم بانوان باشگاه تراکتور.",
      en: "An update on the latest activities and matches of the club's women's team.",
    },
    image: asset("/images/home/norm.webp"),
    publishedAt: "2026-11-28T16:45:00.000Z",
    category: "women",
    views: 640,
  },
];
