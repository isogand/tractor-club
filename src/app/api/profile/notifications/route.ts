import { auth } from "@/src/lib/auth";
import { db } from "@/src/lib/db";
import { parseNotifications } from "@/src/lib/profile/validate";

export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session)
    return Response.json({ error: "unauthorized" }, { status: 401 });

  const body = (await request.json().catch(() => null)) as Record<
    string,
    unknown
  > | null;
  if (!body) return Response.json({ error: "invalid" }, { status: 422 });

  // keep only the four known switches, as real booleans
  const prefs = parseNotifications(
    JSON.stringify({
      news: body.news === true,
      video: body.video === true,
      gallery: body.gallery === true,
      live: body.live === true,
    }),
  );

  db.prepare(
    `UPDATE "user" SET notifyPrefs = ?, updatedAt = ? WHERE id = ?`,
  ).run(JSON.stringify(prefs), new Date().toISOString(), session.user.id);
  return Response.json({ ok: true });
}
