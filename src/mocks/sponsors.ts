import type { Sponsor } from "@/src/types";
import { mockLogo } from "./assets";

export const mockSponsors: Sponsor[] = Array.from({ length: 5 }, (_, i) => ({
  id: `s${i + 1}`,
  name: `حامی ${i + 1}`,
  logo: mockLogo,
}));
