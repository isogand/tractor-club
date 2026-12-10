"use client";

import { User } from "lucide-react";
import { useTranslations } from "next-intl";
import { authClient } from "@/src/lib/auth-client";
import { Button, type ButtonProps } from "@/src/components/ui/button";
import { Link } from "@/src/i18n/navigation";

type Props = Pick<ButtonProps, "variant" | "size" | "className">;

/**
 * Guests: "login | register". Signed in: the avatar, linking to the profile (log-out lives there).
 * An account that has not finished its profile still counts as a guest.
 */
export function LoginButton({
  variant = "outline",
  size = "md",
  className,
}: Props) {
  const t = useTranslations("auth");
  const { data: session, isPending } = authClient.useSession();

  if (isPending) {
    return (
      <Button
        variant={variant}
        size={size}
        className={className}
        disabled
        aria-label="Loading session"
      >
        <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
      </Button>
    );
  }

  const user = session?.user;
  if (user?.profileCompletedAt) {
    const initials = [...(user.firstName ?? "")][0] ?? "";
    return (
      <Link
        href="/profile"
        aria-label={t("profileLink")}
        className="grid size-11 place-items-center rounded-full"
      >
        <span className="grid size-10 place-items-center rounded-full border-2 border-white/80 bg-white/15 text-base font-bold text-white">
          {initials}
        </span>
      </Link>
    );
  }

  return (
    <Button asChild variant={variant} size={size} className={className}>
      <Link href="/login">
        <User aria-hidden />
        <span className="tablet:hidden">{t("login")}</span>
        <span className="hidden tablet:inline">{t("loginRegister")}</span>
      </Link>
    </Button>
  );
}
