"use client";
// app/(main)/onboarding/[stage]/page.tsx — one stage of the journey.
// Teaching content + KJV anchors + reflective questions (non-graded, PRD
// §5.3.3). Reflections persist on-device; completion advances the journey.
import Link from "next/link";
import { notFound, useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { GlassCard } from "@/components/ui/GlassCard";
import { Icon } from "@/components/ui/Icon";
import { STAGE_CONTENT, getStageContent } from "@/lib/data/onboarding-content";
import { loadProgress, saveStage } from "@/lib/onboarding";

export default function StagePage() {
  const params = useParams<{ stage: string }>();
  const router = useRouter();
  const content = getStageContent(params.stage);
  if (!content) notFound();

  const [responses, setResponses] = useState<Record<string, string>>({});
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    const existing = loadProgress()[content!.stageId];
    setResponses(existing?.responses ?? {});
    setCompleted(existing?.status === "completed");
    if (existing?.status !== "completed") {
      saveStage(content!.stageId, "in_progress");
    }
    window.scrollTo({ top: 0 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.stage]);

  const isLast = content!.stageId === STAGE_CONTENT.length;
  const next = STAGE_CONTENT.find((s) => s.stageId === content!.stageId + 1);

  function complete() {
    saveStage(content!.stageId, "completed", responses);
    setCompleted(true);
    router.push(isLast ? "/onboarding/certificate" : `/onboarding/${next!.key}`);
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <header className="flex items-center gap-3">
        <Link
          href="/onboarding"
          aria-label="All stages"
          className="btn-soft flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
        >
          <Icon name="chevron-left" size={18} />
        </Link>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wide text-brand-gold">
            Stage {content!.stageId} of {STAGE_CONTENT.length}
          </p>
          <h1 className="font-display text-xl leading-tight text-brand-navy sm:text-2xl">
            {content!.title}
          </h1>
        </div>
      </header>

      <p className="text-[15px] leading-relaxed text-brand-slate">{content!.intro}</p>

      <div className="space-y-3">
        {content!.points.map((point, i) => (
          <GlassCard key={i} className="p-4">
            <h2 className="font-display text-[16px] text-brand-navy">{point.title}</h2>
            <p className="mt-1 text-[14px] leading-relaxed text-brand-slate">{point.body}</p>
          </GlassCard>
        ))}
      </div>

      {/* Scripture anchors */}
      <GlassCard strong className="space-y-3 p-5">
        <h2 className="flex items-center gap-2 font-display text-[16px] text-brand-navy">
          <Icon name="bible" size={17} className="text-brand-gold" />
          From the Word
        </h2>
        {content!.verses.map((verse) => (
          <blockquote key={verse.ref} className="border-l-2 border-brand-gold/50 pl-3">
            <p className="font-display text-[14.5px] italic leading-relaxed text-brand-slate">
              “{verse.text}”
            </p>
            <cite className="mt-1 block text-xs font-semibold not-italic text-[#9a7d2e]">
              {verse.ref} · KJV
            </cite>
          </blockquote>
        ))}
      </GlassCard>

      {/* Reflections (non-graded) */}
      <GlassCard className="space-y-4 p-5">
        <div>
          <h2 className="font-display text-[16px] text-brand-navy">Pause & reflect</h2>
          <p className="text-xs text-muted">
            Nothing is graded — these are between you and God. Saved on this device only.
          </p>
        </div>
        {content!.questions.map((question, i) => (
          <div key={i}>
            <label className="mb-1 block text-[13.5px] font-medium text-brand-navy">
              {question}
            </label>
            <textarea
              value={responses[String(i)] ?? ""}
              onChange={(e) =>
                setResponses((r) => ({ ...r, [String(i)]: e.target.value }))
              }
              rows={2}
              placeholder="Your thoughts… (optional)"
              className="w-full resize-none rounded-2xl border border-white/60 bg-white/70 px-3.5 py-2.5 text-[14px] text-brand-navy shadow-soft-inset outline-none placeholder:text-muted focus:ring-2 focus:ring-brand-gold/50"
            />
          </div>
        ))}
      </GlassCard>

      <div className="flex items-center gap-3 pb-2">
        <Link
          href="/chat"
          className="btn-soft flex items-center gap-2 rounded-2xl px-4 py-3 text-sm font-medium text-brand-navy"
        >
          <Icon name="chat" size={16} />
          Ask a question
        </Link>
        <button
          onClick={complete}
          className="btn-gold flex flex-1 items-center justify-center gap-2 rounded-2xl px-5 py-3 font-semibold"
        >
          {completed ? "Continue" : isLast ? "Finish the journey" : "Mark complete & continue"}
          <Icon name="chevron-right" size={18} />
        </button>
      </div>
    </div>
  );
}
