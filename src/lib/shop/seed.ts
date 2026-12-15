import type Database from "better-sqlite3";

const IMAGE = "/images/home/norm.webp"; // placeholder: replace with the real product photos in public/

const ADULT = ["S", "M", "L", "XL", "XXL"];
const KIDS = ["4Y", "6Y", "8Y", "10Y"];

type Pair = [string, string];

interface Seed {
  slug: string;
  category: string;
  nameFa: string;
  nameEn: string;
  descFa: string;
  descEn: string;
  featuresFa: Pair[];
  featuresEn: Pair[];
  price: number;
  oldPrice?: number;
  sizes: string[];
  stock: number | number[];
}

const jerseyFa: Pair[] = [
  ["جنس", "پلی‌استر"],
  ["مدل یقه", "گرد"],
  ["آستین", "کوتاه"],
  ["طرح", "لوگوی گلدوزی‌شده"],
  ["شستشو", "با آب سرد، بدون سفیدکننده"],
];
const jerseyEn: Pair[] = [
  ["Material", "Polyester"],
  ["Collar", "Crew neck"],
  ["Sleeve", "Short"],
  ["Design", "Embroidered crest"],
  ["Care", "Cold wash, no bleach"],
];
const apparelFa: Pair[] = [
  ["جنس", "نخ و پلی‌استر"],
  ["فصل", "پاییز و زمستان"],
  ["فرم", "راحت (Loose Fit)"],
  ["طرح", "لوگوی باشگاه روی سینه"],
];
const apparelEn: Pair[] = [
  ["Material", "Cotton and polyester"],
  ["Season", "Autumn and winter"],
  ["Fit", "Loose fit"],
  ["Design", "Club crest on the chest"],
];
const fanFa: Pair[] = [
  ["جنس", "اکریلیک"],
  ["رنگ‌ها", "قرمز، مشکی و زرد"],
  ["کاربرد", "ورزشگاه و استفاده‌ی روزمره"],
];
const fanEn: Pair[] = [
  ["Material", "Acrylic"],
  ["Colours", "Red, black and yellow"],
  ["Use", "Stadium and everyday"],
];
const accFa: Pair[] = [
  ["جنس", "مطابق نوع محصول"],
  ["طرح", "لوگوی رنگی باشگاه"],
  ["گارانتی", "اصالت و سلامت فیزیکی کالا"],
];
const accEn: Pair[] = [
  ["Material", "Depends on the product"],
  ["Design", "Coloured club crest"],
  ["Guarantee", "Authentic and in good condition"],
];

