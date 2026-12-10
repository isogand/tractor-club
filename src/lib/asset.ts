/** Prefix for a sub-path deploy: set NEXT_PUBLIC_BASE_PATH=/tractor-club. Empty when served from the root. */
const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export function asset(path: string) {
  return `${BASE_PATH}${path.startsWith("/") ? path : `/${path}`}`;
}