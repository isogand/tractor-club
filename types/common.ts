export type Locale = "fa" | "en";

export type Category = "adults" | "club" | "academy" | "women";

export type Position = "goalkeeper" | "defender" | "midfielder" | "striker" | "manager";

/** W = win, D = draw, L = loss */
export type FormResult = "W" | "D" | "L";

/** Text that exists in every supported language */
export interface LocalizedText {
  fa: string;
  en: string;
}
