import type { ReactNode } from "react";

/**
 * Pass-through root layout: <html> and <body> live in app/[locale]/layout.tsx (so the language and
 * direction are right) and in app/not-found.tsx (for URLs that have no language at all).
 */
export default function RootLayout({ children }: { children: ReactNode }) {
  return children;
}
