import { useTranslations } from "next-intl";
import { ImageWithFallback } from "@/src/components/shared/image-with-fallback";
import type { Sponsor } from "@/src/types";

/** "Official sponsors of Tractor": white cards with the logos. */
export function TvSponsors({ sponsors }: { sponsors: Sponsor[] }) {
  const t = useTranslations("tv");
  if (sponsors.length === 0) return null;

  return (
    <section aria-labelledby="tv-sponsors">
      <h2 id="tv-sponsors" className="text-center text-xl font-bold">
        {t("sponsors")}
      </h2>
      <ul className="mt-5 flex flex-wrap justify-center gap-4">
        {sponsors.map((sponsor) => (
          <li
            key={sponsor.id}
            className="grid h-[4.5rem] w-36 place-items-center rounded-xl bg-white p-3 shadow"
          >
            <ImageWithFallback
              src={sponsor.logo}
              alt={sponsor.name}
              width={120}
              height={48}
              className="max-h-12 w-auto object-contain"
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
