import {
  findOrderByAuthority,
  markFailed,
  markPaid,
} from "@/src/lib/shop/orders";
import { verifyPayment } from "@/src/lib/shop/payment";

/**
 * The gateway sends the customer back here (GET ?Authority=...&Status=OK|NOK).
 * The payment is only counted after the gateway confirms it with verify; then we redirect to the order page.
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const site = process.env.BETTER_AUTH_URL ?? url.origin;
  const authority = url.searchParams.get("Authority") ?? "";
  const status = url.searchParams.get("Status");

  const order = authority ? findOrderByAuthority(authority) : undefined;
  if (!order) return Response.redirect(new URL("/shop", site), 303);

  const destination = new URL(
    `/${order.locale}/shop/orders/${order.number}`,
    site,
  );

  if (order.status === "pending" || order.status === "failed") {
    if (status !== "OK") {
      markFailed(order.id);
    } else {
      try {
        const result = await verifyPayment({ authority, amount: order.total });
        if (result.ok)
          markPaid(order.id, result.refId ?? "", result.cardPan ?? null);
        else markFailed(order.id);
      } catch (error) {
        // the gateway did not answer: keep the order pending, the customer can see its state and retry later
        console.error("Payment verify failed", error);
      }
    }
  }

  return Response.redirect(destination, 303);
}
