// Safe to import from the browser too.

/** Delivery windows. `fee` is added to the shipping cost (the free-shipping rule only covers the base fee). */
export const DELIVERY_SLOTS = [
  { id: "9-17", from: 9, to: 17, fee: 0 },
  { id: "17-23", from: 17, to: 23, fee: 60_000 },
] as const;
export type DeliverySlotId = (typeof DELIVERY_SLOTS)[number]["id"];

export const slotById = (id: string) => DELIVERY_SLOTS.find((s) => s.id === id);

const DAY = 86_400_000;
const ymd = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Tehran" }).format(d); // 2026-12-18
const weekday = (d: Date) => new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Tehran", weekday: "short" }).format(d);

/** The next 7 delivery days: from tomorrow, Fridays skipped (no delivery). Dates are "YYYY-MM-DD" in Tehran. */
export function deliveryDays(now = Date.now(), count = 7): string[] {
  const days: string[] = [];
  for (let k = 1; days.length < count && k < 20; k++) {
    const d = new Date(now + k * DAY);
    if (weekday(d) !== "Fri") days.push(ymd(d));
  }
  return days;
}

export const PAYMENT_METHODS = ["online", "cod"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];
