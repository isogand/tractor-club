"use client";

import { Mail, Smartphone } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/src/lib/utils";

export type LoginMethod = "phone" | "email";

/** SMS | Email switch. The choice is remembered, so the next visit opens the way you used last. */
export function LoginMethodTabs({ value, onChange }: { value: LoginMethod; onChange: (m: LoginMethod) => void }) {
  const t = useTranslations("auth");
  const items = [
    { key: "phone", label: t("methodPhone"), icon: Smartphone },
    { key: "email", label: t("methodEmail"), icon: Mail },
  ] as const;

  return (
    <div role="tablist" aria-label={t("methodLabel")} className="mt-8 grid grid-cols-2 gap-1 rounded-lg bg-neutral-100 p-1">
      {items.map(({ key, label, icon: Icon }) => (
        <button
          key={key}
          type="button"
          role="tab"
          aria-selected={value === key}
          onClick={() => onChange(key)}
          className={cn(
            "flex h-10 items-center justify-center gap-2 rounded-md text-sm font-bold transition-colors",
            value === key ? "bg-white text-black shadow-sm" : "text-neutral-500 hover:text-black",
          )}
        >
          <Icon className="size-4" aria-hidden />
          {label}
        </button>
      ))}
    </div>
  );
}
