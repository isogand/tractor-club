// Safe to import from the browser too.

/**
 * Size chart for the club shirts (in cm). THESE ARE TYPICAL ADULT VALUES, NOT THE BRAND'S:
 * replace them with the measurements printed by the manufacturer before launch.
 */
export const SIZE_GUIDE = [
  { size: "S", chest: 52, length: 70 },
  { size: "M", chest: 54, length: 72 },
  { size: "L", chest: 56, length: 74 },
  { size: "XL", chest: 58, length: 76 },
  { size: "XXL", chest: 60, length: 78 },
] as const;
