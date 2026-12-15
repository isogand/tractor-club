"use client";

import { BadgeCheck } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { Button } from "@/src/components/ui/button";
import { Link, useRouter } from "@/src/i18n/navigation";
import { localizeDigits } from "@/src/lib/profile/jalali";
import { AuthShell } from "./auth-shell";
import { nextQuery } from "@/src/lib/auth/next";

const COLORS = [
  "#ff3b30",
  "#ffcc00",
  "#34c759",
  "#5ac8fa",
  "#af52de",
  "#ff2d92",
];

// fixed numbers (no Math.random), so the server and the browser draw the same pieces
const pieces = Array.from({ length: 70 }, (_, i) => ({
  left: (i * 37) % 100,
  delay: (i % 10) * 0.25,
  duration: 3 + (i % 7) * 0.5,
  size: 6 + (i % 4) * 2,
  color: COLORS[i % COLORS.length],
  rotate: (i * 53) % 360,
}));

function Confetti() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[120] overflow-hidden"
    >
      {pieces.map((piece, i) => (
        <span
          key={i}
          className="confetti absolute -top-4 block rounded-[1px]"
          style={{
            left: `${piece.left}%`,
            width: piece.size,
            height: piece.size * 0.5,
            background: piece.color,
            transform: `rotate(${piece.rotate}deg)`,
            animationDelay: `${piece.delay}s`,
            animationDuration: `${piece.duration}s`,
          }}
        />
      ))}
      <style>{`
        @keyframes confetti-fall { to { transform: translateY(110vh) rotate(720deg); } }
        .confetti { animation-name: confetti-fall; animation-timing-function: linear; animation-fill-mode: forwards; }
        @media (prefers-reduced-motion: reduce) { .confetti { display: none; } }
      `}</style>
    </div>
  );
}

/** "Registration done": confetti, the fan number, and a 7 second countdown back to the site. */
export function RegisteredView({
  name,
  fanNumber,
  next,
}: {
  name: string;
  fanNumber: string;
  next?: string | null;
}) {
  const t = useTranslations("registered");
  const locale = useLocale();
  const router = useRouter();
  const [left, setLeft] = useState(7);

  useEffect(() => {
    if (left <= 0) {
      router.replace(`/registered${nextQuery(next)}`);
      return;
    }
    const id = setTimeout(() => setLeft((seconds) => seconds - 1), 1000);
    return () => clearTimeout(id);
  }, [left, router]);

  return (
    <AuthShell slogan={[t("sloganTitle")]} highlight={t("sloganHighlight")}>
      <Confetti />

      <div className="text-center">
        <BadgeCheck
          className="mx-auto size-16 text-emerald-500"
          strokeWidth={1.5}
          aria-hidden
        />
        <h1 className="mt-3 text-xl font-extrabold" dir="auto">
          {name}
        </h1>
        <p className="mt-2 text-sm">{t("confirmed")}</p>
        <p className="mt-4 text-sm text-neutral-500">
          {t("fanNumber")} : <bdi dir="ltr">{fanNumber}</bdi>
        </p>
      </div>

      <div className="mt-8 grid gap-4">
        <Button asChild size="lg" className="w-full rounded-sm">
          <Link href={next ?? "/"}>
            {t("backToSite", { seconds: localizeDigits(String(left), locale) })}
          </Link>
        </Button>
        <Link
          href="/profile"
          className="flex h-12 items-center justify-center rounded-sm border border-brand font-semibold text-brand hover:bg-brand/5"
        >
          {t("viewProfile")}
        </Link>
      </div>
    </AuthShell>
  );
}
