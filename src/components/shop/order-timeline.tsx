import { Check } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/src/lib/utils";
import type { OrderStatus } from "@/src/types";

const steps = ["placed", "paid", "processing", "shipped", "delivered"] as const;

const position: Record<OrderStatus, number> = {
  pending: 0,
  paid: 1,
  processing: 2,
  shipped: 3,
  delivered: 4,
  cancelled: -1,
  failed: -1,
};

/** placed > paid > preparing > shipped > delivered. Failed and cancelled orders have no timeline. */
export function OrderTimeline({ status }: { status: OrderStatus }) {
  const t = useTranslations("shop");
  const current = position[status];
  if (current < 0) return null;

  return (
    <ol className="flex items-start rounded-2xl border border-border bg-card p-5 text-card-foreground tablet:p-6">
      {steps.map((step, index) => {
        const reached = index <= current;
        return (
          <li
            key={step}
            aria-current={index === current ? "step" : undefined}
            className="relative flex flex-1 flex-col items-center gap-2 text-center"
          >
            {index > 0 && (
              <span
                aria-hidden
                className={cn(
                  "absolute end-1/2 top-4 h-0.5 w-full",
                  index <= current ? "bg-brand" : "bg-border",
                )}
              />
            )}
            <span
              className={cn(
                "relative z-10 grid size-8 place-items-center rounded-full border-2 text-xs font-bold",
                reached
                  ? "border-brand bg-brand text-brand-foreground"
                  : "border-border bg-card text-muted-foreground",
              )}
            >
              {index < current ? (
                <Check className="size-4" aria-hidden />
              ) : (
                index + 1
              )}
            </span>
            <span
              className={cn(
                "text-xs",
                reached ? "font-semibold" : "text-muted-foreground",
              )}
            >
              {t(`orders.timeline.${step}`)}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
