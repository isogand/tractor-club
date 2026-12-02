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
      className="bg-background py-16 desktop:py-20"
    >
      <div
        dir={isRTL ? "ltr" : "rtl"}
        className="page-container grid items-center gap-10 desktop:grid-cols-2 desktop:gap-16"
      >
        {/* Images */}
        <div className="grid grid-cols-[0.5fr_0.5fr_1fr] gap-3">
          {images.slice(0, 3).map((src, i) => (
            <div
              key={`${src}-${i}`}
              className="relative h-[clamp(280px,35vw,500px)] overflow-hidden rounded-2xl"
            >
              <ImageWithFallback
                src={src}
                alt=""
                fill
                sizes="(min-width: 1200px) 20vw, 30vw"
                className="object-cover"
              />
            </div>
          ))}
        </div>

        {/* Content */}
        <div className="text-start">
          <h2 id="academy" className="text-title font-extrabold">
            {t("title")}
          </h2>

          <p className="mt-4 max-w-prose text-muted-foreground">
            {t("description")}
          </p>

          {/* Features */}
          <ul className="mt-9 grid grid-cols-1 gap-6 tablet:grid-cols-3 tablet:gap-4">
            {features.map(({ key, icon: Icon }) => (
              <li key={key} className="flex items-center gap-3">
                <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand-text">
                  <Icon className="size-6" aria-hidden />
                </span>

                <div className="min-w-0">
                  <h3 className="font-bold">{t(`features.${key}.title`)}</h3>

                  <p className="mt-1 text-sm leading-6 text-muted-foreground">
                    {t(`features.${key}.description`)}
                  </p>
                </div>
              </li>
            ))}
          </ul>

          {/* CTA */}
          <div className="mt-8 flex justify-start">
            <Button asChild size="lg" className="h-12 w-full max-w-66">
              <Link href="/academy">{t("cta")}</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
