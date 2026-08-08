// components/common/RichText.tsx
//
// Lightweight markdown-lite renderer (no markdown library — protects the
// bundle). Handles line breaks, "- " bullets, **bold**, and [n] citation
// markers (rendered as CitationBadge). Used by generated lesson/sermon output.
import { Fragment } from "react";

import { CitationBadge } from "@/components/chat/CitationBadge";

const INLINE = /(\*\*[^*]+\*\*|\[\d+\])/g;

function inline(text: string) {
  return text.split(INLINE).map((part, i) => {
    if (/^\*\*[^*]+\*\*$/.test(part)) {
      return (
        <strong key={i} className="font-semibold text-brand-navy">
          {part.slice(2, -2)}
        </strong>
      );
    }
    const m = /^\[(\d+)\]$/.exec(part);
    if (m) return <CitationBadge key={i} marker={Number(m[1])} />;
    return <Fragment key={i}>{part}</Fragment>;
  });
}

export function RichText({ text }: { text: string }) {
  const lines = text.split("\n").filter((l) => l.trim() !== "");
  return (
    <div className="space-y-1.5 text-[15px] leading-relaxed text-brand-slate">
      {lines.map((line, i) => {
        const bullet = /^- /.test(line);
        const content = bullet ? line.replace(/^- /, "") : line;
        return bullet ? (
          <div key={i} className="flex gap-2">
            <span className="mt-1 text-brand-amber">•</span>
            <span>{inline(content)}</span>
          </div>
        ) : (
          <p key={i}>{inline(content)}</p>
        );
      })}
    </div>
  );
}
