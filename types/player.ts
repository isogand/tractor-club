import type { Position } from "./common";

export interface Player {
  id: string;
  slug: string;
  firstName: string;
  lastName: string;
  number: number;
  position: Position;
  /** Transparent cut-out image */
  photo: string;
  /** Optional second cut-out, crossfaded in while the card is hovered or focused */
  hoverPhoto?: string;
  /** Lower-case ISO 3166-1 alpha-2, e.g. "ir" → /public/flags/ir.svg */
  countryCode: string;
  age: number;
}

export interface PlayerGroup {
  position: Position;
  players: Player[];
}