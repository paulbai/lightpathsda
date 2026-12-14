"use client";
// app/(main)/bible/page.tsx — the Bible (KJV, public domain, offline-capable).
// Books load on demand and are cached by the service worker for offline reading.
import Link from "next/link";
import { useEffect, useState } from "react";

import { PageHeader } from "@/components/layout/PageHeader";
import { Icon } from "@/components/ui/Icon";
import {
  TRANSLATIONS,
  getTranslation,
  readLastPosition,
  setTranslation,
  type LastRead,
  type Translation,
} from "@/lib/bible";
import { BIBLE_BOOKS } from "@/lib/data/bible-manifest";

export default function BiblePage() {
  const [query, setQuery] = useState("");
  const [edition, setEdition] = useState<Translation>("kjv");
  const [lastRead, setLastRead] = useState<LastRead | null>(null);

  // Client-only reads (localStorage) after mount.
  useEffect(() => {
    setEdition(getTranslation());
    setLastRead(readLastPosition());
  }, []);

  function chooseEdition(t: Translation) {
    setEdition(t);
    setTranslation(t);
  }

  const q = query.trim().toLowerCase();
  const filtered = q
    ? BIBLE_BOOKS.filter((b) => b.name.toLowerCase().includes(q))
    : BIBLE_BOOKS;
  const testaments = [
    { key: "OT" as const, label: "Old Testament" },
    { key: "NT" as const, label: "New Testament" },
  ];

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <PageHeader
        title="The Bible"
        subtitle={`${TRANSLATIONS[edition].name} · reads offline once opened`}
      />

      {/* Edition toggle — public-domain editions only (NKJV awaits licensing). */}
      <div className="glass flex rounded-2xl p-1" role="tablist" aria-label="Bible edition">
        {(Object.keys(TRANSLATIONS) as Translation[]).map((t) => {
          const active = edition === t;
          return (
            <button
              key={t}
              role="tab"
              aria-selected={active}
              onClick={() => chooseEdition(t)}
              className={`flex-1 rounded-xl px-3 py-2 text-center transition ${
                active ? "bg-brand-navy text-brand-cream shadow-glass" : "text-brand-slate"
              }`}
            >
              <span className="block text-[14px] font-semibold">{TRANSLATIONS[t].label}</span>
              <span className={`block text-[10.5px] ${active ? "text-brand-cream/70" : "text-muted"}`}>
                {TRANSLATIONS[t].tagline}
              </span>
            </button>
          );
        })}
      </div>

      {lastRead && !q && (
        <Link
          href={`/bible/${lastRead.slug}/${lastRead.chapter}`}
          className="glass flex items-center justify-between rounded-3xl p-4 transition active:translate-y-px"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-gold/20 text-brand-amber shadow-soft">
              <Icon name="bible" size={20} />
            </span>
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wide text-muted">
                Continue reading
              </p>
              <p className="font-display text-[15px] text-brand-navy">
                {lastRead.name} {lastRead.chapter}
              </p>
            </div>
          </div>
          <Icon name="chevron-right" size={18} className="text-brand-muted" />
        </Link>
      )}

      <div>
        <label htmlFor="book-search" className="mb-2 block text-[11px] font-bold uppercase tracking-[0.13em] text-brand-amber">
          Find a book
        </label>
        <input
          id="book-search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Start typing Genesis, John, Romans…"
          className="w-full rounded-xl field-surface px-4 py-3 text-brand-navy shadow-soft-inset outline-none placeholder:text-muted focus:ring-2 focus:ring-brand-gold/50"
        />
      </div>

      {testaments.map(({ key, label }) => {
        const books = filtered.filter((b) => b.testament === key);
        if (books.length === 0) return null;
        return (
          <section key={key}>
            <h2 className="mb-2 px-1 font-display text-lg text-brand-navy">{label}</h2>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {books.map((book) => (
                <Link
                  key={book.slug}
                  href={`/bible/${book.slug}`}
                  className="glass rounded-2xl px-3.5 py-3 transition active:translate-y-px"
                >
                  <p className="truncate text-[14px] font-semibold text-brand-navy">
                    {book.name}
                  </p>
                  <p className="text-[11px] text-muted">
                    {book.chapters} chapter{book.chapters > 1 ? "s" : ""}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
