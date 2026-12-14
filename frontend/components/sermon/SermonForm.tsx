"use client";
// components/sermon/SermonForm.tsx — flexible sermon inputs.
// Bring a topic, a passage, some context — or all three. At least one is
// required; the AI drafts a framework the preacher builds on.
import { useState } from "react";

import { GlassCard } from "@/components/ui/GlassCard";
import { Icon } from "@/components/ui/Icon";
import type { SermonAudience, SermonLength } from "@/types/domain";

const AUDIENCES: { value: SermonAudience; label: string }[] = [
  { value: "general", label: "General Congregation" },
  { value: "youth", label: "Youth" },
  { value: "children", label: "Children" },
  { value: "new_members", label: "New Members" },
  { value: "prayer_meeting", label: "Prayer Meeting" },
];

const LENGTHS: { value: SermonLength; label: string }[] = [
  { value: "short", label: "Short · 15–20 min" },
  { value: "standard", label: "Standard · 30–40 min" },
  { value: "extended", label: "Extended · 45–60 min" },
];

const inputCls =
  "w-full rounded-2xl field-surface px-4 py-3 text-brand-navy placeholder:text-muted";

export interface SermonInput {
  topic: string;
  scripture: string;
  context: string;
  audience: SermonAudience;
  length: SermonLength;
}

export function SermonForm({
  onGenerate,
  loading,
}: {
  onGenerate: (v: SermonInput) => void;
  loading: boolean;
}) {
  const [topic, setTopic] = useState("");
  const [scripture, setScripture] = useState("");
  const [context, setContext] = useState("");
  const [audience, setAudience] = useState<SermonAudience>("general");
  const [length, setLength] = useState<SermonLength>("standard");

  const hasInput = [topic, scripture, context].some((v) => v.trim().length >= 2);

  return (
    <GlassCard className="p-5">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (hasInput && !loading)
            onGenerate({
              topic: topic.trim(),
              scripture: scripture.trim(),
              context: context.trim(),
              audience,
              length,
            });
        }}
        className="space-y-3"
      >
        <p className="text-[12.5px] leading-snug text-muted">
          Bring a topic, a passage, some context — or all three. The framework is a
          starting point for your own study, never a script.
        </p>

        <div>
          <label htmlFor="sermon-topic" className="mb-1 block text-sm font-medium text-brand-navy">Topic</label>
          <input
            id="sermon-topic"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="e.g. Assurance of Salvation, Forgiveness"
            className={inputCls}
          />
        </div>
        <div>
          <label htmlFor="sermon-scripture" className="mb-1 block text-sm font-medium text-brand-navy">
            Bible verses
          </label>
          <input
            id="sermon-scripture"
            value={scripture}
            onChange={(e) => setScripture(e.target.value)}
            placeholder="e.g. Romans 8:28–39; John 14:1–3"
            className={inputCls}
          />
        </div>
        <div>
          <label htmlFor="sermon-context" className="mb-1 block text-sm font-medium text-brand-navy">
            Context / occasion
          </label>
          <textarea
            id="sermon-context"
            value={context}
            onChange={(e) => setContext(e.target.value)}
            rows={2}
            maxLength={800}
            placeholder="e.g. Youth week of prayer; a congregation grieving a loss; communion Sabbath…"
            className={`${inputCls} resize-none`}
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="sermon-audience" className="mb-1 block text-sm font-medium text-brand-navy">Audience</label>
            <select
              id="sermon-audience"
              value={audience}
              onChange={(e) => setAudience(e.target.value as SermonAudience)}
              className={inputCls}
            >
              {AUDIENCES.map((a) => (
                <option key={a.value} value={a.value}>{a.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="sermon-length" className="mb-1 block text-sm font-medium text-brand-navy">Length</label>
            <select
              id="sermon-length"
              value={length}
              onChange={(e) => setLength(e.target.value as SermonLength)}
              className={inputCls}
            >
              {LENGTHS.map((l) => (
                <option key={l.value} value={l.value}>{l.label}</option>
              ))}
            </select>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading || !hasInput}
          className="btn-gold flex w-full items-center justify-center gap-2 rounded-2xl px-5 py-3 font-semibold disabled:opacity-60"
        >
          {loading ? "Building your framework…" : "Generate sermon framework"}
          {!loading && <Icon name="scroll" size={18} />}
        </button>
        {!hasInput && (
          <p className="text-center text-[11.5px] text-muted">
            Enter at least a topic, a verse, or some context to begin.
          </p>
        )}
      </form>
    </GlassCard>
  );
}
