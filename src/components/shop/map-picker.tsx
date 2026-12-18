"use client";

import "leaflet/dist/leaflet.css";
import { Crosshair, Loader2, MapPin, Search } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState, type FormEvent } from "react";
import type { Map as LeafletMap } from "leaflet";

export interface Pin {
  lat: number;
  lng: number;
}

const TABRIZ: Pin = { lat: 38.0792, lng: 46.2919 };

/**
 * "Choose the delivery location": drag the map under the fixed pin, search a place, or use your location.
 * Tiles are OpenStreetMap; search is OSM Nominatim (no key needed, light use only).
 */
export function MapPicker({
  value,
  onChange,
}: {
  value: Pin | null;
  onChange: (pin: Pin) => void;
}) {
  const t = useTranslations("shop.map");
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<LeafletMap | null>(null);
  const onChangeRef = useRef(onChange);
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState<"search" | "locate" | null>(null);
  const [note, setNote] = useState<string | null>(null);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    let disposed = false;
    (async () => {
      const L = (await import("leaflet")).default;
      if (disposed || !box.current || map.current) return;
      const start = value ?? TABRIZ;
      const m = L.map(box.current, {
        zoomControl: false,
        attributionControl: true,
      }).setView([start.lat, start.lng], value ? 16 : 13);
      L.control.zoom({ position: "bottomright" }).addTo(m);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: "© OpenStreetMap",
      }).addTo(m);
      m.on("moveend", () => {
        const c = m.getCenter();
        // the first centering on the start point is not a choice of the person
        if (
          Math.abs(c.lat - start.lat) < 1e-6 &&
          Math.abs(c.lng - start.lng) < 1e-6
        )
          return;
        onChangeRef.current({
          lat: Math.round(c.lat * 1e6) / 1e6,
          lng: Math.round(c.lng * 1e6) / 1e6,
        });
      });
      map.current = m;
    })();
    return () => {
      disposed = true;
      map.current?.remove();
      map.current = null;
    };
    // the map is created once; later moves come from the map itself
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function search(event: FormEvent) {
    event.preventDefault();
    event.stopPropagation();
    if (!query.trim() || busy) return;
    setBusy("search");
    setNote(null);
    try {
      const r = await fetch(
        `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes=ir&q=${encodeURIComponent(query.trim())}`,
        { headers: { "accept-language": "fa" } },
      );
      const [hit] = (await r.json()) as { lat: string; lon: string }[];
      if (!hit) setNote(t("notFound"));
      else map.current?.setView([Number(hit.lat), Number(hit.lon)], 16);
    } catch {
      setNote(t("searchFailed"));
    } finally {
      setBusy(null);
    }
  }

  function locate() {
    if (!navigator.geolocation || busy) return setNote(t("noGeolocation"));
    setBusy("locate");
    setNote(null);
    navigator.geolocation.getCurrentPosition(
      (p) => {
        map.current?.setView([p.coords.latitude, p.coords.longitude], 17);
        setBusy(null);
      },
      () => {
        setNote(t("locateDenied"));
        setBusy(null);
      },
      { enableHighAccuracy: true, timeout: 8000 },
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-border">
      <div className="relative isolate h-64 tablet:h-80">
        <div
          ref={box}
          className="absolute inset-0 z-0"
          aria-label={t("label")}
        />
        {/* the pin stays in the middle; the map moves under it */}
        <MapPin
          aria-hidden
          className="pointer-events-none absolute start-1/2 top-1/2 z-[500] size-10 -translate-x-1/2 -translate-y-full fill-brand text-white drop-shadow-lg rtl:translate-x-1/2"
        />
        <span
          aria-hidden
          className="pointer-events-none absolute start-1/2 top-1/2 z-[400] size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-black/40 rtl:translate-x-1/2"
        />

        <form
          onSubmit={search}
          className="absolute inset-x-3 top-3 z-[600] flex items-center gap-2 rounded-xl bg-white px-3 shadow-lg"
        >
          <Search className="size-4 shrink-0 text-neutral-400" aria-hidden />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("search")}
            aria-label={t("search")}
            dir="auto"
            className="h-11 min-w-0 flex-1 bg-transparent text-sm text-black outline-none placeholder:text-neutral-400"
          />
          {busy === "search" && (
            <Loader2
              className="size-4 animate-spin text-neutral-500"
              aria-hidden
            />
          )}
        </form>
        <button
          type="button"
          onClick={locate}
          aria-label={t("locate")}
          className="absolute bottom-3 start-3 z-[600] grid size-10 place-items-center rounded-full bg-white text-black shadow-lg hover:bg-neutral-100"
        >
          {busy === "locate" ? (
            <Loader2 className="size-5 animate-spin" aria-hidden />
          ) : (
            <Crosshair className="size-5" aria-hidden />
          )}
        </button>
      </div>
      <p
        className="bg-muted/50 px-4 py-2.5 text-xs text-muted-foreground"
        role={note ? "alert" : undefined}
      >
        {note ?? t("hint")}
      </p>
    </div>
  );
}
