// components/chat/CitedText.tsx
//
// Renders assistant text, converting inline [n] markers into CitationBadge
// components. Used by both the live StreamingText and finished MessageBubble.
import { Fragment } from "react";

import { CitationBadge } from "@/components/chat/CitationBadge";

const MARKER = /(\[\d+\])/g;

export function CitedText({
  text,
  onCite,
}: {
  text: string;
  onCite?: (marker: number) => void;
}) {
  const parts = text.split(MARKER);
  return (
    <span className="whitespace-pre-wrap">
      {parts.map((part, i) => {
        const m = /^\[(\d+)\]$/.exec(part);
        if (m) {
          const marker = Number(m[1]);
          return (
            <CitationBadge
              key={i}
              marker={marker}
              onClick={onCite ? () => onCite(marker) : undefined}
            />
          );
        }
        return <Fragment key={i}>{part}</Fragment>;
      })}
    </span>
  );
}
