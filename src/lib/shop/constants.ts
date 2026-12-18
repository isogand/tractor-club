// Safe to import from the browser too.

/** Shipping fee in Toman, free from FREE_SHIPPING_FROM. Change both here. */
export const SHIPPING_FEE = 120_000;
export const FREE_SHIPPING_FROM = 3_000_000;

export const MAX_QTY = 10;
export const MAX_CART_LINES = 20;
export const MAX_ADDRESSES = 10;

/** The size value of products that come in one size only */
export const ONE_SIZE = "one";

export const shippingFor = (subtotal: number) =>
  subtotal <= 0 || subtotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING_FEE;

/** 1850000 -> "۱٬۸۵۰٬۰۰۰" (fa) or "1,850,000" */
export const formatToman = (value: number, locale: string) =>
  new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en-GB").format(value);

/**
 * Share of every sale (in percent) that goes to the academy. It is shown to customers on the
 * product page, so put the REAL number here. 0 = the line is hidden.
 */
export const ACADEMY_SHARE_PERCENT = 0;
