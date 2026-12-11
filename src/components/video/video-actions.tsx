"use client";

import { AlertTriangle, Download, Link2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { FaTelegram, FaXTwitter } from "react-icons/fa6";
import { toast } from "sonner";
import { SupportChat } from "@/src/components/auth/support-chat";

const round =
  "grid size-10 place-items-center rounded-full border border-border transition-colors hover:bg-foreground/10";
const pill =
  "inline-flex h-10 items-center gap-2 rounded-md bg-muted px-4 text-sm transition-colors hover:bg-muted/70";

/** Share (X, Telegram, copy link), download and "report a problem" under the player. */
export function VideoActions({ title, src }: { title: string; src?: string }) {
  const t = useTranslations("video.actions");
  const [href, setHref] = useState("");
  const [chatOpen, setChatOpen] = useState(false);

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setHref(window.location.href), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success(t("copied"));
    } catch {
      toast.error(t("copyFailed"));
    }
  }

  const url = encodeURIComponent(href);
  const text = encodeURIComponent(title);

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={copy}
          aria-label={t("copyLink")}
          className={round}
        >
          <Link2 className="size-5" aria-hidden />
        </button>
        <a
          href={`https://t.me/share/url?url=${url}&text=${text}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={t("shareTelegram")}
          className={round}
        >
          <FaTelegram className="size-5" aria-hidden />
        </a>
        <a
          href={`https://x.com/intent/post?url=${url}&text=${text}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={t("shareX")}
          className={round}
        >
          <FaXTwitter className="size-5" aria-hidden />
        </a>

        <span aria-hidden className="mx-1 h-8 w-px bg-border" />

        {src && (
          <a href={src} download className={pill}>
            <Download className="size-4" aria-hidden />
            {t("download")}
          </a>
        )}
        <button
          type="button"
          onClick={() => setChatOpen(true)}
          className={pill}
        >
          <AlertTriangle className="size-4" aria-hidden />
          {t("report")}
        </button>
      </div>

      <SupportChat open={chatOpen} onClose={() => setChatOpen(false)} />
    </>
  );
}
