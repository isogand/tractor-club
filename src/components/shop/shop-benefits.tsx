import { BadgeCheck, Headset, ShieldCheck, Truck } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { FREE_SHIPPING_FROM, formatToman } from "@/src/lib/shop/constants";

/** Four reasons to buy, under the banner. */
export function ShopBenefits() {
  const t = useTranslations("shop");
  const locale = useLocale();

  const items = [
    {
      icon: Truck,
      title: t("benefits.shipping.title"),
      text: t("benefits.shipping.text", {
        amount: formatToman(FREE_SHIPPING_FROM, locale),
      }),
    },
    {
      icon: BadgeCheck,
      title: t("benefits.original.title"),
      text: t("benefits.original.text"),
    },
    {
      icon: ShieldCheck,
      title: t("benefits.secure.title"),
      text: t("benefits.secure.text"),
    },
    {
      icon: Headset,
      title: t("benefits.support.title"),
      text: t("benefits.support.text"),
    },
  ];

  return (
    <section className="page-container py-8">
      <ul className="grid grid-cols-1 gap-4 tablet:grid-cols-2 desktop:grid-cols-4">
        {items.map(({ icon: Icon, title, text }) => (
          <li
            key={title}
            className="flex items-center gap-4 rounded-2xl border border-border bg-card p-4 text-card-foreground"
          >
            <span className="grid size-12 shrink-0 place-items-center rounded-full bg-brand/10 text-brand-text">
              <Icon className="size-6" aria-hidden />
            </span>
            <div>
              <p className="font-bold">{title}</p>
              <p className="text-sm text-muted-foreground">{text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
