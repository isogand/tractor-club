import { ClipboardList, Dumbbell, Users } from "lucide-react";
import { useTranslations } from "next-intl";
import { ImageWithFallback } from "@/components/shared/image-with-fallback";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

const features = [
  { key: "facilities", icon: Dumbbell },
  { key: "coaches", icon: ClipboardList },
  { key: "ageGroups", icon: Users },
] as const;

/** Three portrait photos + pitch + feature list + register button. */
export function AcademyTeaser({ images }: { images: string[] }) {
  const t = useTranslations("academy");

  return (
    <section aria-labelledby="academy" className="bg-muted/40 py-16">
      <div className="page-container grid items-center gap-10 desktop:grid-cols-2">
        <div className="grid grid-cols-3 gap-3">
          {images.slice(0, 3).map((src, i) => (
            <div
              key={src}
              className={`relative aspect-[3/4] overflow-hidden rounded-2xl ${i === 1 ? "tablet:translate-y-6" : ""}`}
            >
              <ImageWithFallback src={src} alt="" fill sizes="(min-width: 1200px) 20vw, 30vw" className="object-cover" />
            </div>
          ))}
        </div>

        <div>
          <h2 id="academy" className="text-title">
            {t("title")}
          </h2>
          <p className="mt-3 max-w-prose text-muted-foreground">{t("description")}</p>

          <ul className="mt-8 space-y-3">
            {features.map(({ key, icon: Icon }) => (
              <li key={key} className="flex items-center gap-4 rounded-xl border border-border bg-card p-4">
                <span className="grid size-12 shrink-0 place-items-center rounded-lg bg-brand/10 text-brand-text">
                  <Icon className="size-6" aria-hidden />
                </span>
                <div>
                  <h3 className="font-bold">{t(`features.${key}.title`)}</h3>
                  <p className="text-sm text-muted-foreground">{t(`features.${key}.description`)}</p>
                </div>
              </li>
            ))}
          </ul>

          <Button asChild size="lg" className="mt-8 w-full tablet:w-auto">
            <Link href="/academy">{t("cta")}</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
