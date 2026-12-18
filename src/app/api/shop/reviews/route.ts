import { auth } from "@/src/lib/auth";
import { awardForReview } from "@/src/lib/fan/points";
import { saveReview } from "@/src/lib/shop/engagement";

/** { "productId": 3, "rating": 4, "body": "..." }: writes or replaces the review of the signed-in user */
export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session?.user.profileCompletedAt) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as Record<
    string,
    unknown
  > | null;
  const productId = Number(body?.productId);
  const rating = Number(body?.rating);
  const text = typeof body?.body === "string" ? body.body.trim() : "";

  if (!Number.isInteger(productId) || productId < 1) {
    return Response.json({ error: "invalid" }, { status: 422 });
  }
  const errors: Record<string, string> = {};
  if (!Number.isInteger(rating) || rating < 1 || rating > 5)
    errors.rating = "invalid";
  if (text.length < 10) errors.body = text.length === 0 ? "required" : "short";
  else if (text.length > 800) errors.body = "long";
  if (Object.keys(errors).length > 0)
    return Response.json({ errors }, { status: 422 });

  try {
    saveReview({ userId: session.user.id, productId, rating, body: text });
    awardForReview(session.user.id, productId);
    return Response.json({ ok: true });
  } catch {
    return Response.json({ error: "not_found" }, { status: 404 });
  }
}
