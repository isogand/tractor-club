import "server-only";

/** For endpoints the club's own tools call: Authorization: Bearer $CRON_SECRET. Closed when the variable is not set. */
export function cronAuthorized(request: Request) {
  const secret = process.env.CRON_SECRET;
  return Boolean(secret) && request.headers.get("authorization") === `Bearer ${secret}`;
}
export const unauthorized = () => Response.json({ error: "unauthorized" }, { status: 401 });
