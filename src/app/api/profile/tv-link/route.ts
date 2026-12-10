import { auth } from "@/src/lib/auth";
import { db } from "@/src/lib/db";

const CODE = /^[A-Z0-9]{6,8}$/;

/**
 * Stores "this code on the TV belongs to this user" for 10 minutes.
 * The TV app that shows the code and reads the link back is not part of this project yet.
 */
export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session)
    return Response.json({ error: "unauthorized" }, { status: 401 });
  if (!session.user.profileCompletedAt) {
    return Response.json({ error: "profile_incomplete" }, { status: 403 });
  }

  const body = (await request.json().catch(() => null)) as {
    code?: unknown;
  } | null;
  const code =
    typeof body?.code === "string" ? body.code.trim().toUpperCase() : "";
  if (!CODE.test(code))
    return Response.json({ error: "invalid" }, { status: 422 });

  const tenMinutesAgo = new Date(Date.now() - 10 * 60_000).toISOString();
  db.prepare(`DELETE FROM tv_link WHERE createdAt < ?`).run(tenMinutesAgo);
  db.prepare(
    `INSERT OR REPLACE INTO tv_link (code, userId, createdAt) VALUES (?, ?, ?)`,
  ).run(code, session.user.id, new Date().toISOString());

  return Response.json({ ok: true });
}
