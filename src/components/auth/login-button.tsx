"use client";

import { User } from "lucide-react";
import { signIn } from "next-auth/react";
import { useLocale, useTranslations } from "next-intl";
import { Button, type ButtonProps } from "@/src/components/ui/button";

type Props = Pick<ButtonProps, "variant" | "size" | "className">;

export function LoginButton({
  variant = "outline",
  size = "md",
  className,
}: Props) {
  const t = useTranslations("auth");
  const locale = useLocale();

  return (
    <Button
      variant={variant}
      size={size}
      className={className}
      onClick={() =>
        signIn(
          "keycloak",
          { callbackUrl: window.location.href },
          { ui_locales: locale },
        )
      }
    >
      <User aria-hidden />
      <span className="tablet:hidden">{t("login")}</span>
      <span className="hidden tablet:inline">{t("loginRegister")}</span>
    </Button>
  );
}
