import "server-only";

/** Small helpers shared by the route handlers in app/api. */
export const json = (body: unknown, init: ResponseInit & { cache?: "public" | "none" } = {}) => {
  const { cache = "public", ...rest } = init;
  const headers = new Headers(rest.headers);
  headers.set(
    "cache-control",
    cache === "public" ? "public, s-maxage=30, stale-while-revalidate=300" : "no-store",
  );
  return Response.json(body, { ...rest, headers });
};

export const bad = (message = "invalid", status = 422) => Response.json({ error: message }, { status, headers: { "cache-control": "no-store" } });

export const oneOf = <T extends string>(value: string | null, allowed: readonly T[]): T | undefined =>
  allowed.find((a) => a === value);

export const intParam = (value: string | null, fallback: number, min = 1, max = 100) => {
  const n = Number(value);
  return Number.isFinite(n) ? Math.min(Math.max(Math.floor(n), min), max) : fallback;
};

export const dayParam = (value: string | null) => (value && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : undefined);
export const localeParam = (value: string | null) => (value === "en" ? "en" : "fa") as "fa" | "en";
