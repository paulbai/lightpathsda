"use client";
// components/home/VerseScene.tsx — the daily reading folio.
//
// A mineral horizon (pure CSS/SVG, no images — fast on 3G) carrying a daily
// Scripture carousel: auto-advances every 60s, swipeable on touch, arrow keys +
// chevrons on desktop. The starting verse rotates by day-of-year.
//
// Contrast note: the horizon runs midnight ink → mineral blue → weathered
// olive → copper at the ridge, so text colour flips by band — cream in the
// top third, ink through the reading pocket. The pale reading haze is
// load-bearing: it lifts the local background luminance so the ink verse clears 4.5:1 across every gradient stop it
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

// The last stars above a quiet reading horizon (no Math.random — stable).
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
      className="group relative min-h-[360px] select-none overflow-hidden rounded-[1.55rem] border border-white/30 shadow-glass-lg outline-none focus-visible:ring-2 focus-visible:ring-brand-gold/60 sm:min-h-[410px]"
      style={{
        background:
          "linear-gradient(180deg, #172D36 0%, #285765 31%, #69877F 62%, #B98C57 100%)",
      }}
    >
      {/* Faint type-sized stars in the ink field */}
      {STARS.map((s, i) => (
        <span
          key={i}
          aria-hidden="true"
          className="animate-twinkle absolute rounded-full bg-white/70"
          style={{ left: s.left, top: s.top, width: s.size, height: s.size, animationDelay: s.delay }}
        />
      ))}

      {/* Copper light held behind the ridge */}
      <div
        aria-hidden="true"
        className="animate-sun absolute left-[68%] top-[74%] h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(252,234,192,0.82) 0%, rgba(213,154,84,0.45) 38%, rgba(190,126,55,0.14) 64%, transparent 76%)",
        }}
      />

      {/* Reading haze — the contrast pocket the verse reads against */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-[6%] bottom-[20%]"
        style={{
          background:
            "radial-gradient(70% 68% at 45% 46%, rgba(255,250,241,0.84) 0%, rgba(255,248,233,0.53) 48%, transparent 78%)",
        }}
      />

      {/* Low mineral cloud banks */}
      <div
        aria-hidden="true"
        className="animate-cloud absolute left-[8%] top-[34%] h-10 w-2/3 rounded-full bg-[#c1d1c8]/20 blur-xl"
      />
      <div
        aria-hidden="true"
        className="animate-cloud absolute right-[4%] top-[54%] h-8 w-1/2 rounded-full bg-[#d7c5a2]/20 blur-lg"
        style={{ animationDelay: "-13s" }}
      />

      {/* Ridge line + the lamplit path (Psalm 119:105) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 400 120"
        preserveAspectRatio="none"
        className="absolute inset-x-0 bottom-0 h-[34%] w-full"
      >
        <path d="M0 120 L0 74 L70 30 L128 68 L190 22 L258 70 L316 40 L400 84 L400 120 Z" fill="#6E8A83" opacity="0.55" />
        <path d="M0 120 L0 92 L90 52 L160 88 L240 46 L320 90 L400 62 L400 120 Z" fill="#315A65" opacity="0.86" />
        <path d="M0 120 L0 104 L110 74 L210 102 L300 72 L400 100 L400 120 Z" fill="#1B343D" />
        {/* A winding trail of lamplight climbing the ridge, ending in a lantern */}
        <path
          d="M30 118 C 64 112, 58 98, 92 90 S 138 76, 152 64 S 172 50, 186 44"
          fill="none"
          stroke="#F3CB85"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeDasharray="0.2 5.5"
          opacity="0.95"
        />
        <circle cx="189" cy="42" r="5.5" fill="rgba(243,203,133,0.3)" className="animate-lantern" />
        <circle cx="189" cy="42" r="1.8" fill="#fff5dc" className="animate-lantern" />
      </svg>

      {/* Motes of lamplight in the reading air */}
      <span aria-hidden="true" className="animate-firefly-a absolute left-[22%] top-[62%] h-[4px] w-[4px] rounded-full bg-[#f0c47b] shadow-[0_0_9px_2px_rgba(190,126,55,0.45)]" />
      <span aria-hidden="true" className="animate-firefly-b absolute left-[72%] top-[48%] h-[3px] w-[3px] rounded-full bg-[#f0c47b] shadow-[0_0_8px_2px_rgba(190,126,55,0.4)]" />

      {/* Folio metadata — sits on the deep zenith, so it reads in cream */}
      <div className="absolute inset-x-0 top-0 z-10 flex items-start justify-between p-5">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#F6E9D5]">Today’s reading</p>
          <p className="mt-2 text-[14px] font-medium text-[#FAF6EE]">
            {greeting}, {displayName}
          </p>
          <p className="text-[11px] text-[#D7E4DD]">A quieter way to study</p>
        </div>
        {sabbathChip && (
          <span className="rounded-full border border-white/15 bg-black/20 px-3 py-1 text-[11px] font-semibold text-[#F8D798] backdrop-blur-sm">
            {sabbathChip}
          </span>
        )}
      </div>

      {/* The verse */}
      <div className="relative z-10 flex min-h-[360px] flex-col items-center justify-center px-7 pb-16 pt-20 text-center sm:min-h-[410px] sm:px-20">
        <div key={index} className="w-full animate-verse-in">
          <p
            ref={verseRef}
            className="mx-auto max-w-2xl font-display text-[20px] leading-[1.52] text-[#19272D] [text-wrap:balance] sm:text-[26px]"
            style={{ textShadow: "0 2px 16px rgba(255,255,255,0.65)" }}
          >
            “{verse.text}”
          </p>
          <p className="mt-4">
            <span className="rounded-full bg-[#19272D]/[0.92] px-3.5 py-1.5 text-[11px] font-bold tracking-[0.08em] text-[#FAF6EE] backdrop-blur-sm">
              {verse.reference} · KJV
            </span>
          </p>
        </div>
      </div>

      {/* Desktop chevrons (appear on hover) */}
      <button
        aria-label="Previous verse"
        onClick={() => go(-1)}
        className="absolute left-3 top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 text-[#FAF6EE] opacity-0 transition hover:bg-white/15 group-hover:opacity-100 sm:flex"
      >
        <Icon name="chevron-left" size={20} />
      </button>
      <button
        aria-label="Next verse"
        onClick={() => go(1)}
        className="absolute right-3 top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 text-[#FAF6EE] opacity-0 transition hover:bg-white/15 group-hover:opacity-100 sm:flex"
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
        style={{ background: "linear-gradient(to top, rgba(14,28,34,0.74), transparent)" }}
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
              className="flex h-9 w-9 items-center justify-center rounded-full text-[#F1EEE6] transition hover:bg-white/15 hover:text-white"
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
                  speaking ? "text-[#F8D798]" : "text-[#F1EEE6] hover:text-white"
                }`}
              >
                <Icon name={speaking ? "close" : "speaker"} size={17} />
              </button>
            )}
          </div>
          {/* Porcelain chip — a light pill with ink text reads on both the
              ridge and the lamp-gold band it can straddle. */}
          <span className="rounded-full bg-[#FAF6EE]/[0.88] px-2.5 py-1 text-[11px] font-bold tabular-nums text-[#19272D] backdrop-blur-sm">
            {index + 1} / {VERSES.length}
          </span>
        </div>
        <div className="h-[3px] w-full bg-white/25">
          <div
            key={index}
            className="animate-verse-progress motion-reduce:hidden h-full bg-gradient-to-r from-[#B56F2D] to-[#F1C678]"
            style={{ animationDuration: `${HOLD_MS}ms` }}
          />
        </div>
      </div>
    </section>
  );
}
