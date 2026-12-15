"use client";

import { ShoppingBag } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/src/i18n/navigation";
import { formatNumber } from "@/src/lib/format";
import { useCart } from "./cart-provider";

/** Cart icon with the number of pieces, for the site header. */
export function CartButton() {
  const t = useTranslations("shop");
  const locale = useLocale();
  const { count, ready } = useCart();
  const shown = ready && count > 0;

  return (
    <Link
      href="/cart"
      aria-label={shown ? t("cart.countLabel", { count }) : t("cart.cartLabel")}
      className="relative grid size-11 place-items-center rounded-full hover:bg-white/10"
    >
      <ShoppingBag className="size-5" aria-hidden />
      {shown && (
        <span
          aria-hidden
          className="absolute inset-e-0.5 top-0.5 grid min-w-5 place-items-center rounded-full bg-accent px-1 text-[11px] font-bold leading-5 text-accent-foreground"
        >
          {formatNumber(count, locale)}
        </span>
      )}
    </Link>
  );
}
