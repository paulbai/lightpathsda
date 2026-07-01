"use client";
// app/(main)/chat/page.tsx — Core RAG Q&A interface.
import { ChatWindow } from "@/components/chat/ChatWindow";
import { Icon } from "@/components/ui/Icon";

export default function ChatPage() {
  return (
    <div className="flex min-h-[calc(100dvh-8rem)] flex-col md:min-h-[calc(100dvh-4rem)]">
      <header className="mb-3 flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl text-brand-navy">Ask</h1>
          <p className="text-sm text-muted">Scripture-grounded answers, always cited</p>
        </div>
        <span className="flex h-10 w-10 items-center justify-center rounded-full text-brand-muted">
          <Icon name="search" size={20} />
        </span>
      </header>
      <ChatWindow />
    </div>
  );
}
