"use client";
// components/sabbath-school/SabbathForm.tsx — lesson inputs.
// `prefill` lets the current-quarter week chips drop a lesson straight in.
import { useEffect, useState } from "react";

import { GlassCard } from "@/components/ui/GlassCard";
import { Icon } from "@/components/ui/Icon";

export function SabbathForm({
  onGenerate,
  loading,
  prefill,
}: {
  onGenerate: (title: string, theme: string) => void;
  loading: boolean;
  prefill?: { title: string; theme: string } | null;
}) {
  const [title, setTitle] = useState("");
  const [theme, setTheme] = useState("");

  useEffect(() => {
    if (prefill) {
      setTitle(prefill.title);
      setTheme(prefill.theme);
    }
  }, [prefill]);

  return (
    <GlassCard className="p-5">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (title.trim().length >= 2 && !loading) onGenerate(title.trim(), theme.trim());
        }}
        className="space-y-3"
      >
        <div>
          <label htmlFor="lesson-title" className="mb-1 block text-sm font-medium text-brand-navy">
            Lesson title
          </label>
          <input
            id="lesson-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. The Sabbath, Righteousness by Faith"
            className="w-full rounded-2xl field-surface px-4 py-3 text-brand-navy shadow-soft-inset outline-none placeholder:text-muted focus:ring-2 focus:ring-brand-gold/50"
          />
        </div>
        <div>
          <label htmlFor="quarterly-theme" className="mb-1 block text-sm font-medium text-brand-navy">
            Quarterly theme <span className="text-muted">(optional)</span>
          </label>
          <input
            id="quarterly-theme"
            value={theme}
            onChange={(e) => setTheme(e.target.value)}
            placeholder="e.g. Worship, The Great Controversy"
            className="w-full rounded-2xl field-surface px-4 py-3 text-brand-navy shadow-soft-inset outline-none placeholder:text-muted focus:ring-2 focus:ring-brand-gold/50"
          />
        </div>
        <button
          type="submit"
          disabled={loading || title.trim().length < 2}
          className="btn-gold flex w-full items-center justify-center gap-2 rounded-2xl px-5 py-3 font-semibold disabled:opacity-60"
        >
          {loading ? "Preparing your lesson…" : "Generate lesson package"}
          {!loading && <Icon name="book" size={18} />}
        </button>
      </form>
    </GlassCard>
  );
}
