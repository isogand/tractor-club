import { runSweeps } from "@/src/lib/account/sweeps";

/**
 * For a real scheduler (Vercel Cron, a systemd timer, cron + curl) every 5 minutes:
 *   curl -H "authorization: Bearer $CRON_SECRET" https://tractor-club.com/api/cron/sweeps
 * Without CRON_SECRET in the environment the route stays closed.
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }
  runSweeps(true);
  return Response.json({ ok: true });
}
