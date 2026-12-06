import type { Team } from "@/src/types";
import { mockLogo } from "./assets";

const team = (id: string, name: string): Team => ({ id, name, logo: mockLogo });

export const mockTeams = {
  alWasl: team("al-wasl", "الوصل"),
  zobAhan: team("zob-ahan", "ذوب‌آهن"),
  kheybar: team("kheybar", "خیبر"),
  sepahan: team("sepahan", "سپاهان"),
  persepolis: team("persepolis", "پرسپولیس"),
  foolad: team("foolad", "فولاد"),
  esteghlal: team("esteghlal", "استقلال"),
  aluminium: team("aluminium", "آلومینیوم اراک"),
  fajr: team("fajr", "فجر سپاسی"),
  tractor: team("tractor", "تراکتور"),
} satisfies Record<string, Team>;
