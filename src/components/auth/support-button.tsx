"use client";

import { Headset } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { SupportChat } from "./support-chat";

declare global {
  interface Window {
    Goftino?: { open?: () => void };
  }
}

/** Your Goftino widget id (optional): NEXT_PUBLIC_GOFTINO_ID=... in .env.local */
const GOFTINO_ID = process.env.NEXT_PUBLIC_GOFTINO_ID;

let loading: Promise<void> | null = null;

/** Injects the Goftino widget script once. Check the URL against the snippet in your Goftino panel. */
function loadGoftino(id: string) {
  loading ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.goftino.com/widget/${id}`;
    script.onload = () => resolve();
    script.onerror = () => {
      loading = null;
      reject(new Error("Goftino failed to load"));
    };
    document.head.appendChild(script);
  });
  return loading;
}

/** Waits until the widget has registered window.Goftino */
function whenReady(timeout = 5000) {
  return new Promise<boolean>((resolve) => {
    const start = Date.now();
    const tick = () => {
      if (window.Goftino?.open) return resolve(true);
      if (Date.now() - start > timeout) return resolve(false);
      setTimeout(tick, 100);
    };
    tick();
  });
}

/**
 * Opens Goftino when it is available (or when NEXT_PUBLIC_GOFTINO_ID is set),
 * otherwise our own chat panel (UI only, see support-chat.tsx).
 */
export function SupportButton() {
  const t = useTranslations("auth");
  const [chatOpen, setChatOpen] = useState(false);

  async function open() {
    if (window.Goftino?.open) return window.Goftino.open();
    if (GOFTINO_ID) {
      try {
        await loadGoftino(GOFTINO_ID);
        if (await whenReady()) {
          window.Goftino?.open?.();
          return;
        }
      } catch {
        // fall through to our own panel
      }
    }
    setChatOpen(true);
  }

  return (
    <>
      <button
        type="button"
        onClick={open}
        aria-haspopup="dialog"
        aria-expanded={chatOpen}
        className="inline-flex items-center gap-2 text-sm font-semibold text-brand hover:underline"
      >
        <Headset className="size-5" aria-hidden />
        {t("support")}
      </button>

      <SupportChat open={chatOpen} onClose={() => setChatOpen(false)} />
    </>
  );
}