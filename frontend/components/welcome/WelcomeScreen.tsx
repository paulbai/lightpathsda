"use client";
// components/welcome/WelcomeScreen.tsx
//
// First visit only (PRD §5.0). One optional name field + one button. The
// button is enabled immediately — the name is never required. On submit we
// generate the device_id, store the name, register with the backend, and go
// straight to /chat. No account, no password, no email.
import { useRouter } from "next/navigation";
import { useState } from "react";

import { useDevice } from "@/components/providers/DeviceProvider";
import { Icon } from "@/components/ui/Icon";

export default function WelcomeScreen({ onDone }: { onDone?: () => void }) {
  const router = useRouter();
  const { register } = useDevice();
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);

  async function start() {
    if (busy) return;
    setBusy(true);
    await register(name); // initDeviceId + setDisplayName + POST /device/register
    if (onDone) onDone(); // reveal the home hub in place
    else router.push("/");
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto p-5"
      style={{
        background:
          "radial-gradient(75% 52% at 74% 86%, rgba(190,126,55,0.6), transparent 62%), radial-gradient(60% 48% at 12% 0%, rgba(53,95,110,0.82), transparent 64%), linear-gradient(145deg, #102127 0%, #1A333C 58%, #284C55 100%)",
      }}
    >
      <div className="relative w-full max-w-sm overflow-hidden rounded-[1.5rem] border border-white/15 bg-[#FAF6EE] p-8 text-center shadow-glass-lg animate-fade-up">
        <span aria-hidden="true" className="absolute right-0 top-0 h-24 w-24 rounded-bl-[6rem] bg-brand-gold/15" />
        <p className="page-kicker justify-center text-brand-amber">A private place to study</p>
        <span className="relative mx-auto mb-5 mt-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-gold/15 text-brand-amber shadow-soft">
          <Icon name="lamp" size={34} />
        </span>

        <h1 className="font-display text-3xl text-brand-navy">Begin with the Word.</h1>
        <p className="mt-3 text-[15px] leading-relaxed text-brand-slate">Your study desk is ready. What should we call you?</p>

        <form
          className="mt-6"
          onSubmit={(e) => {
            e.preventDefault();
            void start();
          }}
        >
          <label className="mb-2 block text-left text-xs font-bold uppercase tracking-[0.12em] text-brand-amber" htmlFor="welcome-name">
            Your name <span className="text-muted normal-case tracking-normal">(optional)</span>
          </label>
          <input
            id="welcome-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Sister Mary, Pastor Kofi"
            autoComplete="name"
            enterKeyHint="go"
            className="w-full rounded-xl field-surface px-4 py-3 text-left text-brand-navy shadow-soft-inset outline-none placeholder:text-muted focus:ring-2 focus:ring-brand-gold/50"
          />

          <button
            type="submit"
            disabled={busy}
            className="btn-gold mt-4 flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 font-semibold disabled:opacity-70"
          >
            {busy ? "Opening…" : "Start Studying"}
            {!busy && <Icon name="chevron-right" size={20} />}
          </button>
        </form>

        <p className="mt-5 text-xs leading-relaxed text-muted">
          No account. No password. Your reflections stay on this device.
        </p>

        <p className="mt-6 border-t border-brand-navy/10 pt-5 text-[11px] italic text-muted">
          &ldquo;Thy word is a lamp unto my feet, and a light unto my path.&rdquo;
          <br />— Psalm 119:105
        </p>
      </div>
    </div>
  );
}
