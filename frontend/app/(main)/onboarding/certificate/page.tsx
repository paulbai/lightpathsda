"use client";
// app/(main)/onboarding/certificate/page.tsx — journey completion certificate.
// PRD §5.3.3: a certificate the believer can print / save as PDF and present
// to their pastor. Print styles strip the app chrome automatically.
import Link from "next/link";
import { useEffect, useState } from "react";

import { useDevice } from "@/components/providers/DeviceProvider";
import { Icon } from "@/components/ui/Icon";
import { isJourneyComplete, loadProgress } from "@/lib/onboarding";

export default function CertificatePage() {
  const { displayName } = useDevice();
  const [complete, setComplete] = useState<boolean | null>(null);
  const [dateStr, setDateStr] = useState("");

  useEffect(() => {
    setComplete(isJourneyComplete(loadProgress()));
    setDateStr(
      new Date().toLocaleDateString(undefined, {
        day: "numeric",
        month: "long",
        year: "numeric",
      }),
    );
  }, []);

  if (complete === null) return null;

  if (!complete) {
    return (
      <div className="mx-auto max-w-md space-y-4 pt-10 text-center">
        <p className="text-[15px] text-brand-slate">
          The certificate unlocks when all nine stages are complete.
        </p>
        <Link href="/onboarding" className="btn-gold inline-block rounded-2xl px-5 py-3 font-semibold">
          Back to the journey
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div
        className="relative overflow-hidden rounded-[2rem] p-8 text-center shadow-glass-lg sm:p-12"
        style={{
          // Morning parchment: a breath of dawn mint at the head, warming to
          // lamp gold at the foot. Light throughout so the ink text clears
          // 4.5:1 on screen and on paper.
          background:
            "linear-gradient(180deg, #EAF2F1 0%, #FBF6EE 32%, #FDF0DE 62%, #FBE3BE 86%, #F7D49B 100%)",
        }}
      >
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-brand-gold/20 text-brand-amber">
          <Icon name="lamp" size={34} />
        </div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-brand-amber">
          Certificate of Completion
        </p>
        <h1 className="mt-4 font-display text-3xl text-brand-navy">{displayName}</h1>
        <p className="mx-auto mt-4 max-w-md text-[14.5px] leading-relaxed text-brand-slate">
          has completed the <strong>New Believer Path</strong> — a nine-stage journey
          through the foundations of the Seventh-day Adventist faith: the Scriptures,
          the Godhead, salvation by grace, the Sabbath, wholeness, prophecy, and the
          church community.
        </p>
        <p className="mt-6 font-display text-[13.5px] italic text-brand-amber">
          “Thy word is a lamp unto my feet, and a light unto my path.” — Psalm 119:105
        </p>
        <div className="mt-8 flex items-end justify-between text-left text-[12px] text-brand-slate">
          <div>
            <p className="border-t border-brand-navy/30 pt-1.5">Date: {dateStr}</p>
          </div>
          <div>
            <p className="border-t border-brand-navy/30 pt-1.5">Pastor / Elder</p>
          </div>
        </div>
        {/* Body ink, not muted: this line sits on the gold foot of the
            parchment, where --muted would drop to 4.5:1. */}
        <p className="mt-6 text-[10.5px] text-brand-slate">
          LightPath SDA · a study companion — presented for pastoral follow-up
        </p>
      </div>

      <div className="no-print flex gap-3">
        <button
          onClick={() => window.print()}
          className="btn-gold flex flex-1 items-center justify-center gap-2 rounded-2xl px-5 py-3 font-semibold"
        >
          <Icon name="download" size={18} />
          Print / Save as PDF
        </button>
        <Link
          href="/onboarding"
          className="btn-soft flex items-center justify-center rounded-2xl px-5 py-3 text-sm font-medium text-brand-navy"
        >
          Back
        </Link>
      </div>

      <p className="no-print rounded-2xl bg-brand-navy/5 px-4 py-3 text-center text-xs text-muted">
        Take this to your local pastor — they&apos;ll be delighted, and can walk
        with you toward baptism.
      </p>
    </div>
  );
}
