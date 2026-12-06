import { useTranslations } from "next-intl";
import { ImageWithFallback } from "@/src/components/shared/image-with-fallback";
import type { Sponsor } from "@/src/types";

export function SponsorsStrip({ sponsors }: { sponsors: Sponsor[] }) {
  const t = useTranslations("home");
  if (sponsors.length === 0) return null;

  return (
    <section
      aria-label={t("sponsors")}
      data-theme="dark"
      className="bg-neutral-950 py-14"
    >
      <ul className="page-container flex flex-wrap items-center justify-center gap-x-14 gap-y-8">
        {sponsors.map((sponsor) => {
          const logo = (
            <ImageWithFallback
              src={sponsor.logo}
              alt={sponsor.name}
              width={160}
              height={64}
              className="h-16 w-auto object-contain opacity-70 transition hover:opacity-100"
            />
          );
          return (
            <li key={sponsor.id}>
              {sponsor.url ? (
                <a
                  href={sponsor.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block p-1"
                >
                  {logo}
                </a>
              ) : (
                logo
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
