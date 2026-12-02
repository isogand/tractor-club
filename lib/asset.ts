const BASE_PATH = process.env.NODE_ENV === "production"
  ? "/tractor-club"
  : "";

export function asset(path: string) {
  return `${BASE_PATH}${path.startsWith("/") ? path : `/${path}`}`;
}