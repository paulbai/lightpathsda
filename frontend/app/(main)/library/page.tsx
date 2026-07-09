"use client";
// app/(main)/library/page.tsx — the Library.
//
// In-app: the full KJV Bible and the 28 Fundamental Beliefs (plain-language
// summaries; official wording linked). Official links: Ellen G. White's
// foundational books (public domain, free at egwwritings.org) and the Church
// Manual (copyright GC — linked, not reproduced). Full EGW text lands in-app
// with the licensed corpus ingest.
import Link from "next/link";
import { useState } from "react";

import { PageHeader } from "@/components/layout/PageHeader";
import { GlassCard } from "@/components/ui/GlassCard";
import { Icon } from "@/components/ui/Icon";
import {
  BELIEFS,
  BELIEFS_OFFICIAL_URL,
  CHURCH_MANUAL_URL,
  EGW_BOOKS,
  EGW_OFFICIAL_URL,
} from "@/lib/data/library";

export default function LibraryPage() {
  const [openBelief, setOpenBelief] = useState<number | null>(null);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader title="Library" subtitle="Scripture, beliefs, and the writings that shaped us" />

      {/* Read in the app */}
      <Link
        href="/bible"
        className="glass flex items-center justify-between rounded-3xl p-5 transition active:translate-y-px hover:shadow-glass-lg"
      >
        <div className="flex items-center gap-4">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-gold/20 text-brand-gold shadow-soft">
            <Icon name="bible" size={24} />
          </span>
          <div>
            <p className="font-display text-lg text-brand-navy">The Holy Bible</p>
            <p className="text-sm text-muted">King James Version · 66 books · reads offline</p>
          </div>
        </div>
        <Icon name="chevron-right" size={20} className="text-brand-muted" />
      </Link>

      {/* 28 Fundamental Beliefs */}
      <section>
        <div className="mb-2 flex items-center justify-between px-1">
          <h2 className="font-display text-lg text-brand-navy">The 28 Fundamental Beliefs</h2>
          <a
            href={BELIEFS_OFFICIAL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-medium text-brand-muted transition hover:text-brand-navy"
          >
            Official wording ↗
          </a>
        </div>
        <GlassCard className="divide-y divide-white/50 overflow-hidden p-1.5">
          {BELIEFS.map((belief) => {
            const open = openBelief === belief.n;
            return (
              <div key={belief.n}>
                <button
                  onClick={() => setOpenBelief(open ? null : belief.n)}
                  aria-expanded={open}
                  className="flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition hover:bg-white/40"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-gold/20 text-[11px] font-bold text-[#9a7d2e]">
                    {belief.n}
                  </span>
                  <span className="flex-1 text-[14px] font-semibold text-brand-navy">
                    {belief.title}
                  </span>
                  <span className={`text-brand-muted transition ${open ? "rotate-90" : ""}`}>
                    <Icon name="chevron-right" size={16} />
                  </span>
                </button>
                {open && (
                  <p className="animate-fade-in px-3 pb-3 pl-[3.25rem] text-[13px] leading-relaxed text-brand-slate">
                    {belief.summary}
                  </p>
                )}
              </div>
            );
          })}
        </GlassCard>
        <p className="mt-1.5 px-2 text-[11px] text-muted">
          Plain-language summaries. Tap “Official wording” for the full statements.
        </p>
      </section>

      {/* Ellen G. White */}
      <section>
        <div className="mb-2 flex items-center justify-between px-1">
          <h2 className="font-display text-lg text-brand-navy">Ellen G. White</h2>
          <a
            href={EGW_OFFICIAL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-medium text-brand-muted transition hover:text-brand-navy"
          >
            Read free ↗
          </a>
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          {EGW_BOOKS.map((book) => (
            <a
              key={book.title}
              href={EGW_OFFICIAL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="glass rounded-3xl p-4 transition active:translate-y-px hover:shadow-glass-lg"
            >
              <div className="flex items-baseline justify-between gap-2">
                <p className="font-display text-[15px] font-semibold leading-snug text-brand-navy">
                  {book.title}
                </p>
                <span className="shrink-0 text-[11px] text-muted">{book.year}</span>
              </div>
              <p className="mt-1 text-[12.5px] leading-snug text-brand-slate">{book.blurb}</p>
            </a>
          ))}
        </div>
        <p className="mt-1.5 px-2 text-[11px] text-muted">
          Foundational books, all public domain — full text free at the official
          egwwritings.org. In-app reading arrives with the corpus ingest.
        </p>
      </section>

      {/* Church Manual */}
      <a
        href={CHURCH_MANUAL_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="glass flex items-center justify-between rounded-3xl p-5 transition active:translate-y-px hover:shadow-glass-lg"
      >
        <div className="flex items-center gap-4">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-navy/10 text-brand-navy shadow-soft">
            <Icon name="scroll" size={22} />
          </span>
          <div>
            <p className="font-display text-lg text-brand-navy">Church Manual</p>
            <p className="text-sm text-muted">Current edition · official at adventist.org ↗</p>
          </div>
        </div>
        <Icon name="chevron-right" size={20} className="text-brand-muted" />
      </a>
    </div>
  );
}
