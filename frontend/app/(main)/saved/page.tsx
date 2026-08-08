"use client";
// app/(main)/saved/page.tsx — saved lesson packages & sermon frameworks.
// Reads the device-local stores written by ExportBar (up to 20 each,
// PRD §5.4.3). Tap to view (with editing + export), or delete.
import { useEffect, useState } from "react";

import { PageHeader } from "@/components/layout/PageHeader";
import { LessonOutput } from "@/components/sabbath-school/LessonOutput";
import { GlassCard } from "@/components/ui/GlassCard";
import { Icon } from "@/components/ui/Icon";
import type { LessonPackage } from "@/types/domain";

const STORES = [
  { key: "lp_saved_lessons", label: "Sabbath School lessons", icon: "book" as const },
  { key: "lp_saved_sermons", label: "Sermon frameworks", icon: "scroll" as const },
];

function load(key: string): LessonPackage[] {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as LessonPackage[]) : [];
  } catch {
    return [];
  }
}

export default function SavedPage() {
  const [stores, setStores] = useState<Record<string, LessonPackage[]>>({});
  const [open, setOpen] = useState<{ key: string; index: number } | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const loaded: Record<string, LessonPackage[]> = {};
    for (const s of STORES) loaded[s.key] = load(s.key);
    setStores(loaded);
    setReady(true);
  }, []);

  function remove(key: string, index: number) {
    const next = { ...stores, [key]: stores[key].filter((_, i) => i !== index) };
    setStores(next);
    try {
      localStorage.setItem(key, JSON.stringify(next[key]));
    } catch {
      /* storage blocked */
    }
  }

  if (open) {
    const pkg = stores[open.key]?.[open.index];
    if (!pkg) {
      setOpen(null);
      return null;
    }
    return (
      <div className="mx-auto max-w-3xl space-y-5">
        <button
          onClick={() => setOpen(null)}
          className="no-print flex items-center gap-1.5 text-sm font-medium text-brand-muted transition hover:text-brand-navy"
        >
          <Icon name="chevron-left" size={16} />
          All saved items
        </button>
        <LessonOutput pkg={pkg} storeKey={open.key} />
      </div>
    );
  }

  const empty = ready && STORES.every((s) => (stores[s.key] ?? []).length === 0);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader title="Saved" subtitle="Lesson packages and sermons kept on this device" />

      {empty && (
        <p className="rounded-2xl bg-brand-navy/5 px-4 py-8 text-center text-sm text-muted">
          Nothing saved yet. Generate a lesson or sermon, then tap “Save”.
        </p>
      )}

      {STORES.map((store) => {
        const items = stores[store.key] ?? [];
        if (items.length === 0) return null;
        return (
          <section key={store.key}>
            <h2 className="mb-2 px-1 font-display text-lg text-brand-navy">{store.label}</h2>
            <ul className="space-y-2">
              {items.map((pkg, i) => (
                <li key={`${pkg.title}-${i}`}>
                  <GlassCard className="flex items-center gap-3 p-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-brand-gold/20 text-brand-amber shadow-soft">
                      <Icon name={store.icon} size={18} />
                    </span>
                    <button
                      onClick={() => setOpen({ key: store.key, index: i })}
                      className="min-w-0 flex-1 text-left"
                    >
                      <p className="truncate font-display text-[15px] text-brand-navy">
                        {pkg.title}
                      </p>
                      <p className="text-xs text-muted">
                        {pkg.sections.length} sections
                        {pkg.theme ? ` · ${pkg.theme}` : ""}
                      </p>
                    </button>
                    <button
                      onClick={() => remove(store.key, i)}
                      aria-label="Delete"
                      className="shrink-0 text-brand-muted transition hover:text-category-education-ink"
                    >
                      <Icon name="close" size={16} />
                    </button>
                  </GlassCard>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
