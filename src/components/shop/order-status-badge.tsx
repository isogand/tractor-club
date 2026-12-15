import { useTranslations } from "next-intl";
import { cn } from "@/src/lib/utils";
import type { OrderStatus } from "@/src/types";

const styles: Record<OrderStatus, string> = {
  pending: "bg-yellow-500/15 text-yellow-700 dark:text-yellow-300",
  paid: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
  processing: "bg-blue-500/15 text-blue-700 dark:text-blue-300",
  shipped: "bg-violet-500/15 text-violet-700 dark:text-violet-300",
  delivered: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
  cancelled: "bg-neutral-500/15 text-neutral-700 dark:text-neutral-300",
  failed: "bg-red-500/15 text-red-700 dark:text-red-300",
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const t = useTranslations("shop");
  return (
    <span className={cn("inline-block rounded-full px-3 py-1 text-xs font-bold", styles[status])}>
      {t(`orders.status.${status}`)}
    </span>
  );
}