import type { ReactNode } from "react";
import { AuthLocaleSwitcher } from "./auth-locale-switcher";
import { Logo } from "@/src/components/layout/logo";
import { ImageWithFallback } from "@/src/components/shared/image-with-fallback";
import { asset } from "@/src/lib/asset";
import { SupportButton } from "./support-button";
import { mockPhoto } from "@/src/mocks/assets";

interface AuthShellProps {
  /** Lines of the slogan over the photo */
  slogan: string[];
  /** Last line of the slogan, in the accent color */
  highlight?: string;
  image?: string;
  children: ReactNode;
}

/**
 * Full-screen split layout of the login pages: photo with a slogan on one side (hidden on mobile),
 * support + language, then the form on the other.
 * It sits above the site header/footer (fixed overlay) and is always light, like the Keycloak page.
 */
export function AuthShell({
  slogan,
  highlight,
  image = mockPhoto,
  children,
}: AuthShellProps) {
  return (
    <div className="fixed inset-0 z-100 overflow-y-auto bg-white text-black">
      <div className="flex min-h-full flex-row items-start justify-center rtl:flex-row-reverse">
        {/* Photo */}
        <div className="sticky top-0 hidden h-dvh w-1/2 min-w-0 overflow-hidden bg-[#1a0000] md:block">
          <ImageWithFallback
            src={image}
            alt=""
            fill
            priority
            sizes="50vw"
            className="object-cover object-bottom shadow-blue-300"
          />
          <div aria-hidden className="absolute inset-0 bg-black/60" />
          <p className="absolute inset-x-6 top-[11%] text-center text-2xl font-extrabold leading-[1.9] text-white drop-shadow-lg lg:text-[28px]">
            {slogan.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
            {highlight && (
              <span className="block text-accent">{highlight}</span>
            )}
          </p>
        </div>

        {/* Form */}
        <div className="flex min-h-dvh w-full min-w-0 shrink-0 justify-center px-4 md:w-1/2 md:px-8">
          <div className="flex w-full max-w-106 flex-col">
            <header className="flex items-center justify-between pt-12">
              <SupportButton />
              <AuthLocaleSwitcher />
            </header>

            <main className="flex flex-1 flex-col justify-center pb-24 pt-8">
              {children}
            </main>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Logo + title + subtitle at the top of every step. */
export function AuthHeading({
  title,
  subtitle,
}: {
  title: string;
  subtitle: ReactNode;
}) {
  return (
    <div className="text-center">
      <Logo className="mx-auto size-18" />
      <h1 className="mt-3 text-[22px] font-extrabold">{title}</h1>
      <p className="mt-2 text-sm text-neutral-800">{subtitle}</p>
    </div>
  );
}
