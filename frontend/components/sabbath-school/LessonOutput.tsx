// components/sabbath-school/LessonOutput.tsx — renders a generated lesson package.
import { ChainOfEvidence } from "@/components/chat/ChainOfEvidence";
import { ExportBar } from "@/components/sabbath-school/ExportBar";
import { RichText } from "@/components/common/RichText";
import { GlassCard } from "@/components/ui/GlassCard";
import type { LessonPackage } from "@/types/domain";

export function LessonOutput({
  pkg,
  storeKey,
}: {
  pkg: LessonPackage;
  storeKey?: string;
}) {
  return (
    <div className="space-y-4 animate-fade-up">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-xl text-brand-navy">{pkg.title}</h2>
          {pkg.theme && <p className="text-sm text-muted">Theme: {pkg.theme}</p>}
        </div>
        <ExportBar pkg={pkg} storeKey={storeKey} />
      </div>

      {pkg.sections.map((section, i) => (
        <GlassCard key={i} className="p-5">
          <h3 className="mb-2 font-display text-lg text-brand-navy">{section.heading}</h3>
          <RichText text={section.content} />
        </GlassCard>
      ))}

      {pkg.citations.length > 0 && (
        <GlassCard className="p-3">
          <ChainOfEvidence citations={pkg.citations} defaultOpen />
        </GlassCard>
      )}
    </div>
  );
}
