"use client";
// components/home/VerseScene.tsx — the dawn sanctuary ("Morning Mercies").
//
// A layered sunrise (pure CSS/SVG, no images — fast on 3G) carrying a daily
// Scripture carousel: auto-advances every 60s, swipeable on touch, arrow keys +
// chevrons on desktop. The starting verse rotates by day-of-year.
//
// Contrast note: the sky runs deep pre-dawn lagoon at the zenith → mint →
// peach → lamp gold at the horizon, so text colour flips by band — cream in
// the top third, deep-lagoon ink from the middle down. The soft white "dawn
// haze" behind the verse is load-bearing: it lifts the local background
// luminance so the ink verse clears 4.5:1 across every gradient stop it
// crosses. Don't remove it without re-checking contrast.
import { useCallback, useEffect, useRef, useState } from "react";

import { Icon } from "@/components/ui/Icon";
import { VERSES, dailyStartIndex } from "@/lib/data/verses";
import { useSpeech } from "@/lib/hooks/useSpeech";
import { shareVerseImage } from "@/lib/utils/verseImage";
import { formatUntil, sabbathInfo } from "@/lib/utils/date";

const HOLD_MS = 60_000; // one minute per verse — unhurried reading
const SWIPE_PX = 42;
// Show the "Sabbath begins in…" chip within this window before Friday 18:00.
const COUNTDOWN_WINDOW_MS = 26 * 3_600_000;

