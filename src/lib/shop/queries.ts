import { asset } from "@/src/lib/asset";
import type {
  Locale,
  Product,
  ProductFeature,
  ProductVariant,
  ShopCategory,
  ShopSort,
} from "@/src/types";
import { shopDb as db } from "./schema";

interface ProductRow {
  id: number;
  slug: string;
  category: ShopCategory;
  nameFa: string;
  nameEn: string;
  descFa: string;
  descEn: string;
  featuresFa: string;
  featuresEn: string;
  price: number;
  oldPrice: number | null;
  images: string;
  views: number;
  rating: number;
  reviewCount: number;
  likeCount: number;
  soldCount: number;
}

/** Product columns plus the numbers that come from the other tables (reviews, likes, paid orders). */
const SELECT = `
  SELECT p.id, p.slug, p.category, p.nameFa, p.nameEn, p.descFa, p.descEn, p.featuresFa, p.featuresEn,
         p.price, p.oldPrice, p.images, p.views,
    (SELECT COALESCE(AVG(r.rating), 0) FROM shop_reviews r WHERE r.productId = p.id AND r.approved = 1) AS rating,
    (SELECT COUNT(*) FROM shop_reviews r WHERE r.productId = p.id AND r.approved = 1) AS reviewCount,
    (SELECT COUNT(*) FROM shop_likes l WHERE l.productId = p.id) AS likeCount,
    (SELECT COALESCE(SUM(i.qty), 0) FROM shop_order_items i JOIN shop_orders o ON o.id = i.orderId
       WHERE i.productId = p.id AND o.status IN ('paid', 'processing', 'shipped', 'delivered')) AS soldCount
  FROM shop_products p`;

const imagesOf = (json: string) =>
  (JSON.parse(json) as string[]).map((src) => asset(src));

function featuresOf(json: string): ProductFeature[] {
  try {
    return (JSON.parse(json) as [string, string][]).map(([label, value]) => ({
      label,
      value,
    }));
  } catch {
    return [];
  }
}

function variantsFor(ids: number[]) {
  const map = new Map<number, ProductVariant[]>();
  if (ids.length === 0) return map;
  const rows = db
    .prepare(
      `SELECT productId, size, stock FROM shop_variants
       WHERE productId IN (${ids.map(() => "?").join(",")}) ORDER BY id`,
    )
    .all(...ids) as { productId: number; size: string; stock: number }[];
  for (const row of rows) {
    const list = map.get(row.productId) ?? [];
    list.push({ size: row.size, stock: row.stock });
    map.set(row.productId, list);
  }
  return map;
}

function toProducts(rows: ProductRow[], locale: Locale): Product[] {
  const variants = variantsFor(rows.map((row) => row.id));
  return rows.map((row) => ({
    id: row.id,
    slug: row.slug,
    category: row.category,
    name: locale === "fa" ? row.nameFa : row.nameEn,
    description: locale === "fa" ? row.descFa : row.descEn,
    features: featuresOf(locale === "fa" ? row.featuresFa : row.featuresEn),
    price: row.price,
    oldPrice: row.oldPrice,
    images: imagesOf(row.images),
    variants: variants.get(row.id) ?? [],
    rating: Math.round(row.rating * 10) / 10,
    reviewCount: row.reviewCount,
    likeCount: row.likeCount,
    views: row.views,
    soldCount: row.soldCount,
  }));
}

const ORDER_BY: Record<ShopSort, string> = {
  newest: "p.createdAt DESC, p.id DESC",
  bestSelling: "soldCount DESC, p.createdAt DESC",
  topRated: "rating DESC, reviewCount DESC, p.createdAt DESC",
  priceAsc: "p.price ASC, p.id ASC",
  priceDesc: "p.price DESC, p.id ASC",
};

export interface ProductQuery {
  locale: Locale;
  category?: ShopCategory;
  sort?: ShopSort;
  /** Only products with an old price above the current one */
  discounted?: boolean;
  /** How many products to return (the page grows this with "Show more") */
  limit?: number;
}

export async function getProducts({
  locale,
  category,
  sort = "newest",
  discounted = false,
  limit = 12,
}: ProductQuery): Promise<{ items: Product[]; total: number }> {
  const conditions = ["p.active = 1"];
  const args: (string | number)[] = [];
  if (category) {
    conditions.push("p.category = ?");
    args.push(category);
  }
  if (discounted)
    conditions.push("p.oldPrice IS NOT NULL AND p.oldPrice > p.price");
  const where = conditions.join(" AND ");

  const rows = db
    .prepare(`${SELECT} WHERE ${where} ORDER BY ${ORDER_BY[sort]} LIMIT ?`)
    .all(...args, limit) as ProductRow[];
  const { total } = db
    .prepare(`SELECT COUNT(*) AS total FROM shop_products p WHERE ${where}`)
    .get(...args) as { total: number };

  return { items: toProducts(rows, locale), total };
}

export async function getProduct(
  slug: string,
  locale: Locale,
): Promise<Product | null> {
  const row = db
    .prepare(`${SELECT} WHERE p.slug = ? AND p.active = 1`)
    .get(slug) as ProductRow | undefined;
  return row ? toProducts([row], locale)[0] : null;
}

/** Products by id, in the same order as `ids` (used for "recently viewed") */
export function getProductsByIds(ids: number[], locale: Locale): Product[] {
  if (ids.length === 0) return [];
  const rows = db
    .prepare(
      `${SELECT} WHERE p.active = 1 AND p.id IN (${ids.map(() => "?").join(",")})`,
    )
    .all(...ids) as ProductRow[];
  const byId = new Map(
    toProducts(rows, locale).map((product) => [product.id, product]),
  );
  return ids.flatMap((id) => byId.get(id) ?? []);
}

/** Same category first, then the best sellers */
export async function getRelatedProducts(
  product: Product,
  locale: Locale,
  count = 4,
): Promise<Product[]> {
  const rows = db
    .prepare(
      `${SELECT} WHERE p.active = 1 AND p.id != ?
       ORDER BY (p.category = ?) DESC, soldCount DESC, p.createdAt DESC LIMIT ?`,
    )
    .all(product.id, product.category, count) as ProductRow[];
  return toProducts(rows, locale);
}

/** The product shown in the big banner: the best seller that is still in stock */
export async function getHeroProduct(locale: Locale): Promise<Product | null> {
  const row = db
    .prepare(
      `${SELECT}
       WHERE p.active = 1 AND EXISTS (SELECT 1 FROM shop_variants v WHERE v.productId = p.id AND v.stock > 0)
       ORDER BY soldCount DESC, (p.oldPrice IS NOT NULL) DESC, p.createdAt DESC LIMIT 1`,
    )
    .get() as ProductRow | undefined;
  return row ? toProducts([row], locale)[0] : null;
}

/** { jersey: 5, apparel: 2, ... } for the category tiles */
export function countByCategory(): Record<string, number> {
  const rows = db
    .prepare(
      `SELECT category, COUNT(*) AS count FROM shop_products WHERE active = 1 GROUP BY category`,
    )
    .all() as { category: string; count: number }[];
  return Object.fromEntries(rows.map((row) => [row.category, row.count]));
}
