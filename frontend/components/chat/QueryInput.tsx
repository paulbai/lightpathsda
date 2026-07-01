"use client";
// components/chat/QueryInput.tsx — text input + send button (pill, glass).
import { useState } from "react";

import { Icon } from "@/components/ui/Icon";

export function QueryInput({
  onSend,
  disabled,
}: {
  onSend: (query: string) => void;
  disabled?: boolean;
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
      <textarea
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            submit();
          }
        }}
        rows={1}
        maxLength={2000}
        placeholder="Ask a question about Scripture, the Spirit of Prophecy…"
        className="max-h-32 flex-1 resize-none bg-transparent px-3 py-2.5 text-[15px] text-brand-navy outline-none placeholder:text-muted"
      />
      <button
        type="submit"
        disabled={disabled || value.trim().length < 3}
        aria-label="Send"
        className="btn-gold flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl disabled:opacity-50"
      >
        <Icon name="send" size={20} />
      </button>
    </form>
  );
}
