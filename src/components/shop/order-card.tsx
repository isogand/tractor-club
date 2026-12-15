import { ChevronLeft } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { ImageWithFallback } from "@/src/components/shared/image-with-fallback";
import { Link } from "@/src/i18n/navigation";
import { formatDate, formatNumber } from "@/src/lib/format";
import type { Order } from "@/src/types";
import { OrderStatusBadge } from "./order-status-badge";
import { Price } from "./price";

/** One order in a list (profile, "my orders"): number, date, status, photos, total. The whole card is a link. */
export function OrderCard({ order }: { order: Order }) {
  const t = useTranslations("shop");
  const locale = useLocale();
  const shown = order.items.slice(0, 4);
  const more = order.items.length - shown.length;

  return (
    <article className="relative rounded-xl border border-border bg-card p-4 text-card-foreground transition-colors hover:border-brand tablet:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-bold">
            <Link
              href={`/shop/orders/${order.number}`}
              className="after:absolute after:inset-0"
            >
              <span className="text-muted-foreground">
                {t("orders.number")}:{" "}
              </span>
              <bdi dir="ltr">{order.number}</bdi>
            </Link>
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {formatDate(order.createdAt, locale)}
          </p>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>

      <div className="mt-4 flex items-center justify-between gap-4">
        <ul className="flex items-center gap-2">
          {shown.map((item, index) => (
            <li
              key={`${item.productId}-${item.size}-${index}`}
              className="relative size-12 overflow-hidden rounded-lg bg-muted tablet:size-14"
            >
              <ImageWithFallback
                src={item.image}
                alt=""
                fill
                sizes="56px"
                className="object-cover"
              />
            </li>
          ))}
          {more > 0 && (
            <li className="grid size-12 place-items-center rounded-lg bg-muted text-sm font-bold tablet:size-14">
              +{formatNumber(more, locale)}
            </li>
          )}
        </ul>

        <div className="flex items-center gap-2">
          <Price value={order.total} className="font-black" />
          <ChevronLeft
            className="size-5 text-muted-foreground rtl:rotate-0 ltr:rotate-180"
            aria-hidden
          />
        </div>
      </div>
    </article>
  );
}
