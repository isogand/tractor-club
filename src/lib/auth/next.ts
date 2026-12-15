/**
 * Where to go after logging in: "/checkout", "/shop/home-jersey-1405".
 * Only paths of this site are accepted, WITHOUT the language ("/checkout", never "/fa/checkout"),
 * so nobody can use the login link to send people to another site.
 */
export function safeNext(value: string | null | undefined): string | null {
  if (!value || value.length > 200) return null;
  if (!value.startsWith("/") || value.startsWith("//")) return null;
  if (value.includes("\\") || /[\r\n]/.test(value)) return null;
  return value;
}

/** "?next=%2Fcheckout" or "" */
export const nextQuery = (next: string | null | undefined) =>
  next ? `?next=${encodeURIComponent(next)}` : "";
