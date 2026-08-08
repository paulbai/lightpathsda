"use client";
// app/(main)/library/page.tsx — the Library.
//
// Every group is collapsible. In-app (offline-capable): the full KJV/WEB
// Bible, The Great Controversy and Education (complete public-domain texts),
// and the 28 Fundamental Beliefs summaries. Remaining EGW titles link to the
// official free egwwritings.org until their texts are ingested; the Church
// Manual is © GC and is linked, not reproduced.
import Link from "next/link";
import { useState } from "react";

import { PageHeader } from "@/components/layout/PageHeader";
import { GlassCard } from "@/components/ui/GlassCard";
import { Icon, type IconName } from "@/components/ui/Icon";
import {
  BELIEFS,
  BELIEFS_OFFICIAL_URL,
  CHURCH_MANUAL_URL,
  EGW_BOOKS,
  EGW_OFFICIAL_URL,
} from "@/lib/data/library";
import { hasInAppText } from "@/lib/egw";

function Group({
  icon,
  title,
  badge,
  subtitle,
  defaultOpen = false,
  action,
  children,
}: {
  icon: IconName;
  title: string;
  badge: string;
  subtitle: string;
  defaultOpen?: boolean;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <GlassCard className="overflow-hidden">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center gap-4 p-5 text-left transition hover:bg-brand-navy/5"
      >
        <span className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-gold/20 text-brand-amber shadow-soft">
          <Icon name={icon} size={24} />
          <span className="absolute -right-2 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-gold px-1 text-[10px] font-bold tabular-nums text-[#43300F]">
            {badge}
          </span>
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-display text-lg text-brand-navy">{title}</span>
          <span className="block text-sm text-muted">{subtitle}</span>
        </span>
        <span className={`shrink-0 text-brand-muted transition-transform ${open ? "rotate-90" : ""}`}>
          <Icon name="chevron-right" size={20} />
        </span>
      </button>
      {open && (
        <div className="animate-fade-in border-t border-brand-navy/10 p-3 pt-2">
          {action && <div className="flex justify-end px-1 py-1.5">{action}</div>}
          {children}
        </div>
      )}
    </GlassCard>
  );
}

export default function LibraryPage() {
  const [openBelief, setOpenBelief] = useState<number | null>(null);

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <PageHeader title="Library" subtitle="Scripture, beliefs, and the writings that shaped us" />

      {/* The Bible — direct entry */}
      <Link
        href="/bible"
        className="glass flex items-center justify-between rounded-3xl p-5 transition active:translate-y-px hover:shadow-glass-lg"
      >
        <div className="flex items-center gap-4">
          <span className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-gold/20 text-brand-amber shadow-soft">
            <Icon name="bible" size={24} />
            <span className="absolute -right-2 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-gold px-1 text-[10px] font-bold tabular-nums text-[#43300F]">
              66
            </span>
          </span>
          <div>
            <p className="font-display text-lg text-brand-navy">The Holy Bible</p>
            <p className="text-sm text-muted">KJV &amp; WEB · reads offline</p>
          </div>
        </div>
        <Icon name="chevron-right" size={20} className="text-brand-muted" />
      </Link>

      {/* 28 Fundamental Beliefs — collapsible group */}
      <Group
        icon="check"
        title="The 28 Fundamental Beliefs"
        badge="28"
        subtitle="Plain-language summaries · tap any belief"
        action={
          <a
            href={BELIEFS_OFFICIAL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-medium text-brand-muted transition hover:text-brand-navy"
          >
            Official wording ↗
          </a>
        }
      >
        <div className="divide-y divide-brand-navy/10">
          {BELIEFS.map((belief) => {
            const open = openBelief === belief.n;
            return (
              <div key={belief.n}>
                <button
                  onClick={() => setOpenBelief(open ? null : belief.n)}
                  aria-expanded={open}
                  className="flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition hover:bg-brand-navy/5"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-gold/20 text-[11px] font-bold text-brand-amber">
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
        </div>
      </Group>

      {/* Ellen G. White — collapsible group with in-app readers */}
      <Group
        icon="library"
        title="Ellen G. White"
        badge={String(EGW_BOOKS.length)}
        subtitle="Two complete books in-app · the rest at the official library"
        defaultOpen
        action={
          <a
            href={EGW_OFFICIAL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-medium text-brand-muted transition hover:text-brand-navy"
          >
            egwwritings.org ↗
          </a>
        }
      >
        <ul className="space-y-1.5">
          {EGW_BOOKS.map((book) => {
            const inApp = hasInAppText(book.title);
            const inner = (
              <>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline gap-2">
                    <p className="truncate font-display text-[15px] font-semibold text-brand-navy">
                      {book.title}
                    </p>
                    <span className="shrink-0 text-[11px] text-muted">{book.year}</span>
                  </div>
                  <p className="truncate text-[12.5px] text-brand-slate">{book.blurb}</p>
                </div>
                {inApp ? (
                  <span className="flex shrink-0 items-center gap-1 rounded-full bg-brand-gold/20 px-2.5 py-1 text-[10.5px] font-semibold text-brand-amber">
                    <Icon name="bible" size={12} />
                    Read · offline
                  </span>
                ) : (
                  <span className="shrink-0 text-[11px] text-muted">Read free ↗</span>
                )}
              </>
            );
            return (
              <li key={book.title}>
                {inApp ? (
                  <Link
                    href={`/library/egw/${inApp.slug}`}
                    className="flex items-center gap-3 rounded-2xl bg-brand-navy/5 px-3.5 py-3 transition hover:bg-brand-navy/5 active:translate-y-px"
                  >
                    {inner}
                  </Link>
                ) : (
                  <a
                    href={EGW_OFFICIAL_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 rounded-2xl px-3.5 py-3 transition hover:bg-brand-navy/5"
                  >
                    {inner}
                  </a>
                )}
              </li>
            );
          })}
        </ul>
        <p className="mt-2 px-2 text-[11px] leading-relaxed text-muted">
          In-app texts are the public-domain Project Gutenberg editions — once opened,
          they read offline. More titles arrive as sources are ingested.
        </p>
      </Group>

      {/* Church Manual — external (© General Conference) */}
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
            <p className="text-sm text-muted">© General Conference · read at adventist.org ↗</p>
          </div>
        </div>
        <Icon name="chevron-right" size={20} className="text-brand-muted" />
      </a>
    </div>
  );
}
