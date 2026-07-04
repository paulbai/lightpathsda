"use client";
// components/sermon/SermonForm.tsx — sermon inputs (PRD §5.5.2).
import { useState } from "react";

import { GlassCard } from "@/components/ui/GlassCard";
import { Icon } from "@/components/ui/Icon";
import type { SermonAudience, SermonLength } from "@/types/domain";

const AUDIENCES: { value: SermonAudience; label: string }[] = [
  { value: "general", label: "General Congregation" },
  { value: "youth", label: "Youth" },
  { value: "children", label: "Children" },
  { value: "new_members", label: "New Members" },
  { value: "prayer_meeting", label: "Prayer Meeting" },
];

const LENGTHS: { value: SermonLength; label: string }[] = [
  { value: "short", label: "Short · 15–20 min" },
  { value: "standard", label: "Standard · 30–40 min" },
  { value: "extended", label: "Extended · 45–60 min" },
];

const inputCls =
  "w-full rounded-2xl border border-white/60 bg-white/70 px-4 py-3 text-brand-navy shadow-soft-inset outline-none placeholder:text-muted focus:ring-2 focus:ring-brand-gold/50";

export function SermonForm({
  onGenerate,
  loading,
}: {
  onGenerate: (v: {
    primaryScripture: string;
    theme: string;
    audience: SermonAudience;
    length: SermonLength;
  }) => void;
  loading: boolean;
}) {
  const [scripture, setScripture] = useState("");
  const [theme, setTheme] = useState("");
  const [audience, setAudience] = useState<SermonAudience>("general");
  const [length, setLength] = useState<SermonLength>("standard");

  return (
    <GlassCard className="p-5">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (scripture.trim().length >= 2 && !loading)
            onGenerate({ primaryScripture: scripture.trim(), theme: theme.trim(), audience, length });
        }}
        className="space-y-3"
      >
        <div>
          <label className="mb-1 block text-sm font-medium text-brand-navy">
            Primary Scripture
          </label>
          <input
            value={scripture}
            onChange={(e) => setScripture(e.target.value)}
            placeholder="e.g. Romans 8:28–39, John 14:1–3"
            className={inputCls}
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-brand-navy">
            Theme <span className="text-muted">(optional)</span>
          </label>
          <input
            value={theme}
            onChange={(e) => setTheme(e.target.value)}
            placeholder="e.g. Assurance of Salvation"
            className={inputCls}
          />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-brand-navy">Audience</label>
            <select
              value={audience}
              onChange={(e) => setAudience(e.target.value as SermonAudience)}
              className={inputCls}
            >
              {AUDIENCES.map((a) => (
                <option key={a.value} value={a.value}>{a.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-brand-navy">Length</label>
            <select
              value={length}
              onChange={(e) => setLength(e.target.value as SermonLength)}
              className={inputCls}
            >
              {LENGTHS.map((l) => (
                <option key={l.value} value={l.value}>{l.label}</option>
              ))}
            </select>
          </div>
        </div>
        <button
          type="submit"
          disabled={loading || scripture.trim().length < 2}
          className="btn-gold flex w-full items-center justify-center gap-2 rounded-2xl px-5 py-3 font-semibold disabled:opacity-60"
        >
          {loading ? "Building your framework…" : "Generate sermon framework"}
          {!loading && <Icon name="scroll" size={18} />}
        </button>
      </form>
    </GlassCard>
  );
}
