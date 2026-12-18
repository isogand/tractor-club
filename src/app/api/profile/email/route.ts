import { isEmail } from "@/src/lib/email-check";
import { rateLimited, requireUser, tooMany } from "@/src/lib/api/guard";
import { otpEmail, sendEmail } from "@/src/lib/email";
import { emailTaken, startEmailChange } from "@/src/lib/profile/extra";

/** POST { email } → sends a code to that address. */
export async function POST(request: Request) {
  const g = await requireUser(request);
  if ("error" in g) return g.error;
  if (rateLimited(`email:${g.user.id}`, 5, 10 * 60_000)) return tooMany();
  const b = (await request.json().catch(() => null)) as { email?: unknown } | null;
  const email = typeof b?.email === "string" ? b.email.trim().toLowerCase() : "";
  if (!isEmail(email)) return Response.json({ error: "invalid" }, { status: 422 });
  if (emailTaken(email, g.user.id)) return Response.json({ error: "taken" }, { status: 409 });
  const mail = otpEmail(startEmailChange(g.user.id, email));
  await sendEmail(email, mail.subject, mail.text, mail.html).catch((e) => console.error("Email failed", e));
  return Response.json({ ok: true });
}
