import { Star } from "lucide-react";
import { cn } from "@/src/lib/utils";

const row = [0, 1, 2, 3, 4];

/** Read-only stars. A score of 4.5 shows four full stars and a half one. */
export function Stars({
  value,
  size = "size-4",
  className,
}: {
  value: number;
  size?: string;
  className?: string;
}) {
  const width = `${(Math.max(0, Math.min(5, value)) / 5) * 100}%`;

  return (
    <span
      role="img"
      aria-label={`${value} / 5`}
      className={cn("relative inline-flex text-neutral-300 dark:text-neutral-600", className)}
    >
      <span className="flex">
        {row.map((i) => (
          <Star key={i} className={cn(size, "shrink-0 fill-current")} aria-hidden />
        ))}
      </span>
      <span
        aria-hidden
        className="absolute inset-y-0 start-0 flex overflow-hidden text-yellow-400"
        style={{ width }}
      >
        {row.map((i) => (
          <Star key={i} className={cn(size, "shrink-0 fill-current")} />
        ))}
      </span>
    </span>
  );
}