"use client";

import { Bell, Headset, LogOut, MapPin, Package, User, UserCog } from "lucide-react";
import { useTranslations } from "next-intl";

import { useAuthUser } from "@/src/components/auth/auth-provider";
import { useSignOut } from "@/src/components/auth/use-sign-out";
import { Button, type ButtonProps } from "@/src/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/src/components/ui/dropdown-menu";
import { Link } from "@/src/i18n/navigation";

type Props = Pick<ButtonProps, "variant" | "size" | "className">;

export function LoginButton({ variant = "outline", size = "md", className }: Props) {
  const t = useTranslations("auth");
  const tn = useTranslations("account.nav");
  const user = useAuthUser();
  const { signOut } = useSignOut("/");

  if (user?.profileCompletedAt) {
    const initials = [...(user.firstName ?? "")][0] ?? "";
    const fullName = [user.firstName, user.lastName].filter(Boolean).join(" ");

    const links = [
      { href: "/profile", label: t("profile"), icon: User },
      { href: "/profile/orders", label: tn("orders"), icon: Package },
      { href: "/profile/addresses", label: tn("addresses"), icon: MapPin },
      { href: "/profile/notifications", label: tn("notifications"), icon: Bell },
      { href: "/profile/support", label: tn("support"), icon: Headset },
      { href: "/profile/account", label: tn("account"), icon: UserCog },
    ] as const;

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

        <DropdownMenuContent align="end" side="bottom" className="w-60">
          {fullName && (
            <DropdownMenuGroup>
              <DropdownMenuLabel className="truncate text-sm font-bold text-foreground">{fullName}</DropdownMenuLabel>
            </DropdownMenuGroup>
          )}
          {links.map(({ href, label, icon: Icon }) => (
            <DropdownMenuItem key={href}>
              <Link href={href} className="flex w-full items-center gap-2">
                <Icon className="size-4" />
                <span>{label}</span>
              </Link>
            </DropdownMenuItem>
          ))}

          <DropdownMenuSeparator />

          <DropdownMenuItem variant="destructive" onClick={() => void signOut()}>
            <LogOut className="size-4" />
            <span>{t("logout")}</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  return (
    <Button asChild variant={variant} size={size} className={className}>
      <Link href={user ? "/complete-profile" : "/login"}>
        <User aria-hidden />
        <span className="tablet:hidden">{t("login")}</span>
        <span className="hidden tablet:inline">{t("loginRegister")}</span>
      </Link>
    </Button>
  );
}