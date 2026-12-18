import { Bell, Gift, Headset, Images, Info, Newspaper, Package, PlayCircle, Radio, Trophy, type LucideIcon } from "lucide-react";
import type { NotificationType } from "@/src/lib/account/notifications-types";
import { cn } from "@/src/lib/utils";

const icons: Record<NotificationType, { icon: LucideIcon; tone: string }> = {
  order: { icon: Package, tone: "bg-emerald-500/15 text-emerald-500" },
  news: { icon: Newspaper, tone: "bg-sky-500/15 text-sky-500" },
  video: { icon: PlayCircle, tone: "bg-violet-500/15 text-violet-400" },
  gallery: { icon: Images, tone: "bg-pink-500/15 text-pink-400" },
  live: { icon: Radio, tone: "bg-brand/15 text-brand-text" },
  support: { icon: Headset, tone: "bg-amber-500/15 text-amber-500" },
  promo: { icon: Gift, tone: "bg-accent/20 text-accent" },
  system: { icon: Info, tone: "bg-muted text-muted-foreground" },
  match: { icon: Trophy, tone: "bg-accent/25 text-brand-text" },
};

export function NotificationIcon({ type, className }: { type: NotificationType; className?: string }) {
  const { icon: Icon, tone } = icons[type] ?? { icon: Bell, tone: icons.system.tone };
  return (
    <span className={cn("grid size-10 shrink-0 place-items-center rounded-xl", tone, className)} aria-hidden>
      <Icon className="size-5" />
    </span>
  );
}
