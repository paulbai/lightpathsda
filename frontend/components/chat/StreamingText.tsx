// components/chat/StreamingText.tsx
//
// Live token display for the in-progress assistant message (Technical
// Architecture §5.5). Shows a "searching the sources" state before the first
// token, then streams text with a soft caret. Driven by the useStream hook in
// ChatWindow.
import { CitedText } from "@/components/chat/CitedText";

export function StreamingText({ text, streaming }: { text: string; streaming: boolean }) {
  if (streaming && text.length === 0) {
    return (
      <span className="flex items-center gap-2 text-brand-muted">
        <span className="flex items-end gap-0.5" aria-hidden="true">
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              className="h-3 w-1 origin-bottom rounded-full bg-brand-gold/70 animate-equalize"
              style={{ animationDelay: `${i * 120}ms` }}
            />
          ))}
        </span>
        Searching the sources…
      </span>
    );
  }

  return (
    <span>
      <CitedText text={text} />
      {streaming && (
        <span className="ml-0.5 inline-block h-4 w-[2px] translate-y-0.5 animate-fade-in bg-brand-gold" />
      )}
    </span>
  );
}