function greetingFor(hour: number): string {
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

// The last stars, fading in the zenith (no Math.random — stable across
// renders). Few and faint: dawn is already winning.
const STARS = Array.from({ length: 9 }, (_, i) => ({
  left: `${(i * 37 + 11) % 94}%`,
  top: `${(i * 17 + 4) % 24}%`,
  size: i % 3 === 0 ? 2 : 1.5,
  delay: `${(i % 7) * 0.6}s`,
}));

export function VerseScene({ displayName }: { displayName: string }) {
  const [index, setIndex] = useState(0);
  const [mounted, setMounted] = useState(false);
  const [greeting, setGreeting] = useState("Welcome");
  const [sabbathChip, setSabbathChip] = useState<string | null>(null);
  const [shared, setShared] = useState(false);
  const touchX = useRef<number | null>(null);
  const verseRef = useRef<HTMLParagraphElement>(null);
  const { supported: canSpeak, speaking, speak, stop } = useSpeech();

  // Client-only personalisation (avoids SSR/hydration mismatch). The Sabbath
  // window is Friday 18:00 → Saturday 18:00; the chip ticks every minute.
  useEffect(() => {
    const update = () => {
      const now = new Date();
      setGreeting(greetingFor(now.getHours()));
      const { isSabbath, nextChange } = sabbathInfo(now);
      if (isSabbath) {
        setSabbathChip("✨ Happy Sabbath");
      } else if (nextChange.getTime() - now.getTime() <= COUNTDOWN_WINDOW_MS) {
        setSabbathChip(`🕯 Sabbath in ${formatUntil(nextChange, now)}`);
      } else {
        setSabbathChip(null);
      }
    };
    setIndex(dailyStartIndex(new Date()));
    update();
    setMounted(true);
    const tick = setInterval(update, 60_000);
    return () => clearInterval(tick);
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
      className="group relative min-h-[340px] select-none overflow-hidden rounded-[2rem] border border-white/60 shadow-glass-lg outline-none focus-visible:ring-2 focus-visible:ring-brand-gold/60 sm:min-h-[360px]"
      style={{
        background:
          "linear-gradient(180deg, #2F6B80 0%, #4E8DA0 20%, #96C7B3 48%, #F9CFA0 68%, #F6C46B 84%, #F0B95C 100%)",
      }}
    >
      {/* The last stars, fading in the zenith */}
      {STARS.map((s, i) => (
        <span
          key={i}
          aria-hidden="true"
          className="animate-twinkle absolute rounded-full bg-white/70"
          style={{ left: s.left, top: s.top, width: s.size, height: s.size, animationDelay: s.delay }}
        />
      ))}

      {/* The sun, breaking over the ridge */}
      <div
        aria-hidden="true"
        className="animate-sun absolute left-1/2 top-[70%] h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(255,250,236,0.95) 0%, rgba(250,206,128,0.55) 38%, rgba(249,185,92,0.18) 62%, transparent 75%)",
        }}
      />

      {/* Dawn haze — the contrast pocket the verse reads against (see header) */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-[6%] bottom-[20%]"
        style={{
          background:
            "radial-gradient(68% 66% at 50% 48%, rgba(255,252,245,0.72) 0%, rgba(255,252,245,0.48) 45%, transparent 78%)",
        }}
      />

      {/* Drifting cloud banks */}
      <div
        aria-hidden="true"
        className="animate-cloud absolute left-[8%] top-[34%] h-10 w-2/3 rounded-full bg-white/40 blur-xl"
      />
      <div
        aria-hidden="true"
        className="animate-cloud absolute right-[4%] top-[54%] h-8 w-1/2 rounded-full bg-white/40 blur-lg"
        style={{ animationDelay: "-13s" }}
      />

      {/* Mountain silhouettes + the lamplit path (Psalm 119:105) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 400 120"
        preserveAspectRatio="none"
        className="absolute inset-x-0 bottom-0 h-[34%] w-full"
      >
        <path d="M0 120 L0 74 L70 30 L128 68 L190 22 L258 70 L316 40 L400 84 L400 120 Z" fill="#6398A9" opacity="0.45" />
        <path d="M0 120 L0 92 L90 52 L160 88 L240 46 L320 90 L400 62 L400 120 Z" fill="#54808F" opacity="0.7" />
        <path d="M0 120 L0 104 L110 74 L210 102 L300 72 L400 100 L400 120 Z" fill="#3D6170" />
        {/* A winding trail of lamplight climbing the ridge, ending in a lantern */}
        <path
          d="M30 118 C 64 112, 58 98, 92 90 S 138 76, 152 64 S 172 50, 186 44"
          fill="none"
          stroke="#FFDF9E"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeDasharray="0.2 5.5"
          opacity="0.95"
        />
        <circle cx="189" cy="42" r="5.5" fill="rgba(255,223,158,0.3)" className="animate-lantern" />
        <circle cx="189" cy="42" r="1.8" fill="#fff6dd" className="animate-lantern" />
      </svg>

      {/* Motes of lamplight in the morning air */}
      <span aria-hidden="true" className="animate-firefly-a absolute left-[22%] top-[62%] h-[4px] w-[4px] rounded-full bg-[#f6d9a0] shadow-[0_0_9px_2px_rgba(232,166,67,0.45)]" />
      <span aria-hidden="true" className="animate-firefly-b absolute left-[72%] top-[48%] h-[3px] w-[3px] rounded-full bg-[#f6d9a0] shadow-[0_0_8px_2px_rgba(232,166,67,0.4)]" />

      {/* Greeting row — sits on the deep zenith, so it reads in cream */}
      <div className="absolute inset-x-0 top-0 z-10 flex items-start justify-between p-5">
        <div>
          <p className="text-[13px] font-medium text-[#FBF6EE]">
            {greeting}, {displayName}
          </p>
          <p className="text-[11px] text-[#EAF3F5]">Light for the path — daily</p>
        </div>
        {sabbathChip && (
          <span className="rounded-full bg-black/20 px-3 py-1 text-[11px] font-semibold text-[#FFE9B0] backdrop-blur-sm">
            {sabbathChip}
          </span>
        )}
      </div>

      {/* The verse */}
      <div className="relative z-10 flex min-h-[340px] flex-col items-center justify-center px-7 pb-14 pt-16 text-center sm:min-h-[360px] sm:px-16">
        <div key={index} className="w-full animate-verse-in">
          <p
            ref={verseRef}
            className="mx-auto max-w-xl font-display text-[19px] leading-relaxed text-[#243F4B] [text-wrap:balance] sm:text-[22px]"
            style={{ textShadow: "0 2px 16px rgba(255,255,255,0.55)" }}
          >
            “{verse.text}”
          </p>
          <p className="mt-4">
            <span className="rounded-full bg-[#2C4A56]/90 px-3.5 py-1.5 text-[12px] font-semibold tracking-wide text-[#FBF6EE] backdrop-blur-sm">
              {verse.reference} · KJV
            </span>
          </p>
        </div>
      </div>

      {/* Desktop chevrons (appear on hover) */}
      <button
        aria-label="Previous verse"
        onClick={() => go(-1)}
        className="absolute left-2 top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-[#3D6170] opacity-0 transition hover:bg-white/60 hover:text-[#2C4A56] group-hover:opacity-100 sm:flex"
      >
        <Icon name="chevron-left" size={20} />
      </button>
      <button
        aria-label="Next verse"
        onClick={() => go(1)}
        className="absolute right-2 top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-[#3D6170] opacity-0 transition hover:bg-white/60 hover:text-[#2C4A56] group-hover:opacity-100 sm:flex"
      >
        <Icon name="chevron-right" size={20} />
      </button>

      {/* Footer: share + listen, counter, progress.
          The footer row lands on the mountain silhouettes, whose tone varies
          across the ridge line — this scrim gives the cream controls one
          predictable background to clear 3:1 against. */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-20"
        style={{ background: "linear-gradient(to top, rgba(30,56,67,0.62), transparent)" }}
      />
      <div className="absolute inset-x-0 bottom-0 z-10">
        <div className="flex items-center justify-between px-4 pb-2.5">
          <div className="flex items-center gap-1">
            <button
              aria-label="Share this verse as an image"
              onClick={async () => {
                const family = verseRef.current
                  ? getComputedStyle(verseRef.current).fontFamily
                  : "Georgia, serif";
                const result = await shareVerseImage(verse.text, verse.reference, family);
                if (result.ok) {
                  setShared(true);
                  setTimeout(() => setShared(false), 1800);
                }
              }}
              className="flex h-9 w-9 items-center justify-center rounded-full text-[#EAF3F5] transition hover:bg-black/25 hover:text-white"
            >
              <Icon name={shared ? "check" : "share"} size={17} />
            </button>
            {canSpeak && (
              <button
                aria-label={speaking ? "Stop reading" : "Read this verse aloud"}
                onClick={() =>
                  speaking ? stop() : speak(`${verse.text} — ${verse.reference}`)
                }
                className={`flex h-9 w-9 items-center justify-center rounded-full transition hover:bg-black/25 ${
                  speaking ? "text-[#FFDF9E]" : "text-[#EAF3F5] hover:text-white"
                }`}
              >
                <Icon name={speaking ? "close" : "speaker"} size={17} />
              </button>
            )}
          </div>
          {/* Porcelain chip — a light pill with ink text reads on both the
              ridge and the lamp-gold band it can straddle. */}
          <span className="rounded-full bg-white/75 px-2.5 py-1 text-[11px] font-medium tabular-nums text-[#2C4A56] backdrop-blur-sm">
            {index + 1} / {VERSES.length}
          </span>
        </div>
        <div className="h-[3px] w-full bg-white/25">
          <div
            key={index}
            className="animate-verse-progress motion-reduce:hidden h-full bg-gradient-to-r from-[#F6C46B] to-[#FFE9B0]"
            style={{ animationDuration: `${HOLD_MS}ms` }}
          />
        </div>
      </div>
    </section>
  );
}
