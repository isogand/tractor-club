import { redirect } from "next/navigation";
import { routing } from "@/src/i18n/routing";

/**
 * "/" -> "/fa". The proxy (src/proxy.ts) already does this, but this page keeps the bare address
 * working even when the proxy does not run (static hosting, a different Next.js version, a typo in the matcher).
 */
export default function RootPage() {
  redirect(`/${routing.defaultLocale}`);
}
