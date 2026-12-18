import { auth } from "@/src/lib/auth";
import { parseItems } from "@/src/lib/shop/cart";
import { PAYMENT_METHODS, type PaymentMethod } from "@/src/lib/shop/delivery";
import { createOrder, markCod, markFailed, setAuthority, ShopError } from "@/src/lib/shop/orders";
import { paymentMode, startPayment } from "@/src/lib/shop/payment";

/**
 * Cart + address + delivery window + payment method (+ discount code) in, where to go next out.
 * Creates the order, takes the stock, then either starts the online payment or (pay on delivery) finishes right away.
 */
export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session?.user.profileCompletedAt) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const items = parseItems(body?.items);
  const addressId = Number(body?.addressId);
  const locale = body?.locale === "en" ? "en" : "fa";
  const paymentMethod = (PAYMENT_METHODS as readonly unknown[]).includes(body?.paymentMethod) ? (body?.paymentMethod as PaymentMethod) : "online";
  const deliveryDate = typeof body?.deliveryDate === "string" ? body.deliveryDate : "";
  const deliverySlot = typeof body?.deliverySlot === "string" ? body.deliverySlot : "";
  const discountCode = typeof body?.discountCode === "string" && body.discountCode.trim() ? body.discountCode.trim().slice(0, 30) : null;

  if (!items || items.length === 0) return Response.json({ error: "empty" }, { status: 422 });
  if (!Number.isInteger(addressId) || addressId < 1) {
    return Response.json({ error: "invalid_address" }, { status: 422 });
  }
  if (paymentMethod === "online" && paymentMode() === "off") {
    return Response.json({ error: "payment_unavailable" }, { status: 503 });
  }

  let order;
  try {
    order = createOrder({ userId: session.user.id, locale, items, addressId, deliveryDate, deliverySlot, paymentMethod, discountCode });
  } catch (error) {
    if (error instanceof ShopError) {
      return Response.json({ error: error.code, item: error.detail }, { status: 409 });
    }
    throw error;
  }

  if (paymentMethod === "cod") {
    markCod(order.id);
    return Response.json({ url: `/${locale}/shop/orders/${order.number}` });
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
