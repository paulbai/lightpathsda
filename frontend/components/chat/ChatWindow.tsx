"use client";
// components/chat/ChatWindow.tsx — assembles the chat experience.
//
// Owns the message list and the live SSE stream (useStream). The active
// session id is kept in localStorage so a reload restores the conversation
// from GET /chat/history (PRD §5.1.4 — context persists within a session).
import { useEffect, useRef, useState } from "react";

import { MessageBubble } from "@/components/chat/MessageBubble";
import { QueryInput } from "@/components/chat/QueryInput";
import { StreamingText } from "@/components/chat/StreamingText";
import { Icon } from "@/components/ui/Icon";
import { useDevice } from "@/components/providers/DeviceProvider";
import { getHistory } from "@/lib/api/chat";
import { useStream } from "@/lib/hooks/useStream";
import type { ChatMessage } from "@/types/domain";

const SESSION_KEY = "lp_last_session";

const SUGGESTIONS = [
  "Why do Adventists worship on Saturday?",
  "What is the Investigative Judgment?",
  "Who was Ellen G. White?",
  "What does the Bible say happens when we die?",
];

export function ChatWindow() {
  const { displayName } = useDevice();
  const stream = useStream();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Restore the last conversation on mount (empty result = fresh start).
  useEffect(() => {
    const sid = localStorage.getItem(SESSION_KEY);
    if (!sid) return;
    setSessionId(sid);
    getHistory(sid)
      .then((rows) => {
        if (rows.length) setMessages(rows);
      })
      .catch(() => {
        /* server restarted / unreachable — start fresh */
      });
  }, []);

  // Persist the session id the backend assigns.
  useEffect(() => {
    if (stream.sessionId) {
      setSessionId(stream.sessionId);
      localStorage.setItem(SESSION_KEY, stream.sessionId);
    }
  }, [stream.sessionId]);

  function send(query: string) {
    setMessages((m) => [...m, { role: "user", content: query }]);
    setPending(true);
    void stream.start(query, { sessionId, mode: "qa" });
  }

  function newConversation() {
    localStorage.removeItem(SESSION_KEY);
    setSessionId(null);
    setMessages([]);
  }

  // Finalize the assistant turn when the stream settles.
  useEffect(() => {
    if (!pending) return;
    if (stream.status === "done") {
      setMessages((m) => [
        ...m,
        {
          role: "assistant",
          id: stream.messageId ?? undefined, // enables thumbs feedback
          content: stream.text,
          citations: stream.citations,
          is_flagged: !!stream.flagged,
        },
      ]);
      setPending(false);
      stream.reset();
    } else if (stream.status === "error") {
      setMessages((m) => [
        ...m,
        {
          role: "assistant",
          content: "Something went wrong on our end. Please try again.",
          is_flagged: true,
        },
      ]);
      setPending(false);
      stream.reset();
    } else if (stream.status === "cancelled") {
      setMessages((m) => [
        ...m,
        {
          role: "assistant",
          content: "I stopped that response. You can ask another question whenever you’re ready.",
        },
      ]);
      setPending(false);
      stream.reset();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stream.status, pending]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, stream.text]);

  const showLive = pending && stream.status === "streaming";
  const empty = messages.length === 0 && !pending;

  return (
    <div className="flex flex-1 flex-col">
      {messages.length > 0 && (
        <div className="mb-2 flex justify-end">
          <button
            onClick={newConversation}
            className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-brand-muted transition hover:bg-brand-navy/5 hover:text-brand-navy"
          >
            <Icon name="chat" size={14} />
            New conversation
          </button>
        </div>
      )}

      <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto pb-4">
        {empty && (
          <div className="mx-auto mt-6 max-w-md text-center">
            <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-brand-gold/15 text-brand-amber shadow-soft">
              <Icon name="lamp" size={28} />
            </span>
            <h2 className="font-display text-xl text-brand-navy">
              Good day, {displayName}.
            </h2>
            <p className="mt-1 text-sm text-brand-slate">
              Ask anything — every answer is grounded in our sources, with its
              citations shown.
            </p>
            <div className="mt-5 grid gap-2">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => send(s)}
                  className="glass rounded-2xl px-4 py-3 text-left text-sm text-brand-slate transition hover:text-brand-navy"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m, i) => (
          <MessageBubble key={m.id ?? i} message={m} />
        ))}

        {showLive && (
          <div className="flex justify-start animate-fade-up">
            <div className="glass max-w-[90%] rounded-3xl rounded-bl-lg px-4 py-3 text-[15px] leading-relaxed text-brand-slate">
              <StreamingText text={stream.text} streaming />
            </div>
          </div>
        )}
      </div>

      {/* Pinned above the mobile tab bar (safe-area aware for iPhone home
          indicators); normal flow bottom on desktop. */}
      <div className="sticky bottom-[calc(5rem+max(0.75rem,env(safe-area-inset-bottom)))] z-20 pt-2 lg:bottom-4">
        <QueryInput onSend={send} disabled={pending} onCancel={pending ? stream.stop : undefined} />
      </div>
    </div>
  );
}
