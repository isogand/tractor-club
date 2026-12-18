import { z } from "zod";

/** Shared by the form (instant feedback) and the server route (the check that counts). */
export const interestKeys = ["matches", "transfers", "history", "academy", "women", "shop", "tickets", "tv"] as const;
export const shirtSizes = ["", "S", "M", "L", "XL", "XXL"] as const;

const NAME = /^[\p{L}\u200c' .-]{2,40}$/u;
const handle = z.string().trim().max(40).regex(/^[A-Za-z0-9._]*$/, "handle");

export const extraSchema = z.object({
  firstName: z.string().trim().regex(NAME, "invalid"),
  lastName: z.string().trim().regex(NAME, "invalid"),
  bio: z.string().trim().max(280),
  province: z.string().trim().max(40),
  city: z.string().trim().max(40),
  job: z.string().trim().max(60),
  education: z.string().trim().max(60),
  favoritePlayer: z.string().trim().max(60),
  supporterSince: z.union([z.literal(""), z.coerce.number().int().min(1960).max(new Date().getFullYear())]),
  instagram: handle,
  telegram: handle,
  shirtSize: z.enum(shirtSizes),
  interests: z.array(z.enum(interestKeys)).max(interestKeys.length),
});

export type ExtraInput = z.input<typeof extraSchema>;
export type ExtraData = z.output<typeof extraSchema>;

/** Fields (besides the names) that count towards "your profile is X% complete". */
export const completenessFields = ["bio", "province", "city", "job", "favoritePlayer", "supporterSince", "instagram", "shirtSize", "interests"] as const;

export function completeness(values: Partial<Record<(typeof completenessFields)[number], unknown>>, hasEmail: boolean) {
  const filled = completenessFields.filter((k) => {
    const v = values[k];
    return Array.isArray(v) ? v.length > 0 : v !== "" && v !== null && v !== undefined;
  }).length;
  return Math.round(((filled + (hasEmail ? 1 : 0)) / (completenessFields.length + 1)) * 100);
}
