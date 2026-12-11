"use client";

import {
  Info,
  Maximize,
  Minimize,
  Pause,
  Play,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { cn } from "@/src/lib/utils";
import { formatDuration } from "@/src/lib/video/duration";

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const circle =
  "grid size-12 place-items-center rounded-full bg-black/55 text-white transition-colors hover:bg-black/75";

interface VideoPlayerProps {
  src?: string;
  poster: string;
  title: string;
}

/**
 * Video player with its own controls: big play button, yellow seek bar, play, mute, fullscreen.
 * Keyboard (when focused): Space/K play, ←/→ ±5s, M mute, F fullscreen. The controls are always left to right.
 */
export function VideoPlayer({ src, poster, title }: VideoPlayerProps) {
  const t = useTranslations("video.player");
  const locale = useLocale();
  const rootRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );

  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [muted, setMuted] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [failed, setFailed] = useState(!src);
  const [visible, setVisible] = useState(true);
  const [info, setInfo] = useState(false);

  const toggle = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) void video.play();
    else video.pause();
  }, []);

  function wake() {
    setVisible(true);
    clearTimeout(hideTimer.current);
    if (videoRef.current && !videoRef.current.paused) {
      hideTimer.current = setTimeout(() => setVisible(false), 2500);
    }
  }

  useEffect(() => {
    const onChange = () =>
      setFullscreen(document.fullscreenElement === rootRef.current);
    document.addEventListener("fullscreenchange", onChange);
    return () => {
      document.removeEventListener("fullscreenchange", onChange);
      clearTimeout(hideTimer.current);
    };
  }, []);

  function toggleFullscreen() {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void rootRef.current?.requestFullscreen();
  }

  function toggleMute() {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setMuted(video.muted);
  }

  function seekTo(clientX: number) {
    const track = trackRef.current;
    const video = videoRef.current;
    if (!track || !video || !duration) return;
    const rect = track.getBoundingClientRect();
    video.currentTime =
      clamp((clientX - rect.left) / rect.width, 0, 1) * duration;
  }

  function onTrackDown(event: PointerEvent<HTMLDivElement>) {
    event.currentTarget.setPointerCapture(event.pointerId);
    seekTo(event.clientX);
  }

  function onTrackMove(event: PointerEvent<HTMLDivElement>) {
    if (event.buttons) seekTo(event.clientX);
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const video = videoRef.current;
    if (!video) return;
    if (event.key === " " || event.key === "k") {
      event.preventDefault();
      toggle();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      video.currentTime = Math.min(duration, video.currentTime + 5);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      video.currentTime = Math.max(0, video.currentTime - 5);
    } else if (event.key === "m") toggleMute();
    else if (event.key === "f") toggleFullscreen();
    wake();
  }

  const percent = duration ? (time / duration) * 100 : 0;
  const showControls = visible || !playing;

  return (
    <div
      ref={rootRef}
      dir="ltr"
      tabIndex={0}
      aria-label={title}
      onKeyDown={onKeyDown}
      onMouseMove={wake}
      className="relative aspect-video w-full overflow-hidden rounded-lg bg-black text-white outline-none focus-visible:ring-2 focus-visible:ring-accent"
    >
      {src && (
        <video
          ref={videoRef}
          src={src}
          poster={poster}
          playsInline
          preload="metadata"
          onClick={toggle}
          onPlay={() => {
            setPlaying(true);
            wake();
          }}
          onPause={() => {
            setPlaying(false);
            setVisible(true);
            clearTimeout(hideTimer.current);
          }}
          onTimeUpdate={(event) => setTime(event.currentTarget.currentTime)}
          onLoadedMetadata={(event) =>
            setDuration(event.currentTarget.duration)
          }
          onError={() => setFailed(true)}
          className="size-full object-contain"
        />
      )}

      {failed && (
        <div className="absolute inset-0 grid place-items-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={poster}
            alt=""
            className="absolute inset-0 size-full object-cover opacity-40"
          />
          <p
            role="status"
            className="relative rounded-full bg-black/70 px-4 py-2 text-sm"
          >
            {t("unavailable")}
          </p>
        </div>
      )}

      {!failed && !playing && (
        <button
          type="button"
          onClick={toggle}
          aria-label={t("play")}
          className="absolute left-1/2 top-1/2 grid size-[4.5rem] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-black/55 hover:bg-black/75"
        >
          <Play className="size-8 fill-current" aria-hidden />
        </button>
      )}

      {/* "more info": the title in a small panel */}
      <div
        className={cn(
          "absolute left-4 top-4 transition-opacity",
          showControls ? "opacity-100" : "opacity-0",
        )}
      >
        <button
          type="button"
          onClick={() => setInfo((value) => !value)}
          aria-expanded={info}
          className="flex h-11 items-center gap-2 rounded-full border border-white/20 bg-black/60 px-4 text-sm"
        >
          <Info className="size-4" aria-hidden />
          {t("moreInfo")}
        </button>
        {info && (
          <p
            dir="auto"
            className="mt-2 max-w-xs rounded-xl bg-black/75 p-3 text-sm leading-6"
          >
            {title}
          </p>
        )}
      </div>

      {!failed && (
        <div
          className={cn(
            "absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-4 pb-3 pt-10 transition-opacity",
            showControls ? "opacity-100" : "pointer-events-none opacity-0",
          )}
        >
          <div className="flex items-center gap-3 text-xs tabular-nums">
            <span>{formatDuration(time, locale, false)}</span>
            <div
              ref={trackRef}
              role="slider"
              tabIndex={0}
              aria-label={t("seek")}
              aria-valuemin={0}
              aria-valuemax={Math.round(duration)}
              aria-valuenow={Math.round(time)}
              onPointerDown={onTrackDown}
              onPointerMove={onTrackMove}
              className="relative h-1.5 flex-1 cursor-pointer touch-none rounded-full bg-neutral-500"
            >
              <div
                className="absolute inset-y-0 left-0 rounded-full bg-accent"
                style={{ width: `${percent}%` }}
              />
              <div
                className="absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent"
                style={{ left: `${percent}%` }}
              />
            </div>
            <span>{formatDuration(duration, locale, false)}</span>
          </div>

          <div className="mt-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={toggle}
                aria-label={playing ? t("pause") : t("play")}
                className={circle}
              >
                {playing ? (
                  <Pause className="size-5 fill-current" aria-hidden />
                ) : (
                  <Play className="size-5 fill-current" aria-hidden />
                )}
              </button>
              <button
                type="button"
                onClick={toggleMute}
                aria-label={muted ? t("unmute") : t("mute")}
                aria-pressed={muted}
                className={circle}
              >
                {muted ? (
                  <VolumeX className="size-5" aria-hidden />
                ) : (
                  <Volume2 className="size-5" aria-hidden />
                )}
              </button>
            </div>

            <button
              type="button"
              onClick={toggleFullscreen}
              aria-label={fullscreen ? t("exitFullscreen") : t("fullscreen")}
              className={circle}
            >
              {fullscreen ? (
                <Minimize className="size-5" aria-hidden />
              ) : (
                <Maximize className="size-5" aria-hidden />
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
