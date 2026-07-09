"use client";
// components/home/VerseScene.tsx — the dawn sanctuary.
//
// A layered night-to-dawn scene (pure CSS/SVG, no images — fast on 3G) carrying
// a daily Scripture carousel: auto-advances every 60s, swipeable on touch,
// arrow keys + chevrons on desktop. The starting verse rotates by day-of-year.
import { useCallback, useEffect, useRef, useState } from "react";

import { Icon } from "@/components/ui/Icon";
import { VERSES, dailyStartIndex } from "@/lib/data/verses";
import { isSabbath } from "@/lib/utils/date";

const HOLD_MS = 60_000; // one minute per verse — unhurried reading
const SWIPE_PX = 42;

function greetingFor(hour: number): string {
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

// Deterministic star field (no Math.random — stable across renders).
const STARS = Array.from({ length: 18 }, (_, i) => ({
  left: `${(i * 37 + 11) % 96}%`,
  top: `${(i * 23 + 5) % 42}%`,
  size: i % 3 === 0 ? 2.5 : 1.5,
  delay: `${(i % 7) * 0.6}s`,
}));

export function VerseScene({ displayName }: { displayName: string }) {
  const [index, setIndex] = useState(0);
  const [mounted, setMounted] = useState(false);
  const [greeting, setGreeting] = useState("Welcome");
  const [sabbath, setSabbath] = useState(false);
  const touchX = useRef<number | null>(null);

  // Client-only personalisation (avoids SSR/hydration mismatch).
  useEffect(() => {
    const now = new Date();
    setIndex(dailyStartIndex(now));
    setGreeting(greetingFor(now.getHours()));
    setSabbath(isSabbath(now));
    setMounted(true);
  }, []);

  const go = useCallback((delta: number) => {
    setIndex((i) => (i + delta + VERSES.length) % VERSES.length);
  }, []);

  // Auto-advance; any manual navigation resets the clock (index changes).
  useEffect(() => {
    if (!mounted) return;
    const t = setTimeout(() => go(1), HOLD_MS);
    return () => clearTimeout(t);
  }, [index, mounted, go]);

  const verse = VERSES[index];

  return (
    <section
      aria-label="Daily Scripture"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(1);
        if (e.key === "ArrowLeft") go(-1);
      }}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        touchX.current = null;
        if (Math.abs(dx) > SWIPE_PX) go(dx < 0 ? 1 : -1);
      }}
      className="group relative min-h-[340px] select-none overflow-hidden rounded-[2rem] shadow-glass-lg outline-none focus-visible:ring-2 focus-visible:ring-brand-gold/60 sm:min-h-[360px]"
      style={{
        background:
          "linear-gradient(180deg, #131f38 0%, #1B2A4A 30%, #3d3f66 52%, #8a6a5c 70%, #c98d52 82%, #e8b878 100%)",
      }}
    >
      {/* Stars */}
      {STARS.map((s, i) => (
        <span
          key={i}
          aria-hidden="true"
          className="animate-twinkle absolute rounded-full bg-white"
          style={{ left: s.left, top: s.top, width: s.size, height: s.size, animationDelay: s.delay }}
        />
      ))}

      {/* Sun glow on the horizon */}
      <div
        aria-hidden="true"
        className="animate-sun absolute left-1/2 top-[58%] h-56 w-56 -translate-x-1/2 rounded-full"
        style={{ background: "radial-gradient(circle, rgba(232,184,120,0.9) 0%, rgba(201,168,76,0.35) 45%, transparent 70%)" }}
      />

      {/* Drifting mist */}
      <div
        aria-hidden="true"
        className="animate-cloud absolute left-[8%] top-[46%] h-10 w-2/3 rounded-full bg-white/10 blur-xl"
      />
      <div
        aria-hidden="true"
        className="animate-cloud absolute right-[4%] top-[62%] h-8 w-1/2 rounded-full bg-white/10 blur-lg"
        style={{ animationDelay: "-13s" }}
      />

      {/* Mountain silhouettes */}
      <svg
        aria-hidden="true"
        viewBox="0 0 400 120"
        preserveAspectRatio="none"
        className="absolute inset-x-0 bottom-0 h-[34%] w-full"
      >
        <path d="M0 120 L0 74 L70 30 L128 68 L190 22 L258 70 L316 40 L400 84 L400 120 Z" fill="#1B2A4A" opacity="0.55" />
        <path d="M0 120 L0 92 L90 52 L160 88 L240 46 L320 90 L400 62 L400 120 Z" fill="#16223c" opacity="0.8" />
        <path d="M0 120 L0 104 L110 74 L210 102 L300 72 L400 100 L400 120 Z" fill="#111a2f" />
      </svg>

      {/* Greeting row */}
      <div className="absolute inset-x-0 top-0 flex items-start justify-between p-5">
        <div>
          <p className="text-[13px] font-medium text-white/85">
            {greeting}, {displayName}
          </p>
          <p className="text-[11px] text-white/50">Light for the path — daily</p>
        </div>
        {sabbath && (
          <span className="rounded-full bg-brand-gold/25 px-3 py-1 text-[11px] font-semibold text-[#f2ddab] backdrop-blur-sm">
            ✨ Happy Sabbath
          </span>
        )}
      </div>

      {/* The verse */}
      <div className="relative z-10 flex min-h-[340px] flex-col items-center justify-center px-7 pb-14 pt-16 text-center sm:min-h-[360px] sm:px-16">
        <div key={index} className="animate-verse-in">
          <p
            className="mx-auto max-w-xl font-display text-[19px] leading-relaxed text-[#faf6ec] sm:text-[22px]"
            style={{ textShadow: "0 2px 18px rgba(10,16,32,0.45)" }}
          >
            “{verse.text}”
          </p>
          <p className="mt-4">
            <span className="rounded-full bg-black/25 px-3.5 py-1.5 text-[12px] font-semibold tracking-wide text-[#e8c56d] backdrop-blur-sm">
              {verse.reference} · KJV
            </span>
          </p>
        </div>
      </div>

      {/* Desktop chevrons (appear on hover) */}
      <button
        aria-label="Previous verse"
        onClick={() => go(-1)}
        className="absolute left-2 top-1/2 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-white/50 opacity-0 transition hover:bg-white/10 hover:text-white group-hover:opacity-100 sm:flex"
      >
        <Icon name="chevron-left" size={20} />
      </button>
      <button
        aria-label="Next verse"
        onClick={() => go(1)}
        className="absolute right-2 top-1/2 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-white/50 opacity-0 transition hover:bg-white/10 hover:text-white group-hover:opacity-100 sm:flex"
      >
        <Icon name="chevron-right" size={20} />
      </button>

      {/* Footer: counter + swipe hint + progress */}
      <div className="absolute inset-x-0 bottom-0 z-10">
        <div className="flex items-center justify-between px-5 pb-3">
          <span className="text-[11px] text-white/45 sm:hidden">swipe for more</span>
          <span className="ml-auto rounded-full bg-black/25 px-2.5 py-1 text-[11px] font-medium tabular-nums text-white/70 backdrop-blur-sm">
            {index + 1} / {VERSES.length}
          </span>
        </div>
        <div className="h-[3px] w-full bg-white/10">
          <div
            key={index}
            className="animate-verse-progress motion-reduce:hidden h-full bg-gradient-to-r from-brand-gold/70 to-[#e8b878]"
            style={{ animationDuration: `${HOLD_MS}ms` }}
          />
        </div>
      </div>
    </section>
  );
}
