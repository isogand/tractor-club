"use client";

import { Star } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/src/components/ui/button";
import { Link, usePathname, useRouter } from "@/src/i18n/navigation";
import { nextQuery } from "@/src/lib/auth/next";
import { asset } from "@/src/lib/asset";
import { cn } from "@/src/lib/utils";

/** Star picker + text. One review per person per product: writing again replaces the old one. */
export function ReviewForm({
  productId,
  signedIn,
  initial,
}: {
  productId: number;
  signedIn: boolean;
  initial: { rating: number; body: string } | null;
}) {
  const t = useTranslations("shop");
  const router = useRouter();
  const pathname = usePathname();
  const [rating, setRating] = useState(initial?.rating ?? 0);
  const [hover, setHover] = useState(0);
  const [body, setBody] = useState(initial?.body ?? "");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (!signedIn) {
    return (
      <div className="rounded-2xl border border-dashed border-border p-6 text-center">
        <p className="text-muted-foreground">{t("reviews.loginToReview")}</p>
        <Button asChild className="mt-4">
          <Link href={`/login${nextQuery(pathname)}`}>
            {t("product.login")}
          </Link>
        </Button>
      </div>
    );
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    if (rating < 1) {
      setError(t("reviews.errors.rating"));
      return;
    }
    if (body.trim().length < 10) {
      setError(t("reviews.errors.short"));
      return;
    }

    setBusy(true);
    setError(null);
    try {
      const response = await fetch(asset("/api/shop/reviews"), {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ productId, rating, body }),
      });
      if (!response.ok) throw new Error("request failed");
      toast.success(t("reviews.thanks"));
      router.refresh();
    } catch {
      setError(t("reviews.errors.generic"));
    } finally {
      setBusy(false);
    }
  }

  const shown = hover || rating;

  return (
    <form
      onSubmit={submit}
      noValidate
      className="rounded-2xl border border-border bg-card p-6 text-card-foreground"
    >
      <h3 className="text-lg font-black">
        {initial ? t("reviews.edit") : t("reviews.write")}
      </h3>

      <div
        className="mt-4 flex items-center gap-1"
        role="radiogroup"
        aria-label={t("reviews.yourRating")}
      >
        {[1, 2, 3, 4, 5].map((value) => (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={rating === value}
            aria-label={t("reviews.stars", { count: value })}
            onClick={() => setRating(value)}
            onMouseEnter={() => setHover(value)}
            onMouseLeave={() => setHover(0)}
            className="p-0.5"
          >
            <Star
              className={cn(
                "size-8 transition-colors",
                value <= shown
                  ? "fill-yellow-400 text-yellow-400"
                  : "text-neutral-300 dark:text-neutral-600",
              )}
              aria-hidden
            />
          </button>
        ))}
      </div>

      <label htmlFor="review-body" className="sr-only">
        {t("reviews.yourReview")}
      </label>
      <textarea
        id="review-body"
        value={body}
        onChange={(event) => {
          setBody(event.target.value.slice(0, 800));
          setError(null);
        }}
        rows={4}
        dir="auto"
        placeholder={t("reviews.placeholder")}
        className="mt-4 w-full rounded-lg border border-border bg-background p-4 text-base outline-none focus:border-brand focus:ring-1 focus:ring-brand"
      />
      <div className="mt-1 flex items-center justify-between text-xs text-muted-foreground">
        <span role="alert" className="text-brand-text">
          {error}
        </span>
        <span className="tabular-nums">{body.length} / 800</span>
      </div>

      <Button type="submit" disabled={busy} aria-busy={busy} className="mt-4">
        {busy && (
          <span
            aria-hidden
            className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent"
          />
        )}
        {initial ? t("reviews.update") : t("reviews.submit")}
      </Button>
    </form>
  );
}
