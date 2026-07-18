// lib/api/chat.ts — Core Q&A (non-streaming + history).
// Streaming lives in lib/hooks/useStream.ts (it needs the raw response body).
import { apiFetch, unwrap } from "@/lib/api/client";
import type { ChatMessage, ChatResponse, FeatureMode } from "@/types/domain";

export async function sendChat(
  query: string,
  opts: { sessionId?: string | null; mode?: FeatureMode } = {},
): Promise<ChatResponse> {
  const res = await apiFetch("/api/v1/chat", {
    method: "POST",
    body: JSON.stringify({
      query,
      session_id: opts.sessionId ?? null,
      mode: opts.mode ?? "qa",
    }),
  });
  return unwrap<ChatResponse>(res);
}

export async function rateMessage(messageId: string, rating: "up" | "down"): Promise<void> {
  const res = await apiFetch("/api/v1/chat/feedback", {
    method: "POST",
    body: JSON.stringify({ message_id: messageId, rating }),
  });
  await unwrap(res);
}

export async function getHistory(sessionId: string): Promise<ChatMessage[]> {
  const res = await apiFetch(`/api/v1/chat/history/${sessionId}`);
  const data = await unwrap<{ session_id: string; messages: ChatMessage[] }>(res);
  return data.messages ?? [];
}
