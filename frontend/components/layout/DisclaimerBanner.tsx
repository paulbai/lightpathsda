"use client";
// components/layout/DisclaimerBanner.tsx
//
// One-time doctrinal disclaimer (PRD §6). Shown ONCE per device, immediately
// after the welcome screen, then never again unless the browser is cleared.
import { useEffect, useState } from "react";

import { useDevice } from "@/components/providers/DeviceProvider";
import { Icon } from "@/components/ui/Icon";
import { hasSeenDisclaimer, markDisclaimerSeen } from "@/lib/device/identity";

export function DisclaimerBanner() {
  const { deviceId } = useDevice();
  const [show, setShow] = useState(false);

  // Only AFTER the welcome screen (PRD §6 — "shown once per device after the
  // name screen"). Depending on the context's deviceId means this also fires
  // the moment a first-time user registers, without a page reload.
  useEffect(() => {
    if (deviceId && !hasSeenDisclaimer()) setShow(true);
  }, [deviceId]);

  if (!show) return null;

  const dismiss = () => {
    markDisclaimerSeen();
    setShow(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-brand-navy/30 p-4 sm:items-center">
      <div className="glass-strong w-full max-w-md rounded-3xl p-6 shadow-glass-lg animate-fade-up">
        <div className="mb-4 flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-gold/20 text-brand-amber">
            <Icon name="lamp" size={24} />
          </span>
          <h2 className="font-display text-xl text-brand-navy">A word before we begin</h2>
        </div>

        <p className="text-[15px] leading-relaxed text-brand-slate">
          LightPath SDA is a study aid grounded in Scripture, the Spirit of Prophecy,
          and the Church Manual. It is a tool for study, not a replacement for the Holy
          Spirit, pastoral counsel, or community of faith.
        </p>
        <p className="mt-3 text-sm italic text-muted">
          &ldquo;Beloved, believe not every spirit, but try the spirits whether they
          are of God.&rdquo; — 1 John 4:1
        </p>

        <button
          onClick={dismiss}
          className="btn-gold mt-6 flex w-full items-center justify-center gap-2 rounded-2xl px-5 py-3 font-semibold"
        >
          <Icon name="check" size={20} />
          I understand
        </button>
      </div>
    </div>
  );
}
