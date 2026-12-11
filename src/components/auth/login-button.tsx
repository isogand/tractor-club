"use client";

import { LogOut, User } from "lucide-react";
import { useTranslations } from "next-intl";

import { authClient } from "@/src/lib/auth-client";
import { Button, type ButtonProps } from "@/src/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/src/components/ui/dropdown-menu";
import { Link } from "@/src/i18n/navigation";

type Props = Pick<ButtonProps, "variant" | "size" | "className">;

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
      <DropdownMenu>
        <DropdownMenuTrigger
          className="grid size-11 place-items-center rounded-full outline-none transition-colors hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-white"
          aria-label={t("profileLink")}
        >
          <span className="grid size-10 place-items-center rounded-full border-2 border-white/80 bg-white/15 text-base font-bold text-white">
            {initials}
          </span>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end" side="bottom">
          <DropdownMenuItem>
            <Link href="/profile" className="flex w-full items-center gap-2">
              <User className="size-4" />
              <span>{t("profile")}</span>
            </Link>
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          <DropdownMenuItem
            variant="destructive"
            onClick={async () => {
              await authClient.signOut();
            }}
          >
            <LogOut className="size-4" />
            <span>{t("logout")}</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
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
