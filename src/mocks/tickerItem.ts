import type { TickerItem } from "@/src/types";

const hoursAgo = (h: number) =>
  new Date(Date.now() - h * 3_600_000).toISOString();
export const tickerItems: TickerItem[] = [
  {
    id: "1",
    title: "پیروزی سه گله بانوان تراکتور",
    source: "اخبار تراکتور",
    publishedAt: hoursAgo(5),
    href: "/news/one",
  },
  {
    id: "2",
    title: "گفت‌وگوی محمدرضا زنوزی با رسانه رسمی باشگاه",
    source: "اخبار تراکتور",
    publishedAt: hoursAgo(30),
    href: "/news/two",
  },
  {
    id: "3",
    title: "نکونام: حمایت آقای زنوزی انرژی مضاعفی به تیم داد",
    source: "اخبار تراکتور",
    publishedAt: hoursAgo(55),
    href: "/news/three",
  },
];
