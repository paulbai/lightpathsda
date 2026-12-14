"use client";
// lib/hooks/useStream.ts — SSE streaming for chat (Technical Architecture §5.5).
//
// Uses fetch() + a ReadableStream reader rather than EventSource, because
// EventSource cannot send the required X-Device-ID header. apiFetch attaches
// the header; we parse the text/event-stream body ourselves.
import { useCallback, useRef, useState } from "react";

import { apiFetch } from "@/lib/api/client";
import type { Citation, FeatureMode } from "@/types/domain";

type StreamStatus = "idle" | "streaming" | "done" | "error" | "cancelled";

interface FlaggedEvent {
  flag_type?: string;
  value: string;
}

export function useStream() {
  const [text, setText] = useState("");
  const [citations, setCitations] = useState<Citation[]>([]);
  const [flagged, setFlagged] = useState<FlaggedEvent | null>(null);
  const [status, setStatus] = useState<StreamStatus>("idle");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [messageId, setMessageId] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const reset = useCallback(() => {
    setText("");
    setCitations([]);
    setFlagged(null);
    setMessageId(null);
    setStatus("idle");
  }, []);

  const stop = useCallback(() => {
    abortRef.current?.abort();
    // Aborting fetch does not itself settle React state. Without this explicit
    // transition, a caller can remain pending forever after cancelling.
    setStatus("cancelled");
  }, []);

  const start = useCallback(
    async (query: string, opts: { sessionId?: string | null; mode?: FeatureMode } = {}) => {
      setText("");
      setCitations([]);
      setFlagged(null);
      setStatus("streaming");

      const ac = new AbortController();
      abortRef.current = ac;

      try {
        const res = await apiFetch("/api/v1/chat/stream", {
          method: "POST",
          body: JSON.stringify({
            query,
            mode: opts.mode ?? "qa",
            ...(opts.sessionId ? { session_id: opts.sessionId } : {}),
          }),
          signal: ac.signal,
        });
        if (!res.ok || !res.body) throw new Error(`stream failed (${res.status})`);

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          const frames = buffer.split("\n\n");
          buffer = frames.pop() ?? "";
          for (const frame of frames) {
            const dataLine = frame.split("\n").find((l) => l.startsWith("data:"));
            if (!dataLine) continue;
            const payload = dataLine.slice(5).trim();
            if (!payload) continue;

            let evt: Record<string, unknown>;
            try {
              evt = JSON.parse(payload);
            } catch {
              continue;
            }

            if (typeof evt.session_id === "string") setSessionId(evt.session_id);
            switch (evt.type) {
              case "token":
                setText((t) => t + String(evt.value ?? ""));
                break;
              case "citations":
                setCitations((evt.value as Citation[]) ?? []);
                break;
              case "flagged":
                // Suppress/replace the streamed text with the safe message.
                setFlagged({ flag_type: evt.flag_type as string, value: String(evt.value ?? "") });
                setText(String(evt.value ?? ""));
                break;
              case "saved":
                if (typeof evt.message_id === "string") setMessageId(evt.message_id);
                break;
              case "done":
                setStatus("done");
                break;
            }
          }
        }
        setStatus((s) => (s === "streaming" ? "done" : s));
      } catch (err) {
        if ((err as { name?: string })?.name !== "AbortError") setStatus("error");
        else setStatus((current) => (current === "streaming" ? "cancelled" : current));
      }
    },
    [],
  );

  return { text, citations, flagged, status, sessionId, messageId, start, stop, reset };
}
