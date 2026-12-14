"use client";
// components/sabbath-school/LessonOutput.tsx — renders a generated package.
//
// When `editable`, each section supports edit-in-place, move up/down, and
// delete (PRD §5.4.3 — tap controls rather than drag: honest on phones).
// Copy/Save/Print always export the CURRENT edited state.
import { useEffect, useState } from "react";

import { ChainOfEvidence } from "@/components/chat/ChainOfEvidence";
import { ExportBar } from "@/components/sabbath-school/ExportBar";
import { RichText } from "@/components/common/RichText";
import { GlassCard } from "@/components/ui/GlassCard";
import { Icon } from "@/components/ui/Icon";
import type { LessonPackage, LessonSection } from "@/types/domain";

function SectionCard({
  section,
  editable,
  onChange,
  onMove,
  onDelete,
  isFirst,
  isLast,
}: {
  section: LessonSection;
  editable: boolean;
  onChange: (content: string) => void;
  onMove: (delta: -1 | 1) => void;
  onDelete: () => void;
  isFirst: boolean;
  isLast: boolean;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(section.content);

  return (
    <GlassCard className="p-5">
      <div className="mb-2 flex items-center justify-between gap-2">
        <h3 className="font-display text-lg text-brand-navy">{section.heading}</h3>
        {editable && (
          <div className="no-print flex shrink-0 items-center gap-0.5 text-brand-muted">
            <button aria-label="Move up" disabled={isFirst} onClick={() => onMove(-1)}
              className="flex h-7 w-7 items-center justify-center rounded-full transition hover:bg-brand-navy/5 disabled:opacity-30">
              <Icon name="chevron-left" size={14} className="rotate-90" />
            </button>
            <button aria-label="Move down" disabled={isLast} onClick={() => onMove(1)}
              className="flex h-7 w-7 items-center justify-center rounded-full transition hover:bg-brand-navy/5 disabled:opacity-30">
              <Icon name="chevron-right" size={14} className="rotate-90" />
            </button>
            <button aria-label={editing ? "Done editing" : "Edit section"}
              onClick={() => {
                if (editing) onChange(draft);
                else setDraft(section.content);
                setEditing(!editing);
              }}
              className={`flex h-7 w-7 items-center justify-center rounded-full transition hover:bg-brand-navy/5 ${editing ? "text-category-mission-ink" : ""}`}>
              <Icon name={editing ? "check" : "scroll"} size={14} />
            </button>
            <button aria-label="Delete section" onClick={onDelete}
              className="flex h-7 w-7 items-center justify-center rounded-full transition hover:bg-brand-navy/5 hover:text-category-education-ink">
              <Icon name="close" size={14} />
            </button>
          </div>
        )}
      </div>
      {editing ? (
        <textarea
          aria-label={`Edit ${section.heading} section`}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          rows={Math.min(14, Math.max(4, draft.split("\n").length + 1))}
          className="w-full rounded-2xl field-surface p-3 text-[14px] leading-relaxed text-brand-navy shadow-soft-inset outline-none focus:ring-2 focus:ring-brand-gold/50"
        />
      ) : (
        <RichText text={section.content} />
      )}
    </GlassCard>
  );
}

export function LessonOutput({
  pkg,
  storeKey,
  editable = true,
}: {
  pkg: LessonPackage;
  storeKey?: string;
  editable?: boolean;
}) {
  const [sections, setSections] = useState<LessonSection[]>(pkg.sections);
  useEffect(() => setSections(pkg.sections), [pkg]);

  const current: LessonPackage = { ...pkg, sections };

  function move(index: number, delta: -1 | 1) {
    setSections((s) => {
      const next = [...s];
      const [item] = next.splice(index, 1);
      next.splice(index + delta, 0, item);
      return next;
    });
  }

  return (
    <div className="space-y-4 animate-fade-up">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-xl text-brand-navy">{pkg.title}</h2>
          {pkg.theme && <p className="text-sm text-muted">Theme: {pkg.theme}</p>}
        </div>
        <ExportBar pkg={current} storeKey={storeKey} />
      </div>

      {sections.map((section, i) => (
        <SectionCard
          key={`${section.heading}-${i}`}
          section={section}
          editable={editable}
          isFirst={i === 0}
          isLast={i === sections.length - 1}
          onChange={(content) =>
            setSections((s) => s.map((x, j) => (j === i ? { ...x, content } : x)))
          }
          onMove={(delta) => move(i, delta)}
          onDelete={() => setSections((s) => s.filter((_, j) => j !== i))}
        />
      ))}

      {pkg.citations.length > 0 && (
        <GlassCard className="p-3">
          <ChainOfEvidence citations={pkg.citations} defaultOpen />
        </GlassCard>
      )}
    </div>
  );
}
