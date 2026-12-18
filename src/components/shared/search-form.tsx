"use client";

import { Mic, Search, TrendingUp } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent, type KeyboardEvent } from "react";
import { useRouter } from "@/src/i18n/navigation";
import { asset } from "@/src/lib/asset";
import { cn } from "@/src/lib/utils";

type Suggestion =
  | { kind: "term"; label: string }
  | { kind: "page"; label: string; group: string; href: string };

/** Just the part of the (still prefixed in some browsers) Web Speech API that we use. */
interface Recognition {
  lang: string;
  interimResults: boolean;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start(): void;
  stop(): void;
}
type RecognitionCtor = new () => Recognition;
const recognitionCtor = (): RecognitionCtor | undefined => {
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
};
const noSubscribe = () => () => {};

/**
 * A search box that goes to /search?q=… (used by the 404 page and the search page).
 * While typing it suggests earlier searches and direct hits; an empty, focused box shows the
 * popular searches; the microphone (where the browser supports it) searches by voice.
 */
export function SearchForm({
  placeholder,
  label,
  initial = "",
  autoFocus = false,
  className,
  onDone,
}: {
  placeholder: string;
  label: string;
  initial?: string;
  autoFocus?: boolean;
  className?: string;
  onDone?: () => void;
}) {
  const router = useRouter();
  const locale = useLocale();
  const t = useTranslations("search");
  const [value, setValue] = useState(initial);
  const [focused, setFocused] = useState(false);
  const [popular, setPopular] = useState<string[]>([]);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [active, setActive] = useState(-1);
  const [listening, setListening] = useState(false);
  const recognition = useRef<Recognition | null>(null);

  // false on the server and while hydrating, so the mic button never causes a mismatch
  const canSpeak = useSyncExternalStore(noSubscribe, () => Boolean(recognitionCtor()), () => false);

  const query = value.trim();
  const listId = "search-suggestions";

  useEffect(() => {
    if (!focused) return;
    const controller = new AbortController();
    const wait = setTimeout(async () => {
      try {
        const params = new URLSearchParams({ locale });
        if (query.length >= 2) params.set("q", query);
        const res = await fetch(asset(`/api/search/suggest?${params}`), { signal: controller.signal });
        if (!res.ok) return;
        const data = (await res.json()) as { popular?: string[]; suggestions?: Suggestion[] };
        if (query.length >= 2) setSuggestions(data.suggestions ?? []);
        else setPopular(data.popular ?? []);
        setActive(-1);
      } catch {
        /* offline or aborted: the box just works without suggestions */
      }
    }, query.length >= 2 ? 200 : 0);
    return () => {
      clearTimeout(wait);
      controller.abort();
    };
  }, [focused, query, locale]);

  const items: Suggestion[] =
    query.length >= 2 ? suggestions : popular.map((label) => ({ kind: "term", label }));
  const open = focused && items.length > 0;

  function search(text: string) {
    const q = text.trim();
    if (!q) return;
    setFocused(false);
    router.push(`/search?q=${encodeURIComponent(q)}`);
    onDone?.();
  }

  function choose(item: Suggestion) {
    setFocused(false);
    if (item.kind === "term") {
      setValue(item.label);
      search(item.label);
    } else {
      router.push(item.href);
      onDone?.();
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (open && active >= 0) choose(items[active]);
    else search(value);
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "Escape") setFocused(false);
    if (!open) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((i) => (i + 1) % items.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((i) => (i <= 0 ? items.length - 1 : i - 1));
    }
  }

  function speak() {
    if (listening) {
      recognition.current?.stop();
      return;
    }
    const Ctor = recognitionCtor();
    if (!Ctor) return;
    const rec = new Ctor();
    rec.lang = locale === "fa" ? "fa-IR" : "en-US";
    rec.interimResults = false;
    rec.onresult = (e) => {
      const text = e.results[0]?.[0]?.transcript?.trim();
      if (text) {
        setValue(text);
        search(text);
      }
    };
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    recognition.current = rec;
    setListening(true);
    rec.start();
  }

  useEffect(() => () => recognition.current?.stop(), []);

  return (
    <div
      className="relative w-full"
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        // closing only when focus leaves the whole widget keeps a click on a suggestion working
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
    >
      <form
        role="search"
        onSubmit={submit}
        className={cn(
          "flex h-14 w-full items-center gap-3 rounded-2xl border border-border bg-card px-4 shadow-sm transition-colors focus-within:border-brand/60",
          className,
        )}
      >
        <Search className="size-5 shrink-0 text-muted-foreground" aria-hidden />
        <input
          type="search"
          enterKeyHint="search"
          autoFocus={autoFocus}
          autoComplete="off"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={onKeyDown}
          placeholder={listening ? t("listening") : placeholder}
          aria-label={label}
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={open && active >= 0 ? `${listId}-${active}` : undefined}
          className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground"
        />
        {canSpeak && (
          <button
            type="button"
            onClick={speak}
            aria-label={listening ? t("stopVoice") : t("voice")}
            aria-pressed={listening}
            className={cn(
              "grid size-9 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:text-foreground",
              listening && "animate-pulse bg-brand/15 text-brand-text",
            )}
          >
            <Mic className="size-5" aria-hidden />
          </button>
        )}
        <button
          type="submit"
          className="h-9 shrink-0 rounded-xl bg-brand px-5 text-sm font-bold text-brand-foreground transition-colors hover:bg-brand/90"
        >
          {label}
        </button>
      </form>

      {open && (
        <ul
          id={listId}
          role="listbox"
          aria-label={query.length >= 2 ? t("suggestions") : t("popular")}
          className="absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-2xl border border-border bg-card py-2 text-card-foreground shadow-2xl"
        >
          {query.length < 2 && (
            <li role="presentation" className="flex items-center gap-2 px-4 pb-1 pt-1 text-xs font-bold text-muted-foreground">
              <TrendingUp className="size-3.5" aria-hidden />
              {t("popular")}
            </li>
          )}
          {items.map((item, index) => (
            <li key={`${item.kind}-${item.label}`} role="presentation">
              <button
                type="button"
                id={`${listId}-${index}`}
                role="option"
                aria-selected={index === active}
                onMouseEnter={() => setActive(index)}
                onClick={() => choose(item)}
                className={cn(
                  "flex w-full items-center gap-3 px-4 py-2.5 text-start text-sm",
                  index === active ? "bg-muted" : "hover:bg-muted/60",
                )}
              >
                <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                <span className="min-w-0 flex-1 truncate">{item.label}</span>
                {item.kind === "page" && (
                  <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">
                    {t(`groups.${item.group}`)}
                  </span>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
