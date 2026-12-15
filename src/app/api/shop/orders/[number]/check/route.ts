import { auth } from "@/src/lib/auth";
import { markPaid } from "@/src/lib/shop/orders";
import { verifyPayment } from "@/src/lib/shop/payment";
import { shopDb as db } from "@/src/lib/shop/schema";

/**
 * "Check the payment again" for an order that is still pending
 * (for example the gateway did not answer when the customer came back).
 */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ number: string }> },
) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session)
    return Response.json({ error: "unauthorized" }, { status: 401 });

  const { number } = await params;
  const order = db
    .prepare(
      `SELECT id, status, total, authority FROM shop_orders WHERE number = ? AND userId = ?`,
    )
    .get(number, session.user.id) as
    | { id: number; status: string; total: number; authority: string | null }
    | undefined;
  if (!order) return Response.json({ error: "not_found" }, { status: 404 });

  if (
    (order.status === "pending" || order.status === "failed") &&
    order.authority
  ) {
    try {
      const result = await verifyPayment({
        authority: order.authority,
        amount: order.total,
      });
      if (result.ok)
        markPaid(order.id, result.refId ?? "", result.cardPan ?? null);
    } catch (error) {
      console.error("Payment re-check failed", error);
      return Response.json({ error: "gateway_unreachable" }, { status: 502 });
    }
  }

  const current = db
    .prepare(`SELECT status FROM shop_orders WHERE id = ?`)
    .get(order.id) as {
    status: string;
  };
  return Response.json({ status: current.status });
}
