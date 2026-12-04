
import type { Player, PlayerGroup, Position } from "@/types";
import {
  mockPhoto,
  tomislavPhoto,
  tomislavHoverPhoto,
} from "./assets";

type MockPlayer = Omit<Player, "id" | "slug" | "photo"> & {
  photo?: string;
  hoverPhoto?: string;
};

const player = (p: MockPlayer): Player => ({
  ...p,
  id: `p-${p.number}`,
  slug: `player-${p.number}`,
  photo: p.photo ?? mockPhoto,
});

export const mockPlayers: Player[] = [
  player({
    firstName: "علیرضا",
    lastName: "بیرانوند",
    number: 1,
    position: "goalkeeper",
    countryCode: "ir",
    age: 33,
    photo: tomislavPhoto,
    hoverPhoto: tomislavHoverPhoto,
  }),
  player({
    firstName: "یاسین",
    lastName: "زارع",
    number: 23,
    position: "goalkeeper",
    countryCode: "ir",
    age: 24,
    photo: tomislavPhoto,
    hoverPhoto: tomislavHoverPhoto,
  }),
  player({
    firstName: "شجاع",
    lastName: "خلیل‌زاده",
    number: 3,
    position: "defender",
    countryCode: "ir",
    age: 37,
    photo: tomislavPhoto,
    hoverPhoto: tomislavHoverPhoto,
  }),
  player({
    firstName: "محمد",
    lastName: "نادری",
    number: 4,
    position: "defender",
    countryCode: "ir",
    age: 25,
    photo: tomislavPhoto,
    hoverPhoto: tomislavHoverPhoto,
  }),
  player({
    firstName: "مهدی",
    lastName: "ترابی",
    number: 9,
    position: "midfielder",
    countryCode: "ir",
    age: 31,
    photo: tomislavPhoto,
    hoverPhoto: tomislavHoverPhoto,
  }),
  player({
    firstName: "اودیلجون",
    lastName: "خامروبکوف",
    number: 5,
    position: "midfielder",
    countryCode: "uz",
    age: 29,
    photo: tomislavPhoto,
    hoverPhoto: tomislavHoverPhoto,
  }),
  player({
    firstName: "تومیسلاو",
    lastName: "استرکالج",
    number: 19,
    position: "striker",
    countryCode: "hr",
    age: 29,
    photo: tomislavPhoto,
    hoverPhoto: tomislavHoverPhoto,
  }),
  player({
    firstName: "نکونام",
    lastName: "جواد",
    number: 10,
    position: "manager",
    countryCode: "ir",
    age: 50,
    photo: tomislavPhoto,
    hoverPhoto: tomislavHoverPhoto,
  }),
];

const order: Position[] = [
  "goalkeeper",
  "defender",
  "midfielder",
  "striker",
  "manager",
];

export const mockPlayerGroups: PlayerGroup[] = order
  .map((position) => ({
    position,
    players: mockPlayers.filter((p) => p.position === position),
  }))
  .filter((g) => g.players.length > 0);
