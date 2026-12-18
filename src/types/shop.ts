export const shopCategories = [
  "jersey",
  "apparel",
  "fan",
  "accessories",
] as const;
export type ShopCategory = (typeof shopCategories)[number];

export type ShopSort =
  | "newest"
  | "bestSelling"
  | "topRated"
  | "priceAsc"
  | "priceDesc";

export interface ProductVariant {
  /** "S", "M", "XL", "6Y" ... or "one" for one-size products */
  size: string;
  stock: number;
}

export interface ProductFeature {
  label: string;
  value: string;
}

/** A product with the text already resolved for one locale. Prices are in Toman. */
export interface Product {
  id: number;
  slug: string;
  category: ShopCategory;
  name: string;
  description: string;
  features: ProductFeature[];
  price: number;
  /** Price before the discount, for the strike-through */
  oldPrice: number | null;
  images: string[];
  variants: ProductVariant[];
  /** Average of the approved reviews, 0 when there are none */
  rating: number;
  reviewCount: number;
  likeCount: number;
  /** How many times the product page was opened (a visitor counts once per 30 minutes) */
  views: number;
  /** Pieces sold in paid orders */
  soldCount: number;
}

/** What the cart keeps in the browser: only ids. Names and prices always come from the server. */
export interface CartItem {
  productId: number;
  size: string;
  qty: number;
}

export interface CartLine extends CartItem {
  slug: string;
  name: string;
  image: string;
  price: number;
  stock: number;
  lineTotal: number;
  /** false when the product or size is gone, or there is not enough stock */
  available: boolean;
}

export interface CartSummary {
  lines: CartLine[];
  subtotal: number;
  shipping: number;
  total: number;
  allAvailable: boolean;
}

export interface Address {
  id: number;
  recipient: string;
  phone: string;
  province: string;
  city: string;
  address: string;
  postalCode: string;
  isDefault: boolean;
  /** Pin on the map (optional) */
  lat: number | null;
  lng: number | null;
}

export interface Review {
  id: number;
  rating: number;
  body: string;
  /** ISO 8601 */
  createdAt: string;
  /** "Ali R." */
  author: string;
  /** The author bought this product */
  verified: boolean;
  /** Written by the signed-in user */
  mine: boolean;
}

export interface RatingSummary {
  average: number;
  count: number;
  /** Number of reviews with 5, 4, 3, 2, 1 stars (in this order) */
  distribution: number[];
}

export const orderStatuses = [
  "pending",
  "paid",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
  "failed",
] as const;
export type OrderStatus = (typeof orderStatuses)[number];

export interface OrderItem {
  productId: number;
  name: string;
  size: string;
  price: number;
  qty: number;
  image: string;
}

export interface Order {
  number: string;
  status: OrderStatus;
  subtotal: number;
  shipping: number;
  /** Discount code amount, already taken off the total */
  discount: number;
  discountCode: string | null;
  total: number;
  recipient: string;
  phone: string;
  province: string;
  city: string;
  address: string;
  postalCode: string;
  /** Gateway reference number, after a successful payment */
  refId: string | null;
  trackingCode: string | null;
  /** YYYY-MM-DD and "9-17" | "17-23" */
  deliveryDate: string | null;
  deliverySlot: string | null;
  paymentMethod: "online" | "cod" | null;
  /** ISO 8601 */
  createdAt: string;
  paidAt: string | null;
  items: OrderItem[];
}
