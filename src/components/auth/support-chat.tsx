"use client";

import { Mic, Paperclip, SendHorizontal, Smile, User, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState, type FormEvent } from "react";

interface Message {
  id: number;
  from: "user" | "support";
  text: string;
  at: number;
}

// faint shapes behind the messages, like the chat widget of the live site
const patternSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" fill="none" stroke="#d4d4d4" stroke-width="1.5">
<circle cx="40" cy="40" r="7"/><rect x="130" y="30" width="12" height="12" transform="rotate(20 136 36)"/>
<path d="M150 120l12 18h-24z"/><path d="M60 150l16-10"/><circle cx="100" cy="95" r="3"/>
<rect x="20" y="115" width="10" height="10" transform="rotate(45 25 120)"/><path d="M170 60l10 4"/></svg>`;
const pattern = `url("data:image/svg+xml,${encodeURIComponent(patternSvg)}")`;

/**
 * UI-only support chat (no backend yet): messages stay in the browser and a canned reply comes back.
 * Replace `send()` with your real chat service. Stays mounted so the conversation survives closing.
 */
export function SupportChat({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const t = useTranslations("auth");
  const locale = useLocale();
  const [messages, setMessages] = useState<Message[]>(() => [
    { id: 0, from: "support", text: t("chatGreeting"), at: Date.now() },
  ]);
  const [text, setText] = useState("");
  const nextId = useRef(1);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach(clearTimeout);
  }, []);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [messages, open]);

  function push(from: Message["from"], body: string) {
    setMessages((list) => [
      ...list,
      { id: nextId.current++, from, text: body, at: Date.now() },
    ]);
  }

  function send(event: FormEvent) {
    event.preventDefault();
    const body = text.trim();
    if (!body) return;
    push("user", body);
    setText("");
    timers.current.push(setTimeout(() => push("support", t("chatReply")), 900));
  }

  const time = (at: number) =>
    new Date(at).toLocaleTimeString(locale === "fa" ? "fa-IR" : "en-GB", {
      hour: "2-digit",
      minute: "2-digit",
    });

  if (!open) return null;

  return (
    <section
      role="dialog"
      aria-label={t("chatTitle")}
      className="fixed inset-0 z-[110] flex flex-col overflow-hidden bg-white text-black shadow-2xl md:inset-auto md:bottom-6 md:right-6 md:h-[min(41rem,calc(100dvh-3rem))] md:w-[23.75rem] md:rounded-xl"
    >
      <header className="flex items-center gap-3 bg-brand px-4 py-3 text-white">
        <div aria-hidden className="flex -space-x-3 rtl:space-x-reverse">
          {[0, 1, 2].map((index) => (
            <span
              key={index}
              className="grid size-10 place-items-center rounded-full border-2 border-brand bg-neutral-200 text-neutral-500"
            >
              <User className="size-5" />
            </span>
          ))}
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-[15px] font-bold">{t("chatTitle")}</p>
          <p className="truncate text-xs text-white/80">{t("chatSubtitle")}</p>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label={t("chatClose")}
          className="grid size-8 shrink-0 place-items-center rounded-full hover:bg-white/10"
        >
          <X className="size-5" aria-hidden />
        </button>
      </header>

      <div
        ref={listRef}
        className="flex flex-1 flex-col gap-3 overflow-y-auto bg-neutral-100 p-4"
        style={{ backgroundImage: pattern }}
      >
        <p className="mx-auto rounded-full bg-white/80 px-3 py-1 text-center text-[11px] text-neutral-500">
          {t("chatDemoNote")}
        </p>

        {messages.map((message) => {
          const mine = message.from === "user";
          return (
            <div
              key={message.id}
              className={
                mine
                  ? "max-w-[80%] self-start rounded-2xl rounded-ss-sm bg-brand px-3 py-2 text-white"
                  : "max-w-[80%] self-end rounded-2xl rounded-se-sm bg-white px-3 py-2 shadow-sm"
              }
            >
              <p className="text-sm leading-6" dir="auto">
                {message.text}
              </p>
              <p className="mt-0.5 text-[10px] tabular-nums opacity-60">
                {time(message.at)}
              </p>
            </div>
          );
        })}
      </div>

      <form
        onSubmit={send}
        className="flex items-center gap-3 border-t border-neutral-200 bg-white px-4 py-3"
      >
        {text.trim() ? (
          <button
            type="submit"
            aria-label={t("chatSend")}
            className="grid size-9 shrink-0 place-items-center rounded-full bg-brand text-white hover:bg-brand/90"
          >
            <SendHorizontal className="size-4 rtl:-scale-x-100" aria-hidden />
          </button>
        ) : (
          <button
            type="button"
            disabled
            aria-label={t("chatVoice")}
            className="grid size-9 shrink-0 place-items-center rounded-full text-neutral-400"
          >
            <Mic className="size-5" aria-hidden />
          </button>
        )}

        <input
          ref={inputRef}
          type="text"
          dir="auto"
          value={text}
          onChange={(event) => setText(event.target.value)}
          aria-label={t("chatPlaceholder")}
          placeholder={t("chatPlaceholder")}
          className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-neutral-400"
        />

        <button
          type="button"
          onClick={() => {
            setText((value) => `${value}🙂`);
            inputRef.current?.focus();
          }}
          aria-label={t("chatEmoji")}
          className="grid size-8 shrink-0 place-items-center rounded-full text-neutral-500 hover:bg-neutral-100"
        >
          <Smile className="size-5" aria-hidden />
        </button>

        <button
          type="button"
          disabled
          aria-label={t("chatAttach")}
          className="grid size-8 shrink-0 place-items-center rounded-full text-neutral-400"
        >
          <Paperclip className="size-5" aria-hidden />
        </button>
      </form>
    </section>
  );
}
