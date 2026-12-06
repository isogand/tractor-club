import { useTranslations } from "next-intl";
import {
  FaInstagram,
  FaTelegram,
  FaXTwitter,
  FaYoutube,
} from "react-icons/fa6";
import { siteConfig } from "@/config/site";
import { cn } from "@/src/lib/utils";

const items = [
  { key: "instagram", icon: FaInstagram },
  { key: "telegram", icon: FaTelegram },
  { key: "youtube", icon: FaYoutube },
  { key: "x", icon: FaXTwitter },
] as const;

export function SocialLinks({ className }: { className?: string }) {
  const t = useTranslations("social");
  return (
    <ul className={cn("flex items-center gap-2", className)}>
      {items.map(({ key, icon: Icon }) => (
        <li key={key}>
          <a
            href={siteConfig.socials[key]}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t(key)}
            className="grid size-11 place-items-center rounded-full opacity-80 transition hover:bg-foreground/10 hover:opacity-100"
          >
            <Icon className="size-5" />
          </a>
        </li>
      ))}
    </ul>
  );
}
