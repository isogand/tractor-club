"use client";

import { Heart } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState, type MouseEvent } from "react";
import { toast } from "sonner";
import { usePathname, useRouter } from "@/src/i18n/navigation";
import { nextQuery } from "@/src/lib/auth/next";
import { asset } from "@/src/lib/asset";
import { formatNumber } from "@/src/lib/format";
import { cn } from "@/src/lib/utils";

/**
 * Heart button. "icon" is the round one on a product card, "pill" shows the number of likes.
 * Guests get a message with a login button; the like is saved after they log in and press it again.
 */
export function LikeButton({
  productId,
  initialLiked,
  initialCount,
  signedIn,
  variant = "icon",
  className,
}: {
  productId: number;
  initialLiked: boolean;
  initialCount: number;
  signedIn: boolean;
  variant?: "icon" | "pill";
  className?: string;
}) {
  const t = useTranslations("shop");
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const [liked, setLiked] = useState(initialLiked);
  const [count, setCount] = useState(initialCount);
  const [busy, setBusy] = useState(false);

  async function toggle(event: MouseEvent) {
    // the button sits inside a card that is a link
    event.preventDefault();
    event.stopPropagation();

    if (!signedIn) {
      toast(t("product.loginToLike"), {
        action: {
          label: t("product.login"),
          onClick: () => router.push(`/login${nextQuery(pathname)}`),
        },
      });
      return;
    }
    if (busy) return;

    setBusy(true);
    const next = !liked;
    setLiked(next);
    setCount((value) => value + (next ? 1 : -1));
    try {
      const response = await fetch(asset("/api/shop/likes"), {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ productId, liked: next }),
      });
      if (!response.ok) throw new Error("request failed");
      setCount(((await response.json()) as { count: number }).count);
    } catch {
      setLiked(!next);
      setCount((value) => value + (next ? -1 : 1));
      toast.error(t("product.likeFailed"));
    } finally {
      setBusy(false);
    }
  }

  const heart = (
    <Heart
      className={cn(
        "size-5 transition-transform",
        liked && "scale-110 fill-brand text-brand",
      )}
      aria-hidden
    />
  );

  if (variant === "pill") {
    return (
      <button
        type="button"
        onClick={toggle}
        aria-pressed={liked}
        className={cn(
          "inline-flex h-10 items-center gap-2 rounded-full border border-border px-4 text-sm font-semibold transition-colors hover:bg-foreground/5",
          liked && "border-brand/50 text-brand-text",
          className,
        )}
      >
        {heart}
        <span className="tabular-nums">{formatNumber(count, locale)}</span>
        <span className="sr-only">
          {liked ? t("product.liked") : t("product.like")}
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={liked}
      aria-label={liked ? t("product.liked") : t("product.like")}
      className={cn(
        "grid size-10 place-items-center rounded-full bg-white/90 text-neutral-800 shadow backdrop-blur transition-colors hover:bg-white",
        className,
      )}
    >
      {heart}
    </button>
  );
}
