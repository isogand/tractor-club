import { auth } from "@/src/lib/auth";
import { setLike } from "@/src/lib/shop/engagement";

/** { "productId": 3, "liked": true } -> { "liked": true, "count": 12 } */
export async function PUT(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session?.user.profileCompletedAt) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as Record<
    string,
    unknown
  > | null;
  const productId = Number(body?.productId);
  if (
    !Number.isInteger(productId) ||
    productId < 1 ||
    typeof body?.liked !== "boolean"
  ) {
    return Response.json({ error: "invalid" }, { status: 422 });
  }

  try {
    return Response.json({
      liked: body.liked,
      count: setLike(session.user.id, productId, body.liked),
    });
  } catch {
    // the product does not exist (foreign key)
    return Response.json({ error: "not_found" }, { status: 404 });
  }
}
