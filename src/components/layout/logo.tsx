import Image from "next/image";
import { useTranslations } from "next-intl";
import { siteConfig } from "@/config/site";
import { Link } from "@/src/i18n/navigation";
import { cn } from "@/src/lib/utils";
import { mockLogo, tractor_main_logo } from "@/src/mocks/assets";

/**
 * Size it with classes (e.g. `size-14`).
 * `solid` = logo on the red bar: black disc + ripple rings behind it.
 * Without it the logo is the plain outline over the hero image.
 * (The halo is absolutely positioned, so clip it with `overflow-hidden` on the red bar.)
 */
export function Logo({
  className,
  solid = false,
}: {
  className?: string;
  solid?: boolean;
}) {
  const t = useTranslations("nav");
  return (
    <Link
      href="/"
      aria-label={t("homeAria")}
      className={cn("relative block rounded-full", className)}
    >
      {solid && (
        <span
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-1/2 size-[230%] -translate-x-1/2 -translate-y-1/2 rounded-full [background:repeating-radial-gradient(circle,transparent_0,transparent_0.4rem,rgb(255_255_255/0.09)_0.4rem,rgb(255_255_255/0.09)_0.5rem)] [mask-image:radial-gradient(circle,black_30%,transparent_68%)]"
        />
      )}
      <Image
        src={tractor_main_logo}
        alt=""
        width={96}
        height={96}
        priority
        className={cn("relative size-full rounded-full", solid && "bg-black")}
      />
    </Link>
  );
}