const products: Seed[] = [
  {
    slug: "home-jersey-1405",
    category: "jersey",
    nameFa: "پیراهن اول تراکتور ۱۴۰۵",
    nameEn: "Tractor Home Jersey 2026",
    descFa: "پیراهن رسمی تیم در رنگ قرمز همیشگی تراکتور، با پارچه‌ی سبک و نفس‌کش و لوگوی گلدوزی‌شده.",
    descEn: "The official home shirt in Tractor's classic red, in a light breathable fabric with an embroidered crest.",
    featuresFa: jerseyFa,
    featuresEn: jerseyEn,
    price: 2_450_000,
    sizes: ADULT,
    stock: [3, 8, 12, 6, 2],
  },
  {
    slug: "away-jersey-1405",
    category: "jersey",
    nameFa: "پیراهن دوم تراکتور ۱۴۰۵",
    nameEn: "Tractor Away Jersey 2026",
    descFa: "پیراهن مشکی مهمان با جزئیات قرمز و زرد. مناسب بازی‌های خارج از خانه و استفاده‌ی روزمره.",
    descEn: "The black away shirt with red and yellow details, for away days and everyday wear.",
    featuresFa: jerseyFa,
    featuresEn: jerseyEn,
    price: 2_450_000,
    oldPrice: 2_900_000,
    sizes: ADULT,
    stock: [0, 5, 9, 4, 1],
  },
  {
    slug: "third-jersey-1405",
    category: "jersey",
    nameFa: "پیراهن سوم تراکتور ۱۴۰۵",
    nameEn: "Tractor Third Jersey 2026",
    descFa: "نسخه‌ی ویژه‌ی طرح سوم با یقه‌ی طلایی و تعداد محدود.",
    descEn: "The limited third kit with a golden collar.",
    featuresFa: jerseyFa,
    featuresEn: jerseyEn,
    price: 2_650_000,
    sizes: ADULT,
    stock: [1, 3, 4, 2, 0],
  },
  {
    slug: "training-jersey",
    category: "jersey",
    nameFa: "پیراهن تمرین تراکتور",
    nameEn: "Tractor Training Jersey",
    descFa: "همان پیراهنی که بازیکنان تو تمرین می‌پوشن. سبک، ضدعرق و راحت.",
    descEn: "The shirt the players wear in training. Light, sweat-wicking and comfortable.",
    featuresFa: jerseyFa,
    featuresEn: jerseyEn,
    price: 1_650_000,
    sizes: ADULT,
    stock: [10, 15, 15, 12, 6],
  },
  {
    slug: "kids-jersey",
    category: "jersey",
    nameFa: "پیراهن کودک تراکتور",
    nameEn: "Tractor Kids Jersey",
    descFa: "پیراهن اول برای هواداران کوچک، با همان طرح و کیفیت نسخه‌ی بزرگسال.",
    descEn: "The home shirt for young fans, in the same design and quality as the adult one.",
    featuresFa: jerseyFa,
    featuresEn: jerseyEn,
    price: 1_450_000,
    sizes: KIDS,
    stock: [8, 10, 7, 3],
  },
  {
    slug: "official-hoodie",
    category: "apparel",
    nameFa: "هودی رسمی تراکتور",
    nameEn: "Tractor Official Hoodie",
    descFa: "هودی گرم و نرم با کلاه و جیب کانگورویی. لوگوی باشگاه روی سینه.",
    descEn: "A warm, soft hoodie with a hood and kangaroo pocket. Club crest on the chest.",
    featuresFa: apparelFa,
    featuresEn: apparelEn,
    price: 2_150_000,
    oldPrice: 2_500_000,
    sizes: ["S", "M", "L", "XL"],
    stock: [4, 9, 7, 2],
  },
  {
    slug: "windbreaker",
    category: "apparel",
    nameFa: "بادگیر تراکتور",
    nameEn: "Tractor Windbreaker",
    descFa: "بادگیر سبک و ضدآب برای روزهای سرد کنار زمین.",
    descEn: "A light, water-repellent windbreaker for cold days at the stadium.",
    featuresFa: apparelFa,
    featuresEn: apparelEn,
    price: 2_850_000,
    sizes: ["M", "L", "XL", "XXL"],
    stock: [3, 6, 4, 1],
  },
  {
    slug: "fan-scarf",
    category: "fan",
    nameFa: "شال هواداری تراکتور",
    nameEn: "Tractor Fan Scarf",
    descFa: "شال بافتنی دو رو با رنگ‌های باشگاه. همراه همیشگی ورزشگاه.",
    descEn: "A double-sided knitted scarf in the club colours. A stadium essential.",
    featuresFa: fanFa,
    featuresEn: fanEn,
    price: 450_000,
    sizes: ["one"],
    stock: 40,
  },
  {
    slug: "tractor-flag",
    category: "fan",
    nameFa: "پرچم تراکتور",
    nameEn: "Tractor Flag",
    descFa: "پرچم ۱۵۰ در ۹۰ سانتی با دوخت مقاوم برای تماشاگران ورزشگاه.",
    descEn: "A 150 x 90 cm flag with strong stitching for the stands.",
    featuresFa: fanFa,
    featuresEn: fanEn,
    price: 380_000,
    sizes: ["one"],
    stock: 30,
  },
  {
    slug: "club-cap",
    category: "accessories",
    nameFa: "کلاه کپ باشگاه",
    nameEn: "Club Cap",
    descFa: "کلاه کپ قرمز با لوگوی گلدوزی‌شده و بند قابل تنظیم.",
    descEn: "A red cap with an embroidered crest and an adjustable strap.",
    featuresFa: accFa,
    featuresEn: accEn,
    price: 520_000,
    sizes: ["one"],
    stock: 20,
  },
  {
    slug: "club-mug",
    category: "accessories",
    nameFa: "ماگ تراکتور",
    nameEn: "Tractor Mug",
    descFa: "ماگ سرامیکی ۳۵۰ میلی‌لیتری با طرح لوگوی باشگاه.",
    descEn: "A 350 ml ceramic mug with the club crest.",
    featuresFa: accFa,
    featuresEn: accEn,
    price: 280_000,
    sizes: ["one"],
    stock: 25,
  },
  {
    slug: "keychain",
    category: "accessories",
    nameFa: "جاکلیدی تراکتور",
    nameEn: "Tractor Keychain",
    descFa: "جاکلیدی فلزی با لوگوی رنگی باشگاه.",
    descEn: "A metal keychain with the coloured club crest.",
    featuresFa: accFa,
    featuresEn: accEn,
    price: 150_000,
    sizes: ["one"],
    stock: 0, // shows the "sold out" state
  },
];

/** Used to fill the features of products that were created before the features existed */
export const featuresBySlug: Record<string, { fa: Pair[]; en: Pair[] }> = Object.fromEntries(
  products.map((p) => [p.slug, { fa: p.featuresFa, en: p.featuresEn }]),
);

/** Fills an empty shop with sample products. Edit the list, or delete the rows and add your own. */
export function seedProducts(db: Database.Database) {
  const insertProduct = db.prepare(
    `INSERT INTO shop_products
       (slug, category, nameFa, nameEn, descFa, descEn, featuresFa, featuresEn, price, oldPrice, images, views, active, createdAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)`,
  );
  const insertVariant = db.prepare(
    `INSERT INTO shop_variants (productId, size, stock) VALUES (?, ?, ?)`,
  );

  db.transaction(() => {
    products.forEach((p, index) => {
      const createdAt = new Date(Date.now() - index * 86_400_000).toISOString();
      const { lastInsertRowid } = insertProduct.run(
        p.slug,
        p.category,
        p.nameFa,
        p.nameEn,
        p.descFa,
        p.descEn,
        JSON.stringify(p.featuresFa),
        JSON.stringify(p.featuresEn),
        p.price,
        p.oldPrice ?? null,
        JSON.stringify([IMAGE, IMAGE, IMAGE, IMAGE]),
        120 + index * 37,
        createdAt,
      );
      p.sizes.forEach((size, i) => {
        const stock = Array.isArray(p.stock) ? p.stock[i] : p.stock;
        insertVariant.run(lastInsertRowid, size, stock);
      });
    });
  })();
}