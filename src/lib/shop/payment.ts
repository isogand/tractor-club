/**
 * ZarinPal gateway (v4 JSON API), server only.
 *
 *   ZARINPAL_MERCHANT_ID=<your 36 character merchant id>   -> real gateway
 *   ZARINPAL_SANDBOX=true                                  -> ZarinPal's test gateway
 *   (no merchant id, development)                          -> built-in mock gateway page
 *   (no merchant id, production)                           -> checkout is disabled
 *
 * Amounts are sent in Toman (currency: "IRT").
 */

export type PaymentMode = "zarinpal" | "mock" | "off";

const merchantId = () => process.env.ZARINPAL_MERCHANT_ID?.trim();
const sandbox = () => process.env.ZARINPAL_SANDBOX === "true";
const base = () =>
  sandbox() ? "https://sandbox.zarinpal.com" : "https://payment.zarinpal.com";

export function paymentMode(): PaymentMode {
  if (merchantId()) return "zarinpal";
  return process.env.NODE_ENV === "production" ? "off" : "mock";
}

interface StartInput {
  orderNumber: string;
  amount: number; // Toman
  description: string;
  callbackUrl: string;
  /** 09xxxxxxxxx */
  mobile: string;
  locale: string;
}

/** Asks the gateway for a payment and returns where to send the customer. */
export async function startPayment(
  input: StartInput,
): Promise<{ authority: string; url: string }> {
  if (paymentMode() === "mock") {
    const authority = `MOCK-${input.orderNumber}`;
    return {
      authority,
      url: `/${input.locale}/shop/pay/mock?authority=${authority}`,
    };
  }

  const response = await fetch(`${base()}/pg/v4/payment/request.json`, {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({
      merchant_id: merchantId(),
      currency: "IRT",
      amount: input.amount,
      description: input.description,
      callback_url: input.callbackUrl,
      metadata: { mobile: input.mobile },
    }),
    signal: AbortSignal.timeout(15_000),
  });

  const json = (await response.json().catch(() => null)) as {
    data?: { code?: number; authority?: string };
    errors?: unknown;
  } | null;

  if (json?.data?.code !== 100 || typeof json.data.authority !== "string") {
    throw new Error(
      `ZarinPal request failed: ${JSON.stringify(json?.errors ?? json)}`,
    );
  }
  return {
    authority: json.data.authority,
    url: `${base()}/pg/StartPay/${json.data.authority}`,
  };
}

interface VerifyResult {
  ok: boolean;
  refId?: string;
  cardPan?: string;
}

/** Asks the gateway whether this payment really happened. Code 100 = ok, 101 = ok and already verified. */
export async function verifyPayment(input: {
  authority: string;
  amount: number;
}): Promise<VerifyResult> {
  if (input.authority.startsWith("MOCK-")) {
    return { ok: paymentMode() === "mock", refId: "MOCK" };
  }

  const response = await fetch(`${base()}/pg/v4/payment/verify.json`, {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({
      merchant_id: merchantId(),
      amount: input.amount,
      authority: input.authority,
    }),
    signal: AbortSignal.timeout(15_000),
  });

  const json = (await response.json().catch(() => null)) as {
    data?: { code?: number; ref_id?: number | string; card_pan?: string };
  } | null;

  const code = json?.data?.code;
  if (code !== 100 && code !== 101) return { ok: false };
  return {
    ok: true,
    refId:
      json?.data?.ref_id !== undefined ? String(json.data.ref_id) : undefined,
    cardPan: json?.data?.card_pan,
  };
}
