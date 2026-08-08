"use client";
// components/chat/ChainOfEvidence.tsx
//
// The expandable Footnote Map (PRD §5.2). For every answer it shows the exact
// sources consulted, in priority order: source tier, reference, retrieved
// excerpt, a confidence indicator, and a link to the full source.
import { useState } from "react";

import { Icon } from "@/components/ui/Icon";
import { CONFIDENCE_LABEL, SOURCE_TIER_LABEL } from "@/lib/utils/constants";
import type { Citation } from "@/types/domain";

// These chips sit on the nested bg-brand-navy/10 panel — the darkest surface
// in the app — so every text colour here is an ink, never a pastel.
const CONFIDENCE_STYLE: Record<string, string> = {
  high: "bg-category-mission/15 text-category-mission-ink",
  medium: "bg-brand-gold/20 text-brand-amber",
  partial: "bg-brand-muted/20 text-brand-navy",
};

export function ChainOfEvidence({
  citations,
  defaultOpen = false,
}: {
  citations: Citation[];
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  if (!citations || citations.length === 0) return null;

  return (
    <div className="mt-3 rounded-2xl border border-brand-navy/10 bg-brand-navy/5">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between gap-2 rounded-2xl px-4 py-2.5 text-left"
        aria-expanded={open}
      >
        <span className="flex items-center gap-2 text-sm font-semibold text-brand-navy">
          <Icon name="book" size={16} />
          Chain of Evidence
          <span className="text-muted">({citations.length})</span>
        </span>
        <span className={`text-brand-muted transition ${open ? "rotate-90" : ""}`}>
          <Icon name="chevron-right" size={18} />
        </span>
      </button>

      {open && (
        <ul className="space-y-2 px-3 pb-3">
          {citations.map((c) => (
            <li key={c.marker} className="rounded-xl bg-brand-navy/10 p-3">
              <div className="flex items-center gap-2">
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-gold/25 px-1 text-[11px] font-semibold text-brand-amber">
                  {c.marker}
                </span>
                <span className="rounded-full bg-brand-navy/10 px-2 py-0.5 text-[11px] font-medium text-brand-navy">
                  {SOURCE_TIER_LABEL[c.source_tier] ?? c.source_tier}
                </span>
                <span
                  className={`ml-auto rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                    CONFIDENCE_STYLE[c.confidence] ?? CONFIDENCE_STYLE.partial
                  }`}
                >
                  {CONFIDENCE_LABEL[c.confidence] ?? c.confidence}
                </span>
              </div>

              <p className="mt-1.5 font-display text-[15px] text-brand-navy">{c.reference}</p>
              {c.excerpt && (
                <p className="mt-1 text-[13px] leading-relaxed text-brand-slate">
                  &ldquo;{c.excerpt}&rdquo;
                </p>
              )}
              {c.full_source_url && (
                <a
                  href={c.full_source_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-category-prayer-ink hover:underline"
                >
                  Read full source
                  <Icon name="chevron-right" size={14} />
                </a>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
