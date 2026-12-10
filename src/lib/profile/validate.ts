import { toLatinDigits } from "../api/phone";
import { countryCodes } from "./countries";
import { isoDate, jalaliToDate, parseJalali, toJalali } from "./jalali";

/** What the form sends */
export interface ProfileInput {
  country: string;
  firstName: string;
  lastName: string;
  gender: string;
  /** "1405/09/04" */
  birthJalali: string;
  nationalCode: string;
  referralCode: string;
}

export type ProfileErrorCode = "required" | "invalid" | "taken";
export type ProfileErrors = Partial<
  Record<keyof ProfileInput, ProfileErrorCode>
>;

export interface ProfileData {
  country: string;
  firstName: string;
  lastName: string;
  gender: "male" | "female";
  /** gregorian "YYYY-MM-DD" */
  birthDate: string;
  nationalCode: string | null;
  referralCode: string | null;
}

const NAME = /^[\p{L}\u200c' .-]{2,40}$/u;

/** Iranian national code: 10 digits + check digit */
export function isValidNationalCode(code: string) {
  if (!/^\d{10}$/.test(code) || /^(\d)\1{9}$/.test(code)) return false;
  const sum = [...code.slice(0, 9)].reduce(
    (total, digit, index) => total + Number(digit) * (10 - index),
    0,
  );
  const rest = sum % 11;
  const check = Number(code[9]);
  return rest < 2 ? check === rest : check === 11 - rest;
}

const text = (value: unknown) =>
  typeof value === "string" ? value.trim() : "";

/** Used by the form (to show errors early) and by the server route (the one that counts). */
export function validateProfile(
  raw: unknown,
): { ok: true; data: ProfileData } | { ok: false; errors: ProfileErrors } {
  const input = (raw && typeof raw === "object" ? raw : {}) as Record<
    string,
    unknown
  >;
  const errors: ProfileErrors = {};

  const country = text(input.country).toUpperCase();
  if (!(countryCodes as readonly string[]).includes(country))
    errors.country = "invalid";

  const firstName = text(input.firstName);
  if (!firstName) errors.firstName = "required";
  else if (!NAME.test(firstName)) errors.firstName = "invalid";

  const lastName = text(input.lastName);
  if (!lastName) errors.lastName = "required";
  else if (!NAME.test(lastName)) errors.lastName = "invalid";

  const gender = text(input.gender);
  if (!gender) errors.gender = "required";
  else if (gender !== "male" && gender !== "female") errors.gender = "invalid";

  let birthDate = "";
  const birthText = toLatinDigits(text(input.birthJalali));
  if (!birthText) errors.birthJalali = "required";
  else {
    const jalali = parseJalali(birthText);
    const date = jalali && jalali.jy >= 1300 ? jalaliToDate(jalali) : null;
    if (
      !date ||
      date.getTime() > Date.now() ||
      jalali!.jy > toJalali(new Date()).jy
    ) {
      errors.birthJalali = "invalid";
    } else birthDate = isoDate(date);
  }

  const nationalCode = toLatinDigits(text(input.nationalCode));
  if (country === "IR") {
    if (!nationalCode) errors.nationalCode = "required";
    else if (!isValidNationalCode(nationalCode))
      errors.nationalCode = "invalid";
  }

  const referralCode = text(input.referralCode).toUpperCase();
  if (referralCode && !/^[A-Z0-9]{8}$/.test(referralCode))
    errors.referralCode = "invalid";

  if (Object.keys(errors).length > 0) return { ok: false, errors };

  return {
    ok: true,
    data: {
      country,
      firstName,
      lastName,
      gender: gender as "male" | "female",
      birthDate,
      nationalCode: nationalCode || null,
      referralCode: referralCode || null,
    },
  };
}

export interface Notifications {
  news: boolean;
  video: boolean;
  gallery: boolean;
  live: boolean;
}

export const defaultNotifications: Notifications = {
  news: true,
  video: true,
  gallery: true,
  live: true,
};

/** Reads the stored JSON; anything missing stays on (the default). */
export function parseNotifications(value: unknown): Notifications {
  try {
    const parsed = typeof value === "string" ? JSON.parse(value) : {};
    return {
      news: parsed.news !== false,
      video: parsed.video !== false,
      gallery: parsed.gallery !== false,
      live: parsed.live !== false,
    };
  } catch {
    return defaultNotifications;
  }
}
