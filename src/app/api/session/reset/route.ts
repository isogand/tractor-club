/**
 * Called right after sign-out. Drops the anonymous visitor cookie (tc_vid) so that what this
 * person looked at while signed in is not shown to the next person using the browser.
 */
export async function POST() {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  const headers = new Headers({ "content-type": "application/json", "cache-control": "no-store" });
  headers.append("set-cookie", `tc_vid=; Path=/; Max-Age=0; SameSite=Lax; HttpOnly${secure}`);
  return new Response(JSON.stringify({ ok: true }), { headers });
}
