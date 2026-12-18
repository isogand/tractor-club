import { toLatinDigits } from "../api/phone";
import { provinces } from "./iran";

export interface AddressInput {
  recipient: string;
  phone: string;
  province: string;
  city: string;
  address: string;
  postalCode: string;
  lat?: number | null;
  lng?: number | null;
}

export type AddressErrors = Partial<
  Record<keyof AddressInput, "required" | "invalid">
>;

const text = (value: unknown) =>
  typeof value === "string" ? value.trim() : "";

/** "+98 912 345 6789" / "912..." / "۰۹۱۲..." -> "09123456789" */
export function normalizePhone(value: string) {
  const digits = toLatinDigits(value).replace(/\D/g, "");
  if (digits.startsWith("98")) return `0${digits.slice(2)}`;
  if (digits.startsWith("9") && digits.length === 10) return `0${digits}`;
  return digits;
}

/** Used by the checkout form (early errors) and by the server route (the one that counts). */
export function validateAddress(
  raw: unknown,
): { ok: true; data: AddressInput } | { ok: false; errors: AddressErrors } {
  const input = (raw && typeof raw === "object" ? raw : {}) as Record<
    string,
    unknown
  >;
  const errors: AddressErrors = {};

  const recipient = text(input.recipient);
  if (!recipient) errors.recipient = "required";
  else if (recipient.length < 3 || recipient.length > 60)
    errors.recipient = "invalid";

  const phone = normalizePhone(text(input.phone));
  if (!phone) errors.phone = "required";
  else if (!/^09\d{9}$/.test(phone)) errors.phone = "invalid";

  const province = text(input.province);
  if (!province) errors.province = "required";
  else if (!(provinces as readonly string[]).includes(province))
    errors.province = "invalid";

  const city = text(input.city);
  if (!city) errors.city = "required";
  else if (city.length < 2 || city.length > 40) errors.city = "invalid";

  const address = text(input.address);
  if (!address) errors.address = "required";
  else if (address.length < 10 || address.length > 300)
    errors.address = "invalid";

  const postalCode = toLatinDigits(text(input.postalCode)).replace(/\D/g, "");
  if (!postalCode) errors.postalCode = "required";
  else if (!/^\d{10}$/.test(postalCode)) errors.postalCode = "invalid";

  // optional pin on the map; roughly inside Iran
  const lat = Number(input.lat);
  const lng = Number(input.lng);
  const pin = input.lat === null || input.lat === undefined || input.lat === "" ? null : { lat, lng };
  if (pin && !(pin.lat >= 24 && pin.lat <= 40 && pin.lng >= 43 && pin.lng <= 64)) errors.address = "invalid";

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return {
    ok: true,
    data: { recipient, phone, province, city, address, postalCode, lat: pin?.lat ?? null, lng: pin?.lng ?? null },
  };
}
