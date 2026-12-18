import { asset } from "@/src/lib/asset";

type TimelineEvent = {
  year: string;
  title: {
    fa: string;
    en: string;
  };
  description: {
    fa: string;
    en: string;
  };
  side: "left" | "right";
  image: string;
};

export const events: TimelineEvent[] = [
  {
    year: "1970",
    title: {
      fa: "تأسیس باشگاه",
      en: "Club Foundation",
    },
    description: {
      fa: "آغاز فعالیت باشگاه تراکتور",
      en: "The beginning of Tractor Club's journey.",
    },
    side: "left",
    image: asset("/images/home/norm.webp"),
  },
  {
    year: "2010",
    title: {
      fa: "بازگشت به لیگ برتر",
      en: "Return to the Persian Gulf Pro League",
    },
    description: {
      fa: "بازگشت تراکتور به سطح اول فوتبال ایران",
      en: "Tractor returned to the top tier of Iranian football.",
    },
    side: "right",
    image: asset("/images/home/norm.webp"),
  },
  {
    year: "2019",
    title: {
      fa: "قهرمانی جام حذفی",
      en: "Hazfi Cup Champions",
    },
    description: {
      fa: "کسب نخستین قهرمانی جام حذفی باشگاه",
      en: "Winning the club's first Hazfi Cup title.",
    },
    side: "left",
    image: asset("/images/home/norm.webp"),
  },
];
