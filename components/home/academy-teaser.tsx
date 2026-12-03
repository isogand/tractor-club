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
        className="page-container flex w-full flex-col items-stretch gap-6 tablet:gap-8 desktop:flex-row-reverse desktop:items-center desktop:gap-16"
      >
        {/* Images */}
        <div className="flex h-[210px] w-full shrink-0 gap-2 overflow-hidden xs:h-[250px] tablet:h-[360px] desktop:h-[500px] desktop:w-[40%]">
          {images.slice(0, 3).map((src, i) => (
            <div
              key={`${src}-${i}`}
              className={`relative min-w-0 overflow-hidden rounded-xl ${
                i === 0 ? "flex-[2]" : "flex-1"
              }`}
            >
              <ImageWithFallback
                src={src}
                alt=""
                fill
                sizes="(min-width: 1200px) 40vw, 100vw"
                className="object-cover object-center"
              />
            </div>
          ))}
        </div>

        {/* Content */}
        <div
          dir={isRTL ? "rtl" : "ltr"}
          className="flex min-w-0 flex-1 flex-col gap-6"
        >
          <div className="flex flex-col gap-3 tablet:items-center desktop:items-start">
            <h2 id="academy" className="text-title font-extrabold">
              {t("title")}
            </h2>

            <p className="max-w-prose text-sm leading-7 text-muted-foreground tablet:text-base tablet:text-center desktop:text-start">
              {t("description")}
            </p>
          </div>

          {/* Features */}
          <ul className="flex flex-col gap-3 tablet:flex-row tablet:items-stretch tablet:gap-0">
            {features.map(({ key, icon: Icon }, index) => (
              <li
                key={key}
                className="flex min-w-0 flex-1 items-center gap-3 rounded-xl bg-card p-3 shadow-sm tablet:justify-center tablet:bg-transparent tablet:px-4 tablet:py-0 tablet:shadow-none"
              >
                <span className="grid size-12 shrink-0 place-items-center rounded-lg bg-brand/10 text-brand-text">
                  <Icon className="size-6" aria-hidden />
                </span>

                <div className="flex min-w-0 flex-col gap-0.5">
                  <h3 className="text-sm font-bold tablet:text-base">
                    {t(`features.${key}.title`)}
                  </h3>

                  <p className="text-xs leading-6 text-muted-foreground tablet:text-sm">
                    {t(`features.${key}.description`)}
                  </p>
                </div>
              </li>
            ))}
          </ul>

          {/* CTA */}
          <div className="flex w-full justify-start">
            <Button
              asChild
              size="lg"
              className="h-12 w-full rounded-lg tablet:w-auto tablet:min-w-66"
            >
              <Link href="/academy">{t("cta")}</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
