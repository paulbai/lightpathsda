"use client";
// components/chat/QueryInput.tsx — text input + send button (pill, glass).
import { useState } from "react";

import { Icon } from "@/components/ui/Icon";

export function QueryInput({
  onSend,
  disabled,
  onCancel,
}: {
  onSend: (query: string) => void;
  disabled?: boolean;
  onCancel?: () => void;
}) {
  const [value, setValue] = useState("");

  function submit() {
    const q = value.trim();
    if (q.length < 3 || disabled) return;
    onSend(q);
    setValue("");
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      className="glass-strong flex items-end gap-2 rounded-3xl p-2 shadow-glass-lg"
    >
      <div className="min-w-0 flex-1">
        <label htmlFor="ask-question" className="mb-1 block px-3 text-[10px] font-bold uppercase tracking-[0.12em] text-brand-amber">
          Ask LightPath
        </label>
        <textarea
          id="ask-question"
          value={value}
          disabled={disabled}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              submit();
            }
          }}
          rows={1}
          maxLength={2000}
          placeholder="Ask a question…"
          className="max-h-32 w-full resize-none bg-transparent px-3 pb-1 text-[15px] text-brand-navy outline-none placeholder:text-muted disabled:opacity-60"
        />
      </div>
      <button
        type={onCancel ? "button" : "submit"}
        disabled={onCancel ? false : disabled || value.trim().length < 3}
        onClick={onCancel}
        aria-label={onCancel ? "Stop response" : "Send"}
        className="btn-gold flex h-11 w-11 shrink-0 items-center justify-center rounded-xl disabled:opacity-50"
      >
        <Icon name={onCancel ? "close" : "send"} size={20} />
      </button>
    </form>
  );
}
