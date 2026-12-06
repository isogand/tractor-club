import { useTranslations } from "next-intl";
import { cn } from "@/src/lib/utils";
import type { FormResult } from "@/src/types";

const styles: Record<FormResult, string> = {
  W: "bg-win",
  D: "bg-draw",
  L: "bg-loss",
};

/** Last results as W / D / L squares; the most recent one gets a gold ring. */
export function FormBadges({ form }: { form: FormResult[] }) {
  const t = useTranslations("form");
  return (
    <ul aria-label={t("label")} className="flex items-center gap-1">
      {form.map((result, i) => (
        <li
          key={i}
          className={cn(
            "grid size-7 place-items-center rounded text-xs font-bold text-white",
            styles[result],
            i === form.length - 1 && "ring-2 ring-accent",
          )}
        >
          <span aria-hidden>{t(`short.${result}`)}</span>
          <span className="sr-only">{t(`long.${result}`)}</span>
        </li>
      ))}
    </ul>
  );
}
