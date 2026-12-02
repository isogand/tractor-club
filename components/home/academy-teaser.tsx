
import { ClipboardList, Dumbbell, Users } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { ImageWithFallback } from "@/components/shared/image-with-fallback";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

const features = [
  { key: "ageGroups", icon: Users },
  { key: "coaches", icon: ClipboardList },
  { key: "facilities", icon: Dumbbell },
] as const;

export function AcademyTeaser({ images }: { images: string[] }) {
  const t = useTranslations("academy");
  const locale = useLocale();
  const isRTL = locale === "fa";

  return (
    <section
      aria-labelledby="academy"
      className="bg-background py-10 tablet:py-14 desktop:py-20"
    >
      <div
        dir={isRTL ? "ltr" : "rtl"}
        className="page-container grid items-center gap-8 tablet:gap-10 desktop:grid-cols-2 desktop:gap-16"
      >
        {/* Images */}
        <div className="grid grid-cols-[0.7fr_0.7fr_1fr] gap-2 tablet:gap-3">
          {images.slice(0, 3).map((src, i) => (
            <div
              key={`${src}-${i}`}
              className="relative h-[clamp(150px,35vw,260px)] overflow-hidden rounded-xl tablet:h-[clamp(220px,30vw,360px)] desktop:h-[clamp(280px,35vw,500px)]"
            >
              <ImageWithFallback
                src={src}
                alt=""
                fill
                sizes="(min-width: 1200px) 20vw, (min-width: 768px) 30vw, 30vw"
                className="object-cover"
              />
            </div>
          ))}
        </div>

        {/* Content */}
        <div className="min-w-0 text-start">
          <h2 id="academy" className="text-title font-extrabold">
            {t("title")}
          </h2>

          <p className="mt-3 max-w-prose text-sm leading-7 text-muted-foreground tablet:mt-4 tablet:text-base">
            {t("description")}
          </p>

          {/* Features */}
          <ul className="mt-6 grid grid-cols-1 gap-4 tablet:mt-8 tablet:grid-cols-3 tablet:gap-4">
            {features.map(({ key, icon: Icon }) => (
              <li key={key} className="flex items-start gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand-text tablet:size-12">
                  <Icon className="size-5 tablet:size-6" aria-hidden />
                </span>

                <div className="min-w-0">
                  <h3 className="text-sm font-bold tablet:text-base">
                    {t(`features.${key}.title`)}
                  </h3>

                  <p className="mt-1 text-xs leading-6 text-muted-foreground tablet:text-sm">
                    {t(`features.${key}.description`)}
                  </p>
                </div>
              </li>
            ))}
          </ul>

          {/* CTA */}
          <div className="mt-6 flex justify-start tablet:mt-8">
            <Button asChild size="lg" className="h-11 w-full max-w-66 tablet:h-12">
              <Link href="/academy">{t("cta")}</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
