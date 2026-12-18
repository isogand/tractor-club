"use client";

import { BellRing, Download, Share } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { toast } from "sonner";
import { asset } from "@/src/lib/asset";
import { cn } from "@/src/lib/utils";

interface InstallEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const noSubscribe = () => () => {};
const supportsPush = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
const isIos = () => /iphone|ipad|ipod/i.test(navigator.userAgent);
const isStandalone = () =>
  window.matchMedia("(display-mode: standalone)").matches || (navigator as unknown as { standalone?: boolean }).standalone === true;

function keyToBytes(base64: string) {
  const padded = (base64 + "=".repeat((4 - (base64.length % 4)) % 4)).replace(/-/g, "+").replace(/_/g, "/");
  return Uint8Array.from(atob(padded), (c) => c.charCodeAt(0));
}

/**
 * Two things for the account's notification settings:
 *  - "Install the app" (Add to home screen),
 *  - "Notifications on this device" (browser push): the same messages as the inbox, delivered to the phone.
 */
export function PushSettings() {
  const t = useTranslations("push");
  const locale = useLocale();
  // all browser-only checks start as "no" on the server and during hydration, then become real
  const canPush = useSyncExternalStore(noSubscribe, supportsPush, () => false);
  const ios = useSyncExternalStore(noSubscribe, isIos, () => false);
  const standalone = useSyncExternalStore(noSubscribe, isStandalone, () => false);

  const [install, setInstall] = useState<InstallEvent | null>(null);
  const [enabled, setEnabled] = useState(false);
  const [busy, setBusy] = useState(false);
  const [available, setAvailable] = useState<boolean | null>(null); // is push set up on the server?
  const [denied, setDenied] = useState(false);

  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setInstall(e as InstallEvent);
    };
    const onInstalled = () => setInstall(null);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const refresh = useCallback(async () => {
    if (!supportsPush()) return;
    setDenied(Notification.permission === "denied");
    try {
      const { key } = (await (await fetch(asset("/api/push/key"))).json()) as { key: string | null };
      setAvailable(Boolean(key));
      const reg = await navigator.serviceWorker.getRegistration(asset("/"));
      const sub = await reg?.pushManager.getSubscription();
      if (!sub) return setEnabled(false);
      const { subscribed } = (await (await fetch(asset(`/api/push/subscribe?endpoint=${encodeURIComponent(sub.endpoint)}`))).json()) as { subscribed: boolean };
      setEnabled(subscribed);
    } catch {
      setAvailable(false);
    }
  }, []);

  useEffect(() => {
    if (!canPush) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void refresh();
  }, [canPush, refresh]);

  async function turnOn() {
    const permission = await Notification.requestPermission(); // must run straight from the click
    if (permission !== "granted") return setDenied(permission === "denied");
    const { key } = (await (await fetch(asset("/api/push/key"))).json()) as { key: string | null };
    if (!key) throw new Error("push_disabled");
    const reg = await navigator.serviceWorker.ready;
    const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyToBytes(key) }));
    const res = await fetch(asset("/api/push/subscribe"), {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ subscription: sub.toJSON(), locale }),
    });
    if (!res.ok) throw new Error("subscribe_failed");
    setEnabled(true);
    toast.success(t("on"));
  }

  async function turnOff() {
    const reg = await navigator.serviceWorker.getRegistration(asset("/"));
    const sub = await reg?.pushManager.getSubscription();
    if (sub) {
      await fetch(asset("/api/push/subscribe"), {
        method: "DELETE",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ endpoint: sub.endpoint }),
      });
      await sub.unsubscribe();
    }
    setEnabled(false);
    toast.success(t("off"));
  }

  async function toggle() {
    if (busy) return;
    setBusy(true);
    try {
      await (enabled ? turnOff() : turnOn());
    } catch {
      toast.error(t("failed"));
    } finally {
      setBusy(false);
    }
  }

  async function installApp() {
    if (!install) return;
    await install.prompt();
    await install.userChoice;
    setInstall(null);
  }

  const showInstall = !standalone && (install !== null || ios);
  if (!canPush && !showInstall) return null;

  return (
    <div className="mt-6 space-y-3 border-t border-border pt-6">
      {canPush && available !== false && (
        <div className="flex items-center gap-4 rounded-xl border border-border p-4">
          <BellRing className="size-10 shrink-0" strokeWidth={1.5} aria-hidden />
          <div className="min-w-0 flex-1">
            <p className="font-bold">{t("title")}</p>
            <p className="text-sm text-muted-foreground">{denied ? t("denied") : t("desc")}</p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={enabled}
            aria-label={t("title")}
            disabled={busy || denied}
            onClick={toggle}
            className={cn(
              "relative h-8 w-14 shrink-0 rounded-full transition-colors disabled:opacity-50",
              enabled ? "bg-brand" : "bg-neutral-300 dark:bg-neutral-600",
            )}
          >
            <span className={cn("absolute top-1 size-6 rounded-full bg-white shadow transition-all", enabled ? "right-1" : "left-1")} />
          </button>
        </div>
      )}

      {showInstall && (
        <div className="flex items-center gap-4 rounded-xl border border-border p-4">
          <Download className="size-10 shrink-0" strokeWidth={1.5} aria-hidden />
          <div className="min-w-0 flex-1">
            <p className="font-bold">{t("installTitle")}</p>
            <p className="text-sm text-muted-foreground">
              {install ? t("installDesc") : (
                <span className="inline-flex flex-wrap items-center gap-1">
                  {t("iosHint")} <Share className="inline size-4" aria-hidden />
                </span>
              )}
            </p>
          </div>
          {install && (
            <button type="button" onClick={installApp} className="h-10 shrink-0 rounded-lg bg-brand px-4 text-sm font-bold text-brand-foreground hover:bg-brand/90">
              {t("install")}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
