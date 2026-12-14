"use client";
// app/(main)/prayer/page.tsx — private prayer list.
//
// Like the Journal: device-local only (localStorage), never sent to a server.
// Requests can be marked answered — they move to a quiet gratitude section.
import { useEffect, useState } from "react";

import { PageHeader } from "@/components/layout/PageHeader";
import { GlassCard } from "@/components/ui/GlassCard";
import { Icon } from "@/components/ui/Icon";

interface Prayer {
  id: string;
  text: string;
  created_at: string;
  answered_at?: string | null;
}

const STORE_KEY = "lp_prayers";

function load(): Prayer[] {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    return raw ? (JSON.parse(raw) as Prayer[]) : [];
  } catch {
    return [];
  }
}
function persist(items: Prayer[]) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(items));
  } catch {
    /* storage blocked */
  }
}
function shortDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short" });
}

export default function PrayerPage() {
  const [items, setItems] = useState<Prayer[]>([]);
  const [draft, setDraft] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setItems(load());
    setReady(true);
  }, []);

  function update(next: Prayer[]) {
    setItems(next);
    persist(next);
  }

  function add() {
    const text = draft.trim();
    if (!text) return;
    update([
      { id: crypto.randomUUID(), text, created_at: new Date().toISOString(), answered_at: null },
      ...items,
    ]);
    setDraft("");
  }

  const active = items.filter((p) => !p.answered_at);
  const answered = items.filter((p) => p.answered_at);

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <PageHeader title="Prayer" subtitle="Your requests, kept only on this device" />

      <GlassCard className="p-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            add();
          }}
          className="space-y-2"
        >
          <label htmlFor="prayer-request" className="block text-sm font-medium text-brand-navy">
            Prayer request
          </label>
          <div className="flex items-end gap-2">
            <input
              id="prayer-request"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Share what is on your heart…"
              className="min-w-0 flex-1 rounded-2xl field-surface px-4 py-3 text-brand-navy shadow-soft-inset outline-none placeholder:text-muted focus:ring-2 focus:ring-brand-gold/50"
            />
            <button
              type="submit"
              disabled={!draft.trim()}
              aria-label="Add prayer"
              className="btn-gold flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl disabled:opacity-50"
            >
              <Icon name="prayer" size={20} />
            </button>
          </div>
        </form>
      </GlassCard>

      {ready && active.length === 0 && answered.length === 0 && (
        <p className="rounded-2xl bg-brand-navy/5 px-4 py-8 text-center text-sm text-muted">
          “Casting all your care upon him; for he careth for you.” — 1 Peter 5:7
        </p>
      )}

      {active.length > 0 && (
        <ul className="space-y-2">
          {active.map((p) => (
            <li key={p.id}>
              <GlassCard className="flex items-center gap-3 p-4 animate-fade-up">
                <button
                  onClick={() =>
                    update(
                      items.map((x) =>
                        x.id === p.id ? { ...x, answered_at: new Date().toISOString() } : x,
                      ),
                    )
                  }
                  aria-label="Mark answered"
                  title="Mark answered"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-brand-muted/40 text-brand-muted transition hover:border-category-mission hover:text-category-mission-ink"
                >
                  <Icon name="check" size={15} />
                </button>
                <p className="min-w-0 flex-1 text-[15px] leading-snug text-brand-slate">{p.text}</p>
                <span className="shrink-0 text-[11px] text-muted">{shortDate(p.created_at)}</span>
                <button
                  onClick={() => update(items.filter((x) => x.id !== p.id))}
                  aria-label="Delete"
                  className="shrink-0 text-brand-muted transition hover:text-category-education-ink"
                >
                  <Icon name="close" size={15} />
                </button>
              </GlassCard>
            </li>
          ))}
        </ul>
      )}

      {answered.length > 0 && (
        <section>
          <h2 className="mb-2 px-1 font-display text-lg text-brand-navy">Answered 🙏</h2>
          <ul className="space-y-2">
            {answered.map((p) => (
              <li key={p.id}>
                <GlassCard className="flex items-center gap-3 p-4 opacity-80">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-category-mission/15 text-category-mission-ink">
                    <Icon name="check" size={15} />
                  </span>
                  <p className="min-w-0 flex-1 text-[15px] leading-snug text-brand-slate line-through decoration-brand-muted/40">
                    {p.text}
                  </p>
                  <span className="shrink-0 text-[11px] text-muted">
                    {p.answered_at ? shortDate(p.answered_at) : ""}
                  </span>
                  <button
                    onClick={() => update(items.filter((x) => x.id !== p.id))}
                    aria-label="Delete"
                    className="shrink-0 text-brand-muted transition hover:text-category-education-ink"
                  >
                    <Icon name="close" size={15} />
                  </button>
                </GlassCard>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
