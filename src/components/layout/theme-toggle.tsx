"use client";

import { Moon, Sun } from "lucide-react";
import { useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { cn } from "@/src/lib/utils";

/** Small pill track with a bigger knob that overhangs it (like the reference). */
export function ThemeToggle({ className }: { className?: string }) {
  const t = useTranslations("common");
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const dark = mounted && resolvedTheme === "dark";

  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label={t("darkMode")}
      onClick={() => setTheme(dark ? "light" : "dark")}
      className={cn(
        // before: widens the touch target without changing the visual size
        "relative inline-flex h-4 w-8 shrink-0 items-center rounded-full border border-foreground/40 bg-muted before:absolute before:-inset-3 before:content-['']",
        className,
      )}
    >
      <span
        className={cn(
          "absolute top-1/2 grid size-5 -translate-y-1/2 place-items-center rounded-full bg-white text-black shadow transition-all",
          dark ? "start-3.5" : "-start-0.5",
        )}
      >
        {dark ? (
          <Moon className="size-3 fill-current" />
        ) : (
          <Sun className="size-3" />
        )}
      </span>
    </button>
  );
}
