"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useLocale } from "next-intl";
import type { TimelineEvent } from "@/src/lib/api/home";

export function ClubTimeline({ events }: { events: TimelineEvent[] }) {
  const locale = useLocale();
  const isRTL = locale === "fa";

  const timelineRef = useRef<HTMLDivElement>(null);
  const ballRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const content = isRTL
    ? {
        eyebrow: "THE LEGACY",
        title: "تاریخچه باشگاه",
        club: "تراکتور",
        subtitle: "از نخستین روزهای تأسیس تا افتخارآفرینی در فوتبال ایران",
        clubName: "باشگاه تراکتور",
        eventLabel: "لحظه‌ای از تاریخ",
      }
    : {
        eyebrow: "THE LEGACY",
        title: "The History of",
        club: "Tractor FC",
        subtitle:
          "From the foundation to unforgettable moments in Iranian football",
        clubName: "TRACTOR FC",
        eventLabel: "A moment in history",
      };

  useEffect(() => {
    const timeline = timelineRef.current;
    const ball = ballRef.current;

    if (!timeline || !ball) return;

    let animationFrame = 0;
    let currentPosition = 0;
    let velocity = 0;
    let targetPosition = 0;
    let initialized = false;
    let closestEventIndex = 0;

    const stiffness = 0.075;
    const damping = 0.78;
    const magneticRadius = 38;

    const getPoints = () => {
      const timelineRect = timeline.getBoundingClientRect();

      return Array.from(
        timeline.querySelectorAll<HTMLElement>("[data-timeline-event]"),
      ).map((item) => {
        const rect = item.getBoundingClientRect();
        return rect.top + rect.height / 2 - timelineRect.top;
      });
    };

    const renderBall = () => {
      const isMobile = window.innerWidth < 768;

      const x = isMobile ? (isRTL ? "50%" : "-50%") : "-50%";

      ball.style.transform = `translate(${x}, ${currentPosition}px)`;
    };

    const animate = () => {
      const difference = targetPosition - currentPosition;

      velocity += difference * stiffness;
      velocity *= damping;
      currentPosition += velocity;

      renderBall();

      if (Math.abs(difference) < 0.15 && Math.abs(velocity) < 0.15) {
        currentPosition = targetPosition;
        velocity = 0;
        renderBall();
        animationFrame = 0;
        return;
      }

      animationFrame = requestAnimationFrame(animate);
    };

    const update = () => {
      const timelineRect = timeline.getBoundingClientRect();
      const points = getPoints();

      if (!points.length) return;

      const viewportCenter = window.innerHeight / 2;

      let nextTarget = viewportCenter - timelineRect.top;

      nextTarget = Math.max(
        points[0],
        Math.min(points[points.length - 1], nextTarget),
      );

      let nearestIndex = 0;
      let nearestDistance = Infinity;

      points.forEach((point, index) => {
        const distance = Math.abs(point - nextTarget);

        if (distance < nearestDistance) {
          nearestDistance = distance;
          nearestIndex = index;
        }
      });

      // Magnetic pause near event points
      if (nearestDistance < magneticRadius) {
        nextTarget = points[nearestIndex];
      }

      closestEventIndex = nearestIndex;
      targetPosition = nextTarget;

      setActiveIndex(nearestIndex);

      if (!initialized) {
        currentPosition = points[0];
        targetPosition = points[0];
        initialized = true;
        renderBall();
      }

      if (!animationFrame) {
        animationFrame = requestAnimationFrame(animate);
      }
    };

    update();

    window.addEventListener("scroll", update, { passive: true });
    document.addEventListener("scroll", update, {
      passive: true,
      capture: true,
    });
    window.addEventListener("resize", update);

    const resizeObserver = new ResizeObserver(update);
    resizeObserver.observe(timeline);

    return () => {
      if (animationFrame) {
        cancelAnimationFrame(animationFrame);
      }

      window.removeEventListener("scroll", update);
      document.removeEventListener("scroll", update, true);
      window.removeEventListener("resize", update);

      resizeObserver.disconnect();
    };
  }, [isRTL]);

  return (
    <section
      dir={isRTL ? "rtl" : "ltr"}
      className="relative isolate overflow-hidden bg-[#100b0c] px-4 py-16 text-white tablet:py-24"
      style={{
        backgroundImage: `
          linear-gradient(
            180deg,
            rgba(10,7,8,.88),
            rgba(10,7,8,.94)
          ),
          url(${events[0]?.image})
        `,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundAttachment: "fixed",
      }}
    >
      {/* Background lighting */}
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_45%,rgba(153,27,27,.2),transparent_65%)]" />

      <div className="pointer-events-none absolute -left-40 top-20 -z-10 h-96 w-96 rounded-full bg-red-800/15 blur-[140px]" />

      <div className="pointer-events-none absolute -right-40 bottom-10 -z-10 h-96 w-96 rounded-full bg-red-800/15 blur-[140px]" />

      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <header className="mb-16 text-center tablet:mb-24">
          <div className="mb-5 inline-flex items-center gap-3 rounded-full border border-red-500/40 bg-black/40 px-4 py-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-red-500 shadow-[0_0_10px_rgba(239,68,68,1)]" />

            <span className="text-[9px] font-bold tracking-[0.3em] text-zinc-300">
              {content.eyebrow}
            </span>

            <span className="h-1.5 w-1.5 rounded-full bg-red-500 shadow-[0_0_10px_rgba(239,68,68,1)]" />
          </div>

          <h2 className="text-2xl font-black tablet:text-4xl desktop:text-5xl">
            {content.title} <span className="text-red-500">{content.club}</span>
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-xs leading-7 text-zinc-400 tablet:text-sm">
            {content.subtitle}
          </p>

          <div className="mx-auto mt-7 h-[2px] w-14 bg-red-500 shadow-[0_0_12px_rgba(239,68,68,.8)]" />
        </header>

        {/* Timeline */}
        <div ref={timelineRef} className="relative">
          {/* Desktop center line */}
          <div className="absolute bottom-0 left-1/2 top-0 hidden w-[2px] -translate-x-1/2 bg-gradient-to-b from-transparent via-red-600/80 to-transparent tablet:block" />

          {/* Mobile line */}
          <div
            className={`absolute bottom-0 top-0 w-[2px] bg-gradient-to-b from-transparent via-red-600/80 to-transparent tablet:hidden ${
              isRTL ? "right-3" : "left-3"
            }`}
          />

          {/* Moving football */}
          <div
            ref={ballRef}
            className={`pointer-events-none absolute top-0 z-40 ${
              isRTL
                ? "right-3 tablet:left-1/2 tablet:right-auto"
                : "left-3 tablet:left-1/2"
            }`}
          >
            <div className="relative flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-red-500/80 bg-[#151011] shadow-[0_0_24px_rgba(239,68,68,.65)] tablet:h-12 tablet:w-12">
              <span className="absolute inset-[-5px] rounded-full border border-red-500/30" />

              <span className="animate-[spin_1.6s_linear_infinite] text-2xl leading-none">
                ⚽
              </span>
            </div>
          </div>

          {/* Events */}
          <div className="space-y-14 tablet:space-y-24">
            {events.map((event, index) => {
              const active = activeIndex === index;
              const isLeft = event.side === "left";

              const title = event.title[isRTL ? "fa" : "en"];
              const description = event.description[isRTL ? "fa" : "en"];

              const card = (
                <div
                  className={`group relative isolate h-[175px] w-full max-w-[390px] overflow-hidden rounded-2xl border transition-all duration-700 sm:h-[195px] tablet:h-[215px] ${
                    active
                      ? "border-red-500/80 shadow-[0_0_35px_rgba(220,38,38,.22)]"
                      : "border-white/10 shadow-xl"
                  }`}
                >
                  <Image
                    src={event.image}
                    alt={title}
                    fill
                    quality={75}
                    sizes="(max-width: 640px) 100vw, 390px"
                    className={`object-cover transition-all duration-700 ${
                      active
                        ? "scale-100 brightness-90 group-hover:scale-105"
                        : "scale-105 brightness-75 group-hover:brightness-95"
                    }`}
                  />

                  {/* Red photographic overlay */}
                  <div className="absolute inset-0 bg-red-800/35 mix-blend-multiply" />

                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-red-950/20" />

                  <div className="absolute inset-0 bg-gradient-to-r from-red-950/30 via-transparent to-black/20" />

                  {/* Card content */}
                  <div className="absolute inset-0 flex flex-col justify-between p-4 sm:p-5">
                    <div className="flex items-center justify-between">
                      <span className="rounded-full border border-white/25 bg-black/30 px-3 py-1 text-[8px] font-bold tracking-[0.2em] text-white/80 backdrop-blur-sm">
                        TRACTOR FC
                      </span>
                    </div>

                    <div>
                      <div
                        dir="ltr"
                        className={`mb-1 text-4xl font-black tracking-tight transition-all duration-500 sm:text-7xl ${
                          active
                            ? "text-zinc-200 [-webkit-text-stroke:1px_rgba(255,255,255,0.25)] drop-shadow-[0_3px_8px_rgba(0,0,0,0.8)]"
                            : "text-zinc-400/60 [-webkit-text-stroke:1px_rgba(255,255,255,0.12)] drop-shadow-[0_2px_5px_rgba(0,0,0,0.7)]"
                        }`}
                      >
                        {event.year}
                      </div>

                      <h3 className="text-sm font-black leading-6 text-white drop-shadow-md sm:text-base">
                        {title}
                      </h3>

                      <p className="mt-1 max-w-[95%] text-[10px] leading-5 text-white/75 sm:text-xs">
                        {description}
                      </p>
                    </div>
                  </div>

                  {/* Bottom red accent */}
                  <div
                    className={`absolute bottom-0 h-[3px] bg-gradient-to-r from-red-400 via-red-600 to-transparent transition-all duration-700 ${
                      active ? "w-full" : "w-1/3"
                    }`}
                  />
                </div>
              );

              return (
                <div
                  key={`${event.year}-${index}`}
                  data-timeline-event
                  className={`relative grid grid-cols-1 items-center gap-5 tablet:grid-cols-2 tablet:gap-20 ${
                    isRTL ? "pr-9 tablet:px-0" : "pl-9 tablet:px-0"
                  }`}
                >
                  {/* Event column */}
                  <div
                    className={`relative flex min-w-0 items-center ${
                      isLeft
                        ? "tablet:col-start-1 tablet:row-start-1"
                        : "tablet:col-start-2 tablet:row-start-1"
                    }`}
                  >
                    <div
                      className={`w-full ${
                        isLeft ? "tablet:ml-auto" : "tablet:mr-auto"
                      }`}
                    >
                      {card}
                    </div>

                    {/* Desktop connector */}
                    <div
                      className={`absolute top-1/2 hidden h-[2px] w-10 -translate-y-1/2 tablet:block ${
                        isLeft
                          ? isRTL
                            ? "-left-10"
                            : "-right-10"
                          : isRTL
                            ? "-right-10"
                            : "-left-10"
                      } ${
                        active
                          ? "bg-red-500 shadow-[0_0_10px_rgba(239,68,68,.8)]"
                          : "bg-red-900/60"
                      }`}
                    />

                    {/* Desktop point */}
                    <span
                      className={`absolute top-1/2 hidden h-3 w-3 -translate-y-1/2 rounded-full border-2 border-[#100b0c] transition-all duration-500 tablet:block ${
                        isLeft
                          ? isRTL
                            ? "-left-[46px]"
                            : "-right-[46px]"
                          : isRTL
                            ? "-right-[46px]"
                            : "-left-[46px]"
                      } ${
                        active
                          ? "scale-125 bg-red-500 shadow-[0_0_15px_rgba(239,68,68,1)]"
                          : "bg-zinc-600"
                      }`}
                    />

                    {/* Mobile point */}
                    <span
                      className={`absolute top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full border border-[#100b0c] tablet:hidden ${
                        isRTL ? "right-[7px]" : "left-[7px]"
                      } ${
                        active
                          ? "bg-red-500 shadow-[0_0_12px_rgba(239,68,68,1)]"
                          : "bg-zinc-600"
                      }`}
                    />
                  </div>

                  {/* Empty opposite column */}
                  <div
                    className={`hidden tablet:block ${
                      isLeft
                        ? "tablet:col-start-2 tablet:row-start-1"
                        : "tablet:col-start-1 tablet:row-start-1"
                    }`}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
