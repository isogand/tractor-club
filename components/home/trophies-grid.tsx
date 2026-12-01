import { Trophy as TrophyIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { ImageWithFallback } from "@/components/shared/image-with-fallback";
import { SectionTitle } from "@/components/ui/section-title";
import { formatNumber } from "@/lib/format";
import type { Trophy } from "@/types";

export function TrophiesGrid({ trophies }: { trophies: Trophy[] }) {
  const t = useTranslations("home");
  const locale = useLocale();

  return (
    <section aria-labelledby="trophies" data-theme="dark" className="bg-background py-16 text-foreground">
      <div className="page-container">
        <SectionTitle id="trophies">{t("trophies")}</SectionTitle>
        <ul className="grid gap-4 tablet:grid-cols-3">
          {trophies.map((trophy) => (
            <li
              key={trophy.id}
              className="relative isolate flex aspect-[16/10] items-end overflow-hidden rounded-xl p-5 text-white"
            >
              <ImageWithFallback
                src={trophy.image}
                alt=""
                fill
                sizes="(min-width: 768px) 33vw, 100vw"
                className="-z-30 object-cover"
              />
              <div className="absolute inset-0 -z-20 bg-brand/70 mix-blend-multiply" />
              <div className="absolute inset-0 -z-10 bg-photo-overlay" />
              <TrophyIcon aria-hidden className="absolute end-5 top-5 size-14 opacity-90" />
              <p className="flex items-baseline gap-3">
                <span className="text-5xl font-black tabular-nums">{formatNumber(trophy.count, locale)}</span>
                <span className="text-2xl font-bold">{trophy.title}</span>
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
