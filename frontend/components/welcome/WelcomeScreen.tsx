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
          "linear-gradient(180deg, #131f38 0%, #1B2A4A 34%, #3d3f66 56%, #8a6a5c 74%, #c98d52 88%, #e8b878 100%)",
      }}
    >
      <div className="glass-strong w-full max-w-sm rounded-3xl p-8 text-center shadow-glass-lg animate-fade-up">
        <span className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-brand-gold/15 text-brand-gold shadow-soft">
          <Icon name="lamp" size={34} />
        </span>

        <h1 className="font-display text-2xl text-brand-navy">LightPath SDA</h1>
        <p className="mt-2 text-[15px] text-brand-slate">Welcome. What can we call you?</p>

        <form
          className="mt-6"
          onSubmit={(e) => {
            e.preventDefault();
            void start();
          }}
        >
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Sister Mary, Pastor Kofi"
            autoComplete="name"
            enterKeyHint="go"
            className="w-full rounded-2xl border border-white/60 bg-white/70 px-4 py-3 text-center text-brand-navy shadow-soft-inset outline-none placeholder:text-muted focus:ring-2 focus:ring-brand-gold/50"
          />

          <button
            type="submit"
            disabled={busy}
            className="btn-gold mt-4 flex w-full items-center justify-center gap-2 rounded-2xl px-5 py-3 font-semibold disabled:opacity-70"
          >
            {busy ? "Opening…" : "Start Studying"}
            {!busy && <Icon name="chevron-right" size={20} />}
          </button>
        </form>

        <p className="mt-5 text-xs leading-relaxed text-muted">
          No account needed.
          <br />
          Your progress is saved on this device.
        </p>

        <p className="mt-6 text-[11px] italic text-muted">
          &ldquo;Thy word is a lamp unto my feet, and a light unto my path.&rdquo;
          <br />— Psalm 119:105
        </p>
      </div>
    </div>
  );
}
