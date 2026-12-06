import { useTranslations } from "next-intl";
import { siteConfig } from "@/config/site";
import { Link } from "@/src/i18n/navigation";
import type { Category } from "@/src/types";
import { Logo } from "./logo";
import { SocialLinks } from "./social-links";

const categories: Category[] = ["adults", "club", "academy", "women"];

interface FooterLink {
  label: string;
  href: string;
  external?: boolean;
}

export function Footer() {
  const t = useTranslations("footer");
  const ts = useTranslations("services");
  const tc = useTranslations("category");

  const columns: { heading: string; links: FooterLink[] }[] = [
    {
      heading: t("heading.links"),
      links: [
        { label: ts("ticket"), href: siteConfig.urls.ticket, external: true },
        { label: ts("tmedia"), href: siteConfig.urls.tmedia, external: true },
        { label: ts("fanclub"), href: siteConfig.urls.fanclub, external: true },
        { label: ts("shop"), href: siteConfig.urls.shop, external: true },
        { label: t("link.contact"), href: "/contact" },
        { label: t("link.about"), href: "/about" },
        {
          label: ts("streaming"),
          href: siteConfig.urls.streaming,
          external: true,
        },
      ],
    },
    {
      heading: t("heading.news"),
      links: categories.map((category) => ({
        label: tc(category),
        href: `/news?category=${category}`,
      })),
    },
    {
      heading: t("heading.videos"),
      links: [
        { label: t("link.playlists"), href: "/videos?type=playlists" },
        { label: t("link.exclusive"), href: "/videos?type=exclusive" },
        { label: t("link.highlights"), href: "/videos?type=highlights" },
        { label: t("link.fullMatches"), href: "/videos?type=full-matches" },
      ],
    },
    {
      heading: t("heading.photos"),
      links: categories.map((category) => ({
        label: tc(category),
        href: `/gallery?category=${category}`,
      })),
    },
  ];

  return (
    <footer data-theme="dark" className="bg-[#151110] text-neutral-300">
      {/* Navigation columns */}
      <div className="mx-auto grid max-w-225 grid-cols-2 gap-x-8 gap-y-10 px-6 pb-14 pt-12 tablet:grid-cols-4 tablet:gap-x-12">
        {columns.map((column) => (
          <nav key={column.heading} aria-label={column.heading}>
            <h2 className="mb-4 text-base font-bold text-white">
              {column.heading}
            </h2>

            <ul className="space-y-0">
              {column.links.map((link) => (
                <li key={link.label}>
                  {link.external ? (
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block py-1.5 text-sm text-neutral-400 transition-colors hover:text-white"
                    >
                      {link.label}
                    </a>
                  ) : (
                    <Link
                      href={link.href}
                      className="inline-block py-1.5 text-sm text-neutral-400 transition-colors hover:text-white"
                    >
                      {link.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      {/* Logo and social links */}
      <div className="mx-auto max-w-327 px-6 pb-3">
        <div className="relative flex items-center justify-center">
          <span className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-white/10" />

          <Logo className="relative z-10 size-20 shrink-0 bg-[#151110] p-2" />
        </div>

        <SocialLinks className="mt-4 justify-center text-white/30" />

        <p className="mt-4 text-center text-xs text-neutral-500">
          {t("copyright")}
        </p>
      </div>
    </footer>
  );
}
