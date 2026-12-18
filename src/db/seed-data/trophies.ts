import type { Trophy } from "@/src/types";
import { mockPhoto } from "./assets";

export const mockTrophies: Trophy[] = [
  { id: "super-cup", title: "سوپرجام", count: 1, image: mockPhoto },
  { id: "league", title: "لیگ برتر", count: 1, image: mockPhoto },
  { id: "hazfi", title: "جام حذفی", count: 2, image: mockPhoto },
];
