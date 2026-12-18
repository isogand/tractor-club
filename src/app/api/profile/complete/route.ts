import { awardForReferral } from "@/src/lib/fan/points";
import { auth } from "@/src/lib/auth";
import { db } from "@/src/lib/db";
import { validateProfile } from "@/src/lib/profile/validate";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // 32 letters/digits, no 0/O/1/I

function newFanNumber() {
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  return [...bytes].map((byte) => ALPHABET[byte % ALPHABET.length]).join("");
}

/** Finishes the registration: validates, stores the profile and creates the fan number. */
export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session)
    return Response.json({ error: "unauthorized" }, { status: 401 });

  const result = validateProfile(await request.json().catch(() => null));
  if (!result.ok)
    return Response.json({ errors: result.errors }, { status: 422 });
  const data = result.data;
  const userId = session.user.id;

  const current = db
    .prepare(`SELECT profileCompletedAt AS at FROM "user" WHERE id = ?`)
    .get(userId) as { at: string | null } | undefined;
  if (current?.at) return Response.json({ ok: true }); // already done

  if (data.referralCode) {
    const inviter = db
      .prepare(`SELECT id FROM "user" WHERE fanNumber = ? AND id != ?`)
      .get(data.referralCode, userId);
    if (!inviter) {
      return Response.json(
        { errors: { referralCode: "invalid" } },
        { status: 422 },
      );
    }
  }

  if (data.nationalCode) {
    const taken = db
      .prepare(`SELECT id FROM "user" WHERE nationalCode = ? AND id != ?`)
      .get(data.nationalCode, userId);
    if (taken) {
      return Response.json(
        { errors: { nationalCode: "taken" } },
        { status: 422 },
      );
    }
  }

  const now = new Date().toISOString();
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      db.prepare(
        `UPDATE "user" SET name = ?, firstName = ?, lastName = ?, birthDate = ?, gender = ?,
           country = ?, nationalCode = ?, fanNumber = ?, referredBy = ?, profileCompletedAt = ?,
           updatedAt = ? WHERE id = ?`,
      ).run(
        `${data.firstName} ${data.lastName}`,
        data.firstName,
        data.lastName,
        data.birthDate,
        data.gender,
        data.country,
        data.nationalCode,
        newFanNumber(),
        data.referralCode,
        now,
        now,
        userId,
      );
      if (data.referralCode) awardForReferral(data.referralCode, userId);
      return Response.json({ ok: true });
    } catch (error) {
      // a clash of the random fan number: try another one
      if (!String(error).includes("UNIQUE")) throw error;
    }
  }
  return Response.json({ error: "try_again" }, { status: 409 });
}
