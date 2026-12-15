import { Check } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/src/lib/utils";

const steps = ["cart", "address", "payment"] as const;

/** 1 cart > 2 address and payment > 3 done. `current` is 1, 2 or 3. */
export function CheckoutSteps({ current }: { current: 1 | 2 | 3 }) {
  const t = useTranslations("shop");

  return (
    <ol className="mb-8 flex items-center" aria-label={t("steps.label")}>
      {steps.map((step, index) => {
        const number = index + 1;
        const done = number < current;
        const active = number === current;
        return (
          <li
            key={step}
            className="flex flex-1 items-center last:flex-none"
            aria-current={active ? "step" : undefined}
          >
            <span className="flex items-center gap-3">
              <span
                className={cn(
                  "grid size-9 shrink-0 place-items-center rounded-full border-2 text-sm font-bold",
                  done || active
                    ? "border-brand bg-brand text-brand-foreground"
                    : "border-border text-muted-foreground",
                )}
              >
                {done ? <Check className="size-4" aria-hidden /> : number}
              </span>
              <span
                className={cn(
                  "text-sm font-semibold max-tablet:hidden",
                  active ? "text-foreground" : "text-muted-foreground",
                )}
              >
                {t(`steps.${step}`)}
              </span>
            </span>
            {index < steps.length - 1 && (
              <span
                aria-hidden
                className={cn(
                  "mx-3 h-0.5 flex-1 rounded-full",
                  done ? "bg-brand" : "bg-border",
                )}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}
