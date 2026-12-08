import type { Category, News } from "@/src/types";
import { mockPhoto } from "./assets";

const daysAgo = (n: number) =>
  new Date(Date.now() - n * 86_400_000).toISOString();

const article = (
  n: number,
  category: Category,
  fa: [title: string, excerpt: string],
  en: [title: string, excerpt: string],
  views: number,
  published: number,
): News => ({
  id: `n${n}`,
  slug: `news-${n}`,
  title: { fa: fa[0], en: en[0] },
  excerpt: { fa: fa[1], en: en[1] },
  image: mockPhoto,
  category,
  views,
  publishedAt: daysAgo(published),
});

const sampleFa =
  "این یک خلاصه‌ی نمونه برای خبر است و باید با متن واقعی از API جایگزین شود. خلاصه‌ی خبر حداکثر در دو خط نمایش داده می‌شود.";
const sampleEn =
  "This is a sample summary for the article and should be replaced with real text from the API. It is shown on two lines at most.";

// Headlines of the first nine come from the live site; the rest are placeholders.
export const mockNewsArticles: News[] = [
  article(
    1,
    "adults",
    [
      "مظفری‌زاده: می‌توانستیم فولاد را شکست دهیم",
      "مدیرعامل باشگاه تراکتور با اشاره به عملکرد تیم در دیدار مقابل فولاد خوزستان، تأکید کرد: تیم شایستگی کسب پیروزی در این دیدار را داشت.",
    ],
    [
      "Mozaffarizadeh: We could have beaten Foolad",
      "Tractor's CEO, referring to the team's display against Foolad Khuzestan, stressed that the team deserved to win the match.",
    ],
    970,
    3,
  ),
  article(
    2,
    "academy",
    [
      "پیروزی پرگل نونهالان تراکتور مقابل ملوان / تداوم صدرنشینی تراکتور",
      "تیم فوتبال نونهالان تراکتور در هفته نهم رقابت‌ها با کسب پیروزی سه بر صفر مقابل ملوان بندرانزلی، صدرنشینی خود را تداوم بخشید.",
    ],
    [
      "Tractor U-13s win big against Malavan, stay top",
      "Tractor's U-13 side beat Malavan Bandar Anzali 3-0 in week nine and kept their place at the top of the table.",
    ],
    985,
    3,
  ),
  article(
    3,
    "women",
    [
      "شکست بانوان تراکتور مقابل هتل‌های شبستان رشت",
      "دیدار تیم‌های فوتبال بانوان تراکتور و هتل‌های شبستان رشت در چارچوب هفته نهم لیگ دسته اول فوتبال بانوان، از ساعت ۱۴ امروز برگزار شد.",
    ],
    [
      "Tractor women lose to Shabestan Hotels Rasht",
      "Tractor's women met Shabestan Hotels Rasht in week nine of the women's first division, which kicked off at 14:00 today.",
    ],
    1100,
    3,
  ),
  article(
    4,
    "adults",
    ["نکونام: حمایت آقای زنوزی انرژی مضاعفی به تیم داد", sampleFa],
    ["Nekounam: Mr. Zenozi's support gave the team extra energy", sampleEn],
    3100,
    4,
  ),
  article(
    5,
    "club",
    ["گفت‌وگوی محمدرضا زنوزی مطلق با رسانه رسمی باشگاه تراکتور", sampleFa],
    [
      "Interview with Mohammadreza Zenozi Motlagh on the club's official media",
      sampleEn,
    ],
    2700,
    4,
  ),
  article(
    6,
    "adults",
    ["رجبی: صحنه برخورد با مغانلو پنالتی صددرصد بود", sampleFa],
    ["Rajabi: The challenge on Moghanlou was a clear penalty", sampleEn],
    3600,
    5,
  ),
  article(
    7,
    "adults",
    ["نکونام: می‌توانستیم با ۳ امتیاز اهواز را ترک کنیم", sampleFa],
    ["Nekounam: We could have left Ahvaz with three points", sampleEn],
    218,
    6,
  ),
  article(
    8,
    "academy",
    ["تغییر سرمربی تیم امید تراکتور", sampleFa],
    ["Change of head coach at Tractor U-21", sampleEn],
    631,
    7,
  ),
  article(
    9,
    "adults",
    ["پزشک تیم تراکتور: حسین‌زاده مشکلی در زانویش ندارد", sampleFa],
    ["Tractor team doctor: Hosseinzadeh has no knee problem", sampleEn],
    433,
    8,
  ),
  article(
    10,
    "club",
    ["خبر نمونه ۱۰", sampleFa],
    ["Sample article 10", sampleEn],
    120,
    10,
  ),
  article(
    11,
    "women",
    ["خبر نمونه ۱۱", sampleFa],
    ["Sample article 11", sampleEn],
    95,
    12,
  ),
  article(
    12,
    "adults",
    ["خبر نمونه ۱۲", sampleFa],
    ["Sample article 12", sampleEn],
    410,
    14,
  ),
  article(
    13,
    "academy",
    ["خبر نمونه ۱۳", sampleFa],
    ["Sample article 13", sampleEn],
    77,
    18,
  ),
  article(
    14,
    "club",
    ["خبر نمونه ۱۴", sampleFa],
    ["Sample article 14", sampleEn],
    260,
    22,
  ),
  article(
    15,
    "adults",
    ["خبر نمونه ۱۵", sampleFa],
    ["Sample article 15", sampleEn],
    1500,
    30,
  ),
];
