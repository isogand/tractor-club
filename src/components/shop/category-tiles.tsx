import { Flag, Gift, Shirt, Wind, type LucideIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/src/i18n/navigation";
import { formatNumber } from "@/src/lib/format";
import { cn } from "@/src/lib/utils";
import { shopCategories, type ShopCategory } from "@/src/types";

const tiles: Record<ShopCategory, { icon: LucideIcon; tone: string }> = {
  jersey: { icon: Shirt, tone: "from-red-600 to-red-950" },
  apparel: { icon: Wind, tone: "from-neutral-600 to-neutral-950" },
  fan: { icon: Flag, tone: "from-yellow-600 to-amber-900" },
  accessories: { icon: Gift, tone: "from-rose-600 to-rose-950" },
};

/** Four big category cards. */
export function CategoryTiles({ counts }: { counts: Record<string, number> }) {
  const t = useTranslations("shop");
  const locale = useLocale();

  return (
    <section
      className="page-container py-8"
      aria-label={t("sections.categories")}
    >
      <ul className="grid grid-cols-2 gap-4 desktop:grid-cols-4">
        {shopCategories.map((category) => {
          const { icon: Icon, tone } = tiles[category];
          return (
            <li key={category}>
              <Link
                href={`/shop?category=${category}`}
                className={cn(
                  "group relative block aspect-[4/3] overflow-hidden rounded-2xl bg-gradient-to-br p-5 text-white shadow-md transition-transform hover:-translate-y-1 hover:shadow-xl",
                  tone,
                )}
              >
                <Icon
                  className="absolute -bottom-4 -end-4 size-28 opacity-20 transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-6"
                  strokeWidth={1.25}
                  aria-hidden
                />
                <p className="text-xl font-black tablet:text-2xl">
                  {t(`categories.${category}`)}
                </p>
                <p className="mt-1 text-sm text-white/80">
                  {t("tiles.count", {
                    count: formatNumber(counts[category] ?? 0, locale),
                  })}
                </p>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
