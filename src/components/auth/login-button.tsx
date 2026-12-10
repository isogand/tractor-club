import { User } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button, type ButtonProps } from "@/src/components/ui/button";
import { Link } from "@/src/i18n/navigation";

type Props = Pick<ButtonProps, "variant" | "size" | "className">;

/** Opens the /login page. Swap the Link for signIn("keycloak") when next-auth is connected. */
export function LoginButton({
  variant = "outline",
  size = "md",
  className,
}: Props) {
  const t = useTranslations("auth");

  return (
    <Button asChild variant={variant} size={size} className={className}>
      <Link href="/login">
        <User aria-hidden />
        <span className="tablet:hidden">{t("login")}</span>
        <span className="hidden tablet:inline">{t("title")}</span>
      </Link>
    </Button>
  );
}
