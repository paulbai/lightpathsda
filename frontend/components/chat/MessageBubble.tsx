// components/chat/MessageBubble.tsx — a completed user or assistant turn.
import { ChainOfEvidence } from "@/components/chat/ChainOfEvidence";
import { CitedText } from "@/components/chat/CitedText";
import { Icon } from "@/components/ui/Icon";
import type { ChatMessage } from "@/types/domain";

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
            <span className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-[#9a7d2e]">
              <Icon name="info" size={14} />
              Outside our sources
            </span>
          )}
          <CitedText text={message.content} />
          {message.citations && message.citations.length > 0 && (
            <ChainOfEvidence citations={message.citations} />
          )}
        </div>
      </div>
    </div>
  );
}
