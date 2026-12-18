import type { MetadataRoute } from "next";
import { asset } from "@/src/lib/asset";

/** Makes the site installable ("Add to home screen"). Served as /manifest.webmanifest. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "باشگاه تراکتور",
    short_name: "تراکتور",
    description: "سایت رسمی باشگاه تراکتور · Tractor FC official site",
    lang: "fa",
    dir: "rtl",
    start_url: asset("/fa"),
    scope: asset("/"),
    id: asset("/"),
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#ca0000",
    icons: [
      { src: asset("/icons/icon-192.png"), sizes: "192x192", type: "image/png" },
      { src: asset("/icons/icon-512.png"), sizes: "512x512", type: "image/png" },
      { src: asset("/icons/maskable-512.png"), sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
