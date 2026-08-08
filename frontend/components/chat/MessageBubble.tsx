"use client";
// components/chat/MessageBubble.tsx — a completed user or assistant turn.
import { useState } from "react";

import { ChainOfEvidence } from "@/components/chat/ChainOfEvidence";
import { CitedText } from "@/components/chat/CitedText";
import { Icon } from "@/components/ui/Icon";
import { rateMessage } from "@/lib/api/chat";
import type { ChatMessage } from "@/types/domain";

function RatingRow({ messageId, initial }: { messageId: string; initial?: string | null }) {
  const [rating, setRating] = useState<string | null>(initial ?? null);

  async function rate(value: "up" | "down") {
    const next = rating === value ? rating : value; // no unrate endpoint; keep last
    setRating(next);
    try {
      await rateMessage(messageId, value);
    } catch {
      /* non-critical */
    }
  }

  return (
    <div className="mt-2 flex items-center gap-1">
      <span className="mr-1 text-[11px] text-muted">Helpful?</span>
      <button
        aria-label="Helpful"
        aria-pressed={rating === "up"}
        onClick={() => rate("up")}
        className={`flex h-7 w-7 items-center justify-center rounded-full transition ${
          rating === "up" ? "bg-category-mission/15 text-category-mission-ink" : "text-brand-muted hover:bg-brand-navy/5"
        }`}
      >
        <Icon name="thumb-up" size={14} />
      </button>
      <button
        aria-label="Not helpful"
        aria-pressed={rating === "down"}
        onClick={() => rate("down")}
        className={`flex h-7 w-7 items-center justify-center rounded-full transition ${
          rating === "down" ? "bg-category-education/15 text-category-education-ink" : "text-brand-muted hover:bg-brand-navy/5"
        }`}
      >
        <Icon name="thumb-down" size={14} />
      </button>
    </div>
  );
}

export function MessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === "user";

  if (isUser) {
    return (
      <div className="flex justify-end animate-fade-up">
        <div className="max-w-[85%] rounded-3xl rounded-br-lg bg-brand-navy px-4 py-2.5 text-[15px] text-brand-cream shadow-glass">
          {message.content}
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-start animate-fade-up">
      <div className="max-w-[90%]">
        <div
          className={`glass rounded-3xl rounded-bl-lg px-4 py-3 text-[15px] leading-relaxed text-brand-slate ${
            message.is_flagged ? "border-brand-gold/50" : ""
          }`}
        >
          {message.is_flagged && (
            <span className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-brand-amber">
              <Icon name="info" size={14} />
              Outside our sources
            </span>
          )}
          <CitedText text={message.content} />
          {message.citations && message.citations.length > 0 && (
            <ChainOfEvidence citations={message.citations} />
          )}
          {message.id && !message.is_flagged && (
            <RatingRow messageId={message.id} initial={message.rating} />
          )}
        </div>
      </div>
    </div>
  );
}
