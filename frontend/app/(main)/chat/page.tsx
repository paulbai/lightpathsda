"use client";
// app/(main)/chat/page.tsx — Core RAG Q&A interface.
import { ChatWindow } from "@/components/chat/ChatWindow";
import { PageHeader } from "@/components/layout/PageHeader";

export default function ChatPage() {
  return (
    <div className="flex min-h-[calc(100dvh-8rem)] flex-col md:min-h-[calc(100dvh-4rem)]">
      <div className="mb-3">
        <PageHeader title="Ask" subtitle="Scripture-grounded answers, always cited" />
      </div>
      <ChatWindow />
    </div>
  );
}
