import { Megaphone } from "lucide-react";
import { useTranslations } from "next-intl";
import { Ornament } from "@/components/shared/ornament";
import { RelativeTime } from "@/components/shared/relative-time";
import { Link } from "@/i18n/navigation";
import type { TickerItem } from "@/types";

/**
 * Scrolling headline bar. The list is rendered twice for a seamless loop;
 * the copy is aria-hidden and not focusable. Edges fade out instead of cutting text.
 */
export function NewsTicker({ items }: { items: TickerItem[] }) {
  const t = useTranslations("ticker");
  if (items.length === 0) return null;

  const list = (hidden: boolean) => (
    <ul
      aria-hidden={hidden || undefined}
      className="flex shrink-0 items-center gap-6 pe-6"
    >
      {items.map((item) => (
        <li
          key={item.id}
          className="flex items-center gap-3 whitespace-nowrap text-sm"
        >
          <RelativeTime
            date={item.publishedAt}
            className="font-semibold text-brand-text"
          />
          <span className="text-muted-foreground">{item.source}</span>
          <Link
            href={item.href}
            tabIndex={hidden ? -1 : undefined}
            className="font-semibold hover:underline"
          >
            {item.title}
          </Link>
          <Ornament className="size-3 text-muted-foreground" />
        </li>
      ))}
    </ul>
  );

  return (
    <div
      role="region"
      aria-label={t("label")}
      className="flex items-center gap-3 rounded-full bg-card p-2 text-card-foreground desktop:shadow-lg"
    >
      <span className="grid size-7 shrink-0 place-items-center rounded-full bg-brand text-brand-foreground">
        <Megaphone className="size-6" aria-hidden />
      </span>
      <div className="group min-w-0 flex-1 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_5%,black_95%,transparent)]">
        <div className="flex w-max animate-marquee group-focus-within:[animation-play-state:paused] group-hover:[animation-play-state:paused] rtl:animate-marquee-rtl">
          {list(false)}
          {list(true)}
        </div>
      </div>
    </div>
  );
}
