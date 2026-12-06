import type { RegistrationSlot } from "@/src/types/academy";
import { mockPhoto } from "./assets";

const daysFromNow = (n: number) =>
  new Date(Date.now() + n * 86_400_000).toISOString();

/** Photos of the scrolling strip. The ring repeats them to fill its slots, so 8 to 12 is plenty. */
export const mockAcademyPhotos: string[] = Array.from(
  { length: 9 },
  () => mockPhoto,
);

export const mockRegistrationSlots: RegistrationSlot[] = [
  {
    id: "u12",
    ageGroup: "رده زیر ۱۲ سال",
    opensAt: daysFromNow(-5),
    closesAt: daysFromNow(10),
    capacity: 40,
    status: "open",
  },
  {
    id: "u15",
    ageGroup: "رده زیر ۱۵ سال",
    opensAt: daysFromNow(12),
    closesAt: daysFromNow(28),
    capacity: 30,
    status: "upcoming",
  },
  {
    id: "u18",
    ageGroup: "رده زیر ۱۸ سال",
    opensAt: daysFromNow(-40),
    closesAt: daysFromNow(-20),
    capacity: 25,
    status: "closed",
  },
];
