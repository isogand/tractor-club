const COOKIE = "tc_vid";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * The anonymous id of this browser, for "recently viewed" before login.
 * Route handlers only: returns the id and, when it is new, the Set-Cookie header to send back.
 */
export function getVisitor(request: Request): {
  id: string;
  setCookie: string | null;
} {
  const raw = request.headers
    .get("cookie")
    ?.split(/;\s*/)
    .find((part) => part.startsWith(`${COOKIE}=`))
    ?.slice(COOKIE.length + 1);

  if (raw && UUID.test(raw)) return { id: raw, setCookie: null };

  const id = crypto.randomUUID();
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return {
    id,
    setCookie: `${COOKIE}=${id}; Path=/; Max-Age=31536000; SameSite=Lax; HttpOnly${secure}`,
  };
}
