import { vapidPublicKey } from "@/src/lib/account/push";

/** GET → { key } the public VAPID key the browser needs to subscribe, or { key: null } when push is not set up. */
export async function GET() {
  return Response.json({ key: vapidPublicKey }, { headers: { "cache-control": "public, max-age=3600" } });
}
