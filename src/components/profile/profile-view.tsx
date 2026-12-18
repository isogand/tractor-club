"use client";

import {
  Bell,
  BadgeCheck,
  CalendarDays,
  Check,
  CircleUser,
  Copy,
  CreditCard,
  Gift,
  Headset,
  Images,
  LogOut,
  MonitorPlay,
  Newspaper,
  Radio,
  ShieldCheck,
  Tv,
  UserPlus,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import QRCode from "qrcode";
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { toast } from "sonner";
import { siteConfig } from "@/config/site";
import { SupportChat } from "@/src/components/auth/support-chat";
import { Button } from "@/src/components/ui/button";
import { TitleMarker } from "@/src/components/ui/section-title";
import { useRouter, Link } from "@/src/i18n/navigation";
import { asset } from "@/src/lib/asset";
import { useSignOut } from "@/src/components/auth/use-sign-out";
import { PushSettings } from "@/src/components/pwa/push-settings";
import { formatDate, formatNumber } from "@/src/lib/format";
import type { Notifications } from "@/src/lib/profile/validate";
import { cn } from "@/src/lib/utils";
import { FanCard } from "./fan-card";
import { downloadFanCard } from "./fan-card-image";
import { Package } from "lucide-react"; // کنار بقیه‌ی آیکون‌هایی که از lucide-react می‌گیری
import { OrderCard } from "@/src/components/shop/order-card";
import type { Order } from "@/src/types";
import { FanLevelCard, type RecentPoint } from "@/src/components/fan/fan-level-card";
import type { LevelInfo } from "@/src/lib/fan/levels";

function Card({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "rounded-xl border border-border bg-card p-6 text-card-foreground tablet:px-14 tablet:py-12",
        className,
      )}
    >
      {children}
    </section>
  );
}

function Heading({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <h2 className="flex items-center gap-2 text-2xl font-black">
      {icon}
      {children}
    </h2>
  );
}

/** Copies a text and flips the icon to a check for a moment. */
function useCopy() {
  const t = useTranslations("profile");
  const [copied, setCopied] = useState<string | null>(null);

  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(text);
      toast.success(t("copied"));
      setTimeout(() => setCopied(null), 1500);
    } catch {
      toast.error(t("copyFailed"));
    }
  }

  return { copied, copy };
}

function CopyField({ value, label }: { value: string; label?: string }) {
  const t = useTranslations("profile");
  const { copied, copy } = useCopy();

  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-border px-4 py-3">
      <div className="min-w-0">
        {label && <p className="mb-1 text-sm text-muted-foreground">{label}</p>}
        <p dir="ltr" className="truncate text-start font-medium">
          {value}
        </p>
      </div>

      <button
        type="button"
        onClick={() => copy(value)}
        aria-label={t("copy")}
        className="grid size-9 shrink-0 place-items-center rounded-md text-brand-text hover:bg-foreground/5"
      >
        {copied === value ? (
          <Check className="size-5" />
        ) : (
          <Copy className="size-5" />
        )}
      </button>
    </div>
  );
}

function Switch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative h-8 w-14 shrink-0 rounded-full transition-colors",
        checked ? "bg-brand" : "bg-neutral-300 dark:bg-neutral-600",
      )}
    >
      <span
        className={cn(
          "absolute top-1 size-6 rounded-full bg-white shadow transition-all",
          checked ? "right-1" : "left-1",
        )}
      />
    </button>
  );
}

/** Enter the code shown on the smart TV to link it to this account. */
function TvLinkDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const t = useTranslations("profile");
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (loading || code.length < 6) return;

    setLoading(true);
    setError(false);

    try {
      const response = await fetch(asset("/api/profile/tv-link"), {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ code }),
      });

      if (!response.ok) {
        setError(true);
        return;
      }

      toast.success(t("tvDone"));
      setCode("");
      onClose();
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="tv-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-xl bg-card p-0 text-card-foreground backdrop:bg-black/60"
    >
      <form onSubmit={submit} className="p-6">
        <div className="flex items-start justify-between gap-4">
          <h2 id="tv-title" className="text-xl font-black">
            {t("tvDialogTitle")}
          </h2>

          <button
            type="button"
            onClick={onClose}
            aria-label={t("close")}
            className="grid size-8 place-items-center rounded-full hover:bg-foreground/10"
          >
            <X className="size-4" aria-hidden />
          </button>
        </div>

        <label
          htmlFor="tv-code"
          className="mt-5 block text-sm text-muted-foreground"
        >
          {t("tvCodeLabel")}
        </label>

        <input
          id="tv-code"
          value={code}
          onChange={(event) =>
            setCode(
              event.target.value
                .toUpperCase()
                .replace(/[^A-Z0-9]/g, "")
                .slice(0, 8),
            )
          }
          dir="ltr"
          autoComplete="off"
          className="mt-2 h-12 w-full rounded-md border border-border bg-background px-4 text-center text-xl font-bold tracking-[0.3em] outline-none focus:border-brand"
        />

        {error && (
          <p role="alert" className="mt-2 text-xs text-brand-text">
            {t("tvInvalid")}
          </p>
        )}

        <Button
          type="submit"
          size="lg"
          loading={loading}
          disabled={code.length < 6}
          className="mt-5 w-full"
        >
          {t("tvConnect")}
        </Button>
      </form>
    </dialog>
  );
}

