import { asset } from "@/src/lib/asset";
import { mockPhoto } from "./assets";
import { mockTeams } from "./teams";
import { Team, Video, VideoCategory, VideoMatch } from "@/src/types";

const daysAgo = (n: number) =>
  new Date(Date.now() - n * 86_400_000).toISOString();

/** Put any mp4 at public/videos/sample.mp4 to see the player working. */
const sample = asset("/videos/sample.mp4");

const score = (
  home: Team,
  away: Team,
  homeScore: number,
  awayScore: number,
): VideoMatch => ({ home, away, homeScore, awayScore });

const video = (
  n: number,
  category: VideoCategory,
  fa: string,
  en: string,
  duration: number,
  views: number,
  published: number,
  extra: Partial<Video> = {},
): Video => ({
  id: `v${n}`,
  slug: `video-${n}`,
  title: { fa, en },
  category,
  thumbnail: mockPhoto,
  src: sample,
  duration,
  views,
  publishedAt: daysAgo(published),
  ...extra,
});

// Titles of the first ones come from the live site; the rest are placeholders.
export const mockVideos: Video[] = [
  video(
    1,
    "press",
    "گفت و گو با محمدرضا زنوزی مطلق مالک باشگاه تراکتور",
    "Interview with Mohammadreza Zenozi Motlagh, owner of Tractor Club",
    2289,
    202,
    14,
  ),
  video(
    2,
    "highlights",
    "خلاصه بازی تراکتور ۰ - ذوب آهن اصفهان ۲",
    "Highlights: Tractor 0 - 2 Zob Ahan",
    271,
    28,
    11,
    {
      match: score(mockTeams.tractor, mockTeams.zobAhan, 0, 2),
      featured: true,
    },
  ),
  video(
    3,
    "highlights",
    "خلاصه بازی فولاد ۰ - ۰ تراکتور",
    "Highlights: Foolad 0 - 0 Tractor",
    222,
    32,
    6,
    { match: score(mockTeams.foolad, mockTeams.tractor, 0, 0) },
  ),
  video(
    4,
    "exclusive",
    "مراسم بهترین‌های فوتبال آسیا با حضور علیرضا بیرانوند",
    "Asian football awards with Alireza Beiranvand",
    1460,
    100,
    22,
  ),
  video(
    5,
    "afc",
    "خلاصه بازی تراکتور در لیگ نخبگان آسیا",
    "Highlights of Tractor in the AFC Champions League Elite",
    312,
    540,
    20,
    { featured: true },
  ),
  video(
    6,
    "champions",
    "جشن قهرمانی تراکتور",
    "Tractor's title celebration",
    540,
    1200,
    40,
    { featured: true },
  ),
  video(
    7,
    "press",
    "نشست خبری پیش از دیدار با پرسپولیس",
    "Press conference before the match against Persepolis",
    1260,
    310,
    18,
  ),
  video(
    8,
    "onfield",
    "دقایقی از تمرین امروز تراکتور",
    "Minutes from today's Tractor training",
    185,
    96,
    9,
  ),
  video(9, "player", "عملکرد بازیکن هفته", "Player of the week", 150, 210, 16),
  video(
    10,
    "campaign",
    "کمپین عضویت در باشگاه هواداری",
    "Join the fan club campaign",
    75,
    880,
    30,
  ),
  video(
    11,
    "full-match",
    "بازی کامل تراکتور - فولاد",
    "Full match: Tractor - Foolad",
    6300,
    1500,
    12,
  ),
  video(
    12,
    "highlights",
    "خلاصه بازی تراکتور ۱ - الوصل ۵",
    "Highlights: Tractor 1 - 5 Al Wasl",
    330,
    760,
    17,
    { match: score(mockTeams.alWasl, mockTeams.tractor, 5, 1) },
  ),
];
