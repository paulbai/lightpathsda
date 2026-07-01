// components/common/ComingSoon.tsx — branded placeholder for Phase 2/3 features.
import { GlassCard } from "@/components/ui/GlassCard";
import { Icon } from "@/components/ui/Icon";
import type { IconName } from "@/components/ui/Icon";

export function ComingSoon({
  title,
  description,
  icon,
  phase,
}: {
  title: string;
  description: string;
  icon: IconName;
  phase: string;
}) {
  return (
    <div className="space-y-5">
      <header>
        <h1 className="font-display text-2xl text-brand-navy">{title}</h1>
        <p className="text-sm text-muted">No account needed — available to everyone</p>
      </header>

      <GlassCard strong className="p-8 text-center">
        <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-brand-gold/15 text-brand-gold shadow-soft">
          <Icon name={icon} size={28} />
        </span>
        <p className="mx-auto max-w-md text-[15px] leading-relaxed text-brand-slate">
          {description}
        </p>
        <span className="mt-5 inline-block rounded-full bg-brand-navy/8 px-3 py-1 text-xs font-medium text-brand-navy">
          Coming in {phase}
        </span>
      </GlassCard>
    </div>
  );
}
