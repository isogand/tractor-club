"use client";

import { User } from "lucide-react";
import { signIn, useSession } from "next-auth/react";
import { useLocale, useTranslations } from "next-intl";
import { Button, type ButtonProps } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

type Props = Pick<ButtonProps, "variant" | "size" | "className">;

export function LoginButton({ variant = "outline", size = "md", className }: Props) {
  const t = useTranslations("auth");
  const locale = useLocale();
  const { data: session, status } = useSession();

  if (status === "authenticated") {
    return (
      <Button asChild variant={variant} size={size} className={className}>
        <Link href="/profile">
          <User aria-hidden />
          <span className="max-w-32 truncate">{session?.user?.name ?? t("profile")}</span>
        </Link>
      </Button>
    );
  }

  return (
    <Button
      variant={variant}
      size={size}
      className={className}
      // ui_locales makes Keycloak open in the language the user is already reading
      onClick={() => signIn("keycloak", { callbackUrl: window.location.href }, { ui_locales: locale })}
    >
      <User aria-hidden />
      <span className="tablet:hidden">{t("login")}</span>
      <span className="hidden tablet:inline">{t("loginRegister")}</span>
    </Button>
  );
}
