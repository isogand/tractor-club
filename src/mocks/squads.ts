import type { Squad, SquadSlug } from "@/src/types/squad";
import { mockPhoto, tomislavHoverPhoto, tomislavPhoto } from "./assets";
import { Player, PlayerGroup } from "@/src/types/player";
import { Position } from "@/src/types/common";
//Player, PlayerGroup, Position,
// Names that appear on the live site are used as-is; every "نمونه" (sample) entry is a placeholder.
// Ages and numbers are placeholders too.
const make =
  (prefix: string) =>
  (
    number: number,
    firstName: string,
    lastName: string,
    position: Position,
    age: number,
    countryCode = "ir",
  ): Player => ({
    id: `${prefix}-${number}`,
    slug: `${prefix}-${number}`,
    firstName,
    lastName,
    number,
    position,
    age,
    countryCode,
    photo: tomislavPhoto,
    hoverPhoto: tomislavHoverPhoto,
  });

const order: Position[] = [
  "goalkeeper",
  "defender",
  "midfielder",
  "striker",
  "manager",
];

const toGroups = (players: Player[]): PlayerGroup[] =>
  order
    .map((position) => ({
      position,
      players: players.filter((p) => p.position === position),
    }))
    .filter((group) => group.players.length > 0);

const senior = make("senior");
const seniorPlayers: Player[] = [
  senior(1, "علیرضا", "بیرانوند", "goalkeeper", 33),
  senior(81, "بازیکن", "نمونه ۱", "goalkeeper", 27),
  senior(23, "یاسین", "زارع", "goalkeeper", 24),

  senior(22, "محمد", "نادری", "defender", 25),
  senior(4, "میلاد", "زکی‌پور", "defender", 31),
  senior(18, "بازیکن", "نمونه ۲", "defender", 30),
  senior(3, "شجاع", "خلیل‌زاده", "defender", 37),
  senior(2, "بازیکن", "نمونه ۳", "defender", 26),
  senior(6, "بازیکن", "نمونه ۴", "defender", 28),
  senior(15, "بازیکن", "نمونه ۵", "defender", 23),
  senior(27, "بازیکن", "نمونه ۶", "defender", 29),

  senior(9, "مهدی", "ترابی", "midfielder", 31),
  senior(5, "اودیلجون", "خامروبکوف", "midfielder", 29, "uz"),
  senior(8, "بازیکن", "نمونه ۷", "midfielder", 27),
  senior(14, "بازیکن", "نمونه ۸", "midfielder", 25),
  senior(16, "بازیکن", "نمونه ۹", "midfielder", 22),

  senior(19, "تومیسلاو", "استرکالج", "striker", 29, "hr"),
  senior(11, "بازیکن", "نمونه ۱۰", "striker", 26),
  senior(17, "بازیکن", "نمونه ۱۱", "striker", 24),

  senior(100, "کادر", "نمونه ۱", "manager", 50),
  senior(101, "کادر", "نمونه ۲", "manager", 45),
];

const academy = make("academy");
const academyPlayers: Player[] = [
  academy(1, "بازیکن", "آکادمی ۱", "goalkeeper", 17),
  academy(4, "بازیکن", "آکادمی ۲", "defender", 18),
  academy(5, "بازیکن", "آکادمی ۳", "defender", 17),
  academy(8, "بازیکن", "آکادمی ۴", "midfielder", 18),
  academy(10, "بازیکن", "آکادمی ۵", "midfielder", 17),
  academy(9, "بازیکن", "آکادمی ۶", "striker", 18),
];

const women = make("women");
const womenPlayers: Player[] = [
  women(1, "بازیکن", "بانوان ۱", "goalkeeper", 25),
  women(3, "بازیکن", "بانوان ۲", "defender", 24),
  women(5, "بازیکن", "بانوان ۳", "defender", 27),
  women(7, "بازیکن", "بانوان ۴", "midfielder", 23),
  women(10, "بازیکن", "بانوان ۵", "midfielder", 26),
  women(9, "بازیکن", "بانوان ۶", "striker", 22),
];

export const mockSquads: Record<SquadSlug, Squad> = {
  "senior-team": { slug: "senior-team", groups: toGroups(seniorPlayers) },
  academy: { slug: "academy", groups: toGroups(academyPlayers) },
  "women-team": { slug: "women-team", groups: toGroups(womenPlayers) },
};