interface ProfileViewProps {
  firstName: string;
  lastName: string;
  fanNumber: string;
  /** ISO date of the end of the registration */
  joinedAt: string;
  /** Successful invites */
  invited: number;
  notifications: Notifications;
  orders: Order[];
  ordersTotal: number;
  /** fan level and the latest points; left out = the card is not shown */
  fan?: { info: LevelInfo; recent: RecentPoint[] };
}

const notificationItems: {
  key: keyof Notifications;
  icon: LucideIcon;
}[] = [
  { key: "news", icon: Newspaper },
  { key: "video", icon: MonitorPlay },
  { key: "gallery", icon: Images },
  { key: "live", icon: Radio },
];

export function ProfileView({
  firstName,
  lastName,
  fanNumber,
  joinedAt,
  invited,
  notifications,
  orders,
  ordersTotal,
  fan,
}: ProfileViewProps) {
  const t = useTranslations("profile");
  const tf = useTranslations("fan");
  const ts = useTranslations("shop");
  const locale = useLocale();
  const router = useRouter();
  const { copied, copy } = useCopy();

  const name = `${firstName} ${lastName}`.trim();

  const joinDate = formatDate(joinedAt, locale);
  const issueDate = formatDate(joinedAt, locale, {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });

  // Links need the site address, which only the browser knows.
  const [origin, setOrigin] = useState<unknown>("");

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOrigin(window.location.origin);
  }, []);

  const publicLink = `${origin}/${locale}/user-referral/${fanNumber}`;
  const inviteLink = `${origin}/${locale}/login?ref_code=${fanNumber}`;

  const [qr, setQr] = useState<string>();

  useEffect(() => {
    if (!origin) return;

    let cancelled = false;

    QRCode.toDataURL(publicLink, { margin: 1, width: 320 }).then(
      (dataUrl) => {
        if (!cancelled) setQr(dataUrl);
      },
      () => {},
    );

    return () => {
      cancelled = true;
    };
  }, [origin, publicLink]);

  const [saved, setSaved] = useState(notifications);
  const [prefs, setPrefs] = useState(notifications);
  const [saving, setSaving] = useState(false);
  const dirty = JSON.stringify(prefs) !== JSON.stringify(saved);

  const [downloading, setDownloading] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const { signOut: doSignOut } = useSignOut("/");

  const [chatOpen, setChatOpen] = useState(false);
  const [tvOpen, setTvOpen] = useState(false);

  async function saveNotifications() {
    if (saving || !dirty) return;

    setSaving(true);

    try {
      const response = await fetch(asset("/api/profile/notifications"), {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(prefs),
      });

      if (!response.ok) throw new Error("request failed");

      setSaved(prefs);
      toast.success(t("saved"));
    } catch {
      toast.error(t("saveFailed"));
    } finally {
      setSaving(false);
    }
  }

  async function signOut() {
    if (signingOut) return;
    setSigningOut(true);
    const ok = await doSignOut();
    if (!ok) {
      toast.error(t("saveFailed"));
      setSigningOut(false);
    }
  }

  async function download() {
    if (!qr || downloading) return;

    setDownloading(true);

    try {
      await downloadFanCard({
        name,
        fanNumber,
        issuedAt: issueDate,
        qrDataUrl: qr,
        logoUrl: siteConfig.logo,
        rtl: locale === "fa",
        labels: {
          title: t("card.title"),
          club: t("card.club"),
          fanNumber: t("card.fanNumber"),
          issuedAt: t("card.issuedAt"),
        },
        level: fan ? { label: tf("levelBadge"), value: tf(`level.${fan.info.level}`) } : undefined,
        fileName: `tractor-fan-card-${fanNumber}.png`,
      });
    } catch {
      toast.error(t("saveFailed"));
    } finally {
      setDownloading(false);
    }
  }

  const count = (value: number) =>
    value > 0 ? formatNumber(value, locale) : "-";

  return (
    <div className="page-container py-10 ">
      <div className="mx-auto max-w-5xl space-y-5 pt-6">
        {/* Card + welcome */}
        <Card>
          <div className="grid items-center gap-6 desktop:grid-cols-[1fr_1.3fr]">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500 bg-emerald-50 px-3 py-1 text-sm font-medium text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
                <ShieldCheck className="size-4" aria-hidden />
                {t("badge")}
              </span>

              <h1 className="mt-4 text-4xl font-black" dir="auto">
                {name}
              </h1>

              <p className="mt-3 flex items-center gap-2 text-sm">
                <span className="text-muted-foreground">
                  {t("fanNumber")} :
                </span>

                <span dir="ltr" className="font-bold text-brand-text">
                  {fanNumber}
                </span>

                <button
                  type="button"
                  onClick={() => copy(fanNumber)}
                  aria-label={t("copy")}
                  className="text-brand-text"
                >
                  {copied === fanNumber ? (
                    <Check className="size-4" />
                  ) : (
                    <Copy className="size-4" />
                  )}
                </button>
              </p>

              <p className="mt-4 leading-8">{t("welcome")}</p>

              <p className="mt-3 text-sm">
                {t("memberSince")} :{" "}
                <span className="font-bold">{joinDate}</span>
              </p>

              <Button
                size="lg"
                onClick={download}
                loading={downloading}
                disabled={!qr}
                className="mt-6 w-full rounded-md"
              >
                {t("download")}
              </Button>
            </div>

            <FanCard
              name={name}
              fanNumber={fanNumber}
              issuedAt={issueDate}
              qr={qr}
              level={fan?.info.level}
            />
          </div>
        </Card>

        {fan && <FanLevelCard info={fan.info} recent={fan.recent} />}

        {/* Summary */}
        <Card className="p-0 tablet:p-0">
          <dl className="grid divide-border tablet:grid-cols-3 tablet:divide-x tablet:divide-x-reverse max-tablet:divide-y">
            {[
              {
                icon: CalendarDays,
                label: t("joinDate"),
                value: joinDate,
              },
              {
                icon: BadgeCheck,
                label: t("status"),
                value: t("statusActive"),
              },
              {
                icon: CreditCard,
                label: t("cardType"),
                value: t("cardTypeValue"),
              },
            ].map(({ icon: Icon, label, value }) => (
              <div
                key={label}
                className="flex flex-col items-center gap-2 px-6 py-8 text-center"
              >
                <Icon className="size-9 text-brand-text" aria-hidden />
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="text-lg font-bold">{value}</dd>
              </div>
            ))}
          </dl>
        </Card>

        {/* Orders */}
        <Card>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Heading
              icon={<Package className="size-6 text-brand-text" aria-hidden />}
            >
              {ts("orders.title")}
            </Heading>
            <div className="flex flex-wrap gap-2">
              <Button
                asChild
                variant="outline"
                className="h-10 rounded-lg px-5"
              >
                <Link href="/profile/addresses">{ts("addresses.title")}</Link>
              </Button>
              {ordersTotal > orders.length && (
                <Button
                  asChild
                  variant="outline"
                  className="h-10 rounded-lg px-5"
                >
                  <Link href="/profile/orders">{ts("orders.viewAll")}</Link>
                </Button>
              )}
            </div>
          </div>

          {orders.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-border p-8 text-center">
              <p className="text-muted-foreground">{ts("orders.empty")}</p>
              <Button asChild className="mt-5">
                <Link href="/shop">{ts("orders.emptyCta")}</Link>
              </Button>
            </div>
          ) : (
            <ul className="mt-6 space-y-3">
              {orders.map((order) => (
                <li key={order.number}>
                  <OrderCard order={order} />
                </li>
              ))}
            </ul>
          )}
        </Card>

        {/* Public profile */}
        <Card>
          <Heading
            icon={<CircleUser className="size-6 text-brand-text" aria-hidden />}
          >
            {t("publicTitle")}
          </Heading>

          <p className="mt-3 text-sm text-muted-foreground">
            {t("publicDesc")}
          </p>

          <div className="mt-6">
            <CopyField value={publicLink} />
          </div>
        </Card>

        {/* Invite friends */}
        <Card>
          <Heading icon={<TitleMarker />}>{t("inviteTitle")}</Heading>

          <p className="mt-3 text-sm text-muted-foreground">
            {t("inviteDesc")}
          </p>

          <div className="mt-6">
            <CopyField value={inviteLink} label={t("inviteLink")} />
          </div>

          <div className="mt-6 grid gap-4 border-t border-border pt-6 tablet:grid-cols-3">
            {[
              {
                icon: UserPlus,
                label: t("invitedOk"),
                value: count(invited),
              },
              {
                icon: Users,
                label: t("wasMember"),
                value: count(0),
              },
              {
                icon: Gift,
                label: t("lottery"),
                value: count(invited * 5),
              },
            ].map(({ icon: Icon, label, value }) => (
              <div
                key={label}
                className="flex items-center justify-between gap-3 rounded-xl border border-border p-4"
              >
                <Icon
                  className="size-10 text-brand-text"
                  strokeWidth={1.5}
                  aria-hidden
                />

                <div className="text-end">
                  <p className="text-sm text-muted-foreground">{label}</p>
                  <p className="text-2xl font-bold">{value}</p>
                </div>
              </div>
            ))}
          </div>

          <ul className="mt-4 space-y-3 rounded-xl border border-yellow-300 bg-yellow-50 p-4 text-sm text-neutral-900 dark:border-yellow-500/40 dark:bg-yellow-500/10 dark:text-neutral-100">
            {[t("rule1"), t("rule2")].map((rule) => (
              <li key={rule} className="flex items-center gap-2">
                <Gift className="size-4 shrink-0 text-yellow-600" aria-hidden />
                {rule}
              </li>
            ))}
          </ul>
        </Card>

        {/* Notifications */}
        <Card>
          <Heading
            icon={<Bell className="size-6 text-brand-text" aria-hidden />}
          >
            {t("notifTitle")}
          </Heading>

          <p className="mt-3 text-sm text-muted-foreground">{t("notifDesc")}</p>

          <div className="mt-6 grid gap-4 tablet:grid-cols-2">
            {notificationItems.map(({ key, icon: Icon }) => (
              <div
                key={key}
                className="flex items-center gap-4 rounded-xl border border-border p-4"
              >
                <Icon
                  className="size-10 shrink-0"
                  strokeWidth={1.5}
                  aria-hidden
                />

                <div className="min-w-0 flex-1">
                  <p className="font-bold">{t(`notif.${key}.title`)}</p>
                  <p className="text-sm text-muted-foreground">
                    {t(`notif.${key}.desc`)}
                  </p>
                </div>

                <Switch
                  checked={prefs[key]}
                  onChange={(value) =>
                    setPrefs((current) => ({
                      ...current,
                      [key]: value,
                    }))
                  }
                  label={t(`notif.${key}.title`)}
                />
              </div>
            ))}
          </div>

          <PushSettings />

          <div className="justify-end flex w-full">
            <Button
              size="md"
              onClick={saveNotifications}
              loading={saving}
              disabled={!dirty}
              className="mt-6 rounded-lg px-6 disabled:bg-neutral-400 disabled:opacity-100"
            >
              {t("saveNotif")}
            </Button>
          </div>
        </Card>

        {/* Support */}
        <Card>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <Heading
                icon={
                  <Headset className="size-6 text-brand-text" aria-hidden />
                }
              >
                {t("supportTitle")}
              </Heading>

              <p className="mt-3 text-sm">{t("supportDesc")}</p>
            </div>

            <Button
              variant="outline"
              onClick={() => setChatOpen(true)}
              className="h-10 rounded-lg border-brand px-5 text-brand-text"
            >
              <Headset aria-hidden />
              {t("support")}
            </Button>
          </div>
        </Card>

        {/* Smart TV */}
        <Card>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <Heading
                icon={<Tv className="size-6 text-brand-text" aria-hidden />}
              >
                {t("tvTitle")}
              </Heading>

              <p className="mt-3 text-sm">{t("tvDesc")}</p>
            </div>

            <Button
              variant="outline"
              onClick={() => setTvOpen(true)}
              className="h-10 rounded-lg border-brand px-5 text-brand-text"
            >
              {t("tvButton")}
            </Button>
          </div>
        </Card>

        {/* Log out */}
        <Card>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p>{t("logoutDesc")}</p>

            <Button
              variant="ghost"
              onClick={signOut}
              loading={signingOut}
              className="h-10 px-3 text-brand-text"
            >
              {t("logout")}
              <LogOut className="rtl:-scale-x-100" aria-hidden />
            </Button>
          </div>
        </Card>
      </div>

      <SupportChat open={chatOpen} onClose={() => setChatOpen(false)} />

      <TvLinkDialog open={tvOpen} onClose={() => setTvOpen(false)} />
    </div>
  );
}
