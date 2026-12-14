"use client";
// app/(main)/journal/page.tsx — private study journal.
//
// Entries live in localStorage only — consistent with the no-account model
// ("your progress is saved on this device"). Nothing is sent to any server.
import { useEffect, useState } from "react";

import { PageHeader } from "@/components/layout/PageHeader";
import { GlassCard } from "@/components/ui/GlassCard";
import { Icon } from "@/components/ui/Icon";
import type { JournalEntry } from "@/types/domain";

const STORE_KEY = "lp_journal";

function load(): JournalEntry[] {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    return raw ? (JSON.parse(raw) as JournalEntry[]) : [];
  } catch {
    return [];
  }
}

function persist(entries: JournalEntry[]) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(entries));
  } catch {
    /* storage full/blocked — entry stays in memory for the session */
  }
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function JournalPage() {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [draft, setDraft] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setEntries(load());
    setReady(true);
  }, []);

  function add() {
    const text = draft.trim();
    if (!text) return;
    const entry: JournalEntry = {
      id: crypto.randomUUID(),
      text,
      created_at: new Date().toISOString(),
    };
    const next = [entry, ...entries];
    setEntries(next);
    persist(next);
    setDraft("");
  }

  function remove(id: string) {
    const next = entries.filter((e) => e.id !== id);
    setEntries(next);
    persist(next);
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <PageHeader
        title="Journal"
        subtitle="Private reflections — saved only on this device"
      />

      <GlassCard className="p-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            add();
          }}
        >
          <label htmlFor="journal-reflection" className="mb-2 block text-sm font-medium text-brand-navy">
            Today&apos;s reflection
          </label>
          <textarea
            id="journal-reflection"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={3}
            placeholder="What is God teaching you today?"
            className="w-full resize-none rounded-2xl field-surface px-4 py-3 text-brand-navy shadow-soft-inset outline-none placeholder:text-muted focus:ring-2 focus:ring-brand-gold/50"
          />
          <div className="mt-2 flex justify-end">
            <button
              type="submit"
              disabled={!draft.trim()}
              className="btn-gold flex items-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-semibold disabled:opacity-50"
            >
              <Icon name="journal" size={16} />
              Save reflection
            </button>
          </div>
        </form>
      </GlassCard>

      {ready && entries.length === 0 && (
        <p className="rounded-2xl bg-brand-navy/5 px-4 py-8 text-center text-sm text-muted">
          Your reflections will appear here. They never leave this device.
        </p>
      )}

      <ul className="space-y-3">
        {entries.map((entry) => (
          <li key={entry.id}>
            <GlassCard className="p-4 animate-fade-up">
              <div className="flex items-start justify-between gap-3">
                <span className="text-xs text-muted">{formatDate(entry.created_at)}</span>
                <button
                  onClick={() => remove(entry.id)}
                  aria-label="Delete entry"
                  className="text-brand-muted transition hover:text-category-education-ink"
                >
                  <Icon name="close" size={16} />
                </button>
              </div>
              <p className="mt-1.5 whitespace-pre-wrap text-[15px] leading-relaxed text-brand-slate">
                {entry.text}
              </p>
            </GlassCard>
          </li>
        ))}
      </ul>
    </div>
  );
}
