import { Inter } from "next/font/google";
import localFont from "next/font/local";

export const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

/** Estedad (variable, Persian digits by default) - the Persian UI font. OFL licence in /public/fonts/Estedad. */
export const estedad = localFont({
  src: "../../public/fonts/Estedad/Estedad-FD-VF.woff2",
  variable: "--font-estedad",
  weight: "100 900",
  display: "swap",
  fallback: ["Tahoma", "ui-sans-serif", "system-ui", "sans-serif"],
});

export const fontVariables = `${inter.variable} ${estedad.variable}`;
