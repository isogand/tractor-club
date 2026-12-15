import { auth } from "@/src/lib/auth";
import { parseItems } from "@/src/lib/shop/cart";
import {
  createOrder,
  markFailed,
  setAuthority,
  ShopError,
} from "@/src/lib/shop/orders";
import { paymentMode, startPayment } from "@/src/lib/shop/payment";

/** Cart + saved address in, payment address out. Creates the order, takes the stock, starts the payment. */
export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session?.user.profileCompletedAt) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const items = parseItems(body?.items);
  const addressId = Number(body?.addressId);
  const locale = body?.locale === "en" ? "en" : "fa";

  if (!items || items.length === 0) return Response.json({ error: "empty" }, { status: 422 });
  if (!Number.isInteger(addressId) || addressId < 1) {
    return Response.json({ error: "invalid_address" }, { status: 422 });
  }
  if (paymentMode() === "off") {
    return Response.json({ error: "payment_unavailable" }, { status: 503 });
  }

  let order;
  try {
    order = createOrder({ userId: session.user.id, locale, items, addressId });
  } catch (error) {
    if (error instanceof ShopError) {
      return Response.json({ error: error.code, item: error.detail }, { status: 409 });
    }
    throw error;
  }

  try {
    const site = process.env.BETTER_AUTH_URL ?? new URL(request.url).origin;
    const payment = await startPayment({
      orderNumber: order.number,
      amount: order.total,
      description: `Tractor Club shop, order ${order.number}`,
      callbackUrl: `${site}/api/shop/payment/callback`,
      mobile: order.phone,
      locale,
    });
    setAuthority(order.id, payment.authority);
    return Response.json({ url: payment.url });
  } catch (error) {
    console.error("Could not start the payment", error);
    markFailed(order.id); // the stock goes back on the shelf
    return Response.json({ error: "payment_failed" }, { status: 502 });
  }
}