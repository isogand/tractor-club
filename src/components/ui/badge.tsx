import type { HTMLAttributes } from "react";
import { Ornament } from "@/src/components/shared/ornament";
import { cn } from "@/src/lib/utils";

/** Red category pill ("Adults", "Academy" …). */
export function Badge({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full bg-brand px-4 py-1.5 text-sm font-semibold text-brand-foreground",
        className,
      )}
      {...props}
    >
      <Ornament className="size-3" />
      {children}
    </span>
  );
}
